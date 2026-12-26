/**
 * PNG export for the sigma pages: one helper instead of @sigma/export-image, which is an
 * ES module importing `sigma` and `file-saver` and so needs a bundler or an import map over
 * our UMD files (graph-libraries.md, Loading).
 * A plain global, `SigmaExport`, like the vendored UMD builds. Holds no data and fetches
 * nothing but the page's own font files (see Fonts).
 *
 *   SigmaExport.downloadPng(renderer, { fileName: 'succession-graph' });
 *   SigmaExport.downloadPng(renderer, { fileName: 'religion', layers: ['#glow', '#overlay'], background: 'stage',
 *     key: [{ label: 'part of', color: '#33445f', kind: 'line', size: 2 }] });
 *
 * What is in the image: every <canvas> inside the sigma container (sigma 4.0.6 draws nodes,
 * edges and labels on its WebGL stage canvas), plus each `layers` entry, a <canvas> or <svg>
 * laid over or beside the graph (an Element or a selector). They are stacked by z-index, then
 * document order, each at its on-screen place, at device resolution. The image covers the
 * union of their boxes. An SVG is copied with its computed paint and font styles inlined, and
 * its own CSS background and border are drawn under it. HTML (legends, panels, buttons) is
 * never in the image; pass `key` for a legend.
 *
 * `background`: a CSS colour, 'transparent', an Element, or 'stage' (the container's
 * nearest `.stage` ancestor). For an element, its background colour (or the first one up
 * the tree) is painted, then its radial-gradient layers, placed against its own box.
 * Linear and repeating gradients and images are not painted. Default: the container's colour.
 *
 * Fonts: an SVG drawn as an image cannot see the page's web fonts, so the @font-face rules
 * for the families the SVG uses are fetched (same origin) and embedded as data URLs. A face
 * whose file cannot be fetched falls back to the next font in the stack.
 *
 * `key`: items `{ label, color, kind, size?, glow?, opacity? }`, as many as given, kind 'line' | 'dashed' |
 * 'dot' | 'dim' | 'ring' | 'arrow' (`size` is a dot's radius or a line's width; 'dim' is a dot
 * at `opacity`, default 0.22; `glow: true` on a dot is a radial fade with no core, elsewhere and
 * as `glow: 'shadow'` a shadow; see paintGlyph), each label cut to 3 words, wrapping to as
 * many rows as they need;
 * `keyFrom(triples)` builds them from the [colour, legend class, word] triples the graph and
 * polity pages give their HTML legend. `credit`: one line; default 'Anagnosis · data CC BY-SA 4.0'.
 * When either is given, the key and the credit are drawn in a strip of the page colour
 * below the stage, in the page's sans font; the image grows taller by the strip and nothing
 * in the stage is covered. Without them the image has no strip, as before.
 *
 * `maps`: MapLibre maps whose canvas is in the image, e.g. `[bindMaplibreLayer(...).map]`
 * from `@sigma/layer-maplibre`. Their WebGL buffer is cleared after each frame, so the
 * export calls `map.redraw()` (synchronous) and copies the canvas in the same task; without
 * it the land comes out blank.
 *
 * `pixelRatio`: device pixels per CSS pixel in the image; default `devicePixelRatio`.
 *
 * `toCanvas` is synchronous and takes canvas layers only; `compose` takes both and resolves
 * to the canvas. `toPngBlob` and `downloadPng` use `compose`. With layers, `compose` lets
 * sigma resize its stage and the page redraw its overlays before copying (see compose).
 */
