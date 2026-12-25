/**
 * Lab (TODO #114): the /graph.html star chart with a year histogram of decided claims under it.
 * x is a polity's start year (scale and placement copied from public/graph.js); y only keeps stars apart.
 * The strip below counts decided claims by transfer_year, one block per claim, coloured by transfer mode,
 * and follows the graph camera. Dragging a year range lights the claims whose transfer year is in it,
 * the polities those claims join, and the polities alive in the range; the rest dims.
 * Candidates (/api/succession) only on request, as faint undirected pencil lines, one per pair.
 * URL: ?from=<year>&to=<year> sets the range. Reads only /api/* routes.
 */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const NS = 'http://www.w3.org/2000/svg';
  const NOW = new Date().getFullYear();
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const MODE = { handover: '#4fd1a5', seizure: '#ff7a3d', assertion: '#b49cff' };
  const MODE_WORD = { handover: 'handed over', seizure: 'taken by force', assertion: 'declared' };
  const MODES = ['handover', 'seizure', 'assertion'];
  const STAR = { ink: '#e4ebf8', lit: '#a9b6cf', plain: '#6c7d9f' };
  const PENCIL = '#8a99b6';
  const FONT = "'Alegreya Sans', system-ui, sans-serif";
  const yearText = (y) => (y < 0 ? -y + ' BCE' : String(y));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const j = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); });

  // Piecewise-linear time scale, as in public/graph.js: later centuries get more room; monotone, so later is always right.
  const KNOTS = [[-3000, 0], [-1000, 250], [0, 520], [1000, 900], [1500, 1350], [1800, 2000], [2030, 2700]];
  const Xc = (y) => { if (y <= KNOTS[0][0]) return KNOTS[0][1]; for (let i = 1; i < KNOTS.length; i++) { const [y1, x1] = KNOTS[i]; if (y <= y1) { const [y0, x0] = KNOTS[i - 1]; return x0 + (y - y0) / (y1 - y0) * (x1 - x0); } } return KNOTS[KNOTS.length - 1][1]; };
  const invXc = (x) => { if (x <= 0) return KNOTS[0][0]; for (let i = 1; i < KNOTS.length; i++) { const [y1, x1] = KNOTS[i]; if (x <= x1) { const [y0, x0] = KNOTS[i - 1]; return y0 + (x - x0) / (x1 - x0) * (y1 - y0); } } return KNOTS[KNOTS.length - 1][0]; };

  let polities = [], P = new Map(), claims = [], drawn = [], claimIds = new Set();
  let G, renderer, candidatesOn = false, candidateRows = null;
  const state = { range: null, hoverClaim: null, drag: null };
  const touches = (c, id) => c.heir_polity_id === id || c.source_id === id;
  const inRange = (c) => !!state.range && Number.isInteger(c.transfer_year) && c.transfer_year >= state.range[0] && c.transfer_year <= state.range[1];
  const alive = (p) => p.start <= state.range[1] && (p.end == null ? NOW : p.end) >= state.range[0];
  let litParties = new Set(), litAlive = new Set();

  function relight() {
    litParties = new Set(); litAlive = new Set();
    if (!state.range) return;
    for (const c of claims) if (inRange(c)) { litParties.add(c.heir_polity_id); if (c.source_type === 'polity') litParties.add(c.source_id); }
    for (const p of polities) if (alive(p)) litAlive.add(p.id);
  }

  // ── Layout: copied from public/graph.js place(); claim polities first, so no ink arrow crosses a star it does not join.
  function segDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy;
    const t = len ? clamp(((px - ax) * dx + (py - ay) * dy) / len, 0, 1) : 0;
    return Math.hypot(px - ax - t * dx, py - ay - t * dy);
  }
  const offsets = function* (step) { yield 0; for (let k = 1; ; k++) { yield k * step; yield -k * step; } };
  function place(W, H) {
    const pos = new Map(), segs = [];
    const CLAIM_GAP = 46, SEG_GAP = 26, STAR_GAP = 9, LANE = 34;
    const partners = (id) => drawn.filter((c) => touches(c, id)).map((c) => (c.heir_polity_id === id ? c.source_id : c.heir_polity_id));
    const inClaims = [...claimIds].map((id) => P.get(id)).sort((a, b) => a.start - b.start || a.id.localeCompare(b.id));
    for (const p of inClaims) {
      const x = Xc(p.start), mates = partners(p.id).filter((o) => pos.has(o));
      const base = mates.length ? mates.reduce((s, o) => s + pos.get(o).y, 0) / mates.length : 0;
      const own = new Set(partners(p.id));
      for (const off of offsets(LANE)) {
        const y = base + off;
        if ([...pos.values()].some((q) => Math.hypot(q.x - x, q.y - y) < CLAIM_GAP)) continue;
        if ([...pos].some(([qid, q]) => !own.has(qid) && Math.abs(q.y - y) < LANE * 0.6 && Math.abs(q.x - x) < 600)) continue;
        if (segs.some((s) => segDist(x, y, ...s) < SEG_GAP)) continue;
        if (mates.some((o) => { const m = pos.get(o); return [...pos].some(([qid, q]) => qid !== o && segDist(q.x, q.y, x, y, m.x, m.y) < SEG_GAP); })) continue;
        pos.set(p.id, { x, y });
        for (const o of mates) segs.push([pos.get(o).x, pos.get(o).y, x, y]);
        break;
      }
    }
    const claimPos = [...pos.values()];
    const cell = new Map(), key = (x) => Math.floor(x / 20);
    const hash = (s) => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return ((h >>> 0) % 1000) / 1000; };
    const rest = polities.filter((p) => !claimIds.has(p.id)).sort((a, b) => a.start - b.start || a.id.localeCompare(b.id));
    for (const p of rest) {
      const x = Xc(p.start), start = (hash(p.id) - 0.5) * 160;
      for (const off of offsets(3)) {
        const y = start + off;
        if (claimPos.some((q) => Math.hypot(q.x - x, q.y - y) < CLAIM_GAP * 0.5)) continue;
        if (segs.some((s) => segDist(x, y, ...s) < SEG_GAP * 0.5)) continue;
        let free = true;
        for (let k = key(x) - 1; free && k <= key(x) + 1; k++) for (const q of cell.get(k) || []) if (Math.hypot(q.x - x, q.y - y) < STAR_GAP) { free = false; break; }
        if (!free) continue;
        const q = { x, y };
        pos.set(p.id, q);
        if (!cell.has(key(x))) cell.set(key(x), []);
        cell.get(key(x)).push(q);
        break;
      }
    }
    let lo = Infinity, hi = -Infinity;
    for (const q of pos.values()) { lo = Math.min(lo, q.y); hi = Math.max(hi, q.y); }
    const want = (Xc(NOW) - Xc(-3000)) * (H / W) * 0.82, k = hi > lo ? Math.max(1, want / (hi - lo)) : 1;
    for (const q of pos.values()) q.y *= k;
    return pos;
  }

  // ── Graph and styles
  function build() {
    const el = $('graph');
    const pos = place(el.clientWidth || 1200, el.clientHeight || 700);
    G = new graphology.MultiDirectedGraph();
    for (const p of polities) {
      const q = pos.get(p.id);
      G.addNode('h:' + p.id, { kind: 'halo', pid: p.id, x: q.x, y: q.y });
      G.addNode(p.id, { kind: 'star', pid: p.id, x: q.x, y: q.y });
    }
    for (const c of drawn) {
      const base = { claim: c, forward: P.get(c.source_id).start <= P.get(c.heir_polity_id).start };
      G.addDirectedEdgeWithKey('cg:' + c.id, c.source_id, c.heir_polity_id, Object.assign({ kind: 'claimglow' }, base));
      G.addDirectedEdgeWithKey('c:' + c.id, c.source_id, c.heir_polity_id, Object.assign({ kind: 'claim' }, base));
    }
  }

  function nodeStyle(n) {
    const a = G.getNodeAttributes(n), id = a.pid, ink = claimIds.has(id), r = !!state.range;
    const party = r ? litParties.has(id) : ink;
    if (a.kind === 'halo') {
      if (!party) return { size: 0.1, color: 'rgba(0,0,0,0)', visibility: 'hidden', label: null };
      return { color: STAR.ink, size: 12, opacity: 0.16, zIndex: 1, label: null };
    }
    if (party) return { color: STAR.ink, size: 4.5, zIndex: 8, label: null };
    // Alive in the range wins over "has no claim in the range": a claim polity alive then is not drawn as dead.
    if (r && litAlive.has(id)) return { color: STAR.lit, size: ink ? 3.2 : 2.8, zIndex: ink ? 4 : 3, label: null };
    if (ink) return { color: STAR.ink, size: 3.5, opacity: 0.22, zIndex: 4, label: null };
    return { color: STAR.plain, size: 2.2, opacity: r ? 0.16 : 0.8, zIndex: 2, label: null };
  }

  function edgeStyle(k, head) {
    const a = G.getEdgeAttributes(k);
    if (a.kind === 'claim' || a.kind === 'claimglow') {
      const c = a.claim, pick = state.hoverClaim === c.id, dim = state.range && !inRange(c) && !pick;
      const col = MODE[c.transfer_mode] || '#ffffff';
      if (a.kind === 'claimglow') return { color: col, size: pick ? 24 : 18, opacity: dim ? 0.03 : 0.28, head: 'none', zIndex: 7 };
      return { color: col, size: pick ? 6 : 4, opacity: dim ? 0.16 : 1, head: a.forward ? head : 'none', zIndex: 9 };
    }
    if (a.kind === 'cand') {
      const both = state.range && litAlive.has(a.a) && litAlive.has(a.b);
      return { color: PENCIL, size: 0.6, opacity: state.range ? (both ? 0.2 : 0.03) : 0.14, head: 'none', zIndex: 0 };
    }
    return { visibility: 'hidden' };
  }

  function stage() {
    const R = Sigma.rendering, Pr = Sigma.primitives;
    const arrow = R.extremityArrow({ lengthRatio: 3.6, widthRatio: 3 });
    renderer = new Sigma(G, $('graph'), {
      primitives: { edges: Object.assign({}, Pr.DEFAULT_EDGE_PRIMITIVES, { extremities: [arrow], layers: [R.layerPlain()], defaultHead: 'none' }) },
      settings: {
        enableEdgeEvents: true, hideEdgesOnMove: false, stagePadding: 40, itemSizesReference: 'screen',
        minCameraRatio: 0.02, maxCameraRatio: 3, zoomToSizeRatioFunction: () => 1,
        renderLabels: false,
      },
      nodeReducer: (n) => nodeStyle(n),
      edgeReducer: (k) => edgeStyle(k, arrow.name),
    });
    window.__sigma = renderer;
    const el = $('graph');
    renderer.on('enterEdge', ({ edge }) => { const a = G.getEdgeAttributes(edge); if (a.claim) { el.style.cursor = 'pointer'; hover(a.claim.id); } });
    renderer.on('leaveEdge', () => { el.style.cursor = ''; hover(null); });
    renderer.on('afterRender', () => { drawHist(); drawNames(); drawMarks(); });
    window.addEventListener('resize', () => { drawHist(); drawNames(); drawMarks(); });
  }

  function hover(id) {
    if (state.hoverClaim === id) return;
    state.hoverClaim = id; renderer.refresh(); panel();
  }

  // ── Candidates, on request: one undirected pencil line per pair (the generator's from/to is ordering, not flow).
  async function toggleCandidates() {
    candidatesOn = !candidatesOn;
    $('cand').setAttribute('aria-pressed', String(candidatesOn));
    $('leg-cand').hidden = !candidatesOn;
    if (candidatesOn && !candidateRows) candidateRows = await j('/api/succession');
    G.forEachEdge((k, a) => { if (a.kind === 'cand') G.dropEdge(k); });
    if (candidatesOn) {
      const seen = new Set();
      for (const r of candidateRows) {
        if (!P.has(r.from) || !P.has(r.to) || r.from === r.to) continue;
        const k = r.from < r.to ? r.from + '|' + r.to : r.to + '|' + r.from;
        if (seen.has(k)) continue;
        seen.add(k);
        G.addDirectedEdgeWithKey('k:' + k, r.from, r.to, { kind: 'cand', a: r.from, b: r.to });
      }
    }
    renderer.refresh();
  }

  // ── Panel: key: value lines for the range and the claim under the pointer.
  function panel() {
    const box = $('panel'), lines = [];
    const kv = (k, v) => lines.push('<p><b>' + esc(k) + ':</b> ' + v + '</p>');
    if (state.range) {
      kv('range', yearText(state.range[0]) + ' – ' + yearText(state.range[1]));
      kv('claims', claims.filter(inRange).length + ' of ' + claims.length);
      kv('polities alive', String(litAlive.size));
    }
    const c = claims.find((x) => x.id === state.hoverClaim);
    if (c) {
      kv('claim', esc(c.source_name || c.source_id) + ' → ' + esc(c.heir_name || c.heir_polity_id));
      kv('year', Number.isInteger(c.transfer_year) ? yearText(c.transfer_year) : '—');
      kv('mode', '<span style="color:' + (MODE[c.transfer_mode] || '#fff') + '">' + esc(MODE_WORD[c.transfer_mode] || c.transfer_mode) + '</span>');
    }
    box.innerHTML = lines.join('');
    box.hidden = !lines.length;
    if (renderer) drawNames();
  }


  // ── Names of the lit claim polities, in an SVG over the canvas; a name never covers another name, a lit star, the legend or the panel.
  const mctx = document.createElement('canvas').getContext('2d');
  function drawNames() {
    const svg = $('names'), box = svg.getBoundingClientRect(), W = box.width, H = box.height;
    if (!W || !renderer) return;
    svg.innerHTML = '';
    const ids = [...(state.range ? litParties : claimIds)].filter((id) => G.hasNode(id));
    const vp = (id) => { const a = G.getNodeAttributes(id); return renderer.graphToViewport({ x: a.x, y: a.y }); };
    const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    const placed = ['legend', 'panel'].map($).filter((n) => !n.hidden && n.offsetWidth)
      .map((n) => { const r = n.getBoundingClientRect(); return { x: r.left - box.left - 4, y: r.top - box.top - 4, w: r.width + 8, h: r.height + 8 }; });
    const stars = ids.map((id) => { const p = vp(id); return { id, x: p.x - 6, y: p.y - 6, w: 12, h: 12 }; });
    const size = W < 600 ? 12 : 13;
    mctx.font = '500 ' + size + 'px ' + FONT;
    for (const id of ids.sort((a, b) => P.get(a).start - P.get(b).start)) {
      const p = vp(id), name = P.get(id).name, w = mctx.measureText(name).width;
      if (p.x < -40 || p.x > W + 40 || p.y < 0 || p.y > H) continue;
      const spots = [[p.x + 8, p.y + 4], [p.x - 8 - w, p.y + 4], [p.x - w / 2, p.y - 9], [p.x - w / 2, p.y + 8 + size]];
      let best = null;
      for (const [x, y] of spots) {
        const b = { x, y: y - size + 2, w, h: size };
        if (b.x < 2 || b.x + b.w > W - 2 || b.y < 2 || b.y + b.h > H - 2) continue;
        if (placed.some((q) => hit(q, b)) || stars.some((s) => s.id !== id && hit(s, b))) continue;
        best = { x, y, b }; break;
      }
      if (!best) continue;
      placed.push(best.b);
      const t = document.createElementNS(NS, 'text');
      const attrs = { x: best.x, y: best.y, 'font-family': FONT, 'font-size': size, 'font-weight': 500, fill: '#dfe6f3', stroke: 'rgba(7,10,16,.88)', 'stroke-width': 3, 'paint-order': 'stroke' };
      for (const k in attrs) t.setAttribute(k, attrs[k]);
      t.textContent = name; svg.appendChild(t);
    }
  }


  // ── Transfer-year marks (as public/graph.js draws for the claim in hand): a lit claim's year gets a dashed line
  // up the chart, so an arrow that stands left of the brushed years is still tied to its year.
  const markedClaims = () => drawn.filter((c) => Number.isInteger(c.transfer_year) && (inRange(c) || c.id === state.hoverClaim));
  function drawMarks() {
    const svg = $('marks'), W = svg.clientWidth, H = svg.clientHeight;
    if (!W || !renderer) return;
    svg.innerHTML = '';
    for (const c of markedClaims()) {
      const px = toPx(c.transfer_year);
      if (px < 0 || px > W) continue;
      const e = document.createElementNS(NS, 'line');
      const attrs = { x1: px, x2: px, y1: 0, y2: H, stroke: MODE[c.transfer_mode] || '#ffffff', 'stroke-dasharray': '3 4', opacity: c.id === state.hoverClaim ? 0.7 : 0.45 };
      for (const k in attrs) e.setAttribute(k, attrs[k]);
      svg.appendChild(e);
    }
  }

  // ── Histogram strip: follows the graph camera, so a year sits under the same x as on the chart.
  const toPx = (y) => renderer.graphToViewport({ x: Xc(y), y: 0 }).x;
  const toYear = (px) => Math.round(invXc(renderer.viewportToGraph({ x: px, y: 0 }).x));
  const GAP = 2;

  function binStep() {
    const pxPerYear = (toPx(1500) - toPx(1000)) / 500;
    for (const s of [1, 5, 10, 25, 50, 100, 250]) if (s * pxPerYear >= 9) return s;
    return 500;
  }

  function drawHist() {
    const svg = $('hist'), W = svg.clientWidth, H = svg.clientHeight;
    if (!W || !renderer) return;
    svg.innerHTML = '';
    const el = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); svg.appendChild(e); return e; };
    const base = H - 22;
    // Year axis, steps chosen by spacing, as /graph.html does.
    const lo = invXc(renderer.viewportToGraph({ x: 0, y: 0 }).x), hi = invXc(renderer.viewportToGraph({ x: W, y: 0 }).x);
    const ticks = [];
    for (const step of [1000, 500, 250, 100, 50, 25, 10, 5]) {
      for (let y = Math.ceil(Math.max(lo, -3000) / step) * step; y <= Math.min(hi, NOW); y += step) {
        if (y === 0) continue;
        const px = toPx(y);
        if (px < 0 || px > W) continue;
        if (ticks.every((t) => t.y !== y && Math.abs(t.px - px) >= (W < 600 ? 56 : 70))) ticks.push({ y, px });
      }
    }
    el('line', { x1: 0, x2: W, y1: base + 0.5, y2: base + 0.5, stroke: '#2a3547' });
    for (const t of ticks) {
      el('line', { x1: t.px, x2: t.px, y1: base, y2: base + 4, stroke: '#3b4a66' });
      const label = yearText(t.y);
      el('text', { x: clamp(t.px + 3, 2, W - 7 * label.length - 2), y: base + 16, 'font-size': 12, fill: '#8a96ab' }).textContent = label;
    }
    // Transfer-year ticks for the lit claims, under the baseline, in the claim's colour (as on /graph.html's axis).
    for (const c of markedClaims()) {
      const px = toPx(c.transfer_year);
      if (px >= 0 && px <= W) el('line', { x1: px, x2: px, y1: base, y2: base + 7, stroke: MODE[c.transfer_mode] || '#ffffff', 'stroke-width': c.id === state.hoverClaim ? 3 : 2 });
    }
    // Brush band, under the blocks.
    if (state.range) {
      const x0 = toPx(state.range[0]), x1 = toPx(state.range[1] + 1);
      el('rect', { x: x0, y: 4, width: Math.max(2, x1 - x0), height: base - 4, fill: 'rgba(228,235,248,.08)', stroke: 'rgba(228,235,248,.45)', 'stroke-width': 1 });
    } else {
      el('text', { x: 12, y: 18, 'font-size': 12, fill: '#5d6b84' }).textContent = 'drag a year range';
    }
    // One block per decided claim, stacked in its bin by transfer mode.
    const step = binStep(), bins = new Map();
    for (const c of claims) {
      if (!Number.isInteger(c.transfer_year)) continue;
      const b = Math.floor(c.transfer_year / step) * step;
      if (!bins.has(b)) bins.set(b, []);
      bins.get(b).push(c);
    }
    const tallest = Math.max(1, ...[...bins.values()].map((l) => l.length));
    const BLOCK = Math.min(11, (base - 8) / tallest - GAP);
    for (const [b, list] of bins) {
      const x0 = toPx(b), x1 = toPx(b + step);
      if (x1 < 0 || x0 > W) continue;
      const thin = x1 - x0 - 1 < 3, w = thin ? 3 : x1 - x0 - 1, x = thin ? (x0 + x1) / 2 - 1.5 : x0 + 0.5;
      list.sort((p, q) => MODES.indexOf(p.transfer_mode) - MODES.indexOf(q.transfer_mode) || p.transfer_year - q.transfer_year);
      list.forEach((c, i) => {
        const dim = state.range && !inRange(c), pick = state.hoverClaim === c.id;
        el('rect', { x, y: base - (i + 1) * (BLOCK + GAP), width: w, height: BLOCK, rx: 1.5, fill: MODE[c.transfer_mode] || '#fff', opacity: dim ? 0.2 : 1, stroke: pick ? '#ffffff' : 'none', 'stroke-width': 1.5, 'data-claim': c.id });
      });
    }
  }

  // ── Brush: pointer drag on the strip sets [from, to]; a click without drag, or Escape, clears it.
  function setRange(r) {
    state.range = r ? [Math.min(r[0], r[1]), Math.max(r[0], r[1])] : null;
    relight(); renderer.refresh(); panel();
    const u = new URL(location.href);
    if (state.range) { u.searchParams.set('from', state.range[0]); u.searchParams.set('to', state.range[1]); } else { u.searchParams.delete('from'); u.searchParams.delete('to'); }
    history.replaceState(null, '', u);
  }

  function brush() {
    const svg = $('hist');
    const xOf = (e) => e.clientX - svg.getBoundingClientRect().left;
    svg.addEventListener('pointerdown', (e) => {
      svg.setPointerCapture(e.pointerId);
      state.drag = { x0: xOf(e), y0: toYear(xOf(e)), moved: false };
    });
    svg.addEventListener('pointermove', (e) => {
      if (!state.drag) { hover((e.target.getAttribute && e.target.getAttribute('data-claim')) || null); return; }
      if (!state.drag.moved && Math.abs(xOf(e) - state.drag.x0) < 4) return;
      state.drag.moved = true;
      setRange([state.drag.y0, toYear(xOf(e))]);
    });
    svg.addEventListener('pointerup', () => { if (state.drag && !state.drag.moved) setRange(null); state.drag = null; });
    svg.addEventListener('pointercancel', () => { state.drag = null; });
    svg.addEventListener('pointerleave', () => { if (!state.drag) hover(null); });
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape') setRange(null); });
  }

  Promise.all([j('/api/polity'), j('/api/claim')]).then(([ps, cs]) => {
    polities = ps; P = new Map(ps.map((p) => [p.id, p]));
    claims = cs.filter((c) => P.has(c.heir_polity_id));
    drawn = claims.filter((c) => c.source_type === 'polity' && P.has(c.source_id));
    for (const c of drawn) { claimIds.add(c.source_id); claimIds.add(c.heir_polity_id); }
    build(); stage(); brush();
    $('cand').addEventListener('click', toggleCandidates);
    const q = new URLSearchParams(location.search), f = parseInt(q.get('from'), 10), t = parseInt(q.get('to'), 10);
    if (Number.isInteger(f) && Number.isInteger(t)) setRange([f, t]); else panel();
    drawHist();
  }).catch((e) => { console.error(e); document.body.insertAdjacentHTML('beforeend', '<p style="position:absolute;top:50px;left:12px;color:#f66">' + esc(e.message) + '</p>'); });
})();
