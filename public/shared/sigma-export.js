/**
 * PNG export for the sigma pages: one helper instead of @sigma/export-image, which is an
 * ES module importing `sigma` and `file-saver` and so needs a bundler or an import map over
 * our UMD files (graph-libraries.md, Loading).
 * A plain global, `SigmaExport`, like the vendored UMD builds. Holds no data and fetches
 * nothing but the page's own font files (see Fonts).
 *
 *   SigmaExport.downloadPng(renderer, { fileName: 'succession-graph' });
 *   SigmaExport.downloadPng(renderer, { fileName: 'religion', layers: ['#glow', '#overlay'], background: 'stage' });
 *
 * What is in the image: every <canvas> inside the sigma container (sigma 4.0.6 draws nodes,
 * edges and labels on its WebGL stage canvas), plus each `layers` entry, a <canvas> or <svg>
 * laid over or beside the graph (an Element or a selector). They are stacked by z-index, then
 * document order, each at its on-screen place, at device resolution. The image covers the
 * union of their boxes. An SVG is copied with its computed paint and font styles inlined, and
 * its border, if any, is drawn. HTML (legends, panels, buttons) is never in the image.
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
 * `toCanvas` is synchronous and takes canvas layers only; `compose` takes both and resolves
 * to the canvas. `toPngBlob` and `downloadPng` use `compose`.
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
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    // Positions past 1 are clamped: the last colour then fills from 1 outwards, as CSS does beyond the last stop.
    for (const s of stops) g.addColorStop(Math.min(1, Math.max(0, s.at)), s.color);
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

  /**
   * The drawing itself, in one task: sigma's WebGL contexts do not preserve the drawing
   * buffer, so render synchronously and copy before the browser clears the buffer.
   * `images` maps each SVG layer to its loaded Image.
   */
  function draw(renderer, layers, images, { background, pixelRatio } = {}) {
    renderer.refresh();
    const container = renderer.getContainer();
    const ratio = pixelRatio || root.devicePixelRatio || 1;
    const items = [container, ...layers].sort(stackOrder);
    // The frame is the union of the boxes drawn; without layers it is the container, as before.
    const boxes = items.map(el => el.getBoundingClientRect());
    const left = Math.min(...boxes.map(b => b.left)), top = Math.min(...boxes.map(b => b.top));
    const width = layers.length ? Math.max(...boxes.map(b => b.right)) - left : renderer.getDimensions().width;
    const height = layers.length ? Math.max(...boxes.map(b => b.bottom)) - top : renderer.getDimensions().height;
    const out = document.createElement('canvas');
    out.width = Math.max(1, Math.round(width * ratio));
    out.height = Math.max(1, Math.round(height * ratio));
    const ctx = out.getContext('2d');
    ctx.scale(ratio, ratio);

    const bgEl = background === 'stage' ? container.closest('.stage') : background instanceof Element ? background : null;
    if (bgEl) {
      const r = bgEl.getBoundingClientRect();
      paintElementBackground(ctx, bgEl, r.left - left, r.top - top);
    } else if (background === 'stage' || background == null) {
      ctx.fillStyle = backgroundOf(container);
      ctx.fillRect(0, 0, width, height);
    } else if (background !== 'transparent') {
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, width, height);
    }

    const blit = (src, r) => ctx.drawImage(src, r.left - left, r.top - top, r.width, r.height);
    for (const el of items) {
      if (el === container) {
        for (const c of container.querySelectorAll('canvas')) {
          if (c.width && c.height && shown(c)) blit(c, c.getBoundingClientRect());
        }
        continue;
      }
      const r = el.getBoundingClientRect();
      if (el instanceof HTMLCanvasElement) { if (el.width && el.height) blit(el, r); }
      else if (images.has(el)) blit(images.get(el), r);
      paintBorder(ctx, el, r.left - left, r.top - top, r.width, r.height);
    }
    return out;
  }

  /**
   * A new canvas holding what the renderer shows now, at device resolution, synchronously.
   * Takes canvas layers only; an SVG layer needs `compose`.
   */
  function toCanvas(renderer, { layers, ...options } = {}) {
    const els = resolveLayers(layers);
    if (els.some(el => el instanceof SVGSVGElement)) throw new Error('SigmaExport: SVG layers need SigmaExport.compose');
    return draw(renderer, els, new Map(), options);
  }

  /** Resolves to a new canvas with the graph, every layer and the background. */
  async function compose(renderer, { layers, ...options } = {}) {
    const els = resolveLayers(layers);
    const ratio = options.pixelRatio || root.devicePixelRatio || 1;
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

  root.SigmaExport = Object.freeze({ toCanvas, compose, toPngBlob, downloadPng });
})(window);
