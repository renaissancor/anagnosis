/* Merged lab page: decided claims (from sigma-claims) on lifespan lanes (from sigma-lanes),
   with computed candidates shown only on focus (idea from sigma-anchored). Reads /api/* only. */
(async function () {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const get = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); });
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const yr = (y) => (y == null ? '?' : y < 0 ? -y + ' BCE' : y === 0 ? '1 CE' : String(y));
  const human = (s) => String(s || '').replace(/_/g, ' ');
  const NOW = 2026;

  let polities, succ, claims;
  try { [polities, succ, claims] = await Promise.all([get('/api/polity'), get('/api/succession'), get('/api/claim')]); }
  catch (e) { $('#status').textContent = 'Could not load: ' + e.message; console.error(e); return; }

  // ---- encodings (copied from sigma-claims) -------------------------------------------------
  const MODE = {
    handover:  { color: '#2a5a4c', label: 'Handed over', gloss: 'the source transferred it' },
    seizure:   { color: '#b0501c', label: 'Taken by force', gloss: 'the heir took it' },
    assertion: { color: '#5b4b8a', label: 'Declared by the heir', gloss: 'the heir asserted it, unilaterally' },
  };
  const INK = '#2b2118', PENCIL = '#6f6c64', WARN = '#8c2f2b', FAINT = '#b9ae96', DIMBAR = '#d9d0ba';
  const strengthOf = (c) => { const s = c.axes.map((a) => a.strength).filter((v) => v != null); return s.length ? Math.max.apply(null, s) : null; };
  const repudiates = (c) => c.axes.some((a) => a.stance === 'repudiated');
  const rejected = (c) => c.recognition.filter((r) => r.degree === 'rejected');

  // ---- lanes (copied from sigma-lanes): a presentation workaround, /api/territory has no region ----
  const LANES = [
    ['Europe', 'aquitaine balkans bohemia britannia gaul germany hungary iberia ireland italy kievan_rus lithuania poland prussia scandinavia scotland'],
    ['Near East & N. Africa', 'anatolia arabia caucasus egypt iran_plateau levant mesopotamia north_africa nubia'],
    ['Sub-Saharan Africa', 'horn_of_africa'],
    ['Steppe & Central Asia', 'central_asian_steppe transoxiana khorasan mongolian_plateau pontic_steppe'],
    ['South Asia', 'deccan ganges_plain indus_valley punjab'],
    ['East Asia', 'japanese_archipelago korean_peninsula okinawa yangtze yellow_river manchuria tibetan_plateau'],
    ['Americas & Pacific', 'alaska amazonia andes atlantic_canada caribbean hawaii mesoamerica patagonia quebec us_east us_midwest us_south us_west western_canada'],
    ['No territory listed', ''],
  ].map(([name, ids]) => ({ name, ids: ids.split(' ').filter(Boolean) }));
  const laneOfTerr = {};
  LANES.forEach((l, i) => l.ids.forEach((t) => (laneOfTerr[t] = i)));
  const unplaced = LANES.length - 1;
  function laneOf(p) {
    const count = {};
    for (const t of p.territories) { const l = laneOfTerr[t] ?? unplaced; count[l] = (count[l] || 0) + 1; }
    let best = unplaced, n = 0;
    for (const t of p.territories) { const l = laneOfTerr[t] ?? unplaced; if (count[l] > n) { n = count[l]; best = l; } }
    return best;
  }

  // ---- piecewise-compressed time axis (copied from sigma-lanes) + its inverse ---------------------
  const KNOTS = [[-3000, 0], [-1000, 250], [0, 520], [1000, 900], [1500, 1350], [1800, 2000], [2030, 2700]];
  const X = (y) => {
    if (y <= KNOTS[0][0]) return KNOTS[0][1];
    for (let i = 1; i < KNOTS.length; i++) {
      const [y1, x1] = KNOTS[i];
      if (y <= y1) { const [y0, x0] = KNOTS[i - 1]; return x0 + ((y - y0) / (y1 - y0)) * (x1 - x0); }
    }
    return KNOTS[KNOTS.length - 1][1];
  };
  const invX = (x) => {
    if (x <= 0) return KNOTS[0][0];
    for (let i = 1; i < KNOTS.length; i++) {
      const [y1, x1] = KNOTS[i];
      if (x <= x1) { const [y0, x0] = KNOTS[i - 1]; return y0 + ((x - x0) / (x1 - x0)) * (y1 - y0); }
    }
    return KNOTS[KNOTS.length - 1][0];
  };

  // ---- topology ------------------------------------------------------------------------------
  const byId = new Map(polities.map((p) => [p.id, p]));
  const claimById = new Map(claims.map((c) => [c.id, c]));
  const pname = (id) => (byId.get(id) ? byId.get(id).name : id);
  const cpids = new Set();
  claims.forEach((c) => { cpids.add(c.source_id); cpids.add(c.heir_polity_id); });
  const claimNext = new Map(), claimPrev = new Map();
  const add = (m, k, v) => (m.get(k) || m.set(k, new Set()).get(k)).add(v);
  claims.forEach((c) => { add(claimNext, c.source_id, c.heir_polity_id); add(claimPrev, c.heir_polity_id, c.source_id); });
  const coveredPair = new Set();
  claims.forEach((c) => { coveredPair.add(c.source_id + '>' + c.heir_polity_id); coveredPair.add(c.heir_polity_id + '>' + c.source_id); });
  const candAll = succ.filter((e) => byId.has(e.from) && byId.has(e.to) && e.from !== e.to && !coveredPair.has(e.from + '>' + e.to));
  const candBy = new Map();
  candAll.forEach((e) => { add(candBy, e.from, e); add(candBy, e.to, e); });
  const preds = new Map();
  candAll.forEach((e) => add(preds, e.to, e.from));

  // ---- sub-row packing: a chain stays on one row where it can --------------------------------------
  const info = new Map();
  for (const p of polities) info.set(p.id, { lane: laneOf(p), s: p.start, e: p.end == null ? NOW : Math.max(p.end, p.start + 1), x0: X(p.start), x1: X(p.end == null ? NOW : Math.max(p.end, p.start + 1)), row: 0 });
  const laneRows = LANES.map(() => []);
  const PAD = 5;
  for (const p of [...polities].sort((a, b) => a.start - b.start || (a.end ?? NOW) - (b.end ?? NOW))) {
    const m = info.get(p.id), rows = laneRows[m.lane];
    const free = (r) => rows[r] === undefined || rows[r] + PAD <= m.x0;
    let pick = -1;
    const tryFrom = (ids) => { for (const q of ids || []) { const r = info.get(q); if (r && r.lane === m.lane && r.placed && free(r.row) && (pick < 0 || r.row < pick)) pick = r.row; } };
    tryFrom(claimPrev.get(p.id));
    if (pick < 0) tryFrom(preds.get(p.id));
    if (pick < 0) { pick = 0; while (!free(pick)) pick++; }
    rows[pick] = m.x1; m.row = pick; m.placed = true;
  }
  const GAP = 1.2; let yy = 0;
  const bands = LANES.map((l, i) => { const n = Math.max(1, laneRows[i].length); const b = { y0: yy, n }; yy += n + GAP; return b; });
  const totalRows = yy - GAP;
  const stage = $('#stage');
  const SW = Math.max(600, stage.clientWidth || 1000), SH = Math.max(400, (stage.clientHeight || 700) - 24);
  const WIDTH = X(2030), HEIGHT = WIDTH * SH / SW;
  const rowH = HEIGHT / totalRows;
  const Yof = (m) => -(bands[m.lane].y0 + m.row + 0.5) * rowH;

  // ---- claim geometry: arrows follow the transfer year -----------------------------------------------
  // tail: on the source's bar at x = transfer_year (clamped into the source's life);
  // head: on the heir's bar at x = max(transfer_year, heir start). Without a transfer_year the heir's start is a stand-in.
  const geom = new Map();
  claims.forEach((c) => {
    const s = info.get(c.source_id), h = info.get(c.heir_polity_id);
    const approx = c.transfer_year == null;
    const ty = approx ? h.s : c.transfer_year;
    const tail = Math.min(Math.max(ty, s.s), s.e);
    const head = Math.max(ty, h.s, tail);
    geom.set(c.id, { tail, head, approx, clamped: tail !== ty });
  });

  // ---- graph -----------------------------------------------------------------------------------------
  const g = new graphology.MultiDirectedGraph();
  for (const p of polities) {
    const m = info.get(p.id), y = Yof(m);
    g.addNode('p:' + p.id, { x: m.x0, y, size: 2, color: FAINT, kind: 'start', pid: p.id });
    g.addNode('e:' + p.id, { x: m.x1, y, size: 1.5, color: FAINT, kind: 'end', pid: p.id });
    g.addEdgeWithKey('s:' + p.id, 'p:' + p.id, 'e:' + p.id, { size: 5, color: FAINT, kind: 'span', pid: p.id, head: 'none' });
  }
  claims.forEach((c) => {
    const s = info.get(c.source_id), h = info.get(c.heir_polity_id), gm = geom.get(c.id);
    const col = MODE[c.transfer_mode] ? MODE[c.transfer_mode].color : '#777';
    g.addNode('ca:' + c.id, { x: X(gm.tail), y: Yof(s), size: 2.6, color: col, kind: 'anchor', cid: c.id, pid: c.source_id });
    g.addNode('cb:' + c.id, { x: X(gm.head), y: Yof(h), size: 2.6, color: col, kind: 'anchor', cid: c.id, pid: c.heir_polity_id });
    const st = strengthOf(c);
    g.addEdgeWithKey('c:' + c.id, 'ca:' + c.id, 'cb:' + c.id, {
      kind: 'claim', cid: c.id, color: col, size: 3 * (st == null ? 1.1 : 1.2 + st * 1.1), head: 'arrow',
      gapc: repudiates(c) ? 'rgba(0,0,0,0)' : col,
    });
  });

  // ---- focus state ----------------------------------------------------------------------------------------
  const REL_ORDER = ['continuation', 'replacement', 'revival', 'later_occupant', 'coexisted', 'kin'];
  const REL_GLOSS = {
    continuation: 'shared_territory_count above 0, gap at most 50 years, same ethnicity id',
    replacement: 'shared_territory_count above 0, gap at most 50 years, different ethnicity id',
    revival: 'shared_territory_count above 0, gap over 50 years, same ethnicity id',
    later_occupant: 'shared_territory_count above 0, gap over 50 years, different ethnicity id',
    coexisted: 'gap below -10 years, tested after kin',
    kin: 'shared_territory_count is 0 (a computed count, not a true test of overlap)',
  };
  const relOn = new Set(['continuation', 'replacement', 'revival']);
  let hoverPid = null, pinPid = null, pinClaim = null;
  let tiers = null;           // null = overview
  let tierClaim = new Map();  // claim id -> 'live' | 'rival'
  let candShown = [];         // candidates currently drawn
  let tempKeys = [];
  const focusPid = () => hoverPid || pinPid;

  function chainOf(id) {
    const set = new Set([id]);
    for (const m of [claimNext, claimPrev]) { const st = [id]; while (st.length) for (const n of m.get(st.pop()) || []) if (!set.has(n)) { set.add(n); st.push(n); } }
    return set;
  }
  function candidatesOf(pid) {
    return (candBy.get(pid) || new Set()).size ? [...candBy.get(pid)].map((e) => ({ e, other: e.from === pid ? e.to : e.from, earlier: e.from === pid })) : [];
  }

  function recompute() {
    // temp pencil edges first
    tempKeys.forEach((k) => { if (g.hasEdge(k)) g.dropEdge(k); });
    tempKeys.forEach((k) => { if (g.hasNode(k)) g.dropNode(k); });
    tempKeys = []; candShown = [];
    const f = focusPid();
    tiers = null; tierClaim = new Map();
    if (f) {
      tiers = new Map();
      const chain = chainOf(f);
      claims.forEach((c) => { if (chain.has(c.source_id) && chain.has(c.heir_polity_id)) tierClaim.set(c.id, 'live'); });
      tierClaim.forEach((_, id) => { const c = claimById.get(id); if (c.source_id === f || c.heir_polity_id === f) c.contested_with.forEach((r) => { if (!tierClaim.has(r) && claimById.has(r)) tierClaim.set(r, 'rival'); }); });
      chain.forEach((id) => tiers.set(id, 'chain'));
      tierClaim.forEach((t, id) => { if (t === 'rival') { const c = claimById.get(id); [c.source_id, c.heir_polity_id].forEach((p) => { if (!tiers.has(p)) tiers.set(p, 'rival'); }); } });
      candShown = candidatesOf(f).filter((x) => relOn.has(x.e.relation));
      candShown.forEach((x, i) => {
        const a = info.get(x.e.from), b = info.get(x.e.to);
        const xs = Math.min(Math.max(b.s, a.s), a.e), xt = Math.max(b.s, xs);
        const ka = 'xa:' + i, kb = 'xb:' + i, ke = 'x:' + i;
        g.addNode(ka, { x: X(xs), y: Yof(a), size: 1, color: PENCIL, kind: 'tmp', pid: x.e.from });
        g.addNode(kb, { x: X(xt), y: Yof(b), size: 1, color: PENCIL, kind: 'tmp', pid: x.e.to });
        g.addEdgeWithKey(ke, ka, kb, { kind: 'cand', size: 3.2, color: PENCIL, head: 'none' });
        tempKeys.push(ke, ka, kb);
        if (!tiers.has(x.other)) tiers.set(x.other, 'cand');
      });
      tiers.set(f, 'focus');
    } else if (pinClaim) {
      tiers = new Map();
      const c = claimById.get(pinClaim);
      tierClaim.set(c.id, 'live');
      c.contested_with.forEach((r) => claimById.has(r) && tierClaim.set(r, 'rival'));
      tierClaim.forEach((t, id) => { const k = claimById.get(id); [k.source_id, k.heir_polity_id].forEach((p) => { if (!tiers.has(p) || t === 'live') tiers.set(p, t === 'live' ? 'chain' : 'rival'); }); });
    }
    sigma.refresh();
    drawOverlay();
  }

  const BAR = {
    base:  { color: FAINT, size: 5, opacity: 0.55, z: 0 },
    claim: { color: INK, size: 11, opacity: 1, z: 2 },
    chain: { color: INK, size: 12, opacity: 1, z: 3 },
    focus: { color: INK, size: 15, opacity: 1, z: 4 },
    rival: { color: INK, size: 10, opacity: 0.5, z: 2 },
    cand:  { color: PENCIL, size: 8, opacity: 0.85, z: 1 },
    dim:   { color: DIMBAR, size: 4, opacity: 0.4, z: 0 },
  };
  function barTier(pid) {
    if (!tiers) return cpids.has(pid) ? 'claim' : 'base';
    return tiers.get(pid) || 'dim';
  }

  // ---- sigma ----------------------------------------------------------------------------------------------------
  const R = Sigma.rendering;
  const sigma = new Sigma(g, $('#graph'), {
    primitives: {
      edges: {
        paths: [R.pathLine()],
        extremities: [R.extremityArrow({ lengthRatio: 3.2, widthRatio: 3 })],
        variables: { gapc: { type: 'color', default: 'rgba(0,0,0,0)' } },
        layers: [R.layerDashed({ dashSize: { value: 9, mode: 'pixels' }, gapSize: { value: 6, mode: 'pixels' }, gapColor: { attribute: 'gapc' }, solidExtremities: 'head' })],
        defaultHead: 'none',
      },
    },
    styles: { stage: { background: 'rgba(0,0,0,0)' }, edges: { gapc: { attribute: 'gapc' }, head: { attribute: 'head' }, color: { attribute: 'color' }, size: { attribute: 'size' } } },
    nodeReducer: (id, d, a) => {
      if (a.kind === 'tmp') return { opacity: 0, size: 0.5 };
      if (a.kind === 'anchor') {
        const t = tierClaim.get(a.cid);
        if (tiers && !t) return { opacity: 0.1, size: 2 };
        return { opacity: 1, size: 2.8, depth: 'topNodes', zIndex: 5 };
      }
      const t = barTier(a.pid);
      const e = a.kind === 'end';
      const b = BAR[t];
      return { color: b.color, opacity: b.opacity, size: b.size / 2.6 * (e ? 0.8 : 1), zIndex: b.z };
    },
    edgeReducer: (k, d, a) => {
      if (a.kind === 'span') { const b = BAR[barTier(a.pid)]; return { color: b.color, gapc: b.color, size: b.size, opacity: b.opacity, zIndex: b.z, depth: 'edges', head: 'none' }; }
      if (a.kind === 'cand') return { opacity: 0.9, depth: 'topEdges', zIndex: 4, head: 'none', gapc: PENCIL };
      const t = tierClaim.get(a.cid);
      if (!tiers) return { opacity: 1, depth: 'topEdges', zIndex: 5 };
      if (pinClaim && !focusPid()) return { opacity: t === 'live' ? 1 : t === 'rival' ? 0.75 : 0.1, depth: 'topEdges', zIndex: 5 };
      return { opacity: t === 'live' ? 1 : t === 'rival' ? 0.6 : 0.1, depth: 'topEdges', zIndex: 5 };
    },
    settings: { enableEdgeEvents: true, hideEdgesOnMove: false, minCameraRatio: 0.01, maxCameraRatio: 2, zoomingRatio: 1.6, stagePadding: 24, zoomToSizeRatioFunction: () => 1, labelRenderedSizeThreshold: 1e9 },
  });
  window.__merged = { sigma, g, geom, info, claims };

  // ---- overlay: lane bands, time grid, axis labels, claim marks, labels -------------------------------------
  const NS = 'http://www.w3.org/2000/svg';
  const grid = $('#grid'), over = $('#overlay'), axis = $('#axis');
  function el(tag, attrs, parent) { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e; }
  const mctx = document.createElement('canvas').getContext('2d');
  const FONT = getComputedStyle(document.body).fontFamily;
  const tw = (t, size, bold) => { mctx.font = (bold ? '700 ' : '') + size + 'px ' + FONT; return mctx.measureText(t).width; };
  const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

  function gridYears(W) {
    const lo = invX(sigma.viewportToGraph({ x: 0, y: 0 }).x), hi = invX(sigma.viewportToGraph({ x: W, y: 0 }).x);
    const chosen = [], MIN = 66;
    for (const step of [1000, 500, 250, 100, 50, 25, 10, 5]) {
      for (let y = Math.ceil(Math.max(lo, -3000) / step) * step; y <= Math.min(hi, 2030); y += step) {
        const px = sigma.graphToViewport({ x: X(y), y: 0 }).x;
        if (px < -2 || px > W + 2) continue;
        if (chosen.every((c) => c.y !== y && Math.abs(c.px - px) >= MIN)) chosen.push({ y, px, step });
      }
    }
    return chosen;
  }
  const yearLabel = (y) => (y < 0 ? -y + ' BCE' : y === 0 ? '1 CE' : y < 1000 ? y + ' CE' : String(y));

  function drawOverlay() {
    const W = over.clientWidth, H = over.clientHeight;
    if (!W || !H) return;
    grid.innerHTML = ''; over.innerHTML = ''; axis.innerHTML = '';
    const vy = (gy) => sigma.graphToViewport({ x: 0, y: gy }).y;
    // lane bands (under the graph)
    const laneRects = [];
    LANES.forEach((l, i) => {
      const a = vy(-bands[i].y0 * rowH), b = vy(-(bands[i].y0 + bands[i].n) * rowH);
      const top = Math.min(a, b), bot = Math.max(a, b);
      el('rect', { x: 0, y: top, width: W, height: bot - top, fill: i % 2 ? 'rgba(120,100,60,.05)' : 'rgba(120,100,60,.11)' }, grid);
      if (bot > 0 && top < H) {
        const ty = Math.max(top + 12, 13);
        if (ty < bot) {
          const w = tw(l.name, 12, true);
          el('text', { x: 8, y: ty, 'font-size': 12, 'font-weight': 700, fill: '#6a5a3a', stroke: 'rgba(237,230,214,.9)', 'stroke-width': 3, 'paint-order': 'stroke' }, over).textContent = l.name;
          laneRects.push({ x: 4, y: ty - 12, w: w + 8, h: 16 });
        }
      }
    });
    // year gridlines and decluttered labels
    const years = gridYears(W);
    years.forEach((c) => {
      const major = c.step >= 500;
      el('line', { x1: c.px, x2: c.px, y1: 0, y2: H, stroke: c.y % 1000 === 0 ? 'rgba(80,60,20,.30)' : 'rgba(80,60,20,.14)', 'stroke-width': 1 }, grid);
      el('text', { x: c.px + 4, y: 16, 'font-size': 12, 'font-weight': major ? 700 : 400, fill: '#55483a' }, axis).textContent = yearLabel(c.y);
    });

    const reserved = laneRects.slice();
    const lineRects = [];
    // ---- claim marks (placed first; labels then avoid them)
    claims.forEach((c) => {
      const t = tierClaim.get(c.id);
      if (tiers && !t) return;
      const s = sigma.graphToViewport(g.getNodeAttributes('ca:' + c.id)), h = sigma.graphToViewport(g.getNodeAttributes('cb:' + c.id));
      if ((s.x < -40 && h.x < -40) || (s.x > W + 40 && h.x > W + 40) || (s.y < -40 && h.y < -40) || (s.y > H + 40 && h.y > H + 40)) return;
      const dx = h.x - s.x, dy = h.y - s.y, len = Math.hypot(dx, dy) || 1;
      const ux = dx / len, uy = dy / len;
      let nx = -uy, ny = ux; if (nx < 0 || (nx === 0 && ny < 0)) { nx = -nx; ny = -ny; } // marks go to the right of the line
      const mx = (s.x + h.x) / 2, my = (s.y + h.y) / 2;
      for (let d = 0; d <= len; d += 8) lineRects.push({ x: s.x + ux * d - 3, y: s.y + uy * d - 3, w: 6, h: 6 });
      const col = MODE[c.transfer_mode] ? MODE[c.transfer_mode].color : '#777';
      const op = t === 'rival' ? 0.7 : 1;
      const items = [{ kind: 'year', w: tw(yr(c.transfer_year == null ? geom.get(c.id).head : c.transfer_year), 12, true) + 4, h: 15 }];
      if (c.contested_with.length) items.push({ kind: 'contest', w: 17, h: 17 });
      if (c.contested_with_source) items.push({ kind: 'source', w: 17, h: 17 });
      if (c.exclusivity === 'shared') items.push({ kind: 'shared', w: 17, h: 17 });
      if (rejected(c).length) items.push({ kind: 'rejected', w: 17, h: 17 });
      let along = -((items.length - 1) / 2) * 20;
      items.forEach((it) => {
        let placed = null;
        for (const [da, dn] of [[0, 15], [0, 30], [24, 15], [-24, 15], [0, -15], [48, 15], [-48, 15], [0, -30], [24, 30], [-24, 30]]) {
          const cx = mx + ux * (along + da) + nx * dn, cy = my + uy * (along + da) + ny * dn;
          const r = { x: cx - it.w / 2, y: cy - it.h / 2, w: it.w, h: it.h, cx, cy };
          if (!reserved.some((q) => hit(r, q))) { placed = r; break; }
        }
        if (!placed) { const cx = mx + ux * along + nx * 15, cy = my + uy * along + ny * 15; placed = { x: cx - it.w / 2, y: cy - it.h / 2, w: it.w, h: it.h, cx, cy }; }
        reserved.push(placed);
        along += 20;
        const { cx, cy } = placed;
        const grp = el('g', { opacity: op }, over);
        if (it.kind === 'year') {
          el('text', { x: cx, y: cy + 4.5, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: col, stroke: '#ede6d6', 'stroke-width': 3.5, 'paint-order': 'stroke' }, grp).textContent = yr(c.transfer_year == null ? geom.get(c.id).head : c.transfer_year);
        } else if (it.kind === 'contest') {
          el('circle', { cx, cy, r: 8, fill: '#f6efe0', stroke: WARN, 'stroke-width': 2 }, grp);
          el('text', { x: cx, y: cy + 4.5, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: WARN }, grp).textContent = '≠';
        } else if (it.kind === 'source') {
          el('path', { d: `M${cx} ${cy - 9}L${cx + 9} ${cy}L${cx} ${cy + 9}L${cx - 9} ${cy}Z`, fill: '#f6efe0', stroke: WARN, 'stroke-width': 2 }, grp);
          el('text', { x: cx, y: cy + 4.5, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: WARN }, grp).textContent = '≠';
        } else if (it.kind === 'shared') {
          el('rect', { x: cx - 8, y: cy - 8, width: 16, height: 16, rx: 3, fill: '#f6efe0', stroke: '#55483a', 'stroke-width': 1.5 }, grp);
          el('text', { x: cx, y: cy + 4.5, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: '#55483a' }, grp).textContent = '∥';
        } else {
          el('circle', { cx, cy, r: 8, fill: WARN }, grp);
          el('path', { d: `M${cx - 3.5} ${cy - 3.5}L${cx + 3.5} ${cy + 3.5}M${cx + 3.5} ${cy - 3.5}L${cx - 3.5} ${cy + 3.5}`, stroke: '#f6efe0', 'stroke-width': 2 }, grp);
        }
      });
    });

    // ---- polity labels: claim polities at overview; the traced chain, focus and candidates on focus
    const want = [];
    if (!tiers) cpids.forEach((id) => want.push([id, 'claim']));
    else {
      const order = { focus: 0, chain: 1, rival: 2, cand: 3 };
      [...tiers].filter(([, t]) => order[t] != null).sort((a, b) => order[a[1]] - order[b[1]]).forEach(([id, t]) => want.push([id, t]));
    }
    want.forEach(([id, t]) => {
      const m = info.get(id), p = byId.get(id);
      const sa = sigma.graphToViewport({ x: m.x0, y: Yof(m) }), ea = sigma.graphToViewport({ x: m.x1, y: Yof(m) });
      const x0 = Math.max(sa.x, 4), x1 = Math.min(ea.x, W - 4);
      if (x1 < x0 || sa.y < 6 || sa.y > H - 4) return;
      const size = t === 'focus' ? 14 : 12, bold = t === 'focus' || t === 'chain' || t === 'claim';
      const w = tw(p.name, size, bold) + 4, h = size + 2;
      let spot = null;
      let soft = true;
      const tryAt = (x, y) => { const r = { x, y, w, h }; if (r.x < 2 || r.x + w > W - 2 || r.y < 2 || r.y + h > H - 2) return false; if (reserved.some((q) => hit(r, q))) return false; if (soft && lineRects.some((q) => hit(r, q))) return false; spot = r; return true; };
      const yAbove = sa.y - 7 - h, yBelow = sa.y + 6;
      for (const pass of [true, false]) {
        soft = pass;
        outer: for (const yy2 of [yAbove, yBelow, yAbove - h - 1, yBelow + h + 1]) {
          for (let dx = 0; x0 + dx <= Math.max(x1 - 20, x0); dx += 28) if (tryAt(x0 + dx, yy2)) break outer;
          if (x1 - w >= x0) if (tryAt(x1 - w, yy2)) break outer;
        }
        if (!spot) { const ym = sa.y - h / 2; tryAt(sa.x - w - 6, ym) || tryAt(ea.x + 6, ym); }
        if (spot) break;
      }
      if (!spot) return;
      reserved.push(spot);
      const col = t === 'cand' ? PENCIL : INK;
      el('text', { x: spot.x + 2, y: spot.y + size - 1, 'font-size': size, 'font-weight': bold ? 700 : 400, 'font-style': t === 'cand' ? 'italic' : 'normal', fill: col, stroke: 'rgba(237,230,214,.92)', 'stroke-width': 3.5, 'paint-order': 'stroke' }, over).textContent = p.name;
    });
  }
  sigma.on('afterRender', drawOverlay);
  window.addEventListener('resize', drawOverlay);

  // ---- interaction -----------------------------------------------------------------------------------------------------
  let leaveTimer = null;
  function setHover(pid) {
    clearTimeout(leaveTimer);
    if (pid === hoverPid) return;
    if (pid) { hoverPid = pid; apply(); }
    else leaveTimer = setTimeout(() => { hoverPid = null; apply(); }, 60);
  }
  function apply() { recompute(); renderPanel(); }
  function pin(pid, zoom) {
    pinPid = pid; pinClaim = null; hoverPid = null;
    apply();
    if (zoom && pid) zoomTo(tiers ? [...tiers].filter(([, t]) => t === 'focus' || t === 'chain').map(([i]) => i) : [pid]);
  }
  function selectClaim(cid) { pinClaim = cid; pinPid = null; hoverPid = null; apply(); const c = claimById.get(cid); zoomTo([c.source_id, c.heir_polity_id]); }
  function clear() { pinPid = null; pinClaim = null; hoverPid = null; apply(); }
  function zoomTo(ids) {
    const pts = ids.flatMap((id) => [sigma.getNodeDisplayData('p:' + id), sigma.getNodeDisplayData('e:' + id)]).filter(Boolean);
    if (!pts.length) return;
    const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 0.05);
    sigma.getCamera().animate({ x: cx, y: cy, ratio: Math.min(1, Math.max(0.12, span * 1.5)) }, { duration: 600 });
  }
  sigma.on('enterNode', ({ node }) => { $('#graph').style.cursor = 'pointer'; const a = g.getNodeAttributes(node); if (a.kind !== 'tmp') setHover(a.pid); });
  sigma.on('leaveNode', () => { $('#graph').style.cursor = ''; setHover(null); });
  sigma.on('enterEdge', ({ edge }) => { const a = g.getEdgeAttributes(edge); $('#graph').style.cursor = 'pointer'; if (a.kind === 'span') setHover(a.pid); });
  sigma.on('leaveEdge', () => { $('#graph').style.cursor = ''; setHover(null); });
  sigma.on('clickNode', ({ node }) => { const a = g.getNodeAttributes(node); if (a.kind === 'anchor') selectClaim(a.cid); else if (a.kind !== 'tmp') pin(pinPid === a.pid ? null : a.pid, false); });
  sigma.on('clickEdge', ({ edge }) => { const a = g.getEdgeAttributes(edge); if (a.kind === 'claim') selectClaim(a.cid); else if (a.kind === 'span') pin(pinPid === a.pid ? null : a.pid, false); });
  sigma.on('clickStage', clear);

  // ---- panel -------------------------------------------------------------------------------------------------------------------
  const claimLink = (id) => { const c = claimById.get(id); return `<button type="button" class="lk" data-claim="${esc(id)}">${esc(c ? c.heir_name + ' from ' + c.source_name : id)}</button>`; };
  const polLink = (id) => `<button type="button" class="lk" data-pol="${esc(id)}">${esc(pname(id))}</button>`;
  const yrs = (p) => yr(p.start) + ' to ' + (p.end == null ? 'ongoing' : yr(p.end));
  const affirmedKeys = (c) => c.axes.filter((a) => a.stance === 'affirmed' && a.title_key).map((a) => a.title_key);

  function contestHtml(c) {
    let out = '';
    if (c.contested_with.length) {
      const items = c.contested_with.map((id) => {
        const r = claimById.get(id);
        const keys = r ? affirmedKeys(c).filter((k) => affirmedKeys(r).includes(k)) : [];
        return '<li>' + (r ? claimLink(id) + ' (' + yr(r.transfer_year) + ')' + (keys.length ? ' <span class="pill">' + esc(keys[0]) + '</span>' : '') : esc(id)) + '</li>';
      }).join('');
      out += `<div class="contest"><b>In contest with other claims (computed, not authored).</b> Two claims are in contest when both are exclusive, both have an affirmed axis carrying the same title key, and their active periods overlap; the key names the title asserted, whatever the source. Heirs that fully recognise each other as co-holders of the office are not counted.<ul>${items}</ul></div>`;
    }
    if (c.contested_with_source) {
      out += `<div class="contest"><b>Also in contest with its own source (computed).</b> This claim is exclusive and affirms the title ${affirmedKeys(c).map((k) => '<span class="pill">' + esc(k) + '</span>').join(' ') || ''}, and its source ${esc(c.source_name)} was still ongoing at the transfer year (${esc(c.source_temporal_status)}).</div>`;
    }
    return out;
  }

  function claimDetail(c) {
    const m = MODE[c.transfer_mode], gm = geom.get(c.id);
    const geo = gm.approx ? `<dd>Approximate: this claim has no transfer year, so the arrow ends at the heir's first year (${yr(info.get(c.heir_polity_id).s)}).</dd>`
      : `<dd>From ${esc(c.source_name)}'s bar at ${yr(gm.tail)}${gm.clamped ? ' (the source ended at ' + yr(gm.tail) + ', before the transfer year)' : ''} to ${esc(c.heir_name)}'s bar at ${yr(gm.head)}${gm.head !== c.transfer_year ? ' (the heir begins then)' : ''}.</dd>`;
    return `<h2 class="title">${esc(c.source_name)} <span class="arrow">&rarr;</span> ${esc(c.heir_name)}</h2>
      <dl>
        <dt>Claim</dt><dd><code>${esc(c.id)}</code></dd>
        <dt>Transfer year</dt><dd>${c.transfer_year == null ? 'not recorded' : yr(c.transfer_year)}${c.temporal_gap_years ? ' (source ended ' + c.temporal_gap_years + ' y earlier)' : ''}</dd>
        <dt>Transfer mode</dt><dd><b style="color:${m ? m.color : INK}">${esc(c.transfer_mode)}</b>${m ? ' — ' + m.gloss : ''}</dd>
        <dt>Mechanism</dt><dd>${esc(human(c.mechanism))}</dd>
        <dt>Topology</dt><dd>${esc(c.topology)}</dd>
        <dt>Exclusivity</dt><dd>${esc(c.exclusivity)}</dd>
        <dt>Source</dt><dd>${esc(c.source_type)}, ${esc(c.source_temporal_status)}</dd>
        <dt>Provenance</dt><dd>${esc(c.provenance)}</dd>
        <dt>Arrow drawn</dt>${geo}
      </dl>
      <h2>Axes</h2>
      <ul>${c.axes.map((a) => `<li><b>${esc(human(a.axis))}</b> — ${esc(a.stance)}, strength ${a.strength == null ? 'not rated' : a.strength}${a.title_key ? ' <span class="pill">' + esc(a.title_key) + '</span>' : ''}<br><span class="d">${esc(a.note)}</span></li>`).join('') || '<li>none</li>'}</ul>
      <h2>Note</h2><blockquote>${esc(c.note)}</blockquote>
      ${c.recognition.length ? `<h2>Observers</h2><ul>${c.recognition.map((r) => `<li><b>${esc(r.observer_name || r.observer_id)}</b> ${esc(r.degree)}${r.year != null ? ' (' + yr(r.year) + ')' : ''}<br><span class="d">${esc(r.note)}</span></li>`).join('')}</ul>` : '<p class="d">No recognition or rejection recorded.</p>'}
      ${contestHtml(c)}`;
  }

  function polityPanel(pid) {
    const p = byId.get(pid), m = info.get(pid);
    const asH = claims.filter((c) => c.heir_polity_id === pid), asS = claims.filter((c) => c.source_id === pid);
    const chain = chainOf(pid); chain.delete(pid);
    const cl = (arr) => '<ul>' + arr.map((c) => '<li>' + claimLink(c.id) + ' (' + yr(c.transfer_year) + ', ' + esc(c.transfer_mode) + ')</li>').join('') + '</ul>';
    const decided = `<h2 class="ink">Decided claims</h2>` + (asH.length || asS.length
      ? (asH.length ? '<p class="d">Inherits from</p>' + cl(asH) : '') + (asS.length ? '<p class="d">Passes to</p>' + cl(asS) : '') +
        (chain.size ? `<p class="d">Traced along decided claims: ${[...chain].sort((a, b) => byId.get(a).start - byId.get(b).start).map(polLink).join(', ')}</p>` : '')
      : '<p class="hint">No decided claim names this polity. That means not curated yet, not that nothing was inherited.</p>');
    const all = candidatesOf(pid);
    const counts = {}; all.forEach((x) => { counts[x.e.relation] = (counts[x.e.relation] || 0) + 1; });
    const chips = REL_ORDER.map((r) => `<button type="button" class="chip" data-rel="${r}" aria-pressed="${relOn.has(r)}" title="${esc(REL_GLOSS[r])}">${human(r)} ${counts[r] || 0}</button>`).join('');
    const shown = all.filter((x) => relOn.has(x.e.relation));
    const groups = REL_ORDER.filter((r) => relOn.has(r)).map((r) => {
      const xs = shown.filter((x) => x.e.relation === r).sort((a, b) => byId.get(a.other).start - byId.get(b.other).start);
      if (!xs.length) return '';
      return `<p class="d"><b>${human(r)}</b>: ${esc(REL_GLOSS[r])}</p><ul class="pn">${xs.slice(0, 40).map((x) => `<li>${x.earlier ? 'listed first, then' : 'listed after'} ${polLink(x.other)} <span class="d">${yrs(byId.get(x.other))}</span></li>`).join('')}${xs.length > 40 ? '<li>… ' + (xs.length - 40) + ' more</li>' : ''}</ul>`;
    }).join('');
    const cand = `<h2 class="pencil">Computed candidates — evidence, not decisions</h2>
      <p class="d">A script paired polities by a computed territory count and dates (docs/model/graph.md). A relation type is a kind, not a rank; lists are in time order, none is best. Direction is the computed ordering, not a transfer. Pairs already covered by a decided claim are left out.</p>
      <div class="chips">${chips}</div>
      ${shown.length ? groups : '<p class="hint">No candidate of the selected types.</p>'}`;
    return `<h2 class="title">${esc(p.name)}</h2><p class="d">${yrs(p)} · lane: ${esc(LANES[m.lane].name)} (approximate grouping)</p>${decided}${cand}`;
  }

  function renderPanel() {
    const p = $('#panel');
    const f = focusPid();
    if (f) p.innerHTML = polityPanel(f);
    else if (pinClaim) p.innerHTML = claimDetail(claimById.get(pinClaim));
    else p.innerHTML = `<h2 class="title">Overview</h2>
      <p class="hint">Hover or click a polity bar, or an arrow, or search by name. ${claims.length} decided claims touch ${cpids.size} of ${polities.length} polities; computed candidate edges number ${candAll.length} and appear only for the polity in focus.</p>`;
    p.querySelectorAll('[data-claim]').forEach((b) => b.addEventListener('click', () => selectClaim(b.dataset.claim)));
    p.querySelectorAll('[data-pol]').forEach((b) => b.addEventListener('click', () => pin(b.dataset.pol, true)));
    p.querySelectorAll('[data-rel]').forEach((b) => b.addEventListener('click', () => { const r = b.dataset.rel; relOn.has(r) ? relOn.delete(r) : relOn.add(r); apply(); }));
  }

  // ---- legend --------------------------------------------------------------------------------------------------------------------------
  function swatch(color, w, dashed) {
    return `<svg width="46" height="14"><line x1="2" x2="38" y1="7" y2="7" stroke="${color}" stroke-width="${w}"${dashed ? ' stroke-dasharray="7 5"' : ''}/><path d="M36 2L45 7L36 12Z" fill="${color}"/></svg>`;
  }
  const bar = (color, w, op) => `<svg width="46" height="14"><line x1="2" x2="44" y1="7" y2="7" stroke="${color}" stroke-width="${w}" opacity="${op || 1}" stroke-linecap="round"/></svg>`;
  const mk = (inner) => `<svg width="22" height="18">${inner}</svg>`;
  $('#legend').innerHTML = `
    <h2>Polity bars</h2>
    <div class="key">${bar(FAINT, 2.5, 0.6)}<span><b>Faint</b> <span class="d">a polity with no decided claim; from first to last year</span></span></div>
    <div class="key">${bar(INK, 4)}<span><b>Ink</b> <span class="d">a polity named by a decided claim</span></span></div>
    <div class="key">${bar(PENCIL, 3)}<span><b>Pencil</b> <span class="d">a computed candidate of the focused polity</span></span></div>
    <h2>Decided claim arrows</h2>
    <p class="d" style="margin:0 0 .3rem">The dot at the tail sits on the source's bar at the transfer year, or at the source's last year if it had already ended; the head lands on the heir's bar at the transfer year, or at the heir's first year if that is later. Arrows never run backward in time.</p>
    ${Object.keys(MODE).map((k) => `<div class="key">${swatch(MODE[k].color, 3)}<span><b>${MODE[k].label}</b> <span class="d">${k}</span></span></div>`).join('')}
    <div class="key">${swatch(INK, 1.5)}<span>thin: not rated</span> ${swatch(INK, 6)}<span>thick: strength 5</span></div>
    <div class="key">${swatch(INK, 3)}<span>solid: no axis repudiated</span></div>
    <div class="key">${swatch(INK, 3, true)}<span>dashed: some axis is repudiated</span></div>
    <h2>Marks on an arrow</h2>
    <div class="key">${mk(`<circle cx="11" cy="9" r="8" fill="#f6efe0" stroke="${WARN}" stroke-width="2"/><text x="11" y="13.5" text-anchor="middle" font-size="13" font-weight="700" fill="${WARN}">≠</text>`)}<span><b>In contest</b> <span class="d">computed: another exclusive claim to the same title, active at the same time; mutual co-holders excepted</span></span></div>
    <div class="key">${mk(`<path d="M11 0L20 9L11 18L2 9Z" fill="#f6efe0" stroke="${WARN}" stroke-width="2"/><text x="11" y="13.5" text-anchor="middle" font-size="12" font-weight="700" fill="${WARN}">≠</text>`)}<span><b>Contests its source</b> <span class="d">computed: exclusive, and the source was still ongoing at the transfer</span></span></div>
    <div class="key">${mk(`<rect x="3" y="1" width="16" height="16" rx="3" fill="#f6efe0" stroke="#55483a" stroke-width="1.5"/><text x="11" y="13.5" text-anchor="middle" font-size="12" font-weight="700" fill="#55483a">∥</text>`)}<span><b>Shared</b> <span class="d">non-exclusive: more than one heir may hold it</span></span></div>
    <div class="key">${mk(`<circle cx="11" cy="9" r="8" fill="${WARN}"/><path d="M7.5 5.5L14.5 12.5M14.5 5.5L7.5 12.5" stroke="#f6efe0" stroke-width="2"/>`)}<span><b>Rejected</b> <span class="d">an observer polity refused the claim</span></span></div>
    <p class="d">The year beside an arrow is its transfer year. Lanes group polities by their main territory through a hand table, so they are an approximate presentation grouping. The time axis is compressed before 1000 and stretched after 1500.</p>`;

  // ---- search + reset ------------------------------------------------------------------------------------------------------------------
  const dl = $('#names');
  polities.slice().sort((a, b) => a.name.localeCompare(b.name)).forEach((p) => { const o = document.createElement('option'); o.value = p.name; dl.appendChild(o); });
  $('#q').addEventListener('change', (ev) => {
    const v = ev.target.value.trim().toLowerCase();
    if (!v) return;
    const p = polities.find((x) => x.name.toLowerCase() === v) || polities.find((x) => x.name.toLowerCase().includes(v));
    if (p) pin(p.id, true);
  });
  $('#reset').addEventListener('click', () => { clear(); sigma.getCamera().animatedReset({ duration: 400 }); });

  window.__merged.pin = pin;
  $('#status').textContent = `${polities.length} polities · ${claims.length} decided claims · ${candAll.length} computed candidate edges (hidden until focus)`;
  recompute();
  renderPanel();
  setTimeout(drawOverlay, 200);
})();
