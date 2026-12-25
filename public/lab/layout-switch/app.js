/**
 * Lab (TODO #118): one switch moves the same nodes between a ForceAtlas2 galaxy and year × approx. region axes.
 * Galaxy: seeded disc, no year in the seed; ForceAtlas2 over candidates plus decided claims (as /lab/galaxy-ink/).
 * Axes: x = start year (SuccessionKit.timeX), y = an approximate region lane, then a packed row inside the lane.
 * The lane table is copied from /lab/sigma-lanes/app.js (approximate hand table, TODO #82); it is not data.
 * Decided claims are glowing ink arrows by transfer mode; candidates are faint undirected pencil, one per pair,
 * limited to the continuation / replacement / revival relations as on /lab/galaxy-ink/.
 * URL: ?layout=axes opens on the axes. Reads only /api/* routes.
 */
(function () {
  'use strict';
  const { MODE, MODE_WORD, FONT, PHONE, NOW, clamp, yearText, spanText, timeX, timeYear, svgEl } = SuccessionKit;
  const $ = (id) => document.getElementById(id);
  const j = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); });
  const PENCIL = '#8a99b6';
  const REL = ['continuation', 'replacement', 'revival'];

  // Approximate region lanes, copied unchanged from /lab/sigma-lanes/app.js (TODO #82: no region field exists).
  const LANES = [
    ['Europe', '#3b6ea5', 'aquitaine balkans bohemia britannia gaul germany hungary iberia ireland italy kievan_rus lithuania poland prussia scandinavia scotland'],
    ['Near East & N. Africa', '#b5651d', 'anatolia arabia caucasus egypt iran_plateau levant mesopotamia north_africa nubia'],
    ['Sub-Saharan Africa', '#6b8e23', 'horn_of_africa'],
    ['Steppe & Central Asia', '#8a5a9c', 'central_asian_steppe transoxiana khorasan mongolian_plateau pontic_steppe'],
    ['South Asia', '#c0392b', 'deccan ganges_plain indus_valley punjab'],
    ['East Asia', '#1f8a70', 'japanese_archipelago korean_peninsula okinawa yangtze yellow_river manchuria tibetan_plateau'],
    ['Americas & Pacific', '#a0792c', 'alaska amazonia andes atlantic_canada caribbean hawaii mesoamerica patagonia quebec us_east us_midwest us_south us_west western_canada'],
    ['No territory listed', '#888888', ''],
  ].map(([name, color, ids]) => ({ name, color, ids: ids.split(' ').filter(Boolean) }));
  const laneOfTerr = {};
  LANES.forEach((l, i) => l.ids.forEach((t) => (laneOfTerr[t] = i)));
  const UNPLACED = LANES.length - 1;
  // Dominant lane over the polity's listed territories; ties go to the first territory listed (as sigma-lanes).
  function laneOf(p) {
    const count = {};
    for (const t of p.territories || []) { const l = laneOfTerr[t] ?? UNPLACED; count[l] = (count[l] || 0) + 1; }
    let best = UNPLACED, n = 0;
    for (const t of p.territories || []) { const l = laneOfTerr[t] ?? UNPLACED; if (count[l] > n) { n = count[l]; best = l; } }
    return best;
  }
  // Lane colours lifted toward white so they read on the night background.
  const lift = (hex, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.substr(i, 2), 16) * (1 - k) + 255 * k).toString(16).padStart(2, '0')).join('');
  LANES.forEach((l) => { l.star = lift(l.color, 0.3); l.text = lift(l.color, 0.45); l.dim = 'rgba(' + [1, 3, 5].map((i) => parseInt(l.color.substr(i, 2), 16)).join(',') + ',.35)'; });

  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  let polities = [], P = new Map(), drawn = [], claimIds = new Set();
  let G, renderer, bands = [], bbox = null;
  const state = { layout: 'galaxy', hover: null, anim: 0 };

  // ── Axes layout: x = start year; per lane, polities packed into rows so stars keep apart.
  // Rows and lane height follow the stage shape, so a phone gets taller lanes instead of a thin strip.
  function axesLayout(W, H) {
    const ROW_GAP = clamp(34 * 1300 / W, 34, 140), pos = new Map(), laneRows = LANES.map(() => []), rowOf = new Map();
    const sorted = polities.slice().sort((a, b) => a.start - b.start || a.id.localeCompare(b.id));
    for (const p of sorted) {
      const lane = laneOf(p), x = timeX(p.start), rows = laneRows[lane];
      let r = rows.findIndex((last) => x - last >= ROW_GAP);
      if (r < 0) { r = rows.length; rows.push(x); } else rows[r] = x;
      rowOf.set(p.id, { lane, row: r, x });
    }
    const GAP_ROWS = 1.5, used = LANES.map((_, i) => laneRows[i].length);
    const totalRows = used.reduce((s, n) => s + n, 0) + GAP_ROWS * (used.filter(Boolean).length - 1);
    const width = timeX(NOW) - timeX(-3000), RH = width * clamp(H / W, 0.5, 2.2) * 0.92 / totalRows;
    let top = 0;
    bands = LANES.map((l, i) => {
      if (!used[i]) return null;
      const b = { lane: i, top, bottom: top + used[i] * RH };
      top = b.bottom + GAP_ROWS * RH;
      return b;
    });
    for (const [id, m] of rowOf) {
      // Rows alternate around the lane centre, so a lane's first stars sit in its middle.
      const n = used[m.lane], k = m.row, mid = (n - 1) / 2, slot = k % 2 ? mid + Math.ceil(k / 2) : mid - k / 2;
      pos.set(id, { x: m.x, y: -(bands[m.lane].top + (clamp(slot, 0, n - 1) + 0.5) * RH) });
    }
    return pos;
  }

  // ── Galaxy layout: ForceAtlas2 from a seeded disc (no year), over an undirected copy; decided claims weigh 4.
  function galaxyLayout() {
    const L = new graphology.UndirectedGraph(), rnd = mulberry32(20261226);
    for (const p of polities) { const a = rnd() * 6.2832, r = 30 * Math.sqrt(rnd()); L.addNode(p.id, { x: r * Math.cos(a), y: r * Math.sin(a) }); }
    G.forEachEdge((k, a, s, t) => {
      if (a.kind === 'claimglow' || s === t) return;
      const w = a.kind === 'claim' ? 4 : 1;
      if (L.hasEdge(s, t)) { if (w > 1) L.setEdgeAttribute(L.edge(s, t), 'weight', w); } else L.addEdge(s, t, { weight: w });
    });
    const fa2 = graphologyLibrary.layoutForceAtlas2;
    fa2.assign(L, { iterations: 600, getEdgeWeight: 'weight', settings: Object.assign(fa2.inferSettings(L), { barnesHutOptimize: true, gravity: 0.25, scalingRatio: 14, slowDown: 2, edgeWeightInfluence: 1 }) });
    const pos = new Map();
    L.forEachNode((n, a) => pos.set(n, { x: a.x, y: a.y }));
    return pos;
  }

  // Fit the galaxy, uniformly, inside the axes box, so one fixed bbox holds both and the camera does not jump.
  function fitInto(pos, box) {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const q of pos.values()) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }
    const s = Math.min((box.x[1] - box.x[0]) / (x1 - x0 || 1), (box.y[1] - box.y[0]) / (y1 - y0 || 1));
    const cx = (box.x[0] + box.x[1]) / 2, cy = (box.y[0] + box.y[1]) / 2, mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    for (const q of pos.values()) { q.x = cx + (q.x - mx) * s; q.y = cy + (q.y - my) * s; }
  }

  function build(candidates) {
    G = new graphology.MultiDirectedGraph();
    for (const p of polities) G.addNode(p.id, { x: 0, y: 0, lane: laneOf(p) });
    const seen = new Set();
    for (const r of candidates) {
      if (!REL.includes(r.relation) || !P.has(r.from) || !P.has(r.to) || r.from === r.to) continue;
      const k = r.from < r.to ? r.from + '|' + r.to : r.to + '|' + r.from;
      if (seen.has(k)) continue;
      seen.add(k);
      G.addDirectedEdgeWithKey('k:' + k, r.from, r.to, { kind: 'cand' });
    }
    for (const c of drawn) {
      const base = { claim: c, forward: P.get(c.source_id).start <= P.get(c.heir_polity_id).start };
      G.addDirectedEdgeWithKey('cg:' + c.id, c.source_id, c.heir_polity_id, Object.assign({ kind: 'claimglow' }, base));
      G.addDirectedEdgeWithKey('c:' + c.id, c.source_id, c.heir_polity_id, Object.assign({ kind: 'claim' }, base));
    }
    const el = $('graph'), axes = axesLayout(el.clientWidth || 1200, el.clientHeight || 700);
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const q of axes.values()) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }
    bbox = { x: [x0, x1], y: [y0, y1] };
    const galaxy = galaxyLayout();
    fitInto(galaxy, bbox);
    G.forEachNode((n) => G.mergeNodeAttributes(n, { gx: galaxy.get(n).x, gy: galaxy.get(n).y, ax: axes.get(n).x, ay: axes.get(n).y }));
  }

  // ── Styles
  const near = (n) => state.hover && (n === state.hover || G.areNeighbors(n, state.hover));
  function nodeStyle(n) {
    const a = G.getNodeAttributes(n), lane = LANES[a.lane], ink = claimIds.has(n);
    const o = { color: lane.star, size: ink ? 5 : 2.4, zIndex: ink ? 4 : 1, label: ink ? P.get(n).name : null, labelColor: '#dfe6f3', labelVisibility: 'auto' };
    if (state.hover) {
      if (n === state.hover) Object.assign(o, { size: o.size + 3, highlighted: true, label: P.get(n).name, labelVisibility: 'visible', zIndex: 6 });
      else if (near(n)) Object.assign(o, { size: Math.max(o.size, 3.5), zIndex: 5 });
      else if (!ink) o.color = lane.dim;
    }
    return o;
  }
  function edgeStyle(k, head) {
    const a = G.getEdgeAttributes(k);
    if (a.kind === 'claim' || a.kind === 'claimglow') {
      const col = MODE[a.claim.transfer_mode] || '#ffffff';
      if (a.kind === 'claimglow') return { color: col, size: 14, opacity: 0.28, head: 'none', zIndex: 7 };
      return { color: col, size: 3.2, head: a.forward ? head : 'none', zIndex: 9 };
    }
    const lit = state.hover && G.extremities(k).includes(state.hover);
    return { color: lit ? '#cfe3ff' : PENCIL, size: lit ? 1.1 : 0.6, opacity: lit ? 0.8 : (state.hover ? 0.04 : 0.16), head: 'none', zIndex: lit ? 3 : 0 };
  }

  function stage() {
    const R = Sigma.rendering, Pr = Sigma.primitives;
    const arrow = R.extremityArrow({ lengthRatio: 3.6, widthRatio: 3 });
    renderer = new Sigma(G, $('graph'), {
      primitives: { edges: Object.assign({}, Pr.DEFAULT_EDGE_PRIMITIVES, { extremities: [arrow], layers: [R.layerPlain()], defaultHead: 'none' }) },
      settings: {
        hideEdgesOnMove: false, stagePadding: 40, itemSizesReference: 'screen', zoomToSizeRatioFunction: () => 1,
        minCameraRatio: 0.03, maxCameraRatio: 3,
        labelFont: FONT, labelWeight: '500', labelSize: PHONE.matches ? 11 : 12, labelColor: { color: '#dfe6f3' },
        labelRenderedSizeThreshold: 4, labelDensity: 0.6,
      },
      nodeReducer: (n) => nodeStyle(n),
      edgeReducer: (k) => edgeStyle(k, arrow.name),
    });
    renderer.setCustomBBox(bbox);
    renderer.refresh(); // setCustomBBox only schedules a render; the refresh re-normalises node positions to the shared box.
    window.__sigma = renderer;
    renderer.on('enterNode', ({ node }) => { state.hover = node; renderer.refresh(); panel(); });
    renderer.on('leaveNode', () => { state.hover = null; renderer.refresh(); panel(); });
    renderer.on('afterRender', drawAxes);
    window.addEventListener('resize', drawAxes);
  }

  function panel() {
    const box = $('panel'), id = state.hover;
    if (!id) { box.hidden = true; box.innerHTML = ''; return; }
    const p = P.get(id), lines = [SuccessionKit.kv('polity', esc(p.name)), SuccessionKit.kv('years', esc(spanText(p))), SuccessionKit.kv('approx. region', esc(LANES[laneOf(p)].name))];
    for (const c of drawn) {
      if (c.heir_polity_id === id) lines.push(SuccessionKit.kv('claim from', esc(c.source_name || c.source_id) + ' <span style="color:' + MODE[c.transfer_mode] + '">' + esc(MODE_WORD[c.transfer_mode] || c.transfer_mode) + '</span>'));
      else if (c.source_id === id) lines.push(SuccessionKit.kv('claimed by', esc(c.heir_name || c.heir_polity_id)));
    }
    box.innerHTML = lines.join('');
    box.hidden = false;
  }

  // ── Axes overlay (shown in the axes layout): year ticks along the top, lane names down the left, both following the camera.
  function drawAxes() {
    const svg = $('axes'), W = svg.clientWidth, H = svg.clientHeight;
    if (!W || !renderer) return;
    svg.innerHTML = '';
    const vp = (x, y) => renderer.graphToViewport({ x, y });
    const lo = timeYear(renderer.viewportToGraph({ x: 0, y: 0 }).x), hi = timeYear(renderer.viewportToGraph({ x: W, y: 0 }).x);
    const ticks = [];
    for (const step of [1000, 500, 250, 100, 50, 25, 10]) {
      for (let y = Math.ceil(Math.max(lo, -3000) / step) * step; y <= Math.min(hi, NOW); y += step) {
        if (y === 0) continue;
        const px = vp(timeX(y), 0).x;
        if (px >= 0 && px <= W && ticks.every((t) => t.y !== y && Math.abs(t.px - px) >= (W < 600 ? 56 : 72))) ticks.push({ y, px });
      }
    }
    for (const t of ticks) {
      svgEl('line', { x1: t.px, x2: t.px, y1: 20, y2: H, stroke: '#1c2638', 'stroke-width': 1 }, svg);
      svgEl('text', { x: t.px + 3, y: 14, 'font-size': 12, fill: '#8a96ab' }, svg).textContent = yearText(t.y);
    }
    const first = bands.find(Boolean);
    let axisTitleY = null;
    for (const b of bands) {
      if (!b) continue;
      const yt = vp(0, -b.top).y, yb = vp(0, -b.bottom).y;
      if (b === first) axisTitleY = yt - 8;
      if (yb < 0 || yt > H) continue;
      svgEl('rect', { x: 0, y: yt, width: W, height: Math.max(1, yb - yt), fill: LANES[b.lane].color, opacity: 0.06 }, svg);
      const ly = clamp((yt + yb) / 2 + 4, Math.max(yt + 12, 34), Math.min(yb - 2, H - 4));
      svgEl('text', { x: 8, y: ly, 'font-size': W < 600 ? 11 : 12, 'font-weight': 500, fill: LANES[b.lane].text, stroke: 'rgba(7,10,16,.85)', 'stroke-width': 3, 'paint-order': 'stroke' }, svg).textContent = LANES[b.lane].name;
    }
    if (axisTitleY != null) svgEl('text', { x: 8, y: clamp(axisTitleY, 32, H - 4), 'font-size': 11, fill: '#8a96ab', 'letter-spacing': '.04em' }, svg).textContent = 'APPROX. REGION ↓';
  }

  // ── The switch: tween every node from its current position to the other layout's, then reset the camera.
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  function setLayout(layout, animate) {
    state.layout = layout;
    const axes = layout === 'axes';
    $('switch').setAttribute('aria-pressed', String(axes));
    $('axes').classList.toggle('on', axes);
    const u = new URL(location.href);
    if (axes) u.searchParams.set('layout', 'axes'); else u.searchParams.delete('layout');
    history.replaceState(null, '', u);
    const from = new Map();
    G.forEachNode((n, a) => from.set(n, { x: a.x, y: a.y }));
    const to = (a) => (axes ? { x: a.ax, y: a.ay } : { x: a.gx, y: a.gy });
    cancelAnimationFrame(state.anim);
    if (!animate) { G.updateEachNodeAttributes((n, a) => Object.assign(a, to(a)), { attributes: ['x', 'y'] }); return; }
    renderer.getCamera().animate({ x: 0.5, y: 0.5, ratio: 1, angle: 0 }, { duration: 900 });
    const t0 = performance.now(), D = 1100;
    const step = (now) => {
      const k = ease(clamp((now - t0) / D, 0, 1));
      G.updateEachNodeAttributes((n, a) => { const f = from.get(n), t = to(a); a.x = f.x + (t.x - f.x) * k; a.y = f.y + (t.y - f.y) * k; return a; }, { attributes: ['x', 'y'] });
      if (k < 1) state.anim = requestAnimationFrame(step);
    };
    state.anim = requestAnimationFrame(step);
  }

  Promise.all([j('/api/polity'), j('/api/claim'), j('/api/succession')]).then(([ps, cs, ss]) => {
    polities = ps; P = new Map(ps.map((p) => [p.id, p]));
    drawn = cs.filter((c) => c.source_type === 'polity' && P.has(c.source_id) && P.has(c.heir_polity_id));
    for (const c of drawn) { claimIds.add(c.source_id); claimIds.add(c.heir_polity_id); }
    build(ss);
    setLayout(new URLSearchParams(location.search).get('layout') === 'axes' ? 'axes' : 'galaxy', false);
    stage();
    $('switch').addEventListener('click', () => setLayout(state.layout === 'axes' ? 'galaxy' : 'axes', true));
  }).catch((e) => { console.error(e); document.body.insertAdjacentHTML('beforeend', '<p style="position:absolute;top:50px;left:12px;color:#f66">' + esc(e.message) + '</p>'); });
})();
