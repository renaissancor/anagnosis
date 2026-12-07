// Lab variant A: time lanes. Fixed coordinates, no force layout.
// x = piecewise-compressed year, y = regional lane then packed sub-row.
// Each polity is two nodes joined by a pale "span" edge: start node (named) and end node.
// Succession edges leave the predecessor's END node and arrive at the successor's START node.
(async function () {
  const $ = (id) => document.getElementById(id);
  const get = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); });
  const [polities, succ, claims] = await Promise.all([get('/api/polity'), get('/api/succession'), get('/api/claim')]);
  const NOW = 2025;

  // ---- lanes: territory -> lane (hand table over /api/territory ids; no region field exists there)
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
  const unplaced = LANES.length - 1;
  function laneOf(p) {
    const count = {};
    for (const t of p.territories) { const l = laneOfTerr[t] ?? unplaced; count[l] = (count[l] || 0) + 1; }
    let best = unplaced, n = 0;
    for (const t of p.territories) { const l = laneOfTerr[t] ?? unplaced; if (count[l] > n) { n = count[l]; best = l; } }
    return best; // dominant lane; ties go to the first territory listed
  }

  // ---- time scale: sparse deep past is compressed, recent centuries get room
  const KNOTS = [[-3000, 0], [-1000, 250], [0, 520], [1000, 900], [1500, 1350], [1800, 2000], [2030, 2700]];
  const X = (y) => {
    if (y <= KNOTS[0][0]) return KNOTS[0][1];
    for (let i = 1; i < KNOTS.length; i++) {
      const [y1, x1] = KNOTS[i];
      if (y <= y1) { const [y0, x0] = KNOTS[i - 1]; return x0 + ((y - y0) / (y1 - y0)) * (x1 - x0); }
    }
    return KNOTS[KNOTS.length - 1][1];
  };

  // ---- graph topology among known polities
  const byId = new Map(polities.map((p) => [p.id, p]));
  const claimEdges = claims.filter((c) => byId.has(c.source_id) && byId.has(c.heir_polity_id));
  const claimKey = new Set(claimEdges.map((c) => c.source_id + '>' + c.heir_polity_id));
  const candEdges = succ.filter((e) => byId.has(e.from) && byId.has(e.to) && e.from !== e.to && !claimKey.has(e.from + '>' + e.to));
  const preds = new Map(), succs = new Map();
  const link = (a, b) => {
    (succs.get(a) || succs.set(a, new Set()).get(a)).add(b);
    (preds.get(b) || preds.set(b, new Set()).get(b)).add(a);
  };
  [...candEdges.map((e) => [e.from, e.to]), ...claimEdges.map((c) => [c.source_id, c.heir_polity_id])].forEach(([a, b]) => link(a, b));

  // ---- pack polities into sub-rows per lane, preferring the row a predecessor just vacated
  const info = new Map();
  for (const p of polities) info.set(p.id, { lane: laneOf(p), x0: X(p.start), x1: X(p.end == null ? NOW : Math.max(p.end, p.start + 1)), row: 0 });
  const laneRows = LANES.map(() => []); // each: array of last x1 per row
  const PAD = 6;
  for (const p of [...polities].sort((a, b) => a.start - b.start || (a.end ?? NOW) - (b.end ?? NOW))) {
    const m = info.get(p.id), rows = laneRows[m.lane];
    const free = (r) => rows[r] === undefined || rows[r] + PAD <= m.x0;
    let pick = -1;
    for (const q of preds.get(p.id) || []) { const r = info.get(q); if (r.lane === m.lane && r.placed && free(r.row) && (pick < 0 || r.row < pick)) pick = r.row; }
    if (pick < 0) { pick = 0; while (!free(pick)) pick++; }
    rows[pick] = m.x1; m.row = pick; m.placed = true;
  }
  // lane bands: y offset per lane
  const GAP = 1.5; let yy = 0;
  const bands = LANES.map((l, i) => { const n = Math.max(1, laneRows[i].length); const b = { y0: yy, n }; yy += n + GAP; return b; });
  const totalRows = yy - GAP;
  const WIDTH = X(2030), HEIGHT = WIDTH * 0.55; // keep roughly screen-shaped so sigma does not squash the view
  const rowH = HEIGHT / totalRows;
  const Y = (m) => -(bands[m.lane].y0 + m.row + 0.5) * rowH; // graph y grows upward; lanes read top to bottom

  // ---- build the graphology graph
  const g = new graphology.Graph({ multi: false, type: 'directed' });
  for (const p of polities) {
    const m = info.get(p.id), col = LANES[m.lane].color, y = Y(m);
    g.addNode(p.id, { label: p.name, x: X(p.start), y, size: 4, color: col, kind: 'start', pid: p.id });
    g.addNode(p.id + '#end', { label: null, x: m.x1, y, size: 1.6, color: col, kind: 'end', pid: p.id });
    g.addEdge(p.id, p.id + '#end', { size: 3, color: col, kind: 'span', head: 'none' });
  }
  const addSucc = (a, b, attrs) => { try { g.addEdge(a + '#end', b, { ...attrs, from: a, to: b }); } catch (e) { /* duplicate */ } };
  for (const e of candEdges) addSucc(e.from, e.to, { size: 1, color: '#a39f94', kind: 'cand' });
  for (const c of claimEdges) addSucc(c.source_id, c.heir_polity_id, { size: 3, color: '#1a1612', kind: 'claim' });

  // ---- chain on hover
  // Hover shows direct neighbours only: the full candidate closure is hundreds of polities and unreadable.
  // Decided claims are followed all the way, since they are few.
  const claimNext = new Map(), claimPrev = new Map();
  for (const c of claimEdges) {
    (claimNext.get(c.source_id) || claimNext.set(c.source_id, new Set()).get(c.source_id)).add(c.heir_polity_id);
    (claimPrev.get(c.heir_polity_id) || claimPrev.set(c.heir_polity_id, new Set()).get(c.heir_polity_id)).add(c.source_id);
  }
  function chain(id) {
    const set = new Set([id]);
    for (const n of preds.get(id) || []) set.add(n);
    for (const n of succs.get(id) || []) set.add(n);
    for (const map of [claimNext, claimPrev]) { const st = [id]; while (st.length) for (const n of map.get(st.pop()) || []) if (!set.has(n)) { set.add(n); st.push(n); } }
    return set;
  }
  let focus = null, focusSet = null, showCand = false;
  const DIM = '#e8e3d4';

  const renderer = new Sigma(g, $('sigma'), {
    primitives: { edges: { extremities: [Sigma.rendering.extremityArrow({ lengthRatio: 6, widthRatio: 4 })], defaultHead: 'none' } },
    settings: { labelRenderedSizeThreshold: 3, labelDensity: 0.7, labelGridCellSize: 110, minCameraRatio: 0.012, maxCameraRatio: 3, zoomingRatio: 1.6, enableEdgeEvents: false, stagePadding: 40, hideEdgesOnMove: false },
    nodeReducer: (key, data, a) => {
      if (!focusSet) return a.kind === 'end' ? { size: 1.3 } : { labelPosition: 'above' };
      if (focusSet.has(a.pid)) return a.kind === 'start' ? { size: 6, zIndex: 2, labelVisibility: 'visible', labelPosition: 'above', color: a.pid === focus ? '#000' : data.color } : { size: 2.5, zIndex: 2 };
      return { labelPosition: 'above', color: DIM, label: null, size: a.kind === 'end' ? 0.8 : 2.5, zIndex: 0 };
    },
    edgeReducer: (key, data, a) => {
      const base = a.kind === 'span' ? { head: 'none' } : { head: 'arrow' };
      if (!focusSet) return a.kind === 'span' ? { ...base, opacity: 0.4 } : a.kind === 'cand' ? { ...base, opacity: showCand ? 0.5 : 0.07 } : base;
      const inChain = a.kind === 'span' ? focusSet.has(a.pid || g.getNodeAttribute(g.source(key), 'pid')) : (a.from === focus || a.to === focus || a.kind === 'claim') && focusSet.has(a.from) && focusSet.has(a.to);
      if (!inChain) return { ...base, color: DIM, size: 0.6, opacity: 0.35, zIndex: 0 };
      if (a.kind === 'span') return { ...base, size: 4, opacity: 1, zIndex: 2 };
      return { ...base, color: a.kind === 'claim' ? '#000' : a.to === focus ? '#0b7a8a' : '#c4510a', size: a.kind === 'claim' ? 3 : 1.6, opacity: 1, zIndex: 3 };
    },
  });

  // ---- hover info + focus
  const yrs = (p) => `${p.start < 0 ? -p.start + ' BCE' : p.start} – ${p.end == null ? 'ongoing' : p.end < 0 ? -p.end + ' BCE' : p.end}`;
  const nm = (id) => byId.get(id).name;
  function setFocus(id) {
    focus = id; focusSet = id ? chain(id) : null;
    renderer.refresh();
    if (!id) { $('info').innerHTML = '<b>Hover a polity</b><br>Its chain of predecessors and successors lights up. Arrows point from predecessor to successor, leaving at the end of the old polity and arriving at the start of the new one.'; return; }
    const p = byId.get(id), P = [...(preds.get(id) || [])].map(nm), S = [...(succs.get(id) || [])].map(nm);
    $('info').innerHTML = `<b>${p.name}</b><br>${yrs(p)} · ${LANES[info.get(id).lane].name}` +
      `<br>${P.length ? 'From (candidates unless inked): ' + P.slice(0, 6).join('; ') + (P.length > 6 ? '…' : '') : 'No predecessor listed'}` +
      `<br>${S.length ? 'To: ' + S.slice(0, 6).join('; ') + (S.length > 6 ? '…' : '') : 'No successor listed'}` +
      `<br><i>${focusSet.size - 1} polities lit: orange = successors, teal = predecessors, black = decided claims</i>`;
  }
  let pinned = null;
  renderer.on('enterNode', ({ node }) => { if (!pinned) setFocus(g.getNodeAttribute(node, 'pid')); });
  renderer.on('leaveNode', () => { if (!pinned) setFocus(null); });
  renderer.on('clickNode', ({ node }) => { const id = g.getNodeAttribute(node, 'pid'); pinned = pinned === id ? null : id; setFocus(pinned); });
  renderer.on('clickStage', () => { pinned = null; setFocus(null); });

  // ---- search
  const dl = $('names');
  polities.slice().sort((a, b) => a.name.localeCompare(b.name)).forEach((p) => { const o = document.createElement('option'); o.value = p.name; dl.appendChild(o); });
  $('q').addEventListener('change', (ev) => {
    const v = ev.target.value.trim().toLowerCase();
    const p = polities.find((x) => x.name.toLowerCase() === v) || polities.find((x) => x.name.toLowerCase().includes(v));
    if (!p) return;
    pinned = p.id; setFocus(p.id);
    const d = renderer.getNodeDisplayData(p.id);
    renderer.getCamera().animate({ x: d.x, y: d.y, ratio: 0.5 }, { duration: 700 });
  });

  // ---- axis + lane grid on a canvas behind sigma
  const cv = $('grid'), ctx = cv.getContext('2d');
  const yearLabel = (y) => (y < 0 ? -y + ' BCE' : y === 0 ? '1 CE' : y + '');
  function drawGrid() {
    const dpr = window.devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight;
    if (cv.width !== w * dpr) { cv.width = w * dpr; cv.height = h * dpr; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    const vx = (year) => renderer.graphToViewport({ x: X(year), y: 0 }).x;
    const vy = (gy) => renderer.graphToViewport({ x: 0, y: gy }).y;
    // lane bands
    ctx.font = '12px system-ui,sans-serif'; ctx.textBaseline = 'top';
    LANES.forEach((l, i) => {
      const top = vy(-bands[i].y0 * rowH), bot = vy(-(bands[i].y0 + bands[i].n) * rowH);
      const a = Math.min(top, bot), b = Math.max(top, bot);
      ctx.fillStyle = i % 2 ? 'rgba(120,100,60,.05)' : 'rgba(120,100,60,.10)'; ctx.fillRect(0, a, w, b - a);
      ctx.fillStyle = l.color; ctx.fillRect(0, a, 4, b - a);
      if (b > 0 && a < h) { ctx.fillStyle = l.color; ctx.font = 'bold 12px system-ui,sans-serif'; ctx.fillText(l.name, 10, Math.max(a + 3, 28)); }
    });
    // year gridlines: step by zoom
    const px100 = Math.abs(vx(1800) - vx(1700));
    const px1000 = Math.abs(vx(-500) - vx(-1500));
    const lines = [];
    for (let y = -3000; y <= 2000; y += 100) {
      const major = y % 500 === 0 || y === 0;
      const local = y >= 1500 ? px100 : y >= 0 ? px100 * 0.6 : px1000 / 10;
      if (major || local > 28) lines.push([y, major, y % 1000 === 0]);
    }
    ctx.textBaseline = 'top'; let lastLabel = -1e9;
    for (const [y, major, millennium] of lines) {
      const x = vx(y); if (x < 0 || x > w) continue;
      ctx.strokeStyle = millennium ? 'rgba(80,60,20,.35)' : major ? 'rgba(80,60,20,.18)' : 'rgba(80,60,20,.08)';
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      if ((major || px100 > 60) && x - lastLabel > 46) { lastLabel = x; ctx.fillStyle = '#5a4c2a'; ctx.font = (millennium ? 'bold ' : '') + '11px system-ui,sans-serif'; ctx.fillText(yearLabel(y), x + 3, 3); }
    }
  }
  renderer.getCamera().on('updated', drawGrid);
  renderer.on('resize', drawGrid);
  window.addEventListener('resize', drawGrid);
  drawGrid(); requestAnimationFrame(drawGrid); setTimeout(drawGrid, 300);

  $('cand').addEventListener('change', (e) => { showCand = e.target.checked; renderer.refresh(); });
  $('status').remove();
  window.__lanes = { renderer, g, bands, LANES, info };
})().catch((e) => { document.getElementById('status').textContent = 'Failed: ' + e.message; console.error(e); });