(function (root) {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  /** Computed properties copied onto every SVG element, so the image looks as the page does. */
  const SVG_PROPS = ['fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-dasharray',
    'stroke-linecap', 'stroke-linejoin', 'opacity', 'paint-order', 'font-family', 'font-size', 'font-weight',
    'font-style', 'letter-spacing', 'text-anchor', 'dominant-baseline', 'visibility', 'display', 'mix-blend-mode'];

  const isClear = c => !c || c === 'transparent' || /rgba\(.*,\s*0\)$/.test(c);

  /** The first opaque background colour on `el` or an ancestor; white if none is set. */
  function backgroundOf(el) {
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
      const c = getComputedStyle(n).backgroundColor;
      if (!isClear(c)) return c;
    }
    return '#ffffff';
  }

  const shown = el => {
    const s = getComputedStyle(el);
    return s.display !== 'none' && s.visibility !== 'hidden' && !el.hidden;
  };

  /** Layers as visible Elements; a selector that matches nothing is skipped. */
  function resolveLayers(layers = []) {
    return layers.map(l => (typeof l === 'string' ? document.querySelector(l) : l))
      .filter(el => el && (el instanceof HTMLCanvasElement || el instanceof SVGSVGElement) && shown(el));
  }

  /** z-index of `el` (auto counts as 0), then document order. */
  function stackOrder(a, b) {
    const z = el => parseInt(getComputedStyle(el).zIndex, 10) || 0;
    return z(a) - z(b) || (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
  }

  /** Splits at commas outside parentheses. */
  function splitTop(s, sep = ',') {
    const out = [];
    let depth = 0, start = 0;
    for (let i = 0; i < s.length; i++) {
      if (s[i] === '(') depth++;
      else if (s[i] === ')') depth--;
      else if (s[i] === sep && depth === 0) { out.push(s.slice(start, i).trim()); start = i + 1; }
    }
    out.push(s.slice(start).trim());
    return out.filter(Boolean);
  }

  /** A length or percentage against `full`; keywords for positions. */
  function lengthOf(token, full) {
    const kw = { left: 0, top: 0, center: 0.5, right: 1, bottom: 1 }[token];
    if (kw != null) return kw * full;
    if (token.endsWith('%')) return (parseFloat(token) / 100) * full;
    return parseFloat(token) || 0;
  }

  /**
   * Paints one `radial-gradient(...)` from a computed background-image into the box
   * (x, y, w, h) of ctx, in CSS pixels. Returns false if the layer is not a plain radial gradient.
   */
  function paintRadial(ctx, layer, x, y, w, h) {
    const m = /^radial-gradient\((.*)\)$/.exec(layer);
    if (!m) return false;
    const parts = splitTop(m[1]);
    let shape = 'ellipse', size = 'farthest-corner', sizes = null, cx = w / 2, cy = h / 2;
    if (/^(circle|ellipse|closest|farthest|at\b|[\d.]+(px|%))/.test(parts[0]) && !/^(rgb|hsl|#)/.test(parts[0])) {
      const [shapeSpec, at] = parts.shift().split(/\bat\b/).map(t => t.trim());
      for (const t of shapeSpec.split(/\s+/).filter(Boolean)) {
        if (t === 'circle' || t === 'ellipse') shape = t;
        else if (/^(closest|farthest)-(side|corner)$/.test(t)) size = t;
        else (sizes ||= []).push(t);
      }
      if (at) {
        let [px, py = 'center'] = at.split(/\s+/);
        if (px === 'top' || px === 'bottom') [px, py] = [py === 'center' ? 'center' : py, px];
        cx = lengthOf(px, w); cy = lengthOf(py, h);
      }
    }
    const dx = [cx, w - cx].map(Math.abs), dy = [cy, h - cy].map(Math.abs);
    let rx, ry;
    if (sizes) {
      rx = lengthOf(sizes[0], w); ry = sizes[1] ? lengthOf(sizes[1], h) : rx;
    } else {
      const far = size.startsWith('farthest'), pick = far ? Math.max : Math.min;
      const sx = pick(...dx), sy = pick(...dy);
      if (shape === 'circle') {
        rx = ry = size.endsWith('side') ? pick(sx, sy) : Math.hypot(sx, sy);
      } else {
        // An ellipse through the corner keeps the side ellipse's aspect ratio (CSS Images 3).
        const k = size.endsWith('corner') ? Math.SQRT2 : 1;
        rx = sx * k; ry = sy * k;
      }
    }
    rx = Math.max(rx, 1e-3); ry = Math.max(ry, 1e-3);
    // Stops: a colour, then zero, one or two positions; missing positions are spread evenly.
    const stops = [];
    for (const p of parts) {
      const cm = /^((?:rgba?|hsla?)\([^)]*\)|#[0-9a-f]+|[a-z]+)\s*(.*)$/i.exec(p);
      if (!cm) continue;
      const pos = cm[2] ? cm[2].split(/\s+/).map(t => (t.endsWith('%') ? parseFloat(t) / 100 : parseFloat(t) / rx)) : [null];
      for (const at of pos) stops.push({ color: cm[1], at });
    }
    if (!stops.length) return false;
    if (stops[0].at == null) stops[0].at = 0;
    if (stops[stops.length - 1].at == null) stops[stops.length - 1].at = 1;
    for (let i = 1; i < stops.length; i++) {
      if (stops[i].at == null) {
        let j = i; while (stops[j].at == null) j++;
        for (let k = i; k < j; k++) stops[k].at = stops[i - 1].at + ((stops[j].at - stops[i - 1].at) * (k - i + 1)) / (j - i + 1);
      }
      stops[i].at = Math.max(stops[i].at, stops[i - 1].at);
    }
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.translate(x + cx, y + cy);
    ctx.scale(1, ry / rx);
    // Canvas offsets run 0..1, CSS positions may run past 1 (72% of the radius is fine, 120% is
    // not): stretch the canvas radius to the last stop and rescale, so the ramp is CSS's.
    // A negative position is clamped to 0, which shortens the first ramp.
    const reach = Math.max(1, stops[stops.length - 1].at);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx * reach);
    for (const s of stops) g.addColorStop(Math.max(0, s.at / reach), s.color);
    ctx.fillStyle = g;
    ctx.fillRect(-cx, -cy * (rx / ry), w, h * (rx / ry));
    ctx.restore();
    return true;
  }

  /** Paints `el`'s background (colour, then radial-gradient layers, bottom first) at (x, y). */
  function paintElementBackground(ctx, el, x, y) {
    const r = el.getBoundingClientRect();
    ctx.fillStyle = backgroundOf(el);
    ctx.fillRect(x, y, r.width, r.height);
    const img = getComputedStyle(el).backgroundImage;
    if (!img || img === 'none') return;
    for (const layer of splitTop(img).reverse()) paintRadial(ctx, layer, x, y, r.width, r.height);
  }

  // ── SVG to image ──
  const fontCache = new Map();

  function toDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onload = () => resolve(fr.result);
      fr.onerror = () => reject(fr.error);
      fr.readAsDataURL(blob);
    });
  }

  /** @font-face CSS, with files inlined, for the families named in `families` (lower case). */
  async function fontCss(families) {
    const rules = [];
    for (const sheet of document.styleSheets) {
      let list;
      try { list = sheet.cssRules; } catch { continue; } // a cross-origin sheet
      for (const rule of list) {
        if (rule.type !== CSSRule.FONT_FACE_RULE) continue;
        const fam = rule.style.getPropertyValue('font-family').replace(/["']/g, '').trim().toLowerCase();
        if (families.has(fam)) rules.push({ rule, base: sheet.href || location.href });
      }
    }
    const css = await Promise.all(rules.map(async ({ rule, base }) => {
      let text = rule.cssText;
      const urls = [...text.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)].map(u => u[1]);
      for (const u of urls) {
        if (u.startsWith('data:')) continue;
        const abs = new URL(u, base).href;
        if (!fontCache.has(abs)) {
          fontCache.set(abs, fetch(abs).then(r => (r.ok ? r.blob() : Promise.reject(r.status))).then(toDataUrl).catch(() => null));
        }
        const data = await fontCache.get(abs);
        if (data) text = text.split(u).join(data);
        else return '';
      }
      return text;
    }));
    return css.filter(Boolean).join('\n');
  }

  /** Loads `svg` as an Image sized `ratio` times its on-screen box, with styles and fonts inlined. */
  async function svgImage(svg, ratio) {
    const box = svg.getBoundingClientRect();
    const clone = svg.cloneNode(true);
    const src = [svg, ...svg.querySelectorAll('*')];
    const dst = [clone, ...clone.querySelectorAll('*')];
    const families = new Set();
    src.forEach((el, i) => {
      const cs = getComputedStyle(el);
      const style = SVG_PROPS.map(p => `${p}:${cs.getPropertyValue(p)}`).join(';');
      dst[i].setAttribute('style', style + ';' + (dst[i].getAttribute('style') || ''));
      if (el instanceof SVGTextContentElement) {
        cs.fontFamily.split(',').forEach(f => families.add(f.replace(/["']/g, '').trim().toLowerCase()));
      }
    });
    clone.setAttribute('xmlns', SVG_NS);
    if (!clone.hasAttribute('viewBox')) clone.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
    clone.setAttribute('width', box.width * ratio);
    clone.setAttribute('height', box.height * ratio);
    clone.removeAttribute('hidden');
    const css = families.size ? await fontCss(families) : '';
    if (css) {
      const style = document.createElementNS(SVG_NS, 'style');
      style.textContent = css;
      clone.insertBefore(style, clone.firstChild);
    }
    const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(clone));
    const img = new Image();
    img.decoding = 'sync';
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = () => reject(new Error('SigmaExport: an SVG layer could not be drawn'));
      img.src = url;
    });
    if (img.decode) await img.decode().catch(() => {});
    return img;
  }

  /** Draws the CSS border of a layer element (SVG borders are not part of its markup). */
  function paintBorder(ctx, el, x, y, w, h) {
    const cs = getComputedStyle(el);
    for (const [side, x1, y1, x2, y2] of [['top', x, y, x + w, y], ['bottom', x, y + h, x + w, y + h],
      ['left', x, y, x, y + h], ['right', x + w, y, x + w, y + h]]) {
      const bw = parseFloat(cs.getPropertyValue(`border-${side}-width`));
      if (!bw || cs.getPropertyValue(`border-${side}-style`) === 'none') continue;
      const c = cs.getPropertyValue(`border-${side}-color`);
      if (isClear(c)) continue;
      const half = bw / 2, inX = side === 'left' ? half : side === 'right' ? -half : 0, inY = side === 'top' ? half : side === 'bottom' ? -half : 0;
      ctx.strokeStyle = c; ctx.lineWidth = bw;
      ctx.beginPath(); ctx.moveTo(x1 + inX, y1 + inY); ctx.lineTo(x2 + inX, y2 + inY); ctx.stroke();
    }
  }

  // ── Key strip and credit ──
  const DEFAULT_CREDIT = 'Anagnosis · data CC BY-SA 4.0';
  const KEY_WORDS = 3;
  const sansOf = el => getComputedStyle(document.documentElement).getPropertyValue('--sans').trim()
    || getComputedStyle(el).fontFamily || 'sans-serif';

  /** The dim opacity of the taxonomy trees' nodes (tree.js), the default for a 'dim' dot. */
  const DIM_OPACITY = 0.22;

  /** `color` with its alpha set to 0, so a fade keeps its hue to the end, as CSS's does. */
  function clearOf(ctx, color) {
    ctx.fillStyle = color;
    const c = ctx.fillStyle; // '#rrggbb' or 'rgba(r, g, b, a)'
    if (c[0] === '#') return `rgba(${parseInt(c.slice(1, 3), 16)},${parseInt(c.slice(3, 5), 16)},${parseInt(c.slice(5, 7), 16)},0)`;
    return c.replace(/,\s*[\d.]+\)$/, ',0)');
  }

  /**
   * One glyph, 22 px wide, centred on (x + 11, y). A ring is dashed, as the pages draw it.
   * `glow: true` on a dot is a soft radial fade with no core, as tree.css draws `.legend i.glow`
   * (colour at the centre, transparent at 70% of a 20 px box's corner radius, about 10 px);
   * on any other kind, and `glow: 'shadow'` on any kind, it is a 6 px shadow (box-shadow).
   * A 'dim' dot is a dot at `opacity` (default the trees' 0.22).
   */
  function paintGlyph(ctx, { kind = 'line', color = '#8fd3ff', size, glow, opacity }, x, y) {
    ctx.save();
    if (kind === 'dot' && glow === true) {
      const r = Math.min(10, (size ?? 7) / 0.7); // size 7 fades out at 10 px, as the 20 px box does
      const g = ctx.createRadialGradient(x + 11, y, 0, x + 11, y, r);
      g.addColorStop(0, color);
      g.addColorStop(1, clearOf(ctx, color));
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x + 11, y, r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      return;
    }
    ctx.fillStyle = ctx.strokeStyle = color;
    if (glow) { ctx.shadowColor = color; ctx.shadowBlur = 6; }
    if (kind === 'dim') { ctx.globalAlpha = opacity ?? DIM_OPACITY; kind = 'dot'; }
    if (kind === 'dot' || kind === 'ring') {
      const r = Math.min(7, size ?? (kind === 'ring' ? 5 : 4)); // a row is 18 px tall
      ctx.beginPath(); ctx.arc(x + 11, y, r, 0, Math.PI * 2);
      if (kind === 'dot') ctx.fill(); else { ctx.lineWidth = 1; ctx.setLineDash([3, 2]); ctx.stroke(); }
    } else {
      const w = size ?? (kind === 'dashed' ? 1.5 : 3), end = kind === 'arrow' ? x + 16 : x + 22;
      ctx.lineWidth = w;
      if (kind === 'dashed') ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(end, y); ctx.stroke();
      if (kind === 'arrow') {
        ctx.setLineDash([]);
        ctx.beginPath(); ctx.moveTo(x + 22, y); ctx.lineTo(x + 15, y - 4); ctx.lineTo(x + 15, y + 4); ctx.closePath(); ctx.fill();
      }
    }
    ctx.restore();
  }

  const KEY_PAD = 10, KEY_ROW = 18, KEY_GAP = 14;

  /**
   * Lays out the key and credit for an image `width` CSS pixels wide: every item, each label
   * cut to 3 words, wrapping to as many rows as needed. Returns the strip's height and its rows.
   */
  function layoutKey(container, width, key, credit) {
    const items = key.map(k => ({ ...k, label: String(k.label ?? '').split(/\s+/).filter(Boolean).slice(0, KEY_WORDS).join(' ') }));
    const sans = sansOf(container);
    const labelFont = `12px ${sans}`, creditFont = `11px ${sans}`;
    const m = document.createElement('canvas').getContext('2d');
    m.font = labelFont;
    const rows = [[]];
    let cx = KEY_PAD;
    for (const it of items) {
      const w = 28 + m.measureText(it.label).width;
      if (cx + w > width - KEY_PAD && rows[rows.length - 1].length) { rows.push([]); cx = KEY_PAD; }
      rows[rows.length - 1].push({ ...it, x: cx });
      cx += w + KEY_GAP;
    }
    m.font = creditFont;
    const cw = credit ? m.measureText(credit).width : 0;
    const creditOwnRow = credit && (cx + cw > width - KEY_PAD) && items.length;
    const lines = (items.length ? rows.length : 0) + (creditOwnRow || !items.length ? 1 : 0);
    return { height: lines * KEY_ROW + KEY_PAD, rows: items.length ? rows : [], lines, credit, labelFont, creditFont };
  }

  /**
   * The key strip and the credit, in a band of the page colour below the stage, from CSS
   * y = `top` down, so nothing in the stage is covered.
   */
  function paintKey(ctx, container, width, top, k) {
    ctx.save();
    ctx.fillStyle = backgroundOf(document.body);
    ctx.fillRect(0, top, width, k.height);
    const ink = getComputedStyle(container).color;
    const soft = getComputedStyle(document.body).getPropertyValue('--ink-soft').trim() || ink;
    ctx.textBaseline = 'middle';
    ctx.font = k.labelFont;
    k.rows.forEach((r, i) => {
      const y = top + KEY_PAD / 2 + KEY_ROW * i + KEY_ROW / 2;
      for (const it of r) {
        paintGlyph(ctx, it, it.x, y);
        ctx.fillStyle = ink;
        ctx.fillText(it.label, it.x + 28, y);
      }
    });
    if (k.credit) {
      ctx.font = k.creditFont;
      ctx.fillStyle = soft;
      ctx.textAlign = 'right';
      ctx.fillText(k.credit, width - KEY_PAD, top + KEY_PAD / 2 + KEY_ROW * (k.lines - 1) + KEY_ROW / 2);
    }
    ctx.restore();
  }

  /** Key items from the [colour, legend class, word] triples the graph and polity pages give their HTML legend. */
  function keyFrom(triples) {
    return triples.map(([color, cls = '', label]) => {
      const has = c => cls.split(/\s+/).includes(c);
      const kind = has('arrow') ? 'arrow' : has('ring') ? 'ring' : has('dot') ? 'dot' : has('dashed') ? 'dashed' : 'line';
      // Those legends glow by box-shadow, a dot included, so their glow is a shadow, not a fade.
      return { label, color, kind, glow: has('glow') && 'shadow', ...(has('thin') ? { size: 1 } : {}) };
    });
  }

  /**
   * The drawing itself, in one task: sigma's WebGL contexts (and MapLibre's) do not preserve
   * the drawing buffer, so render synchronously and copy before the browser clears the buffer.
   * `images` maps each SVG layer to its loaded Image. Canvases are copied in device pixels
   * with no transform, as the first version of this file did, so a call with no options gives
   * the same bytes as it did; the painted background, borders and key are drawn in CSS pixels.
   */
  function draw(renderer, layers, images, { background, pixelRatio, key, credit, maps } = {}) {
    renderer.refresh();
    // A MapLibre map (`@sigma/layer-maplibre` puts its canvas in the sigma container) draws
    // synchronously on redraw(), so its canvas holds the current frame in this task.
    for (const m of maps || []) if (m && typeof m.redraw === 'function') m.redraw();
    const container = renderer.getContainer();
    const ratio = pixelRatio || root.devicePixelRatio || 1;
    const items = [container, ...layers].sort(stackOrder);
    // The frame is the union of the boxes drawn; without layers it is the container, as before.
    const boxes = items.map(el => el.getBoundingClientRect());
    const left = Math.min(...boxes.map(b => b.left)), top = Math.min(...boxes.map(b => b.top));
    const width = layers.length ? Math.max(...boxes.map(b => b.right)) - left : renderer.getDimensions().width;
    const height = layers.length ? Math.max(...boxes.map(b => b.bottom)) - top : renderer.getDimensions().height;
    // The key and credit sit in a strip below the stage, which makes the image taller.
    const strip = key || credit != null ? layoutKey(container, width, key || [], credit ?? DEFAULT_CREDIT) : null;
    const out = document.createElement('canvas');
    out.width = Math.max(1, Math.round(width * ratio));
    out.height = Math.max(1, Math.round((height + (strip ? strip.height : 0)) * ratio));
    const ctx = out.getContext('2d');
    const css = paint => { ctx.save(); ctx.scale(ratio, ratio); paint(); ctx.restore(); };

    const bgEl = background === 'stage' ? container.closest('.stage') : background instanceof Element ? background : null;
    const flat = bgEl ? backgroundOf(bgEl) : background == null || background === 'stage' ? backgroundOf(container) : background;
    if (flat !== 'transparent') {
      ctx.fillStyle = flat;
      ctx.fillRect(0, 0, out.width, out.height);
    }
    if (bgEl) css(() => {
      const r = bgEl.getBoundingClientRect();
      paintElementBackground(ctx, bgEl, r.left - left, r.top - top);
    });

    const blit = (src, r) => ctx.drawImage(src, (r.left - left) * ratio, (r.top - top) * ratio, r.width * ratio, r.height * ratio);
    for (const el of items) {
      if (el === container) {
        for (const c of container.querySelectorAll('canvas')) {
          if (c.width && c.height && shown(c)) blit(c, c.getBoundingClientRect());
        }
        continue;
      }
      const r = el.getBoundingClientRect();
      // The element's own CSS background and border lie under its content, as on screen.
      css(() => {
        const own = getComputedStyle(el).backgroundColor;
        if (!isClear(own)) { ctx.fillStyle = own; ctx.fillRect(r.left - left, r.top - top, r.width, r.height); }
        paintBorder(ctx, el, r.left - left, r.top - top, r.width, r.height);
      });
      if (el instanceof HTMLCanvasElement) { if (el.width && el.height) blit(el, r); }
      else if (images.has(el)) blit(images.get(el), r);
    }
    if (strip) css(() => paintKey(ctx, container, width, height, strip));
    return out;
  }

  /**
   * A new canvas holding what the renderer shows now, at device resolution, synchronously.
   * Takes canvas layers only; an SVG layer needs `compose`. It cannot wait for the page to
   * redraw a layer, so if sigma's stage changed size since its last render, use `compose`.
   */
  function toCanvas(renderer, { layers, ...options } = {}) {
    const els = resolveLayers(layers);
    if (els.some(el => el instanceof SVGSVGElement)) throw new Error('SigmaExport: SVG layers need SigmaExport.compose');
    return draw(renderer, els, new Map(), options);
  }

  /** One animation frame, or 100 ms where frames do not run (a background tab). */
  const frame = () => new Promise(resolve => {
    const t = setTimeout(resolve, 100);
    requestAnimationFrame(() => { clearTimeout(t); resolve(); });
  });

  /**
   * Resolves to a new canvas with the graph, every layer and the background.
   * sigma's refresh() first resizes the stage to its container. If the container changed
   * size since sigma last looked (no window resize, e.g. the page above it reflowed), the
   * stars move, and the pages redraw their overlays only on the next frame. So with layers,
   * refresh first and wait two frames, then copy the layers: they match the stars.
   */
  async function compose(renderer, { layers, ...options } = {}) {
    const els = resolveLayers(layers);
    if (els.length) { renderer.refresh(); await frame(); await frame(); }
    const ratio = options.pixelRatio || root.devicePixelRatio || 1;
    if (options.key || options.credit != null) await document.fonts?.load(`12px ${sansOf(renderer.getContainer())}`).catch(() => {});
    const images = new Map(await Promise.all(els.filter(el => el instanceof SVGSVGElement).map(async el => [el, await svgImage(el, ratio)])));
    return draw(renderer, els, images, options);
  }

  /** Resolves to a PNG Blob of compose(renderer, options). */
  async function toPngBlob(renderer, options) {
    const canvas = await compose(renderer, options);
    return new Promise((resolve, reject) => {
      canvas.toBlob(blob => (blob ? resolve(blob) : reject(new Error('SigmaExport: the canvas gave no PNG'))), 'image/png');
    });
  }

  /** Saves the graph as `<fileName>.png` through a temporary download link. */
  async function downloadPng(renderer, { fileName = 'graph', ...options } = {}) {
    const blob = await toPngBlob(renderer, options);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileName}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 40000); // some browsers start the download late
  }

  root.SigmaExport = Object.freeze({ toCanvas, compose, toPngBlob, downloadPng, keyFrom });
})(window);
