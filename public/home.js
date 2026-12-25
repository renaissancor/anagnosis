/**
 * Home page only. Draws one small diagram per section from the /api routes, each a miniature of what
 * that page draws. Thumbnails are decorative (aria-hidden); the link label carries the name.
 * A thumbnail that fails to load stays empty; its link still works.
 */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const W = 320, H = 160, PAD = 10;
  const NOW = new Date().getFullYear();
  // The polity and graph pages' time axis: piecewise linear, more room for recent centuries.
  const KNOTS = [[-3000, 0], [-1000, 250], [0, 520], [1000, 900], [1500, 1350], [1800, 2000], [2030, 2700]];
  const knot = y => {
    if (y <= KNOTS[0][0]) return 0;
    for (let i = 1; i < KNOTS.length; i++) {
      const [y1, x1] = KNOTS[i];
      if (y <= y1) { const [y0, x0] = KNOTS[i - 1]; return (x0 + (y - y0) / (y1 - y0) * (x1 - x0)) / 2700; }
    }
    return 1;
  };
  const tx = y => PAD + knot(y) * (W - 2 * PAD);

  const svgOf = name => document.querySelector(`[data-thumb="${name}"]`);
  const add = (svg, tag, attrs) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    svg.appendChild(e);
    return e;
  };
  const f = n => n.toFixed(1);
  // Transfer-mode colours from the shared kit, the one home of the values /polity/, /graph.html and /strata/ use.
  const { MODE } = window.SuccessionKit;
  const modeOf = m => (Object.hasOwn(MODE, m) ? m : '');
  // One arrowhead per mode, beside #ink-head in the page's defs; the key's three strokes take the same colours.
  const defs = document.getElementById('ink-head').parentNode;
  for (const m in MODE) {
    const head = add(defs, 'marker', { id: `head-${m}`, viewBox: '0 0 6 6', refX: 5, refY: 3, markerWidth: 5, markerHeight: 5, orient: 'auto' });
    add(head, 'path', { d: 'M0 0L6 3L0 6z', fill: MODE[m] });
  }
  document.querySelectorAll('.key [data-mode]').forEach(e => { if (modeOf(e.dataset.mode)) e.style.stroke = MODE[e.dataset.mode]; });

  /** Greedy interval packing: each [a, b] goes in the first lane free by then. */
  function lanes(spans, gap) {
    const ends = [];
    const lane = spans.map(([a, b]) => {
      let i = ends.findIndex(e => e + gap <= a);
      if (i < 0) { i = ends.length; ends.push(b); } else ends[i] = b;
      return i;
    });
    return { lane, count: Math.max(ends.length, 1) };
  }

  function polities(list) {
    const svg = svgOf('polity');
    const rows = list.filter(p => Number.isFinite(p.start)).sort((a, b) => a.start - b.start)
      .map(p => [tx(p.start), tx(p.end ?? NOW)]);
    const packed = lanes(rows, 2);
    const step = (H - 2 * PAD) / packed.count;
    const d = rows.map(([a, b], i) => {
      const y = PAD + (packed.lane[i] + 0.5) * step;
      return `M${f(a)} ${f(y)}H${f(Math.max(b, a + 1))}`;
    }).join('');
    add(svg, 'path', { d, class: 'life' });
  }

  function succession(list, claims) {
    const svg = svgOf('graph');
    const byId = new Map(list.map(p => [p.id, p]));
    const drawn = claims.filter(c => c.source_type === 'polity' && byId.has(c.source_id) && byId.has(c.heir_polity_id));
    // Rows follow the claims: a source's heirs are placed next to it, earliest first.
    const parties = [...new Set(drawn.flatMap(c => [c.source_id, c.heir_polity_id]))]
      .sort((a, b) => byId.get(a).start - byId.get(b).start);
    const order = [];
    const visit = id => {
      if (order.includes(id)) return;
      order.push(id);
      drawn.filter(c => c.source_id === id).map(c => c.heir_polity_id)
        .sort((a, b) => byId.get(a).start - byId.get(b).start).forEach(visit);
    };
    parties.forEach(visit);
    // No time axis here: columns are only the order of first years, evenly spaced, so every arrow runs left to right.
    const cols = [...new Set(parties.map(id => byId.get(id).start))].sort((a, b) => a - b);
    const step = (H - 2 * PAD) / Math.max(order.length, 1), colW = (W - 2 * PAD) / Math.max(cols.length, 1);
    const pos = new Map(order.map((id, i) => [id, { x: PAD + (cols.indexOf(byId.get(id).start) + 0.5) * colW, y: PAD + (i + 0.5) * step }]));
    for (const c of drawn) {
      const a = pos.get(c.source_id), b = pos.get(c.heir_polity_id);
      // Coloured by transfer mode, as on /graph.html; an unknown mode stays plain ink.
      const mode = modeOf(c.transfer_mode);
      const attrs = { d: `M${f(a.x)} ${f(a.y)}L${f(b.x)} ${f(b.y)}`, class: 'ink' };
      if (mode) attrs.style = `stroke:${MODE[mode]}`;
      // As on /graph.html: no arrowhead when the heir starts before its source, so the head never claims a direction in time.
      if (byId.get(c.source_id).start <= byId.get(c.heir_polity_id).start) attrs['marker-end'] = `url(#${mode ? `head-${mode}` : 'ink-head'})`;
      add(svg, 'path', attrs);
    }
    for (const p of pos.values()) add(svg, 'circle', { cx: f(p.x), cy: f(p.y), r: 1.8, class: 'star' });
  }

  /** A miniature of the panel /history/ opens on, placed by the same rules (span, rowspan, stack, split). */
  const DEFAULT_PANEL = 'east_asia/china'; // the default in public/history/app.js
  const whole = v => (Number.isInteger(v) && v > 0 ? v : 1);
  function history(panel, known) {
    const svg = svgOf('history');
    const cols = panel.columns.filter(c => c.type !== 'era');
    const slots = cols.reduce((n, c) => n + whole(c.slots), 0) || 1, nRows = panel.rows.length;
    const taken = {}, cells = [];
    panel.rows.forEach((row, r) => {
      let slot = 0;
      for (const cell of row.cells || []) {
        while (taken[r]?.[slot]) slot++;
        const cs = whole(cell.span), rs = Math.min(whole(cell.rowspan), nRows - r);
        for (let rr = r; rr < r + rs; rr++) { taken[rr] ??= {}; for (let c = slot; c < slot + cs; c++) taken[rr][c] = true; }
        cells.push({ cell, r, rs, x0: slot, x1: Math.min(slot + cs, Math.max(slots, slot + 1)) });
        slot += cs;
      }
    });
    const need = new Array(nRows).fill(1);
    for (const c of cells) if (c.cell.stack) for (let rr = c.r; rr < c.r + c.rs; rr++) need[rr] = Math.max(need[rr], c.cell.stack.length / c.rs);
    const top = [0];
    for (let r = 0; r < nRows; r++) top.push(top[r] + need[r]);
    const sx = (W - 2 * PAD) / slots, sy = (H - 2 * PAD) / top[nRows];
    for (const c of cells) {
      const list = c.cell.stack || c.cell.split || [c.cell], n = list.length, y0 = top[c.r], y1 = top[c.r + c.rs];
      list.forEach((e, j) => {
        const b = c.cell.split
          ? { x0: c.x0 + (c.x1 - c.x0) * j / n, x1: c.x0 + (c.x1 - c.x0) * (j + 1) / n, y0, y1 }
          : { x0: c.x0, x1: c.x1, y0: y0 + (y1 - y0) * j / n, y1: y0 + (y1 - y0) * (j + 1) / n };
        const kind = e.polity && known.has(e.polity) ? 'entry' : e.ethnicity ? 'people' : 'label';
        add(svg, 'rect', { x: f(PAD + b.x0 * sx + 1), y: f(PAD + b.y0 * sy + 0.5), width: f(Math.max((b.x1 - b.x0) * sx - 2, 1)),
          height: f(Math.max((b.y1 - b.y0) * sy - 1, 0.6)), rx: 1.2, class: `cell ${kind}` });
      });
    }
  }

  /** Fits lon/lat into a box on the thumbnail. */
  function fit(places, box, squash) {
    const lons = places.map(p => p.lon), lats = places.map(p => p.lat);
    const [x0, x1, y0, y1] = [Math.min(...lons), Math.max(...lons), Math.min(...lats), Math.max(...lats)];
    const kx = box.w / ((x1 - x0) || 1), ky = box.h / ((y1 - y0) || 1);
    // squash: fill the box on each axis, for a map seen at a slant; otherwise keep the map's proportions.
    const k = Math.min(kx, ky), sx = squash ? kx : k, sy = squash ? ky : k;
    const ox = box.x + (box.w - (x1 - x0) * sx) / 2, oy = box.y + (box.h - (y1 - y0) * sy) / 2;
    return p => ({ x: ox + (p.lon - x0) * sx, y: oy + (y1 - p.lat) * sy });
  }

  function territories(list) {
    const svg = svgOf('territory');
    const placed = list.filter(t => Number.isFinite(t.lat) && Number.isFinite(t.lon));
    const at = fit(placed, { x: PAD, y: PAD, w: W - 2 * PAD, h: H - 2 * PAD });
    const pos = new Map(placed.map(t => [t.id, at(t)]));
    // As on /territory/: two zones are linked when one polity held both.
    const holders = new Map();
    for (const t of placed) for (const h of t.polities || []) {
      if (!holders.has(h.polity_id)) holders.set(h.polity_id, new Set());
      holders.get(h.polity_id).add(t.id);
    }
    const pairs = new Set();
    for (const set of holders.values()) {
      const ids = [...set].sort();
      for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) pairs.add(`${ids[i]} ${ids[j]}`);
    }
    const d = [...pairs].map(k => {
      const [a, b] = k.split(' ').map(id => pos.get(id));
      return `M${f(a.x)} ${f(a.y)}L${f(b.x)} ${f(b.y)}`;
    }).join('');
    add(svg, 'path', { d, class: 'link' });
    for (const p of pos.values()) add(svg, 'circle', { cx: f(p.x), cy: f(p.y), r: 2.2, class: 'star' });
  }

  function strata(list, polityList) {
    const svg = svgOf('strata');
    const life = new Map(polityList.map(p => [p.id, p]));
    const placed = list.filter(t => Number.isFinite(t.lat) && Number.isFinite(t.lon));
    const spans = placed.flatMap(t => (t.polities || []).filter(h => Number.isFinite(h.start_year)));
    // As on /strata/: a linear time scale, from the earliest held period to the present.
    const lo = Math.min(...spans.map(h => h.start_year)), span = Math.max(NOW - lo, 1);
    const lin = y => (Math.min(y, NOW) - lo) / span;
    // The land is a flat band at the foot; each held period rises above its zone.
    const at = fit(placed, { x: PAD + 6, y: H - 52, w: W - 2 * PAD - 12, h: 44 }, true);
    const rise = H - 62;
    let solid = '', hollow = '';
    for (const t of placed) {
      const p = at(t);
      add(svg, 'ellipse', { cx: f(p.x), cy: f(p.y), rx: 3.2, ry: 1.2, class: 'base' });
      (t.polities || []).filter(h => Number.isFinite(h.start_year)).forEach((h, k) => {
        const x = p.x + ((k % 5) - 2) * 0.9;
        const y0 = p.y - lin(h.start_year) * rise, y1 = p.y - lin(h.end_year ?? NOW) * rise;
        const seg = `M${f(x)} ${f(y0)}V${f(Math.min(y1, y0 - 0.6))}`;
        // Lifespan only: the period is just the polity's whole life, so nothing curated says when it held this zone.
        const q = life.get(h.polity_id);
        const lifeOnly = q && h.start_year === q.start && (h.end_year ?? null) === (q.end ?? null);
        if (lifeOnly) hollow += seg; else solid += seg;
      });
    }
    add(svg, 'path', { d: hollow, class: 'held-life' });
    add(svg, 'path', { d: solid, class: 'held' });
  }

  function tree(name, nodes) {
    const svg = svgOf(name);
    const kids = new Map();
    const ids = new Set(nodes.map(n => n.id));
    for (const n of nodes) {
      const p = n.parent && ids.has(n.parent) ? n.parent : '';
      if (!kids.has(p)) kids.set(p, []);
      kids.get(p).push(n.id);
    }
    // Radial tree: leaves share the circle in tree order; depth sets the radius.
    const leafAngle = new Map(), depth = new Map();
    let leaves = 0, maxDepth = 1;
    const walk = (id, dep) => {
      depth.set(id, dep);
      maxDepth = Math.max(maxDepth, dep);
      const c = kids.get(id) || [];
      if (!c.length) { leafAngle.set(id, leaves++); return leafAngle.get(id); }
      const a = c.map(k => walk(k, dep + 1));
      leafAngle.set(id, (a[0] + a[a.length - 1]) / 2);
      return leafAngle.get(id);
    };
    walk('', 0);
    const R = H / 2 - PAD, cx = W / 2, cy = H / 2;
    const pt = id => {
      const t = (leafAngle.get(id) + 0.5) / Math.max(leaves, 1) * 2 * Math.PI;
      const r = depth.get(id) / maxDepth * R;
      return { x: cx + r * Math.cos(t), y: cy + r * Math.sin(t) };
    };
    let d = '';
    for (const [p, c] of kids) {
      if (!p) continue;
      const a = pt(p);
      for (const k of c) { const b = pt(k); d += `M${f(a.x)} ${f(a.y)}L${f(b.x)} ${f(b.y)}`; }
    }
    add(svg, 'path', { d, class: 'branch' });
    let dots = '';
    for (const n of nodes) { const p = pt(n.id); dots += `M${f(p.x)} ${f(p.y)}h0`; }
    add(svg, 'path', { d: dots, class: 'node' });
  }

  const quiet = () => {};
  // One promise per URL, so concurrent draws share a single request.
  const once = new Map();
  const cachedFetchOnce = url => { if (!once.has(url)) once.set(url, cachedFetch(url)); return once.get(url); };
  const polityList = () => cachedFetchOnce('/api/polity');
  const territoryList = () => cachedFetchOnce('/api/territory');
  const claimList = () => cachedFetchOnce('/api/claim');

  claimList().then(claims => {
    document.getElementById('count').textContent = `${claims.length} decided ${claims.length === 1 ? 'claim' : 'claims'}`;
  }).catch(quiet);

  const DRAW = {
    polity: () => polityList().then(polities),
    graph: () => Promise.all([polityList(), claimList()]).then(([p, c]) => succession(p, c)),
    history: () => Promise.all([cachedFetchOnce('/api/panel'), polityList()]).then(([panels, list]) => {
      const id = panels.some(p => p.id === DEFAULT_PANEL) ? DEFAULT_PANEL : panels[0]?.id;
      if (!id) return;
      const [region, name] = id.split('/');
      return cachedFetchOnce(`/api/panel/${encodeURIComponent(region)}/${encodeURIComponent(name)}`)
        .then(panel => history(panel, new Set(list.map(p => p.id))));
    }),
    territory: () => territoryList().then(territories),
    strata: () => Promise.all([territoryList(), polityList()]).then(([t, p]) => strata(t, p)),
    religion: () => cachedFetchOnce('/api/taxonomy/religion').then(n => tree('religion', n)),
    language: () => cachedFetchOnce('/api/taxonomy/language').then(n => tree('language', n)),
    ethnicity: () => cachedFetchOnce('/api/taxonomy/ethnicity').then(n => tree('ethnicity', n)),
  };
  // Each thumbnail is fetched and drawn only when its card comes near the screen.
  const draw = el => { const fn = DRAW[el.dataset.thumb]; if (fn) fn().catch(quiet); };
  const thumbs = document.querySelectorAll('[data-thumb]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) { io.unobserve(e.target); draw(e.target); }
    }, { rootMargin: '150px' });
    thumbs.forEach(el => io.observe(el));
  } else thumbs.forEach(draw);
})();
