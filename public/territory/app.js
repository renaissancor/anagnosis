/**
 * /territory/ index, drawn as a star map with sigma 4.1 + graphology over a MapLibre layer (@sigma/layer-maplibre,
 * /shared/land-style.json; graph-libraries.md, "Opting in to sigma 4.1 and a map layer").
 * Each territory is a star at its display anchor (lat, lon: a point, not a border; territory.md) over a faint
 * Mercator world map that is only a backdrop. A module, loaded after entry.js; the layer is imported only here.
 * Two stars are linked when one polity holds both zones in polity_territory;
 * the link says nothing about when, and nothing about succession. Star size counts distinct holders.
 * /territory/?id=<id> is drawn by entry.js. Reads only /api/* routes (api.md).
 */
(function () {
  'use strict';
  if (readUrlState().id) return;

  const $ = id => document.getElementById(id);
  const FONT = "'Alegreya Sans', system-ui, sans-serif";
  const NS = 'http://www.w3.org/2000/svg';
  const STAR = '#8fd3ff', LINK = '#5c86a3', LINK_ON = '#cdeeff', PINNED = '#ffffff', DIM = 0.18;

  const status = $('status'), panel = $('panel');
  const say = text => { status.textContent = text; status.hidden = !text; };
  // A failed PNG says so until the next export succeeds or the reader clicks the map; other messages stay.
  const PNG_FAIL = 'The PNG could not be made.';
  const clearPngFail = () => { if (status.textContent === PNG_FAIL) say(''); };
  const kv = (k, v) => `<p class="kv"><b>${esc(k)}:</b> ${v}</p>`;
  const closeBtn = '<p class="close"><button type="button" data-close aria-label="Close">×</button></p>';
  // Built when used, so a year in the address rides along to the timeline.
  const timeline = id => urlWithState(`/territory/?id=${encodeURIComponent(id)}`, ['year']);
  const mctx = document.createElement('canvas').getContext('2d');
  const tw = (t, size, weight) => { mctx.font = `${weight} ${size}px ${FONT}`; return mctx.measureText(t).width; };
  const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e; };
  const polityLink = (id, name) => `<a href="/polity/?id=${encodeURIComponent(id)}">${esc(name)}</a>`;

  async function run() {
    $('find').hidden = false;
    $('reading').hidden = false;
    let territories, polities;
    try {
      [territories, polities] = await Promise.all([cachedFetch('/api/territory'), cachedFetch('/api/polity')]);
    } catch { renderLoadError(status, 'The list of territories'); return; }
    // Fetched only on the index, so the timeline page never loads MapLibre or its stylesheet.
    const css = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: '/shared/vendor/sigma-4.1/maplibre-gl.css' });
    const cssReady = new Promise(done => { css.onload = css.onerror = done; });
    document.head.appendChild(css);
    const [{ default: bindMaplibreLayer, graphToLatlng }] = await Promise.all([import('@sigma/layer-maplibre'), cssReady]);

    const P = new Map(polities.map(p => [p.id, p]));
    const nameOf = id => P.get(id)?.name || humanize(id);
    const T = [...territories].sort((a, b) => placeName(a.id).localeCompare(placeName(b.id)));
    const byId = new Map(T.map(t => [t.id, t]));
    const holders = new Map(T.map(t => [t.id, [...new Set(t.polities.map(h => h.polity_id))]]));
    const drawn = T.filter(t => Number.isFinite(t.lat) && Number.isFinite(t.lon));

    // A link per pair of zones that share at least one holder; it carries the holders, never a year.
    const zonesOf = new Map();
    for (const t of drawn) for (const pid of holders.get(t.id)) {
      if (!zonesOf.has(pid)) zonesOf.set(pid, []);
      zonesOf.get(pid).push(t.id);
    }
    const links = new Map();
    for (const [pid, zs] of zonesOf) {
      const s = [...zs].sort();
      for (let i = 0; i < s.length; i++) for (let j = i + 1; j < s.length; j++) {
        const k = `${s[i]}|${s[j]}`;
        if (!links.has(k)) links.set(k, { a: s[i], b: s[j], pids: [] });
        links.get(k).pids.push(pid);
      }
    }
    const near = new Map(drawn.map(t => [t.id, new Set()]));
    for (const l of links.values()) { near.get(l.a).add(l.b); near.get(l.b).add(l.a); }

    const radius = id => 3 + Math.sqrt(holders.get(id).length);
    // lat and lng feed the map layer, which overwrites x and y with Mercator positions in [0, 1]; the constructor
    // needs some x and y first, so they start as lon and lat.
    const G = new graphology.UndirectedGraph();
    for (const t of drawn) {
      const geo = { lat: t.lat, lng: t.lon, x: t.lon, y: t.lat };
      G.addNode('h:' + t.id, { kind: 'halo', of: t.id, ...geo });
      G.addNode(t.id, { kind: 'star', of: t.id, ...geo });
    }
    for (const [k, l] of links) G.addEdgeWithKey(k, l.a, l.b, { kind: 'link', ...l });

    // Keyboard focus only lights a star (state.focus); the panel follows a pinned item or a pointer hover.
    const state = { hover: null, focus: null, pinned: null, link: null, linkHover: null };
    const active = () => state.hover || state.pinned || state.focus;
    let opener = null;       // the element that opened the pinned panel; Close and Escape return focus to it

    function nodeStyle(a) {
      const act = active(), id = a.of, on = id === act, close = act && near.get(act)?.has(id);
      const linkEnd = state.link && (links.get(state.link).a === id || links.get(state.link).b === id);
      const dim = (act && !on && !close) || (state.link && !linkEnd && !act);
      const r = radius(id);
      if (a.kind === 'halo') return { x: a.x, y: a.y, size: r * 2.6, color: on ? PINNED : STAR, opacity: dim ? 0.03 : on ? 0.25 : 0.1, zIndex: 0 };
      return { x: a.x, y: a.y, size: r, color: on || linkEnd ? PINNED : STAR, opacity: dim ? DIM : 1, zIndex: 2 };
    }
    function edgeStyle(k) {
      const l = links.get(k), act = active();
      const touch = act && (l.a === act || l.b === act), pick = state.link === k || state.linkHover === k;
      const size = 0.6 + Math.sqrt(l.pids.length) * 0.7;
      if (pick) return { color: '#ffffff', size: size + 1, opacity: 1, zIndex: 3 };
      if (act || state.link) return { color: touch ? LINK_ON : LINK, size, opacity: touch ? 0.8 : 0.05, zIndex: touch ? 2 : 0 };
      return { color: LINK, size, opacity: Math.min(0.8, 0.32 + l.pids.length * 0.04), zIndex: 1 };
    }

    const renderer = new Sigma(G, $('graph'), {
      styles: {
        nodes: { x: { attribute: 'x' }, y: { attribute: 'y' }, size: { attribute: 'size', defaultValue: 3 }, color: { attribute: 'color' }, opacity: { attribute: 'opacity', defaultValue: 1 }, zIndex: { attribute: 'zIndex', defaultValue: 0 }, labelVisibility: 'hidden' },
        edges: { size: { attribute: 'size', defaultValue: 1 }, color: { attribute: 'color' }, opacity: { attribute: 'opacity', defaultValue: 1 }, zIndex: { attribute: 'zIndex', defaultValue: 0 } },
      },
      settings: {
        enableEdgeEvents: true, hideEdgesOnMove: false, renderLabels: false, itemSizesReference: 'screen',
        minCameraRatio: 0.01, zoomToSizeRatioFunction: () => 1,
      },
      nodeReducer: n => nodeStyle(G.getNodeAttributes(n)),
      edgeReducer: k => edgeStyle(k),
    });
    // The layer sets Mercator x and y, bbox [0, 1] and no stage padding; the pan and zoom-out limits it sets are
    // narrowed just below. Local style only; without it the layer fetches a third-party demo server.
    // One world, no copies: a copy would show land without its stars, read as "no zones here".
    const { map } = bindMaplibreLayer(renderer, { mapOptions: { style: '/shared/land-style.json', attributionControl: false, renderWorldCopies: false } });
    // Without copies MapLibre never shows past the world's edges or zooms out past its width, so sigma's camera keeps
    // to the same world, or the stars would slide off their land. The layer only limits zooming out to the height.
    renderer.setSetting('cameraPanBoundaries', { boundaries: { x: [0, 1], y: [0, 1] } });
    const oneWorld = () => { const { width: W, height: H } = renderer.getDimensions(); renderer.setSetting('maxCameraRatio', Math.min(W, H) / Math.max(W, H)); };
    oneWorld();
    // The layer moves the map only when sigma's camera changes after the map has loaded, so a frame set before the load,
    // or a resize that keeps the camera, would leave the land where it was. This puts the map under sigma's view now.
    function syncMap() {
      const { width: W, height: H } = renderer.getDimensions();
      const sw = graphToLatlng(renderer.viewportToGraph({ x: 0, y: H }, { padding: 0 }));
      const ne = graphToLatlng(renderer.viewportToGraph({ x: W, y: 0 }, { padding: 0 }));
      map.resize();
      map.fitBounds([[sw.lng, sw.lat], [ne.lng, ne.lat]], { duration: 0 });
    }
    map.once('load', () => {
      syncMap();
      // After the layer's own resize handler; the next frame, once sigma has its new size.
      renderer.on('resize', () => { oneWorld(); requestAnimationFrame(syncMap); });
    });
    // One key for the HTML legend and the PNG: `cls` styles the legend glyph, the rest is the export's key item.
    // A pinned star or a picked link draws its stars white and the rest dimmed (nodeStyle), so the key then adds the
    // white item, worded for the state, and the dimmed one. Hover dims too but only previews, so the key stays put.
    const KEY = [{ cls: 'dot', label: 'territory', color: STAR, kind: 'dot' },
      { cls: 'dot big', label: 'more holders', color: STAR, kind: 'dot', size: 7 },
      { cls: 'line', label: 'shared holder', color: LINK, kind: 'line', size: 2 }];
    const keyState = () => state.pinned ? 'pinned' : state.link ? 'link ends' : '';
    const keyItems = () => {
      const k = keyState();
      return k ? [...KEY, { cls: 'dot pinned', label: k, color: PINNED, kind: 'dot' },
        { cls: 'dot dimmed', label: 'dimmed', color: STAR, kind: 'dim', opacity: DIM }] : KEY;
    };
    // The legend glyphs take the same colour and opacity as the stars (style.css reads these variables).
    $('legend').style.setProperty('--pinned', PINNED);
    $('legend').style.setProperty('--dim', String(DIM));
    let legendState;
    function paintLegend() {
      if (legendState === keyState()) return;
      legendState = keyState();
      $('legend').innerHTML = keyItems().map(k => `<div><i class="${k.cls}"></i>${esc(k.label)}</div>`).join('');
    }
    const refresh = () => { paintLegend(); renderer.refresh(); paintPanel(); };
    const at = id => renderer.graphToViewport({ x: G.getNodeAttribute(id, 'x'), y: G.getNodeAttribute(id, 'y') });

    // The frame that holds every star with a margin for names; the zoom-out limit may still crop it on phone.
    const cam = renderer.getCamera();
    function starFrame() {
      const { width: W, height: H } = renderer.getDimensions(), mx = 56, my = 28;
      const ps = drawn.map(t => at(t.id)), xs = ps.map(p => p.x), ys = ps.map(p => p.y);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      const f = Math.min((W - 2 * mx) / Math.max(1, x1 - x0), (H - 2 * my) / Math.max(1, y1 - y0));
      const c = renderer.viewportToFramedGraph({ x: (x0 + x1) / 2, y: (y0 + y1) / 2 });
      const ratio = Math.min(renderer.getSetting('maxCameraRatio') ?? Infinity, cam.getState().ratio / f);
      return { x: c.x, y: c.y, ratio };
    }
    cam.setState(starFrame());

    // ── Labels: redrawn after every render, settled in the next frame ──
    const over = $('overlay');

    /** Screen boxes labels must stay clear of: legend, panel, zoom buttons, status and the keyboard list. */
    function occluders() {
      const base = over.getBoundingClientRect();
      return ['legend', 'panel', 'zoom', 'status', 'reading'].map($).filter(n => !n.hidden && n.offsetParent && n.childElementCount + n.textContent.length)
        .map(n => { const r = n.getBoundingClientRect(); return { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height }; })
        .filter(r => r.w > 2 && r.h > 2);
    }

    function drawLabels() {
      const W = over.clientWidth, H = over.clientHeight;
      over.innerHTML = '';
      const act = active(), pickedLink = state.link ? links.get(state.link) : null;
      const rank = t => (t.id === act ? 3e6 : 0) + (pickedLink && (pickedLink.a === t.id || pickedLink.b === t.id) ? 2e6 : 0)
        + (act && near.get(act).has(t.id) ? 1e6 : 0) + holders.get(t.id).length;
      const placed = occluders(), panels = placed.length;
      // Stars are obstacles too, so no label runs over one; the star in hand (pinned, hovered or a picked link's end)
      // may cover a neighbour star when nothing else fits, so it is always named.
      for (const t of drawn) { const p = at(t.id), r = radius(t.id) + 1; placed.push({ x: p.x - r, y: p.y - r, w: 2 * r, h: 2 * r, star: t.id }); }
      for (const t of [...drawn].sort((a, b) => rank(b) - rank(a))) {
        const on = t.id === act, close = act && near.get(act).has(t.id);
        const end = pickedLink && (pickedLink.a === t.id || pickedLink.b === t.id);
        if ((act && !on && !close) || (pickedLink && !end && !act)) continue;
        const p = at(t.id), r = radius(t.id);
        if (p.x < -40 || p.x > W + 40 || p.y < 0 || p.y > H) continue;
        const name = placeName(t.id), size = on || end ? 13 : 12, weight = on || end ? 500 : 400, w = tw(name, size, weight);
        const tries = [{ x: p.x + r + 4, y: p.y - size / 2 - 1 }, { x: p.x - r - 4 - w, y: p.y - size / 2 - 1 }, { x: p.x - w / 2, y: p.y - r - size - 3 }, { x: p.x - w / 2, y: p.y + r + 2 }];
        const fits = (b, ok) => b.x >= 2 && b.x + b.w <= W - 2 && !placed.some((o, i) => hit(o, b) && !ok(o, i));
        const boxes = tries.map(b => ({ ...b, w, h: size + 2 }));
        const box = boxes.find(b => fits(b, o => o.star === t.id))
          || ((on || end) && boxes.find(b => fits(b, (o, i) => i >= panels && o.star)));
        if (!box) continue;
        placed.push(box);
        el('text', { x: box.x, y: box.y + size - 1, 'font-size': size, 'font-weight': weight, 'font-family': FONT,
          fill: on || end ? '#ffffff' : close ? '#dfe6f3' : '#b4c0d6', stroke: 'rgba(7,10,16,.9)', 'stroke-width': 3, 'paint-order': 'stroke' }, over).textContent = name;
      }
    }

    let queued = false;
    const overlay = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; drawLabels(); });
    };
    renderer.on('afterRender', overlay);
    addEventListener('resize', overlay);
    document.fonts?.ready.then(overlay);

    // ── Panel: key: value lines for the territory or link in hand ──
    function recorded(t) {
      if (!t.polities.length) return 'nothing yet';
      const first = Math.min(...t.polities.map(h => h.start_year));
      const last = t.polities.some(h => h.end_year == null) ? null : Math.max(...t.polities.map(h => h.end_year));
      return formatDateRange(first, last);
    }
    // Rewrites only on change, so a repaint never drops focus from the Close button.
    let shown = '';
    const fill = html => { if (html !== shown) { panel.innerHTML = shown = html; } panel.hidden = false; dock(); };
    /** On phone the panel docks just above the legend and the zoom buttons, so the key stays readable. */
    const PHONE = matchMedia('(max-width: 40rem)');
    function dock() {
      if (!PHONE.matches || panel.hidden) { panel.style.bottom = ''; return; }
      const tops = ['legend', 'zoom'].map($).filter(n => n.offsetParent && (n.childElementCount || n.textContent.trim())).map(n => n.getBoundingClientRect().top);
      if (!tops.length) { panel.style.bottom = ''; return; }
      panel.style.bottom = `${Math.round(panel.offsetParent.getBoundingClientRect().bottom - Math.min(...tops) + 6)}px`;
    }
    addEventListener('resize', dock);
    function paintPanel() {
      // A pin holds the panel; hover only previews while nothing is pinned.
      const pinned = state.pinned || state.link;
      const id = pinned ? state.pinned : state.hover;
      if (id) {
        const t = byId.get(id);
        fill(`${id === state.pinned ? closeBtn : ''}<h2>${esc(placeName(id))}</h2>`
          + kv('holders', String(holders.get(id).length))
          + kv('recorded', esc(recorded(t)))
          + kv('shares holders with', `${near.get(id)?.size ?? 0} zones`)
          + `<a class="go" href="${timeline(id)}">Open timeline →</a>`);
        return;
      }
      const k = pinned ? state.link : state.linkHover;
      if (k) {
        const l = links.get(k);
        const names = [...l.pids].sort((a, b) => nameOf(a).localeCompare(nameOf(b))).map(pid => polityLink(pid, nameOf(pid)));
        fill(`${k === state.link ? closeBtn : ''}<h2>${esc(placeName(l.a))} · ${esc(placeName(l.b))}</h2>`
          + kv('shared holders', String(l.pids.length))
          + kv('held both', names.join(', ')));
        return;
      }
      panel.hidden = true;
    }

    const graphEl = $('graph');
    renderer.on('enterNode', ({ node }) => { graphEl.style.cursor = 'pointer'; state.hover = G.getNodeAttribute(node, 'of'); refresh(); });
    renderer.on('leaveNode', () => { graphEl.style.cursor = ''; state.hover = null; refresh(); });
    renderer.on('enterEdge', ({ edge }) => { graphEl.style.cursor = 'pointer'; state.linkHover = edge; refresh(); });
    renderer.on('leaveEdge', () => { graphEl.style.cursor = ''; state.linkHover = null; refresh(); });
    // The first click on a star pins it and dims every zone but it and those sharing a holder with it; a click on the
    // pinned star opens its timeline, as the panel link does. A double click is two clicks, so it opens it too.
    renderer.on('clickNode', ({ node }) => {
      clearPngFail();
      const id = G.getNodeAttribute(node, 'of');
      if (state.pinned === id) { location.href = timeline(id); return; }
      state.pinned = id; state.link = null; opener = null; refresh();
    });
    renderer.on('doubleClickNode', e => e.preventSigmaDefault?.());
    renderer.on('clickEdge', ({ edge }) => { clearPngFail(); state.link = state.link === edge ? null : edge; state.pinned = null; opener = null; refresh(); });
    renderer.on('clickStage', () => { clearPngFail(); state.pinned = null; state.link = null; opener = null; refresh(); });

    /** Closes the pinned panel; focus returns to the opener if it was in the panel or nowhere. */
    function shut() {
      const a = document.activeElement;
      const back = opener && (panel.contains(a) || a === document.body || a === opener) ? opener : null;
      opener = null; state.pinned = state.link = state.hover = state.linkHover = null;
      refresh();
      back?.focus({ preventScroll: true });
    }
    panel.addEventListener('click', e => { if (e.target.closest('[data-close]')) shut(); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) shut(); });

    $('zoom-in').addEventListener('click', () => cam.zoomIn({ duration: 300 }));
    $('zoom-out').addEventListener('click', () => cam.zoomOut({ duration: 300 }));
    // Fit frames every star, as the first frame does; on phone the zoom-out limit may still crop the world's width.
    $('zoom-fit').addEventListener('click', () => cam.animate(starFrame(), { duration: 400 }));
    // The image holds the land (`maps` redraws the MapLibre canvas just before the copy), the stars, links and names
    // (#overlay), on the stage's colour and glow, with the legend's key and a credit strip below; api.md 2.11.
    if (window.SigmaExport) {
      $('png').hidden = false;
      $('png').addEventListener('click', () => SigmaExport.downloadPng(renderer,
        { fileName: 'territories', layers: ['#overlay'], maps: [map], background: 'stage', key: keyItems().map(({ cls, ...k }) => k) })
        .then(clearPngFail, err => { console.error(err); say(PNG_FAIL); }));
    }

    const pick = id => {
      state.pinned = id; state.link = null; opener = null; refresh();
      const d = renderer.getNodeDisplayData(id);
      if (d) cam.animate({ x: d.x, y: d.y, ratio: Math.min(cam.getState().ratio, 0.45) }, { duration: 500 });
    };
    $('names').innerHTML = T.map(t => `<option value="${esc(placeName(t.id))}"></option>`).join('');
    $('find').addEventListener('change', e => {
      const q = e.target.value.trim().toLowerCase();
      if (!q) return;
      const t = drawn.find(x => placeName(x.id).toLowerCase() === q) || drawn.find(x => placeName(x.id).toLowerCase().includes(q));
      if (t) { say(''); pick(t.id); } else say(`No territory is named “${e.target.value.trim()}”.`);
    });

    // Keyboard reach: every territory as a button. Focus lights its star; Enter or Space pins it, opens the panel
    // and moves focus to Close. The timeline link lives in the panel; ctrl or middle click opens it in a new tab.
    const reading = $('reading');
    // The open list stops above the legend, so the key stays readable.
    reading.addEventListener('focusin', e => {
      if (reading.contains(e.relatedTarget)) return;
      const lg = document.getElementById('legend'); reading.style.maxHeight = '';
      if (!lg?.offsetParent || !lg.childElementCount) return;
      const L = lg.getBoundingClientRect(), R = reading.getBoundingClientRect();
      if (L.left < R.right && L.right > R.left && L.top < R.bottom) reading.style.maxHeight = `${Math.max(96, Math.floor(L.top - R.top - 6))}px`;
    });
    reading.innerHTML = `<ul>${T.map(t => `<li><button type="button" data-id="${esc(t.id)}">${esc(placeName(t.id))}, ${holders.get(t.id).length} holders</button></li>`).join('')}</ul>`;
    reading.addEventListener('focusin', e => { const id = e.target.dataset?.id; if (id && near.has(id)) { state.focus = id; refresh(); } });
    reading.addEventListener('focusout', () => setTimeout(() => { if (!reading.contains(document.activeElement)) { state.focus = null; refresh(); } }));
    reading.addEventListener('auxclick', e => { const b = e.target.closest('[data-id]'); if (b && e.button === 1) { e.preventDefault(); window.open(timeline(b.dataset.id), '_blank', 'noopener'); } });
    reading.addEventListener('click', e => {
      const b = e.target.closest('[data-id]');
      if (!b) return;
      if (e.ctrlKey || e.metaKey) { window.open(timeline(b.dataset.id), '_blank', 'noopener'); return; }
      state.pinned = b.dataset.id; state.link = null; opener = b;
      refresh();
      panel.querySelector('[data-close]')?.focus({ preventScroll: true });
    });

    $('count').textContent = `${T.length} zones`;
    paintLegend();
    const missing = T.length - drawn.length;
    say(missing ? `${missing} territories not drawn: no map anchor.` : '');
    overlay();
  }

  const go = () => run().catch(err => { console.error(err); renderLoadError(status, 'This page'); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
