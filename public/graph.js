/**
 * /graph.html: the one succession graph, drawn as a dark star chart with sigma 4 + graphology.
 * Every polity is a star at its start year; x is time and runs left to right, y only keeps stars apart.
 * Decided claims (/api/claim) are glowing arrows, source → heir, coloured by transfer mode.
 * Computed candidates are added only on request, as faint undirected pencil lines; they never take the claim glyph.
 * A click on a star chooses it and dims all but its 1–2 step decided-claim neighbourhood; with candidates on, its own
 * candidate pairs also stay lit. The page does not navigate.
 * A strip under the chart counts decided claims by transfer year (#114); dragging a year range on it lights the claims
 * whose transfer year is in it, the polities they join and the polities alive then, and dims the rest. Nothing moves.
 * URL: ?id=<polity> chooses a polity; &evidence=chosen|all adds candidates. Reads only /api/* routes (api.md).
 */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const {
    MODE, MODE_WORD, FONT, PHONE, NOW, clamp, yearText, spanText, kv, svgEl, textWidth,
    CLOSE_BUTTON: closeBtn, timeX: Xc, timeYear: invXc,
  } = SuccessionKit;
  const STAR = { chosen: '#ffe3a1', ink: '#e4ebf8', near: '#a9b6cf', plain: '#6c7d9f' };
  const CLAIM_WORD = { handover: 'claim handed over', seizure: 'claim by force', assertion: 'claim declared' };
  const PENCIL = { line: '#4b5b78', near: '#8a99b6', pick: '#c9d4e8' };

  const url = readUrlState();
  let chosenId = url.id;
  let evidence = ['chosen', 'all'].includes(url.evidence) ? url.evidence : 'none';
  let notice = '';
  let standing = '';                  // what the data stops the page from drawing; shown on every view

  const status = $('graph-status'), panel = $('panel'), choice = $('polity-choice');
  const link = (id, name) => `<a href="/polity/?id=${encodeURIComponent(id)}">${esc(name)}</a>`;

  let polities = [], P = new Map(), claims = [], drawn = [], claimsById = new Map(), claimIds = new Set(), decidedIds = new Set();
  let allCandidates = null;           // /api/succession, fetched only for evidence=all
  let pairs = new Map();              // candidate pairs drawn now: key → {a, b, rows}
  let open = new Set();               // polities in a drawn candidate pair with no decided claim: open questions, all alike
  let legendItems = [];               // [colour, legend class, word] triples the legend was last drawn from; the PNG key repeats them
  let G, renderer;
  // hoverFrom: what set hoverClaim ('edge' or 'hist'), so sigma's late leave event never clears a strip block's card.
  const state = { hover: null, hoverClaim: null, hoverFrom: null, pairLit: null, claim: null, pair: null, range: null, drag: null };

  const say = text => { status.textContent = text; };
  const pairKey = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);
  const touches = (c, id) => c.heir_polity_id === id || c.source_id === id;
  /** The claim's `mechanism`, the one word the hover card and the claim panel both give as "because". */
  // A brushed range [from, to] (#114): claims whose transfer year is in it, the polities they join, the polities alive in it.
  const inRange = c => !!state.range && Number.isInteger(c.transfer_year) && c.transfer_year >= state.range[0] && c.transfer_year <= state.range[1];
  const alive = p => p.start <= state.range[1] && (p.end == null ? NOW : p.end) >= state.range[0];
  let litParties = new Set(), litAlive = new Set();
  function relight() {
    litParties = new Set(); litAlive = new Set();
    if (!state.range) return;
    for (const c of drawn) if (inRange(c)) { litParties.add(c.heir_polity_id); litParties.add(c.source_id); }
    for (const p of polities) if (alive(p)) litAlive.add(p.id);
  }
  /** A claim dimmed by the chosen polity's neighbourhood or by the brushed range; a picked claim never is. */
  /** The range in at most 2 words, so "outside" plus it fits the key's 3: "1821–2026", "500 BCE–1200", "500–200 BCE". */
  const rangeWords = ([a, b]) => (b < 0 ? `${-a}–${-b} BCE` : `${yearText(a)}–${yearText(b)}`);
  const DIM = 0.35;                   // a dimmed claim's opacity, and the key's dimmed item
  const dimClaim = (c, pick) => !pick && ((around && !around.claims.has(c.id)) || (state.range && !inRange(c)));
  const becauseText = c => (c.mechanism ? humanize(c.mechanism).toLowerCase() : 'not recorded');

  /**
   * Several decided claims on one pair are drawn as parallel arcs, ordered by transfer year then id (an order, not a rank).
   * The bend is set on one side of the pair whichever way each claim runs, so two claims never cross. A lone claim is straight.
   */
  const ARC = 0.18;
  function bendOf(list) {
    const groups = new Map(), out = new Map();
    for (const c of list) { const k = pairKey(c.source_id, c.heir_polity_id); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(c); }
    for (const g of groups.values()) {
      g.sort((a, b) => (a.transfer_year ?? Infinity) - (b.transfer_year ?? Infinity) || a.id.localeCompare(b.id));
      g.forEach((c, i) => { const v = (i - (g.length - 1) / 2) * ARC; out.set(c.id, c.source_id < c.heir_polity_id ? v : -v); });
    }
    return out;
  }

  // ── Layout ─────────────────────────────────────────────────────────────────

  /** Distance from point p to segment ab. */
  function segDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy;
    const t = len ? clamp(((px - ax) * dx + (py - ay) * dy) / len, 0, 1) : 0;
    return Math.hypot(px - ax - t * dx, py - ay - t * dy);
  }
  const offsets = function* (step) { yield 0; for (let k = 1; ; k++) { yield k * step; yield -k * step; } };

  /**
   * The claim polities by the original greedy pass: each in claim order of start year, next to the partners already placed,
   * at the nearest height where no ink arrow passes over a polity it does not join and no unrelated claim shares its level.
   */
  function greedyRows(CLAIM_GAP, SEG_GAP, LANE) {
    const pos = new Map();
    const partners = id => drawn.filter(c => touches(c, id)).map(c => (c.heir_polity_id === id ? c.source_id : c.heir_polity_id));
    const segs = [];
    const inClaims = [...claimIds].map(id => P.get(id)).sort((a, b) => a.start - b.start || a.id.localeCompare(b.id));
    for (const p of inClaims) {
      const x = Xc(p.start), mates = partners(p.id).filter(o => pos.has(o));
      const base = mates.length ? mates.reduce((s, o) => s + pos.get(o).y, 0) / mates.length : 0;
      const own = new Set(partners(p.id));
      for (const off of offsets(LANE)) {
        const y = base + off;
        const nearStar = [...pos.values()].some(q => Math.hypot(q.x - x, q.y - y) < CLAIM_GAP);
        // Two unrelated claims on one level would read as one chain; only a claim's own parties share a level.
        const sameLevel = [...pos].some(([qid, q]) => !own.has(qid) && Math.abs(q.y - y) < LANE * 0.6 && Math.abs(q.x - x) < 600);
        if (sameLevel) continue;
        const onSeg = segs.some(s => segDist(x, y, ...s) < SEG_GAP);
        const crosses = mates.some(o => { const m = pos.get(o); return [...pos].some(([qid, q]) => qid !== o && segDist(q.x, q.y, x, y, m.x, m.y) < SEG_GAP); });
        if (nearStar || onSeg || crosses) continue;
        pos.set(p.id, { x, y });
        for (const o of mates) segs.push([pos.get(o).x, pos.get(o).y, x, y]);
        break;
      }
    }
    return pos;
  }

  /**
   * The claim polities by RowOrder (api.md 2.12, #122): dagre orders the rows of each connected group of claims with x
   * fixed at the start year; the groups are stacked in bands, the group with the earliest start on top (sigma's y runs up),
   * so no arrow of one group meets another group's. A row is an order that crosses fewer arrows, never a rank.
   */
  function rowOrderRows(ROW) {
    const pos = new Map();
    if (!self.RowOrder) return pos;
    const edges = drawn.map(c => ({ source: c.source_id, target: c.heir_polity_id }));
    const group = new Map();
    const find = id => { while (group.get(id) !== id) id = group.get(id); return id; };
    for (const id of claimIds) group.set(id, id);
    for (const e of edges) group.set(find(e.source), find(e.target));
    const groups = new Map();
    for (const id of claimIds) { const r = find(id); if (!groups.has(r)) groups.set(r, []); groups.get(r).push(P.get(id)); }
    const first = g => Math.min(...g.map(p => p.start));
    const order = [...groups.values()].sort((a, b) => first(a) - first(b) || a[0].id.localeCompare(b[0].id));
    let top = 0;
    for (const g of order) {
      const ids = new Set(g.map(p => p.id));
      const rows = RowOrder.layout(g.map(p => ({ id: p.id, x: p.start })), edges.filter(e => ids.has(e.source)));
      let deep = 0;
      for (const p of g) { const r = rows.get(p.id); deep = Math.max(deep, r); pos.set(p.id, { x: Xc(p.start), y: -(top + r) * ROW }); }
      top += deep + 1.5;
    }
    // Centre the bands on 0, where the other stars gather.
    const mid = (top - 1.5) * ROW / 2;
    for (const q of pos.values()) q.y += mid;
    return pos;
  }

  /** Straight-line crossings among the drawn claim arrows for one placement (RowOrder.crossings), or null without RowOrder. */
  const claimCrossings = pos => (self.RowOrder ? RowOrder.crossings(drawn.map(c => ({ source: c.source_id, target: c.heir_polity_id })), pos) : null);
  /** Claim arrows that pass within `gap` of a claim polity they do not join, the greedy pass's own rule. */
  const passOvers = (pos, gap) => drawn.reduce((n, c) => {
    const a = pos.get(c.source_id), b = pos.get(c.heir_polity_id);
    if (!a || !b) return n;
    for (const [id, q] of pos) if (!touches(c, id) && segDist(q.x, q.y, a.x, a.y, b.x, b.y) < gap) n++;
    return n;
  }, 0);

  /**
   * x is the start year. y carries no meaning. The claim polities take the RowOrder rows only when they cross fewer claim
   * arrows than the greedy rows and pass over no more claim polities (an arrow over a star reads as joining it);
   * otherwise the greedy rows. Every other star is then set at the nearest free height.
   * #graph keeps the counts, greedy then RowOrder, as data-crossings and data-passovers, the one kept as data-layout,
   * and the time both took as data-layout-ms.
   */
  function place(W, H) {
    const CLAIM_GAP = 46, SEG_GAP = 26, STAR_GAP = 9, LANE = 34, ROW = 80;
    const t0 = performance.now();
    const greedy = greedyRows(CLAIM_GAP, SEG_GAP, LANE), ordered = rowOrderRows(ROW);
    const was = claimCrossings(greedy), now = ordered.size === claimIds.size ? claimCrossings(ordered) : null;
    const overWas = passOvers(greedy, SEG_GAP), overNow = passOvers(ordered, SEG_GAP);
    const useOrder = now != null && was != null && now < was && overNow <= overWas;
    const pos = useOrder ? ordered : greedy;
    Object.assign($('graph').dataset, {
      crossings: `${was} ${now}`, passovers: `${overWas} ${overNow}`, layout: useOrder ? 'roworder' : 'greedy',
      layoutMs: Math.round(performance.now() - t0),
    });
    const segs = drawn.filter(c => pos.has(c.source_id) && pos.has(c.heir_polity_id))
      .map(c => { const a = pos.get(c.source_id), b = pos.get(c.heir_polity_id); return [a.x, a.y, b.x, b.y]; });
    const claimPos = [...pos.values()];
    const cell = new Map(), key = x => Math.floor(x / 20);
    const rest = polities.filter(p => !claimIds.has(p.id)).sort((a, b) => a.start - b.start || a.id.localeCompare(b.id));
    // The other stars start from a height hashed from the id, so the dust does not line up into rows.
    const hash = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return ((h >>> 0) % 1000) / 1000; };
    for (const p of rest) {
      const x = Xc(p.start), start = (hash(p.id) - 0.5) * 160;
      for (const off of offsets(3)) {
        const y = start + off;
        if (claimPos.some(q => Math.hypot(q.x - x, q.y - y) < CLAIM_GAP * 0.5)) continue;
        if (segs.some(s => segDist(x, y, ...s) < SEG_GAP * 0.5)) continue;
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
    // Stretch the height to the stage's shape; stretching only widens gaps.
    let lo = Infinity, hi = -Infinity;
    for (const q of pos.values()) { lo = Math.min(lo, q.y); hi = Math.max(hi, q.y); }
    const want = (Xc(NOW) - Xc(-3000)) * (H / W) * 0.82, k = hi > lo ? Math.max(1, want / (hi - lo)) : 1;
    for (const q of pos.values()) q.y *= k;
    return pos;
  }

  // ── Graph ──────────────────────────────────────────────────────────────────

  /** Places every star once, from polities and decided claims only; candidates never enter the layout, so toggling them moves nothing. */
  function build() {
    const { clientWidth: W, clientHeight: H } = $('graph');
    const pos = place(W || 1200, H || 700);
    G = new graphology.MultiDirectedGraph();
    for (const p of polities) {
      const q = pos.get(p.id);
      G.addNode('h:' + p.id, { kind: 'halo', pid: p.id, x: q.x, y: q.y });
      G.addNode(p.id, { kind: 'star', pid: p.id, x: q.x, y: q.y });
    }
    const bend = bendOf(drawn);
    for (const c of drawn) {
      const base = { claim: c, forward: P.get(c.source_id).start <= P.get(c.heir_polity_id).start, curvature: bend.get(c.id) || 0 };
      G.addDirectedEdgeWithKey('cg:' + c.id, c.source_id, c.heir_polity_id, { ...base, kind: 'claimglow' });
      G.addDirectedEdgeWithKey('c:' + c.id, c.source_id, c.heir_polity_id, { ...base, kind: 'claim' });
    }
  }

  /** Replaces the candidate lines. One undirected line per pair; the generator's from/to is ordering, not flow. */
  function setCandidates(rows) {
    G.forEachEdge((k, a) => { if (a.kind === 'cand') G.dropEdge(k); });
    pairs = new Map();
    for (const r of rows) {
      if (!P.has(r.a) || !P.has(r.b) || r.a === r.b) continue;
      const k = pairKey(r.a, r.b);
      if (!pairs.has(k)) pairs.set(k, { a: r.a, b: r.b, rows: [] });
      pairs.get(k).rows.push(r.row);
    }
    for (const [k, pr] of pairs) G.addDirectedEdgeWithKey('k:' + k, pr.a, pr.b, { kind: 'cand', pair: k });
    // Only under `chosen`: under `all` nearly every polity has candidates and no claim, and the ring would mark them all.
    open = evidence === 'chosen' ? new Set([...pairs.values()].flatMap(pr => [pr.a, pr.b]).filter(id => !decidedIds.has(id))) : new Set();
  }

  const neighbours = () => {
    if (evidence !== 'chosen' || !chosenId) return new Set();
    return new Set([...pairs.values()].map(pr => (pr.a === chosenId ? pr.b : pr.a)));
  };

  /**
   * What stays lit around the chosen polity: it, its decided-claim neighbours one and two steps out and the claims between
   * them; with candidates on, also its own candidate pairs and their other ends (one step only). Everything else is dimmed.
   * null when no polity is chosen. Steps follow claims either way; they rank nothing.
   */
  function aroundChosen() {
    if (!chosenId) return null;
    const stars = new Set([chosenId]), claimsLit = new Set(), lit = new Set();
    let edge = [chosenId];
    for (let step = 0; step < 2; step++) {
      const next = [];
      for (const c of drawn) {
        if (!edge.some(id => touches(c, id))) continue;
        claimsLit.add(c.id);
        for (const id of [c.source_id, c.heir_polity_id]) if (!stars.has(id)) { stars.add(id); next.push(id); }
      }
      edge = next;
    }
    if (evidence !== 'none') for (const [k, pr] of pairs) if (pr.a === chosenId || pr.b === chosenId) { lit.add(k); stars.add(pr.a); stars.add(pr.b); }
    return { stars, claims: claimsLit, pairs: lit };
  }
  let around = null;
  // Under a range, a star neither joined by a claim in it nor alive in it is dimmed; the chosen star never is.
  const rangeOut = id => !!state.range && id !== chosenId && !litParties.has(id) && !litAlive.has(id);
  const dimStar = id => id !== state.hover && ((around && !around.stars.has(id)) || rangeOut(id));

  function nodeStyle(a, near) {
    const id = a.pid, chosen = id === chosenId, on = id === state.hover, dim = dimStar(id);
    // A claim polity alive in the range but joined by no claim in it is drawn lit, not as ink.
    const ink = claimIds.has(id) && !(state.range && !litParties.has(id) && !dim), quiet = claimIds.has(id) && !ink;
    if (a.kind === 'halo') {
      if (!chosen && !ink) return { x: a.x, y: a.y, size: 0.1, color: 'rgba(0,0,0,0)', visibility: 'hidden' };
      return { x: a.x, y: a.y, color: chosen ? STAR.chosen : STAR.ink, size: chosen ? 18 : 12, opacity: chosen ? 0.24 : dim ? 0.04 : 0.14, zIndex: 1 };
    }
    if (chosen) return { x: a.x, y: a.y, color: on ? '#ffffff' : STAR.chosen, size: 7, zIndex: 10 };
    if (dim) return { x: a.x, y: a.y, color: ink ? STAR.ink : STAR.plain, size: ink ? 3.5 : 2, opacity: ink ? 0.35 : 0.3, zIndex: ink ? 4 : 2 };
    if (ink) return { x: a.x, y: a.y, color: on ? '#ffffff' : STAR.ink, size: on ? 6 : 4.5, zIndex: 8 };
    if (near.has(id) || quiet) return { x: a.x, y: a.y, color: on ? '#ffffff' : STAR.near, size: on ? 4.5 : 3.2, zIndex: 6 };
    return { x: a.x, y: a.y, color: on ? '#ffffff' : STAR.plain, size: on ? 4 : 2.2, opacity: on ? 1 : 0.8, zIndex: 2 };
  }

  function edgeStyle(a, head) {
    if (a.kind === 'claim' || a.kind === 'claimglow') {
      const c = a.claim, pick = state.claim === c.id || state.hoverClaim === c.id;
      const dim = dimClaim(c, pick);
      const path = a.curvature ? { path: 'curved', curvature: a.curvature } : { path: 'straight' };
      if (a.kind === 'claimglow') return { ...path, color: MODE[c.transfer_mode] || '#ffffff', size: pick ? 24 : 18, opacity: dim ? 0.06 : 0.28, head: 'none', zIndex: 7 };
      return { ...path, color: MODE[c.transfer_mode] || '#ffffff', size: pick ? 6 : 4, opacity: dim ? DIM : 1, head: a.forward ? head : 'none', zIndex: 9 };
    }
    if (a.kind === 'cand') {
      const pr = pairs.get(a.pair), pick = state.pair === a.pair || state.pairLit === a.pair;
      const lit = state.hover && (pr.a === state.hover || pr.b === state.hover);
      if (pick) return { color: PENCIL.pick, size: 1.8, opacity: 1, head: 'none', zIndex: 5 };
      const rangeCut = state.range && !(litAlive.has(pr.a) && litAlive.has(pr.b));
      if (((around && !around.pairs.has(a.pair)) || rangeCut) && !lit) return { color: PENCIL.line, size: 0.6, opacity: 0.05, head: 'none', zIndex: 0 };
      if (lit || evidence === 'chosen') return { color: PENCIL.near, size: 1, opacity: lit ? 0.95 : 0.7, head: 'none', zIndex: 3 };
      return { color: PENCIL.line, size: 0.6, opacity: state.hover ? 0.08 : 0.2, head: 'none', zIndex: 0 };
    }
    return { visibility: 'hidden' };
  }

  function stage() {
    const R = Sigma.rendering, Pr = Sigma.primitives;
    const arrow = R.extremityArrow({ lengthRatio: 3.6, widthRatio: 3 });
    // sigma's own parallel spread would also split a claim from its glow; the bend is set per claim instead (bendOf).
    const curved = R.pathCurved(); delete curved.spread;
    let near = neighbours();
    renderer = new Sigma(G, $('graph'), {
      primitives: { edges: Object.assign({}, Pr.DEFAULT_EDGE_PRIMITIVES, { paths: [...Pr.DEFAULT_EDGE_PRIMITIVES.paths, curved], extremities: [arrow], layers: [R.layerPlain()], defaultHead: 'none' }) },
      styles: {
        nodes: { x: { attribute: 'x' }, y: { attribute: 'y' }, size: { attribute: 'size', defaultValue: 2 }, color: { attribute: 'color' }, opacity: { attribute: 'opacity', defaultValue: 1 }, zIndex: { attribute: 'zIndex', defaultValue: 0 }, visibility: { attribute: 'visibility', defaultValue: 'visible' }, labelVisibility: 'hidden' },
        edges: { size: { attribute: 'size', defaultValue: 1 }, color: { attribute: 'color' }, opacity: { attribute: 'opacity', defaultValue: 1 }, head: { attribute: 'head', defaultValue: 'none' }, zIndex: { attribute: 'zIndex', defaultValue: 0 }, visibility: { attribute: 'visibility', defaultValue: 'visible' } },
      },
      settings: {
        enableEdgeEvents: true, hideEdgesOnMove: false, renderLabels: false, stagePadding: 40, itemSizesReference: 'screen',
        minCameraRatio: 0.02, maxCameraRatio: 3, zoomToSizeRatioFunction: () => 1,
      },
      nodeReducer: n => nodeStyle(G.getNodeAttributes(n), near),
      edgeReducer: k => edgeStyle(G.getEdgeAttributes(k), arrow.name),
    });
    // sigma measures its container once, before the header, legend and zoom group settle; follow every later size change (#140).
    new ResizeObserver(() => { renderer.resize(); renderer.refresh(); }).observe($('graph'));
    renderer.restyle = () => { near = neighbours(); around = aroundChosen(); renderer.refresh(); };
    renderer.near = () => near;

    const el = $('graph');
    const over = e => {
      const a = e.node ? G.getNodeAttributes(e.node) : G.getEdgeAttributes(e.edge);
      el.style.cursor = 'pointer';
      if (a.pid) { state.hover = a.pid; renderer.refresh(); } else if (a.claim) { state.hoverClaim = a.claim.id; state.hoverFrom = 'edge'; renderCard(a.claim); renderer.refresh(); }
    };
    const out = () => {
      el.style.cursor = '';
      const mine = state.hoverFrom !== 'hist';
      if (mine) renderCard(null);
      if (state.hover || (mine && state.hoverClaim)) { state.hover = null; if (mine) { state.hoverClaim = null; state.hoverFrom = null; } renderer.refresh(); }
    };
    renderer.on('enterNode', over); renderer.on('leaveNode', out);
    renderer.on('enterEdge', over); renderer.on('leaveEdge', out);
    renderer.on('clickNode', ({ node }) => { const id = G.getNodeAttribute(node, 'pid'); choice.value = P.get(id).name; choose(id, false); });
    renderer.on('clickEdge', ({ edge }) => {
      const a = G.getEdgeAttributes(edge);
      if (a.claim) return openClaim(a.claim);
      else if (a.pair) openPair(a.pair);
      renderer.refresh();
    });
    renderer.on('clickStage', closePanel);
    overlay();
  }

  // ── Overlay: year grid, axis, names ────────────────────────────────────────

  function overlay() {
    const grid = $('grid'), over = $('overlay'), axis = $('axis');
    const el = svgEl, tw = textWidth;
    const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    const vp = (x, y) => renderer.graphToViewport({ x, y });

    function years(W) {
      const lo = invXc(renderer.viewportToGraph({ x: 0, y: 0 }).x), hi = invXc(renderer.viewportToGraph({ x: W, y: 0 }).x);
      const out = [];
      for (const step of [1000, 500, 250, 100, 50, 25, 10, 5]) {
        for (let y = Math.ceil(Math.max(lo, -3000) / step) * step; y <= Math.min(hi, NOW); y += step) {
          if (y === 0) continue;
          const px = vp(Xc(y), 0).x;
          if (px < -2 || px > W + 2) continue;
          if (out.every(c => c.y !== y && Math.abs(c.px - px) >= 70)) out.push({ y, px, step });
        }
      }
      return out;
    }

    function draw() {
      const box = over.getBoundingClientRect(), W = box.width, H = box.height;
      if (!W || !H) return;
      grid.innerHTML = ''; over.innerHTML = ''; axis.innerHTML = '';
      // Inset at the right edge, so the last year is never cut; an inset label that would meet its left neighbour is dropped.
      const ys = years(W).map(c => { const label = yearText(c.y), w = tw(label, 12); return { ...c, label, w, x: Math.max(2, Math.min(c.px + 4, W - 4 - w)) }; });
      let edge = -Infinity;
      for (const c of [...ys].sort((p, q) => p.x - q.x)) { c.show = c.x >= edge + 4; if (c.show) edge = c.x + c.w; }
      for (const c of ys) {
        el('line', { x1: c.px, x2: c.px, y1: 0, y2: H, stroke: c.step >= 1000 ? 'rgba(143,170,220,.16)' : 'rgba(143,170,220,.07)' }, grid);
        if (c.show) el('text', { x: c.x, y: 15, 'font-family': FONT, 'font-size': 12, fill: '#8a96ab' }, axis).textContent = c.label;
      }
      // An open question: a polity in a drawn candidate pair and in no decided claim. One pencil ring, the same for every such polity,
      // set behind the stars; it ranks nothing and comes only with the candidates.
      const RING = 10, ringOpacity = 0.7;
      for (const id of open) {
        const a = G.getNodeAttributes(id), p = vp(a.x, a.y);
        if (p.x < -RING || p.x > W + RING || p.y < -RING || p.y > H + RING) continue;
        el('circle', { cx: p.x, cy: p.y, r: RING, fill: 'none', stroke: PENCIL.near, 'stroke-width': 1, 'stroke-dasharray': '2 2', opacity: dimStar(id) ? 0.15 : ringOpacity }, grid);
      }
      // Stars stand at start years; each claim's transfer year is its own tick on the axis, in the claim's colour.
      // Under a brushed range only the claims in it keep a tick, with a dashed line up the chart that ties an arrow to its year.
      const lit = state.claim || state.hoverClaim;
      for (const c of drawn) {
        if (!Number.isInteger(c.transfer_year)) continue;
        const px = vp(Xc(c.transfer_year), 0).x, on = c.id === lit;
        if (px < 0 || px > W) continue;
        if (state.range && !inRange(c) && !on) continue;
        const dim = dimClaim(c, on);
        el('line', { x1: px, x2: px, y1: on ? 6 : 13, y2: 22, stroke: MODE[c.transfer_mode] || '#ffffff', 'stroke-width': on ? 3 : 2, opacity: dim ? 0.35 : 1 }, axis);
        if (on || state.range) el('line', { x1: px, x2: px, y1: 0, y2: H, stroke: MODE[c.transfer_mode] || '#ffffff', 'stroke-dasharray': '3 4', opacity: on ? 0.5 : dim ? 0.15 : 0.35 }, grid);
      }
      const near = renderer.near();
      const zoomed = renderer.getCamera().getState().ratio < 0.3;
      const rank = id => (id === chosenId ? 0 : id === state.hover ? 1 : claimIds.has(id) ? 2 : near.has(id) ? 3 : 4);
      const ids = polities.map(p => p.id).filter(id => rank(id) < 3 || zoomed).sort((a, b) => rank(a) - rank(b));
      // A name never sits on an ink arrow or on a bright star: it would read as part of the claim.
      const segs = drawn.map(c => { const s = G.getNodeAttributes(c.source_id), h = G.getNodeAttributes(c.heir_polity_id); return [vp(s.x, s.y), vp(h.x, h.y)]; });
      const stars = [...new Set([...claimIds, ...near, chosenId].filter(Boolean))].map(id => { const a = G.getNodeAttributes(id), p = vp(a.x, a.y); return { id, x: p.x - 7, y: p.y - 7, w: 14, h: 14 }; });
      // The chosen polity and its claim partners: a name may never sit on their stars.
      const mine = new Set(chosenId ? [chosenId, ...drawn.filter(c => touches(c, chosenId)).flatMap(c => [c.source_id, c.heir_polity_id])] : []);
      const cuts = (b, [s, e]) => {
        let t0 = 0, t1 = 1;
        const dx = e.x - s.x, dy = e.y - s.y;
        for (const [p, q] of [[-dx, s.x - b.x], [dx, b.x + b.w - s.x], [-dy, s.y - b.y], [dy, b.y + b.h - s.y]]) {
          if (p === 0) { if (q < 0) return false; continue; }
          const t = q / p;
          if (p < 0) { if (t > t1) return false; t0 = Math.max(t0, t); } else { if (t < t0) return false; t1 = Math.min(t1, t); }
        }
        return true;
      };
      // Names never go under the legend, the panel, the controls or the status line.
      const placed = ['legend', 'panel', 'graph-reading', 'graph-status'].map($).concat([document.querySelector('.zoom')])
        .filter(n => n && n.offsetParent && n.offsetWidth > 1)
        .map(n => { const r = n.getBoundingClientRect(); return { x: r.left - box.left - 4, y: r.top - box.top - 4, w: r.width + 8, h: r.height + 8 }; });
      for (const id of ids) {
        const a = G.getNodeAttributes(id), p = vp(a.x, a.y), r = rank(id);
        if (p.x < -50 || p.x > W + 50 || p.y < 6 || p.y > H + 4) continue;
        const size = r === 0 ? 14 : r <= 2 ? 13 : 12, bold = r <= 1, w = tw(P.get(id).name, size, bold), gap = r === 0 ? 10 : 7;
        const spots = [[p.x + gap, p.y + 4], [p.x - gap - w, p.y + 4], [p.x - w / 2, p.y - gap - 2], [p.x - w / 2, p.y + gap + size]];
        let best = null, bestCost = Infinity;
        for (const [x, y] of spots) {
          const b = { x, y: y - size + 2, w, h: size };
          let cost = 0;
          if (b.x < 2 || b.x + b.w > W - 2 || b.y < 4 || b.y + b.h > H) cost += 1000;
          if (placed.some(q => hit(q, b))) cost += 100;
          cost += 10 * segs.filter(sg => cuts(b, sg)).length;
          for (const s of stars) if (s.id !== id && hit(s, b)) cost += mine.has(s.id) ? 100 : 5;
          if (cost < bestCost) { best = { x, y, b }; bestCost = cost; }
          if (!cost) break;
        }
        // Claim and chosen names show unless they would cover another name; others only where they fit cleanly.
        if (bestCost && (r > 2 || bestCost >= 100)) continue;
        placed.push(best.b);
        const fill = r === 0 ? STAR.chosen : r === 1 ? '#ffffff' : r === 2 ? '#dfe6f3' : r === 3 ? '#a9b6cf' : '#8a99b6';
        el('text', { x: best.x, y: best.y, 'font-family': FONT, 'font-size': size, 'font-weight': bold ? 500 : 400, fill, opacity: dimStar(id) ? 0.4 : 1, stroke: 'rgba(7,10,16,.85)', 'stroke-width': 3, 'paint-order': 'stroke' }, over).textContent = P.get(id).name;
      }
    }
    renderer.on('afterRender', draw);
    window.addEventListener('resize', () => { dock(); draw(); });
    requestAnimationFrame(draw);
  }

  // ── Year histogram and range brush (#114, from /lab/claim-histogram/) ──────

  /**
   * One block per decided claim, stacked in its transfer-year bin by mode (an order, not a rank). The strip follows the
   * graph camera, so a year sits under the same x as on the chart. A drag sets the range; a click without a drag, or
   * Escape with no panel open, clears it. The range only restyles: no star moves and the camera holds still (#116).
   */
  function histogram() {
    const svg = $('hist'), GAP = 2;
    const counted = claims.filter(c => P.has(c.heir_polity_id) && Number.isInteger(c.transfer_year));
    const toPx = y => renderer.graphToViewport({ x: Xc(y), y: 0 }).x;
    // A range stays inside the drawn years (the scale runs to 2030, past the present); a drag wholly outside them sets none.
    // timeYear clamps at 3000 BCE, so "before the drawn years" is read from the graph x, not the year.
    const graphX = px => renderer.viewportToGraph({ x: px, y: 0 }).x;
    const toYear = px => clamp(Math.round(invXc(graphX(px))), -3000, NOW);
    const X0 = Xc(-3000), X1 = Xc(NOW);
    const binStep = () => {
      const pxPerYear = (toPx(1500) - toPx(1000)) / 500;
      for (const s of [1, 5, 10, 25, 50, 100, 250]) if (s * pxPerYear >= 9) return s;
      return 500;
    };

    function draw() {
      const W = svg.clientWidth, H = svg.clientHeight;
      if (!W) return;
      svg.innerHTML = '';
      const el = (tag, attrs) => svgEl(tag, attrs, svg);
      const base = H - 22;
      // Year axis, steps chosen by spacing, as on the chart's axis.
      const lo = invXc(renderer.viewportToGraph({ x: 0, y: 0 }).x), hi = invXc(renderer.viewportToGraph({ x: W, y: 0 }).x);
      const ticks = [];
      for (const step of [1000, 500, 250, 100, 50, 25, 10, 5]) {
        for (let y = Math.ceil(Math.max(lo, -3000) / step) * step; y <= Math.min(hi, NOW); y += step) {
          if (y === 0) continue;
          const px = toPx(y);
          if (px < 0 || px > W) continue;
          if (ticks.every(t => t.y !== y && Math.abs(t.px - px) >= (W < 600 ? 56 : 70))) ticks.push({ y, px });
        }
      }
      el('line', { x1: 0, x2: W, y1: base + 0.5, y2: base + 0.5, stroke: '#2a3547' });
      for (const t of ticks) {
        el('line', { x1: t.px, x2: t.px, y1: base, y2: base + 4, stroke: '#3b4a66' });
        const label = yearText(t.y);
        el('text', { x: clamp(t.px + 3, 2, W - 7 * label.length - 2), y: base + 16, 'font-size': 12, fill: '#8a96ab' }).textContent = label;
      }
      // Transfer-year ticks for the lit claims only, under the baseline, in the claim's colour.
      const lit = state.claim || state.hoverClaim;
      for (const c of counted) {
        if (!(c.id === lit || (inRange(c) && !dimClaim(c, false)))) continue;
        const px = toPx(c.transfer_year);
        if (px >= 0 && px <= W) el('line', { x1: px, x2: px, y1: base, y2: base + 7, stroke: MODE[c.transfer_mode] || '#ffffff', 'stroke-width': c.id === lit ? 3 : 2 });
      }
      // Brush band, under the blocks; the range and its claim count in one line.
      if (state.range) {
        const x0 = toPx(state.range[0]), x1 = toPx(state.range[1] + 1);
        el('rect', { x: x0, y: 4, width: Math.max(2, x1 - x0), height: base - 4, fill: 'rgba(228,235,248,.08)', stroke: 'rgba(228,235,248,.45)', 'stroke-width': 1 });
        const n = counted.filter(c => inRange(c) && !dimClaim(c, false)).length;
        el('text', { x: 12, y: 18, 'font-size': 12, fill: '#a7b0c0', stroke: '#0a0f19', 'stroke-width': 3, 'paint-order': 'stroke' }).textContent = `${yearText(state.range[0])} – ${yearText(state.range[1])}: ${n} of ${counted.length} claims`;
      } else {
        el('text', { x: 12, y: 18, 'font-size': 12, fill: '#5d6b84' }).textContent = 'drag a year range';
      }
      const step = binStep(), bins = new Map();
      for (const c of counted) {
        const b = Math.floor(c.transfer_year / step) * step;
        if (!bins.has(b)) bins.set(b, []);
        bins.get(b).push(c);
      }
      const tallest = Math.max(1, ...[...bins.values()].map(l => l.length));
      const BLOCK = Math.min(11, (base - 8) / tallest - GAP);
      const order = Object.keys(MODE);
      for (const [b, list] of bins) {
        const x0 = toPx(b), x1 = toPx(b + step);
        if (x1 < 0 || x0 > W) continue;
        const thin = x1 - x0 - 1 < 3, w = thin ? 3 : x1 - x0 - 1, x = thin ? (x0 + x1) / 2 - 1.5 : x0 + 0.5;
        list.sort((p, q) => order.indexOf(p.transfer_mode) - order.indexOf(q.transfer_mode) || p.transfer_year - q.transfer_year || p.id.localeCompare(q.id));
        list.forEach((c, i) => {
          const pick = c.id === lit, dim = dimClaim(c, pick);
          el('rect', { x, y: base - (i + 1) * (BLOCK + GAP), width: w, height: BLOCK, rx: 1.5, fill: MODE[c.transfer_mode] || '#fff', opacity: dim ? 0.2 : 1, stroke: pick ? '#ffffff' : 'none', 'stroke-width': 1.5, 'data-claim': c.id });
        });
      }
    }

    function setRange(r) {
      state.range = r ? [Math.min(r[0], r[1]), Math.max(r[0], r[1])] : null;
      relight();
      renderer.refresh();
      header();
    }
    /** A block under the pointer shows its claim's card in the panel, as a claim arrow does. */
    function hoverBlock(id) {
      if (id ? state.hoverClaim === id && state.hoverFrom === 'hist' : state.hoverFrom !== 'hist') return;
      state.hoverClaim = id; state.hoverFrom = id ? 'hist' : null;
      renderCard(id ? claimsById.get(id) : null);
      renderer.refresh();
    }
    const xOf = e => e.clientX - svg.getBoundingClientRect().left;
    svg.addEventListener('pointerdown', e => {
      svg.setPointerCapture(e.pointerId);
      state.drag = { x0: xOf(e), g0: graphX(xOf(e)), y0: toYear(xOf(e)), moved: false };
    });
    const hoverAt = e => hoverBlock(e.target.getAttribute?.('data-claim') || null);
    // A jump onto a block can deliver only pointerover, with no pointermove after it.
    svg.addEventListener('pointerover', e => { if (!state.drag) hoverAt(e); });
    svg.addEventListener('pointermove', e => {
      if (!state.drag) { hoverAt(e); return; }
      if (!state.drag.moved && Math.abs(xOf(e) - state.drag.x0) < 4) return;
      state.drag.moved = true;
      const g = graphX(xOf(e));
      if (Math.min(state.drag.g0, g) > X1 || Math.max(state.drag.g0, g) < X0) return;
      setRange([state.drag.y0, toYear(xOf(e))]);
    });
    svg.addEventListener('pointerup', () => { if (state.drag && !state.drag.moved) setRange(null); state.drag = null; });
    svg.addEventListener('pointercancel', () => { state.drag = null; });
    svg.addEventListener('pointerleave', () => { if (!state.drag) hoverBlock(null); });
    // Registered before keyboard(): Escape closes an open panel first, and clears the range only when none is open.
    addEventListener('keydown', e => { if (e.key === 'Escape' && panel.hidden && state.range) setRange(null); });
    renderer.on('afterRender', () => { draw(); legend(); });
    window.addEventListener('resize', draw);
    requestAnimationFrame(draw);
  }

  // ── Panels: key: value lines ───────────────────────────────────────────────

  /**
   * Hover card for a claim, in the existing panel: sigma 4.0.6 label attachments hang on node labels only, so an edge has none.
   * On leave the panel is drawn again from the current state, so a polity panel still loading underneath is not lost.
   * Skipped while focus is in the panel, so a keyboard reader never loses it.
   */
  let held = null;
  function renderCard(c) {
    if (!c) {
      if (!held) return;
      const { hidden, pid } = held;
      held = null;
      if (state.claim && claimsById.has(state.claim)) openClaim(claimsById.get(state.claim));
      else if (state.pair && pairs.has(state.pair)) openPair(state.pair);
      else if (!hidden && pid && P.has(pid)) polityPanel(pid);
      else { panel.hidden = true; panel.dataset.pid = ''; dock(); }
      return;
    }
    if (panel.contains(document.activeElement)) return;
    if (!held) held = { hidden: panel.hidden, pid: panel.dataset.pid || '' };
    panel.innerHTML = `<h2>Decided claim</h2>${kv('heir', esc(c.heir_name))}${claimCore(c)}`;
    panel.dataset.pid = '';
    panel.hidden = false;
    dock();
  }

  /** Year, mode and "because": the hover card and the first lines of the claim panel, one vocabulary. */
  function claimCore(c) {
    return kv('year', Number.isInteger(c.transfer_year) ? esc(formatYear(c.transfer_year)) : 'not recorded')
      + kv('mode', `<span style="color:${MODE[c.transfer_mode] || 'inherit'}">${esc(transferModeText(c))}</span>`)
      + kv('because', esc(becauseText(c)));
  }

  function openClaim(c) { state.claim = c.id; state.pair = null; show(claimPanel(c)); panel.dataset.pid = ''; renderer.refresh(); }

  function show(html) { held = null; panel.innerHTML = closeBtn + html; panel.hidden = false; dock(); }

  function closePanel() { held = null; state.claim = null; state.pair = null; panel.hidden = true; renderer.refresh(); }

  /** On phone the panel docks just above the legend, which keeps the mode colours keyed. */
  function dock() {
    if (!PHONE.matches || panel.hidden) { panel.style.bottom = ''; return; }
    const leg = $('legend');
    if (!leg.offsetParent) return;
    panel.style.bottom = `${Math.round(panel.offsetParent.getBoundingClientRect().bottom - leg.getBoundingClientRect().top + 6)}px`;
  }

  function claimPanel(c) {
    const lines = [
      kv('from', link(c.source_id, c.source_name)),
      kv('to', link(c.heir_polity_id, c.heir_name)),
      claimCore(c),
      kv('kind', esc(humanize(c.topology || '').toLowerCase())),
    ];
    if (c.exclusivity) lines.push(kv('exclusivity', esc(c.exclusivity)));
    if (c.temporal_gap_years > 0) lines.push(kv('gap', `${c.temporal_gap_years} years`));
    if (c.source_temporal_status === 'ongoing') lines.push(kv('source', 'continues'));
    for (const a of c.axes || []) lines.push(kv(humanize(a.axis).toLowerCase(), esc(a.stance || 'no stance')));
    const rivals = (c.contested_with || []).map(id => { const o = claimsById.get(id); return o ? link(o.heir_polity_id, o.heir_name) : esc(humanize(id)); });
    if (rivals.length) lines.push(kv('contested with (computed)', andList(rivals), 'pn'));
    if (c.contested_with_source) lines.push(kv('contests its source (computed)', 'yes', 'pn'));
    const rec = c.recognition || [];
    if (rec.length) for (const r of rec) lines.push(kv(r.degree || 'recognition', claimPartyHtml(r.observer_id, r.observer_name, r.observer_type)));
    else lines.push(kv('recognition', 'none recorded'));
    if (c.provenance) lines.push(kv('cited', provenanceHtml(c.provenance)));
    if (c.note) lines.push(kv('note', esc(c.note), 'one'));
    return `<h2>Decided claim</h2>${lines.join('')}`;
  }

  function openPair(k) { state.pair = k; state.claim = null; show(pairPanel(pairs.get(k))); panel.dataset.pid = ''; }

  function pairPanel(pr) {
    const rows = pr.rows, any = f => rows.some(r => r[f]);
    const same = [any('same_ethnicity') && 'ruling people', any('same_language') && 'language', any('same_religion') && 'religion'].filter(Boolean);
    const land = [...new Set(rows.flatMap(r => r.shared_territories || []))];
    const cls = [...new Set(rows.map(r => r.relation).filter(Boolean))].map(v => v.replace(/_/g, ' '));
    return `<h2 class="pencil-h">Computed candidate</h2>`
      + kv('between', `${link(pr.a, P.get(pr.a).name)} · ${link(pr.b, P.get(pr.b).name)}`, 'pn')
      + kv('class', esc(cls.join(', ') || 'unclassified'), 'pn')
      + kv('shared land', land.length ? land.map(t => esc(placeName(t))).join(', ') : 'none listed', 'pn')
      + kv('same', same.length ? same.join(', ') : 'none', 'pn');
  }

  async function polityPanel(id) {
    const p = P.get(id);
    const heir = drawn.filter(c => c.heir_polity_id === id).length, source = drawn.filter(c => c.source_id === id).length;
    const head = `<h2>${esc(p.name)}</h2>${kv('years', esc(spanText(p)))}`
      + kv('decided claims', heir || source ? [heir && `heir in ${heir}`, source && `source in ${source}`].filter(Boolean).join(', ') : 'none yet');
    const go = `<a class="go" href="/polity/?id=${encodeURIComponent(id)}">Open entry →</a>`;
    show(head + go);
    panel.dataset.pid = id;
    if (chosenId !== id) return;
    try {
      const full = await cachedFetch(`/api/polity/${encodeURIComponent(id)}`);
      const n = new Set([...(full.predecessors || []), ...(full.successors || [])].map(e => e.id).filter(x => x !== id)).size;
      // Added in place, so a focused Close button keeps its focus.
      const at = panel.querySelector('.go');
      if (at && panel.dataset.pid === id && !panel.hidden) at.insertAdjacentHTML('beforebegin', kv('candidates (computed)', String(n), 'pn'));
    } catch { /* the count is optional */ }
  }

  // ── State, URL, controls ───────────────────────────────────────────────────

  /** The view's default (no polity, no candidates) is left out of the address (presentation.md rule 7). */
  function syncUrl() {
    writeUrlState({ id: chosenId, evidence: evidence === 'none' ? null : evidence });
  }

  /** Candidate rows for the current view, as {a, b, row}. Empty unless the reader asked. */
  async function candidateRows() {
    if (evidence === 'all') {
      if (!allCandidates) allCandidates = await cachedFetch('/api/succession');
      return allCandidates.map(r => ({ a: r.from, b: r.to, row: r }));
    }
    if (evidence === 'chosen' && chosenId) {
      const full = await cachedFetch(`/api/polity/${encodeURIComponent(chosenId)}`);
      return [...(full.predecessors || []), ...(full.successors || [])].map(e => ({ a: chosenId, b: e.id, row: e }));
    }
    return [];
  }

  async function refreshEvidence() {
    if (evidence !== 'none') say('Loading candidates…');
    let rows = [];
    try { rows = await candidateRows(); } catch { renderLoadError(status, 'The computed candidates'); return; }
    setCandidates(rows);
    renderer.restyle();
    say([notice, standing, evidence === 'chosen' && !chosenId ? 'Choose a polity for its candidates.' : ''].filter(Boolean).join(' '));
    header();
    fillReading();
  }

  function header() {
    const n = pairs.size;
    $('count').innerHTML = `${drawn.length} decided claims` + (evidence !== 'none' && (evidence === 'all' || chosenId) ? ` · <span class="pn">${n.toLocaleString('en')} candidates</span>` : '');
    legend();
  }

  /** What the dimmed marks mean, true for every one of them: the range, the chosen polity's neighbourhood, or either. */
  function dimWord() {
    if (state.range && around) return 'outside selection';
    if (state.range) return `outside ${rangeWords(state.range)}`;
    return around ? 'beyond chosen polity' : null;
  }

  /**
   * The legend, which the PNG key repeats (`legendItems`). At most 6 items (views/README.md). "polity start year" always stays:
   * it explains the x axis. When the dimmed item needs room, an item whose glyph is not on screen gives way first (a mode with
   * no lit claim in view, candidates or rings with none in view); if every glyph is on screen, the ring item gives way last.
   * Redrawn after a render only when it changed, since what is on screen moves with the camera.
   */
  let legendKey = '';
  function legend() {
    const { clientWidth: W, clientHeight: H } = $('graph');
    const inView = id => { if (!G.hasNode(id)) return false; const a = G.getNodeAttributes(id), p = renderer.graphToViewport({ x: a.x, y: a.y }); return p.x >= 0 && p.x <= W && p.y >= 0 && p.y <= H; };
    const segInView = c => {
      const s = G.getNodeAttributes(c.source_id), h = G.getNodeAttributes(c.heir_polity_id), p = renderer.graphToViewport(s), q = renderer.graphToViewport(h);
      return Math.max(p.x, q.x) >= 0 && Math.min(p.x, q.x) <= W && Math.max(p.y, q.y) >= 0 && Math.min(p.y, q.y) <= H;
    };
    const items = [];
    const modes = new Set(drawn.map(c => c.transfer_mode));
    // The PNG key repeats these items and the header is not in the image, so each ink item says it is a decided claim (3 words at most).
    for (const m of Object.keys(MODE)) if (modes.has(m)) items.push({ t: [MODE[m], 'glow arrow', CLAIM_WORD[m] || 'decided claim'], seen: drawn.some(c => c.transfer_mode === m && !dimClaim(c, false) && segInView(c)) });
    if (pairs.size) items.push({ t: [PENCIL.near, 'thin', 'computed candidate'], seen: [...pairs.values()].some(pr => inView(pr.a) || inView(pr.b)) });
    if (open.size) items.push({ t: [PENCIL.near, 'ring', 'no decided claim'], seen: [...open].some(inView), ring: true });
    const start = { t: [STAR.plain, 'dot', 'polity start year'], keep: true };
    const word = dimWord();
    // A faded neutral arrow, unlike the start-year dot: the claims, stars and lines it keys are drawn faded.
    const dim = word && { t: [`rgba(228,235,248,${DIM})`, 'arrow', word], keep: true };
    let list = [...items, start, ...(dim ? [dim] : [])];
    const drop = f => { const i = list.findIndex(f); if (i >= 0) list.splice(i, 1); };
    while (list.length > 6 && list.some(x => !x.keep && !x.seen)) drop(x => !x.keep && !x.seen);
    if (list.length > 6) drop(x => x.ring);
    // The chosen star also carries its name in gold, so its item only shows when there is room.
    if (chosenId && list.length < 6) list.unshift({ t: [STAR.chosen, 'dot glow', 'chosen polity'] });
    const triples = list.map(x => x.t), k = JSON.stringify(triples);
    if (k === legendKey) return;
    legendKey = k;
    legendItems = triples;
    $('legend').innerHTML = triples.map(([c, cls, w]) => `<div><i class="${cls}" style="--c:${c}"></i>${esc(w)}</div>`).join('');
    dock();
  }

  /** Boxes standing in front of the stars, in #graph pixels, each grown by a margin. */
  function fronts(M) {
    const g = $('graph').getBoundingClientRect();
    return [$('graph-reading'), panel, $('legend'), status, document.querySelector('.zoom')]
      .filter(n => n && !n.hidden && n.offsetParent && n.offsetWidth > 1)
      .map(n => { const r = n.getBoundingClientRect(); return { l: r.left - g.left - M, r: r.right - g.left + M, t: r.top - g.top - M, b: r.bottom - g.top + M }; });
  }

  /** Of the rectangles of stage that nothing in front covers, the one that scores highest. Sides lie on the stage margin or on a grown box's edge. */
  function freeRoom(M, score) {
    const { clientWidth: W, clientHeight: H } = $('graph'), obs = fronts(M);
    const cut = (v, lo, hi) => [...new Set([lo, hi, ...v].map(x => clamp(x, lo, hi)))].sort((a, b) => a - b);
    const X = cut(obs.flatMap(o => [o.l, o.r]), M, W - M), Y = cut(obs.flatMap(o => [o.t, o.b]), M, H - M);
    let R = null, best = -Infinity;
    for (let i = 0; i < X.length; i++) for (let j = i + 1; j < X.length; j++) for (let m = 0; m < Y.length; m++) for (let n = m + 1; n < Y.length; n++) {
      const r = { x0: X[i], x1: X[j], y0: Y[m], y1: Y[n] };
      if (obs.some(o => o.l < r.x1 && o.r > r.x0 && o.t < r.y1 && o.b > r.y0)) continue;
      const v = score(r);
      if (v > best) { R = r; best = v; }
    }
    return R;
  }

  /** `view`, panned the least distance that stands a polity's star clear of everything in front of it; `view` itself if it already is. */
  function clearOf(id, view) {
    const M = 8, { clientWidth: W, clientHeight: H } = $('graph'), obs = fronts(M);
    const p = renderer.graphToViewport(G.getNodeAttributes(id), { cameraState: view });
    const xs = [p.x, ...obs.flatMap(o => [o.l, o.r])].map(x => clamp(x, M, W - M)), ys = [p.y, ...obs.flatMap(o => [o.t, o.b])].map(y => clamp(y, M, H - M));
    let spot = null, least = Infinity;
    for (const x of xs) for (const y of ys) {
      const d = Math.hypot(x - p.x, y - p.y);
      if (d < least && !obs.some(o => x > o.l && x < o.r && y > o.t && y < o.b)) { spot = { x, y }; least = d; }
    }
    if (!spot || !least) return view;
    const t = renderer.viewportToFramedGraph({ x: W / 2 + p.x - spot.x, y: H / 2 + p.y - spot.y }, { cameraState: view });
    return { ...view, x: t.x, y: t.y };
  }

  /** Frames the chosen polity with its claim partners and any candidates drawn for it. */
  function focus(animate) {
    const cam = renderer.getCamera();
    if (!chosenId) return animate ? cam.reset({ duration: 400 }) : cam.setState({ x: 0.5, y: 0.5, ratio: 1, angle: 0 });
    if ($('graph').clientWidth <= 800) return focusNarrow(animate);
    const ids = [chosenId, ...drawn.filter(c => touches(c, chosenId)).flatMap(c => [c.source_id, c.heir_polity_id]), ...renderer.near()];
    const ds = ids.map(id => renderer.getNodeDisplayData(id)).filter(Boolean);
    const xs = ds.map(d => d.x), ys = ds.map(d => d.y);
    const dx = Math.max(...xs) - Math.min(...xs), dy = Math.max(...ys) - Math.min(...ys);
    // At ratio 1 the stage width spans one camera unit. Leave room for the panel on the right.
    const W = $('graph').clientWidth, H = $('graph').clientHeight, pw = panel.hidden ? 0 : panel.getBoundingClientRect().width + 24;
    const ratio = clamp(Math.max(dx * 1.2 / ((W - pw) / W), dy * 1.3 / (H / W)), 0.08, 1);
    const target = { x: (Math.max(...xs) + Math.min(...xs)) / 2 + pw / W * ratio / 2, y: (Math.max(...ys) + Math.min(...ys)) / 2, ratio };
    if (animate) cam.animate(target, { duration: 500 }); else cam.setState(target);
  }

  /**
   * Narrow stages: the chosen polity, its decided-claim partners and any candidates drawn for it are framed inside the
   * free rectangle that shows them largest. Where even the widest zoom cannot hold them all, the chosen polity's star
   * comes first, then its claim partners, then the candidates.
   */
  function focusNarrow(animate) {
    const cam = renderer.getCamera(), { clientWidth: W, clientHeight: H } = $('graph');
    // Viewport points at a neutral camera; the conversion is linear in the camera, so the fit is solved directly.
    const one = { x: 0.5, y: 0.5, ratio: 1, angle: 0 };
    const bounds = ids => {
      const pts = ids.map(id => renderer.framedGraphToViewport(renderer.getNodeDisplayData(id), { cameraState: one })), xs = pts.map(q => q.x), ys = pts.map(q => q.y);
      return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
    };
    const mates = drawn.filter(c => touches(c, chosenId)).flatMap(c => [c.source_id, c.heir_polity_id]);
    const sets = [[chosenId, ...mates, ...renderer.near()], [chosenId, ...mates], [chosenId]].map(bounds), all = sets[0];
    const need = (b, r) => Math.max((b.x1 - b.x0) / (r.x1 - r.x0), (b.y1 - b.y0) / (r.y1 - r.y0));
    const R = freeRoom(14, r => -Math.max(need(all, r), 0.08) + (r.x1 - r.x0) * (r.y1 - r.y0) * 1e-9);
    if (!R) return;
    const ratio = clamp(need(all, R), 0.08, 3), must = sets.find(b => need(b, R) <= ratio * 1.0001);
    // Centred on everything, then moved only as far as the stars that come first need.
    const centre = (lo, hi, r0, r1, m0, m1) => clamp((lo + hi) / 2, m1 - ratio * (r1 - r0) / 2, m0 + ratio * (r1 - r0) / 2);
    const mid = { x: centre(all.x0, all.x1, R.x0, R.x1, must.x0, must.x1), y: centre(all.y0, all.y1, R.y0, R.y1, must.y0, must.y1) };
    const t = renderer.viewportToFramedGraph({ x: mid.x - ratio * ((R.x0 + R.x1) / 2 - W / 2), y: mid.y - ratio * ((R.y0 + R.y1) / 2 - H / 2) }, { cameraState: one });
    const target = { x: t.x, y: t.y, ratio, angle: 0 };
    if (animate) cam.animate(target, { duration: 500 }); else cam.setState(target);
  }

  async function choose(id, move) {
    chosenId = id;
    notice = '';
    state.claim = null; state.pair = null;
    syncUrl();
    const shown = id ? polityPanel(id) : (panel.hidden = true, null);
    await refreshEvidence();
    await shown;
    if (move) focus(true);
    else if (id && id === chosenId) {
      // A tapped star may now stand under its own panel.
      const cam = renderer.getCamera(), view = cam.getState(), to = clearOf(id, view);
      if (to !== view) cam.animate(to, { duration: 250 });
    }
  }

  async function setEvidence(value) {
    evidence = value;
    notice = '';
    const hadPair = state.pair;
    state.pair = null;
    syncUrl();
    await refreshEvidence();
    // A pair panel whose pair is no longer drawn gives way to the chosen polity's panel, or closes (#131); one still drawn stays.
    if (hadPair && !panel.hidden && !state.claim && !state.pair) {
      if (pairs.has(hadPair)) openPair(hadPair);
      else if (chosenId) polityPanel(chosenId);
      else closePanel();
      renderer.refresh();
    }
    // Positions are placed once (build) and the camera holds still, so toggling candidates never moves a star; Fit reframes.
  }

  /**
   * Keyboard reach, the /polity/ pattern: the list (#graph-reading) shows on focus and focus lights its item;
   * Enter opens the panel and moves focus to Close; Close or Escape returns focus to the item that opened it.
   */
  let opener = null;
  function keyboard() {
    const nav = $('graph-reading');
    // The open list stops above the legend, so the key stays readable.
    nav.addEventListener('focusin', e => {
      if (nav.contains(e.relatedTarget)) return;
      const lg = document.getElementById('legend'); nav.style.maxHeight = '';
      if (!lg?.offsetParent || !lg.childElementCount) return;
      const L = lg.getBoundingClientRect(), R = nav.getBoundingClientRect();
      if (L.left < R.right && L.right > R.left && L.top < R.bottom) nav.style.maxHeight = `${Math.max(96, Math.floor(L.top - R.top - 6))}px`;
    });
    const light = k => {
      state.hover = k?.startsWith('p:') ? k.slice(2) : null;
      state.hoverClaim = k?.startsWith('c:') ? k.slice(2) : null;
      state.pairLit = k?.startsWith('k:') ? k.slice(2) : null;
      renderer.refresh();
      if (k) reveal(k);
    };
    /** The open list stands in front of the stage; move the camera so the stars an item lights sit beside it, never under it. */
    const reveal = k => {
      const c = k.startsWith('c:') ? claimsById.get(k.slice(2)) : null, pr = k.startsWith('k:') ? pairs.get(k.slice(2)) : null;
      const ids = c ? [c.source_id, c.heir_polity_id] : pr ? [pr.a, pr.b] : [k.slice(2)];
      const { clientWidth: W, clientHeight: H } = $('graph'), M = PHONE.matches ? 14 : 24;
      const R = freeRoom(M, r => (r.x1 - r.x0) * (r.y1 - r.y0));
      if (!R) return;
      const pts = ids.filter(id => G.hasNode(id)).map(id => { const a = G.getNodeAttributes(id); return renderer.graphToViewport({ x: a.x, y: a.y }); });
      if (!pts.length) return;
      const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
      const lo = { x: Math.min(...xs), y: Math.min(...ys) }, hi = { x: Math.max(...xs), y: Math.max(...ys) };
      if (lo.x >= R.x0 && hi.x <= R.x1 && lo.y >= R.y0 && hi.y <= R.y1) return;
      // Zoom out only if the stars cannot fit the room as they are; then centre them in it.
      const cam = renderer.getCamera(), st = cam.getState();
      const f = Math.min(Math.max(1, (hi.x - lo.x) / ((R.x1 - R.x0) * 0.9), (hi.y - lo.y) / ((R.y1 - R.y0) * 0.9)), 3 / st.ratio);
      const q = { x: (lo.x + hi.x) / 2 - f * ((R.x0 + R.x1) / 2 - W / 2), y: (lo.y + hi.y) / 2 - f * ((R.y0 + R.y1) / 2 - H / 2) };
      const t = renderer.viewportToFramedGraph(q);
      cam.animate({ x: t.x, y: t.y, ratio: st.ratio * f }, { duration: 250 });
    };
    nav.addEventListener('focusin', e => light(e.target.dataset?.key || null));
    nav.addEventListener('focusout', () => setTimeout(() => { if (!nav.contains(document.activeElement)) light(null); }));
    nav.addEventListener('click', e => {
      const b = e.target.closest('[data-key]');
      if (!b) return;
      const k = b.dataset.key;
      opener = b;
      if (k.startsWith('c:')) openClaim(claimsById.get(k.slice(2)));
      else if (k.startsWith('k:')) { openPair(k.slice(2)); renderer.refresh(); }
      else { state.claim = null; state.pair = null; polityPanel(k.slice(2)); renderer.refresh(); }
      panel.querySelector('[data-close]')?.focus();
    });
    const shut = () => {
      const back = opener && opener.isConnected && (panel.contains(document.activeElement) || document.activeElement === document.body) ? opener : null;
      opener = null;
      closePanel();
      back?.focus();
    };
    panel.addEventListener('click', e => { if (e.target.closest('[data-close]')) shut(); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) shut(); });
  }

  /** Claims by transfer year then id; polities (the chosen one and its claim partners, or all) by start; then the chosen one's candidate pairs in pencil. Never every pair. */
  function fillReading() {
    const items = [...drawn].sort((a, b) => (a.transfer_year ?? Infinity) - (b.transfer_year ?? Infinity) || a.id.localeCompare(b.id))
      .map(c => ({ key: 'c:' + c.id, label: `Decided claim: ${c.source_name} to ${c.heir_name}, ${MODE_WORD[c.transfer_mode] || transferModeText(c)} ${transferYearText(c)}` }));
    const mine = chosenId ? [...pairs.values()].filter(pr => pr.a === chosenId || pr.b === chosenId) : [];
    let shown;
    if (chosenId) {
      const ids = new Set([chosenId]);
      for (const c of drawn) if (touches(c, chosenId)) { ids.add(c.source_id); ids.add(c.heir_polity_id); }
      shown = [...ids].map(id => P.get(id));
    } else shown = polities;
    shown = [...shown].sort((a, b) => a.start - b.start || a.name.localeCompare(b.name));
    for (const p of shown) items.push({ key: 'p:' + p.id, label: `${p.name}, ${formatDateRange(p.start, p.end)}` });
    // Candidate neighbours stay in pencil, never in the polity list above; ordered by start year, which is not a rank.
    const other = pr => P.get(pr.a === chosenId ? pr.b : pr.a);
    for (const pr of mine.sort((x, y) => other(x).start - other(y).start || other(x).name.localeCompare(other(y).name))) {
      items.push({ key: 'k:' + pairKey(pr.a, pr.b), label: `Computed candidate: ${P.get(chosenId).name} · ${other(pr).name}`, pencil: true });
    }
    $('graph-reading').innerHTML = `<ul>${items.map(i => `<li><button type="button" data-key="${esc(i.key)}"${i.pencil ? ' class="pn"' : ''}>${esc(i.label)}</button></li>`).join('')}</ul>`;
  }

  async function load() {
    try {
      [polities, claims] = await Promise.all([cachedFetch('/api/polity'), cachedFetch('/api/claim')]);
    } catch { renderLoadError(status, 'The graph'); return; }
    const listed = polities.length;
    polities = polities.filter(p => Number.isInteger(p.start));
    P = new Map(polities.map(p => [p.id, p]));
    claimsById = claimsByIdOf(claims);
    // Only claims between two polities are drawn; a claim on an idea or a people has no star to start from.
    drawn = claims.filter(c => c.source_type === 'polity' && P.has(c.source_id) && P.has(c.heir_polity_id));
    claimIds = new Set(drawn.flatMap(c => [c.source_id, c.heir_polity_id]));
    // Every party to any decided claim, drawn or not: none of them is an open question (#119).
    decidedIds = new Set(claims.flatMap(c => [c.source_id, c.heir_polity_id]));
    const backward = drawn.filter(c => P.get(c.source_id).start > P.get(c.heir_polity_id).start).length;
    standing = [
      listed > polities.length && `${listed - polities.length} polities not drawn: no start year.`,
      drawn.length < claims.length && `${claims.length - drawn.length} claims not drawn: a party is not drawn.`,
      backward && `${backward} claims drawn without arrow: the heir starts first.`,
    ].filter(Boolean).join(' ');
    $('polity-names').innerHTML = [...polities].sort((a, b) => a.name.localeCompare(b.name)).map(p => `<option value="${esc(p.name)}"></option>`).join('');

    if (chosenId && !P.has(chosenId)) {
      notice = `No polity has the id “${chosenId}”, so none is chosen.`;
      chosenId = null;
      evidence = 'none';
      syncUrl();
    }
    if (chosenId) choice.value = P.get(chosenId).name;
    document.querySelector(`input[name="evidence"][value="${evidence}"]`).checked = true;

    build();
    stage();
    histogram();
    keyboard();
    const shown = chosenId ? polityPanel(chosenId) : null;
    await refreshEvidence();
    await shown;
    focus(false);

    document.querySelectorAll('input[name="evidence"]').forEach(r => r.addEventListener('change', e => setEvidence(e.target.value)));
    choice.addEventListener('search', () => { if (!choice.value) choose(null, true); });
    choice.addEventListener('change', () => {
      const q = choice.value.trim().toLowerCase();
      if (!q) return choose(null, true);
      const p = polities.find(x => x.name.toLowerCase() === q) || polities.find(x => x.name.toLowerCase().includes(q));
      if (p) { choice.value = p.name; return choose(p.id, true); }
      say(`No polity is named “${choice.value.trim()}”.`);
    });
    $('zoom-in').addEventListener('click', () => renderer.getCamera().zoomIn({ duration: 300 }));
    $('zoom-out').addEventListener('click', () => renderer.getCamera().zoomOut({ duration: 300 }));
    // The image holds the stage's canvas and SVG layers, with the legend as its key (api.md 2.11).
    $('save-png').addEventListener('click', () => SigmaExport.downloadPng(renderer, {
      fileName: 'succession-graph', layers: ['#grid', '#overlay', '#axis'], background: 'stage', key: SigmaExport.keyFrom(legendItems),
    }));
    $('zoom-fit').addEventListener('click', () => {
      const all = { x: 0.5, y: 0.5, ratio: 1, angle: 0 };
      renderer.getCamera().animate(chosenId ? clearOf(chosenId, all) : all, { duration: 400 });
    });
  }

  const run = () => load().catch(err => { console.error(err); renderLoadError(status, 'This page'); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
