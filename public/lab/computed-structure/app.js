/**
 * Lab (TODO #125, PROPOSED — owner review; never promoted without the owner): three computed variants over the
 * decided claims, one at a time. None of them is data and none decides anything.
 *   group   — node colour = a Louvain community over the decided claims only (graphology-library communitiesLouvain,
 *             fixed seed). Named only "computed group N"; it is not a lineage or a dynasty.
 *   gap     — one candidate pair (/api/succession) whose two polities sit in different connected sets of decided
 *             claims, spotlighted one at a time; the order is fixed by year (later start, then earlier start, then id),
 *             never by any score.
 *   between — node size = betweenness centrality over the decided claims, undirected and normalised. A count of
 *             shortest claim paths through a polity in this small graph; not importance.
 * Stars are the polities in decided claims, x = start year (SuccessionKit.timeX); y only keeps stars and arrows apart
 * (placement adapted from /lab/claim-histogram/app.js). Claims are ink arrows by transfer mode; candidates are faint
 * undirected pencil, one per pair. URL: ?v=group|gap|between. Reads only /api/* routes.
 */
(function () {
  'use strict';
  const { MODE, MODE_WORD, FONT, PHONE, clamp, yearText, spanText, timeX, kv, svgEl, textWidth } = SuccessionKit;
  const $ = (id) => document.getElementById(id);
  const j = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); });
  const PENCIL = '#8a99b6';
  const STAR = '#c9d3e6';
  const GROUP_COLOURS = ['#e0c068', '#6fb7e8', '#e58fb8', '#8fe0e0', '#d9a37a', '#c7c7c7'];
  // Groups past the sixth share one neutral grey rather than reuse a group colour (6 groups today).
  const GROUP_OVERFLOW = '#5d6880';
  const VARIANTS = ['group', 'gap', 'between'];

  let P = new Map(), drawn = [], ids = [], candPairs = [];
  let G, renderer;
  const comp = new Map(), group = new Map(), between = new Map();
  let gaps = [];
  const state = { v: 'group', gap: 0, hover: null };

  // ── Placement: claim polities by start year; y follows placed claim partners and steps away from stars and arrows.
  function segDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy;
    const t = len ? clamp(((px - ax) * dx + (py - ay) * dy) / len, 0, 1) : 0;
    return Math.hypot(px - ax - t * dx, py - ay - t * dy);
  }
  function place(W, H) {
    const pos = new Map(), segs = [], CLAIM_GAP = 60, SEG_GAP = 30, LANE = 46, LABEL = clamp(130 * 2200 / W, 260, 1400);
    const partners = (id) => drawn.filter((c) => c.source_id === id || c.heir_polity_id === id).map((c) => (c.heir_polity_id === id ? c.source_id : c.heir_polity_id));
    for (const id of ids) {
      const x = timeX(P.get(id).start), mates = partners(id).filter((o) => pos.has(o));
      const base = mates.length ? mates.reduce((s, o) => s + pos.get(o).y, 0) / mates.length : 0;
      for (let k = 0; k < 400; k++) {
        const y = base + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * LANE;
        if ([...pos.values()].some((q) => Math.hypot(q.x - x, q.y - y) < CLAIM_GAP)) continue;
        // A star that is not a claim partner keeps off this row for about a label's width, so names do not collide.
        if ([...pos].some(([qid, q]) => !mates.includes(qid) && Math.abs(q.y - y) < LANE * 0.6 && Math.abs(q.x - x) < LABEL)) continue;
        if (segs.some((s) => segDist(x, y, ...s) < SEG_GAP)) continue;
        if (mates.some((o) => { const m = pos.get(o); return [...pos].some(([qid, q]) => qid !== o && segDist(q.x, q.y, x, y, m.x, m.y) < SEG_GAP); })) continue;
        pos.set(id, { x, y });
        for (const o of mates) segs.push([pos.get(o).x, pos.get(o).y, x, y]);
        break;
      }
    }
    let lo = Infinity, hi = -Infinity, x0 = Infinity, x1 = -Infinity;
    for (const q of pos.values()) { lo = Math.min(lo, q.y); hi = Math.max(hi, q.y); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); }
    const want = (x1 - x0) * clamp(H / W, 0.4, 2) * 0.7, k = hi > lo ? Math.max(1, want / (hi - lo)) : 1;
    for (const q of pos.values()) q.y *= k;
    return pos;
  }

  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // ── The three computations, all over an undirected graph of decided claims only (parallel claims merged).
  function compute() {
    const U = new graphology.UndirectedGraph();
    for (const id of ids) U.addNode(id);
    for (const c of drawn) if (!U.hasEdge(c.source_id, c.heir_polity_id)) U.addEdge(c.source_id, c.heir_polity_id);
    const L = graphologyLibrary;
    // Connected sets of decided claims, numbered by their earliest start (used by "gap").
    L.components.connectedComponents(U).map((m) => m.slice().sort((a, b) => P.get(a).start - P.get(b).start))
      .sort((a, b) => P.get(a[0]).start - P.get(b[0]).start).forEach((m, i) => m.forEach((id) => comp.set(id, i)));
    // Louvain with a fixed seed so the page is stable; groups numbered by their earliest start, not by size.
    const raw = L.communitiesLouvain(U, { rng: mulberry32(125) });
    const first = new Map();
    for (const id of ids) { const g = raw[id]; if (!first.has(g) || P.get(id).start < first.get(g)) first.set(g, P.get(id).start); }
    const order = [...first.keys()].sort((a, b) => first.get(a) - first.get(b) || String(a).localeCompare(String(b)));
    for (const id of ids) group.set(id, order.indexOf(raw[id]));
    const b = L.metrics.centrality.betweenness(U, { normalized: true });
    for (const id of ids) between.set(id, b[id] || 0);
    // Candidate-only gaps between two connected sets, in a fixed year order.
    const claimed = new Set(drawn.map((c) => [c.source_id, c.heir_polity_id].sort().join('|')));
    gaps = candPairs.filter(([a, c]) => comp.get(a) !== comp.get(c) && !claimed.has([a, c].sort().join('|')))
      .map(([a, c]) => (P.get(a).start <= P.get(c).start ? [a, c] : [c, a]))
      .sort((x, y) => P.get(x[1]).start - P.get(y[1]).start || P.get(x[0]).start - P.get(y[0]).start || (x[0] + x[1]).localeCompare(y[0] + y[1]));
  }

  function build() {
    const el = $('graph'), pos = place(el.clientWidth || 1200, el.clientHeight || 700);
    G = new graphology.MultiDirectedGraph();
    for (const id of ids) G.addNode(id, Object.assign({}, pos.get(id)));
    for (const [a, b] of candPairs) G.addDirectedEdgeWithKey('k:' + a + '|' + b, a, b, { kind: 'cand', pair: a + '|' + b });
    for (const c of drawn) {
      const base = { claim: c, forward: P.get(c.source_id).start <= P.get(c.heir_polity_id).start };
      G.addDirectedEdgeWithKey('cg:' + c.id, c.source_id, c.heir_polity_id, Object.assign({ kind: 'claimglow' }, base));
      G.addDirectedEdgeWithKey('c:' + c.id, c.source_id, c.heir_polity_id, Object.assign({ kind: 'claim' }, base));
    }
  }

  // ── Styles per variant
  const gapNow = () => (state.v === 'gap' && gaps.length ? gaps[state.gap % gaps.length] : null);
  const pairKey = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
  function nodeStyle(n) {
    const o = { color: STAR, size: 5, label: null, zIndex: 4 };
    if (state.v === 'group') o.color = GROUP_COLOURS[group.get(n)] || GROUP_OVERFLOW;
    if (state.v === 'between') o.size = 3.5 + 16 * Math.sqrt(between.get(n));
    const g = gapNow();
    if (g) {
      if (g.includes(n)) Object.assign(o, { size: 8, highlighted: true, zIndex: 8, color: '#ffffff' });
      else if (comp.get(n) === comp.get(g[0]) || comp.get(n) === comp.get(g[1])) Object.assign(o, { color: '#8c97ab' });
      else Object.assign(o, { color: '#3a4458' });
    }
    if (state.hover === n) Object.assign(o, { highlighted: true, zIndex: 9 });
    return o;
  }
  function edgeStyle(k, head) {
    const a = G.getEdgeAttributes(k), g = gapNow();
    if (a.kind === 'claim' || a.kind === 'claimglow') {
      const col = MODE[a.claim.transfer_mode] || '#ffffff';
      const dim = g && !(comp.get(a.claim.heir_polity_id) === comp.get(g[0]) || comp.get(a.claim.heir_polity_id) === comp.get(g[1]));
      if (a.kind === 'claimglow') return { color: col, size: 16, opacity: dim ? 0.04 : 0.28, head: 'none', zIndex: 7 };
      return { color: col, size: 3.4, opacity: dim ? 0.2 : 1, head: a.forward ? head : 'none', zIndex: 9 };
    }
    if (g && a.pair === pairKey(g[0], g[1])) return { color: '#e8edf7', size: 2.2, opacity: 0.95, head: 'none', zIndex: 10 };
    return { color: PENCIL, size: 0.8, opacity: g ? 0.06 : 0.3, head: 'none', zIndex: 0 };
  }

  function stage() {
    const R = Sigma.rendering, Pr = Sigma.primitives;
    const arrow = R.extremityArrow({ lengthRatio: 3.6, widthRatio: 3 });
    renderer = new Sigma(G, $('graph'), {
      primitives: { edges: Object.assign({}, Pr.DEFAULT_EDGE_PRIMITIVES, { extremities: [arrow], layers: [R.layerPlain()], defaultHead: 'none' }) },
      settings: {
        hideEdgesOnMove: false, stagePadding: PHONE.matches ? 50 : 90, itemSizesReference: 'screen', zoomToSizeRatioFunction: () => 1,
        minCameraRatio: 0.1, maxCameraRatio: 3,
        renderLabels: false, // names are drawn by drawNames(), in a fixed order that never depends on node size
      },
      nodeReducer: (n) => nodeStyle(n),
      edgeReducer: (k) => edgeStyle(k, arrow.name),
    });
    window.__sigma = renderer;
    renderer.on('enterNode', ({ node }) => { state.hover = node; renderer.refresh(); panel(); });
    renderer.on('leaveNode', () => { state.hover = null; renderer.refresh(); panel(); });
    renderer.on('afterRender', drawNames);
    // On resize, place() runs again for the new stage shape; the render that follows redraws the names.
    let resizeTimer = 0;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const el = $('graph'), pos = place(el.clientWidth || 1200, el.clientHeight || 700);
        G.updateEachNodeAttributes((n, a) => Object.assign(a, pos.get(n)), { attributes: ['x', 'y'] });
        renderer.refresh(); drawNames();
      }, 120);
    });
  }

  // ── Names in an SVG over the canvas, placed in two steps so node size (betweenness) never decides which names show.
  // 1. Placement: every star counts as the same fixed radius R0; order is the hovered polity, the gap pair, then start
  //    year. The legend and a fixed panel zone (top right, reserved in every variant) are kept clear. A name that has
  //    no free spot takes its first in-view spot anyway, so no name is ever dropped: the set is the same in every variant.
  // 2. Nudge: a name steps out to its star's drawn circle only if that spot hits no other drawn circle; else it stays.
  const R0 = 6;
  function drawNames() {
    const svg = $('names'), box = svg.getBoundingClientRect(), W = box.width, H = box.height;
    if (!W || !renderer) return;
    svg.innerHTML = '';
    const g = gapNow(), size = W < 600 ? 11 : 13;
    const vp = (id) => renderer.graphToViewport(G.getNodeAttributes(id));
    const radius = (id) => { const d = renderer.getNodeDisplayData(id); return d ? d.size : R0; };
    const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    const lg = $('legend').getBoundingClientRect(), pw = Math.min(310, W * 0.78);
    const placed = [
      { x: lg.left - box.left - 4, y: lg.top - box.top - 4, w: lg.width + 8, h: lg.height + 8 },
      { x: W - pw - 14, y: 0, w: pw + 14, h: 118 },
    ];
    const at = new Map(ids.map((id) => [id, vp(id)]));
    const fixedStars = ids.map((id) => { const p = at.get(id); return { id, x: p.x - R0, y: p.y - R0, w: 2 * R0, h: 2 * R0 }; });
    const drawnStars = ids.map((id) => { const p = at.get(id), r = radius(id); return { id, x: p.x - r, y: p.y - r, w: 2 * r, h: 2 * r }; });
    // Spot k for radius r: above, right, left, below the star.
    const spot = (k, p, w, r) => [[p.x - w / 2, p.y - r - 3], [p.x + r + 4, p.y + size / 2 - 1], [p.x - r - 4 - w, p.y + size / 2 - 1], [p.x - w / 2, p.y + r + 2 + size]][k];
    const boxOf = ([x, y], w) => ({ x: x - 2, y: y - size, w: w + 4, h: size + 3 });
    const inView = (b) => b.x >= 2 && b.x + b.w <= W - 2 && b.y >= 2 && b.y + b.h <= H - 2;
    const order = [...new Set([state.hover, ...(g || []), ...ids].filter(Boolean))];
    for (const id of order) {
      const p = at.get(id), name = P.get(id).name, w = textWidth(name, size, true);
      let k = [0, 1, 2, 3].find((i) => { const b = boxOf(spot(i, p, w, R0), w); return inView(b) && !placed.some((q) => hit(q, b)) && !fixedStars.some((s) => s.id !== id && hit(s, b)); });
      if (k === undefined) k = Math.max(0, [0, 1, 2, 3].findIndex((i) => inView(boxOf(spot(i, p, w, R0), w))));
      let xy = spot(k, p, w, R0);
      const r = radius(id);
      if (r > R0) {
        const out = spot(k, p, w, r), b = boxOf(out, w);
        if (inView(b) && !drawnStars.some((s) => s.id !== id && hit(s, b))) xy = out;
      }
      placed.push(boxOf(xy, w));
      const faint = g && !g.includes(id) && comp.get(id) !== comp.get(g[0]) && comp.get(id) !== comp.get(g[1]);
      svgEl('text', { x: xy[0], y: xy[1], 'font-family': FONT, 'font-size': size, 'font-weight': 500, fill: faint ? '#5d6b84' : '#dfe6f3', stroke: 'rgba(7,10,16,.88)', 'stroke-width': 3, 'paint-order': 'stroke', 'data-id': id }, svg).textContent = name;
    }
  }

  // ── Panel: key: value lines; every computed number is labelled computed.
  function panel() {
    const box = $('panel'), lines = [], g = gapNow();
    if (state.v === 'gap') {
      if (g) {
        lines.push(kv('gap', (state.gap % gaps.length + 1) + ' of ' + gaps.length + ' (by year)'));
        lines.push(kv('candidate', esc(P.get(g[0]).name) + ' – ' + esc(P.get(g[1]).name)));
        lines.push(kv('decided claim', 'none'));
      } else lines.push(kv('gap', 'none found'));
      lines.push('<button type="button" id="next">next gap</button>');
    }
    const id = state.hover;
    if (id) {
      const p = P.get(id);
      lines.push(kv('polity', esc(p.name)), kv('years', esc(spanText(p))));
      if (state.v === 'group') lines.push(kv('computed group', String(group.get(id) + 1)));
      if (state.v === 'between') lines.push(kv('betweenness (computed)', between.get(id).toFixed(2)));
      for (const c of drawn) if (c.heir_polity_id === id) lines.push(kv('claim from', esc(c.source_name || c.source_id) + ' <span style="color:' + MODE[c.transfer_mode] + '">' + esc(MODE_WORD[c.transfer_mode] || c.transfer_mode) + '</span>, ' + esc(yearText(c.transfer_year))));
    }
    box.innerHTML = lines.join('');
    box.hidden = !lines.length;
    if (renderer) drawNames();
    const next = $('next');
    if (next) next.addEventListener('click', () => { state.gap = (state.gap + 1) % Math.max(1, gaps.length); renderer.refresh(); panel(); });
  }

  function setVariant(v) {
    state.v = VARIANTS.includes(v) ? v : 'group';
    for (const b of document.querySelectorAll('#variants button')) b.setAttribute('aria-pressed', String(b.dataset.v === state.v));
    for (const d of document.querySelectorAll('#legend [data-for]')) d.hidden = d.dataset.for !== state.v;
    const u = new URL(location.href);
    if (state.v === 'group') u.searchParams.delete('v'); else u.searchParams.set('v', state.v);
    history.replaceState(null, '', u);
    if (renderer) renderer.refresh();
    panel();
  }

  Promise.all([j('/api/polity'), j('/api/claim'), j('/api/succession')]).then(([ps, cs, ss]) => {
    P = new Map(ps.map((p) => [p.id, p]));
    drawn = cs.filter((c) => c.source_type === 'polity' && P.has(c.source_id) && P.has(c.heir_polity_id));
    const set = new Set();
    for (const c of drawn) { set.add(c.source_id); set.add(c.heir_polity_id); }
    ids = [...set].sort((a, b) => P.get(a).start - P.get(b).start || a.localeCompare(b));
    const seen = new Set();
    for (const r of ss) {
      if (!set.has(r.from) || !set.has(r.to) || r.from === r.to) continue;
      const k = pairKey(r.from, r.to);
      if (!seen.has(k)) { seen.add(k); candPairs.push(r.from < r.to ? [r.from, r.to] : [r.to, r.from]); }
    }
    compute(); build(); stage();
    for (const b of document.querySelectorAll('#variants button')) b.addEventListener('click', () => setVariant(b.dataset.v));
    setVariant(new URLSearchParams(location.search).get('v'));
  }).catch((e) => { console.error(e); document.body.insertAdjacentHTML('beforeend', '<p style="position:absolute;top:50px;left:12px;color:#f66">' + esc(e.message) + '</p>'); });
})();
