// Nebulae: polities clustered by approx. region (derived from territory lat/lon, presentation only).
// Decided claims = bright arcs; computed candidates = faint dust. Reads /api/* only.
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const REL = new Set(['continuation', 'replacement', 'revival']);
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  // sky-map anchors (x = lon-ish, y = lat-ish, north up)
  const REGIONS = {
    'North America': [-100, 45], 'Latin America': [-62, -18], 'Europe': [8, 52], 'Middle East & N. Africa': [28, 26],
    'Sub-Saharan Africa': [22, -12], 'Central Asia': [68, 48], 'South Asia': [78, 14], 'East Asia': [118, 38], 'SE Asia & Oceania': [122, -10], 'Unplaced': [-20, -45]
  };
  function regionOf(lat, lon) {
    if (lon < -30) return lat >= 12 ? 'North America' : 'Latin America';
    if (lon >= 95 && lat < 20 || lon >= 100 && lat < 25 || lon > 110 && lat < 0) return 'SE Asia & Oceania';
    if (lon >= 95 || (lon >= 90 && lat >= 25)) return 'East Asia';
    if (lat < 12 && lon < 55) return 'Sub-Saharan Africa';
    if (lon >= 60 && lat < 33) return 'South Asia';
    if (lon >= 60 && lat >= 33) return 'Central Asia';
    if (lat < 42 && lon >= 25 && lon < 62 || lat < 38 && lon < 25) return 'Middle East & N. Africa';
    return 'Europe';
  }
  const MODE = { handover: '#4ee6a0', seizure: '#ff5a6e', assertion: '#e070ff' };
  const RAMP = [[95, 184, 255], [232, 226, 255], [255, 180, 84]]; // old -> new
  function ramp(t) {
    const f = Math.max(0, Math.min(1, t)) * (RAMP.length - 1), i = Math.min(RAMP.length - 2, Math.floor(f)), u = f - i;
    return 'rgb(' + RAMP[i].map((v, k) => Math.round(v + (RAMP[i + 1][k] - v) * u)).join(',') + ')';
  }
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fy = (y) => y == null ? 'present' : (y < 0 ? Math.abs(y) + ' BCE' : String(y));
  const j = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); });

  Promise.all([j('/api/polity'), j('/api/succession'), j('/api/territory'), j('/api/claim')]).then(([polities, edges, terrs, claims]) => {
    const terr = {}; terrs.forEach((t) => { terr[t.id] = t; });
    const byId = {}; polities.forEach((p) => { byId[p.id] = p; });
    const starts = polities.map((p) => p.start).sort((a, b) => a - b);
    const rank = (y) => { let lo = 0, hi = starts.length; while (lo < hi) { const m = (lo + hi) >> 1; if (starts[m] < y) lo = m + 1; else hi = m; } return lo / (starts.length - 1); };
    polities.forEach((p) => {
      const ts = (p.territories || []).map((t) => terr[t]).filter((t) => t && t.lat != null);
      p.region = ts.length ? regionOf(ts.reduce((a, t) => a + t.lat, 0) / ts.length, ts.reduce((a, t) => a + t.lon, 0) / ts.length) : 'Unplaced';
      p.trank = rank(p.start);
    });

    // ---------- graph
    const G = new graphology.MultiDirectedGraph();
    polities.forEach((p) => G.addNode(p.id, { label: p.name, x: 0, y: 0, size: 2, color: ramp(p.trank) }));
    const seen = new Set();
    edges.forEach((e) => {
      if (!REL.has(e.relation) || !byId[e.from] || !byId[e.to]) return;
      const k = e.from + '>' + e.to; if (seen.has(k)) return; seen.add(k);
      G.addDirectedEdgeWithKey('c:' + k, e.from, e.to, { kind: 'cand', rel: e.relation, cross: byId[e.from].region !== byId[e.to].region });
    });
    claims.forEach((c) => {
      if (!byId[c.source_id] || !byId[c.heir_polity_id]) return;
      G.addDirectedEdgeWithKey('d:' + c.id, c.source_id, c.heir_polity_id, { kind: 'claim', claim: c });
    });
    const claimNode = new Set(); claims.forEach((c) => { claimNode.add(c.source_id); claimNode.add(c.heir_polity_id); });
    const deg = {}; G.forEachEdge((k, a, s, t) => { deg[s] = (deg[s] || 0) + 1; deg[t] = (deg[t] || 0) + 1; });

    // ---------- layout: ForceAtlas2 inside each region, regions placed on a sky map
    const fa2 = graphologyLibrary.layoutForceAtlas2;
    const groups = {}; polities.forEach((p) => { (groups[p.region] = groups[p.region] || []).push(p.id); });
    const names = Object.keys(groups);
    const rnd = mulberry32(20261208);
    const nebula = {};
    names.forEach((rn) => {
      const ids = groups[rn], L = new graphology.UndirectedGraph();
      ids.forEach((id) => L.addNode(id, { x: (rnd() - 0.5) * 40, y: (rnd() - 0.5) * 40 }));
      G.forEachEdge((k, a, s, t) => { if (L.hasNode(s) && L.hasNode(t) && !L.hasEdge(s, t) && s !== t) L.addEdge(s, t, { weight: a.kind === 'claim' ? 3 : 1 }); });
      fa2.assign(L, { iterations: 500, settings: Object.assign(fa2.inferSettings(L), { barnesHutOptimize: ids.length > 150, gravity: 0.8, scalingRatio: 6, slowDown: 2 }), getEdgeWeight: 'weight' });
      // normalise: 85th percentile distance -> radius
      const pts = ids.map((id) => L.getNodeAttributes(id));
      const cx = pts.reduce((a, p) => a + p.x, 0) / pts.length, cy = pts.reduce((a, p) => a + p.y, 0) / pts.length;
      const ds = pts.map((p) => Math.hypot(p.x - cx, p.y - cy)).sort((a, b) => a - b);
      const q = ds[Math.floor(ds.length * 0.85)] || 1, R = 6 + 2.0 * Math.sqrt(ids.length);
      nebula[rn] = { name: rn, n: ids.length, R: R, x: REGIONS[rn][0] * 1.0, y: REGIONS[rn][1] * 1.0, L: L, cx: cx, cy: cy, s: R / q };
    });
    // relax region centres so clouds do not overlap, pulled back toward the geographic anchor
    const nb = names.map((n) => nebula[n]);
    nb.forEach((r) => { r.ax = r.x; r.ay = r.y; });
    for (let it = 0; it < 400; it++) {
      nb.forEach((a) => { a.x += (a.ax - a.x) * 0.004; a.y += (a.ay - a.y) * 0.004; });
      for (let i = 0; i < nb.length; i++) for (let k = i + 1; k < nb.length; k++) {
        const a = nb[i], b = nb[k], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, min = (a.R + b.R) * 1.45;
        if (d < min) { const m = (min - d) / 2 / d; a.x -= dx * m; a.y -= dy * m; b.x += dx * m; b.y += dy * m; }
      }
    }
    nb.forEach((r) => {
      r.L.forEachNode((id, a) => { G.mergeNodeAttributes(id, { x: r.x + (a.x - r.cx) * r.s, y: r.y + (a.y - r.cy) * r.s }); });
      r.gy = r.y;
    });

    // ---------- state
    const state = { hover: null, pinned: null, found: null, chain: null, edgeChain: null };
    function computeChain(id) {
      if (!id) { state.chain = null; state.edgeChain = null; return; }
      const nodes = new Map([[id, 0]]), ek = new Set();
      [true, false].forEach((back) => {
        let frontier = [id]; const vis = new Set([id]);
        for (let d = 1; d <= 6 && frontier.length; d++) {
          const next = [];
          frontier.forEach((n) => (back ? G.inEdges(n) : G.outEdges(n)).forEach((k) => {
            const o = back ? G.source(k) : G.target(k); ek.add(k);
            if (!vis.has(o)) { vis.add(o); next.push(o); if (!nodes.has(o)) nodes.set(o, d); }
          }));
          frontier = next;
        }
      });
      state.chain = nodes; state.edgeChain = ek;
    }

    // ---------- sigma
    const R = Sigma.rendering;
    const arrow = R.extremityArrow({ lengthRatio: 4, widthRatio: 3 });
    const renderer = new Sigma(G, $('stage'), {
      primitives: {
        edges: {
          paths: [R.pathCurved({ curvature: { attribute: 'curv' } })],
          extremities: [arrow],
          layers: [R.layerPlain()],
          defaultHead: 'none'
        }
      },
      styles: { stage: { background: 'rgba(0,0,0,0)' }, edges: { head: { attribute: 'head' }, color: { attribute: 'color' }, size: { attribute: 'size' } } },
      labelRenderedSizeThreshold: 6, labelDensity: 0.25, labelGridCellSize: 100,
      minCameraRatio: 0.04, maxCameraRatio: 4,
      nodeReducer: (id) => {
        const out = { size: 0.9 + Math.sqrt(deg[id] || 0) * 0.45, labelColor: '#dfe6f3' };
        const lone = !deg[id];
        if (lone) { out.size = 0.6; out.opacity = 0.35; }
        if (claimNode.has(id)) { out.size += 1.6; out.zIndex = 4; }
        const focus = state.pinned || state.hover;
        if (state.found === id) { out.size += 3; out.labelVisibility = 'visible'; }
        if (state.chain && focus) {
          if (state.chain.has(id)) { out.size = Math.max(out.size, 2.2) + (id === focus ? 2 : 0); out.labelVisibility = 'visible'; out.zIndex = 6; out.opacity = 1; }
          else { out.opacity = 0.08; out.labelVisibility = 'hidden'; out.label = null; }
        }
        return out;
      },
      edgeReducer: (k) => {
        const a = G.getEdgeAttributes(k);
        let out;
        if (a.kind === 'claim') out = { color: MODE[a.claim.transfer_mode] || '#fff6cf', size: 2.2, opacity: 0.95, curv: 0.28, head: arrow.name, zIndex: 5 };
        else out = { color: '#7f93c9', size: 0.6, opacity: a.cross ? 0.2 : 0.09, curv: 0.12, head: 'none' };
        if (state.edgeChain) {
          if (state.edgeChain.has(k)) {
            out.opacity = 1; out.head = arrow.name; out.zIndex = 6;
            if (a.kind === 'cand') { out.size = 1.8; out.color = '#9fc4ff'; } else out.size = 3.6;
          } else out.opacity = a.kind === 'claim' ? 0.15 : 0.02;
        }
        return out;
      }
    });
    window.__sigma = renderer;

    // ---------- halos on a canvas under sigma
    const cv = $('sky'), ctx = cv.getContext('2d');
    const stars = []; { const r = mulberry32(7); for (let i = 0; i < 160; i++) stars.push([r(), r(), r() * 1.1 + 0.2, r() * 0.5 + 0.15]); }
    function drawSky() {
      const dpr = window.devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight;
      if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      stars.forEach((s) => { ctx.fillStyle = 'rgba(200,215,255,' + s[3] + ')'; ctx.beginPath(); ctx.arc(s[0] * w, s[1] * h, s[2], 0, 6.3); ctx.fill(); });
      const o = renderer.graphToViewport({ x: 0, y: 0 }), u = renderer.graphToViewport({ x: 1, y: 0 }), sc = Math.hypot(u.x - o.x, u.y - o.y);
      const focus = state.pinned || state.hover, fr = focus ? byId[focus].region : null;
      nb.forEach((r, i) => { if (r.name === 'Unplaced') return;
        const p = renderer.graphToViewport({ x: r.x, y: r.gy }), rad = r.R * 1.55 * sc;
        const hue = 235 + (i * 37) % 70, a = state.chain && fr !== r.name && !chainRegions().has(r.name) ? 0.35 : 1;
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad);
        g.addColorStop(0, 'hsla(' + hue + ',70%,55%,' + 0.5 * a + ')'); g.addColorStop(0.55, 'hsla(' + hue + ',65%,40%,' + 0.24 * a + ')'); g.addColorStop(1, 'hsla(' + hue + ',60%,30%,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, rad, 0, 6.3); ctx.fill();
        if (r.name !== 'Unplaced') {
          ctx.font = '600 ' + Math.max(11, Math.min(20, rad * 0.14)) + 'px system-ui,sans-serif'; ctx.textAlign = 'center';
          ctx.fillStyle = 'rgba(190,205,245,' + 0.55 * a + ')'; ctx.fillText(r.name.toUpperCase(), p.x, p.y - rad * 0.66);
        }
      });
    }
    let chainReg = null;
    function chainRegions() { if (!chainReg) { chainReg = new Set(); if (state.chain) state.chain.forEach((d, id) => chainReg.add(byId[id].region)); } return chainReg; }
    renderer.on('afterRender', drawSky);
    window.addEventListener('resize', drawSky);

    // ---------- card
    function renderCard() {
      const id = state.pinned || state.hover, el = $('card');
      if (!id) { el.hidden = true; return; }
      const p = byId[id]; el.hidden = false;
      const regs = [...chainRegions()]; let nCl = 0, nCa = 0; state.edgeChain.forEach((k) => { if (G.getEdgeAttribute(k, 'kind') === 'claim') nCl++; else nCa++; });
      let h = '<h2>' + esc(p.name) + '</h2><div><span class="k">years</span> ' + fy(p.start) + ' – ' + fy(p.end) + '</div>' +
        '<div><span class="k">approx. region</span> ' + esc(p.region) + '</div>' +
        '<div><span class="k">ruling ethnicity</span> ' + esc(p.ruling_ethnicity || '—') + '</div>' +
        '<div><span class="k">reached (6 steps)</span> ' + nCl + ' decided claims; ' + nCa + ' candidate edges; ' + regs.length + ' regions</div>';
      claims.filter((c) => c.source_id === id || c.heir_polity_id === id).forEach((c) => {
        const heir = c.heir_polity_id === id, other = byId[heir ? c.source_id : c.heir_polity_id];
        h += '<div class="cl"><b>Decided claim</b> ' + (heir ? 'from ' : 'to ') + esc(other ? other.name : '') + ', ' + c.transfer_year + ' (' + esc(c.transfer_mode) + ')';
        const tk = c.axes.map((a) => a.title_key).filter(Boolean); if (tk.length) h += '<div><span class="k">title</span> ' + esc([...new Set(tk)].join(', ')) + '</div>';
        if (c.note) h += '<div class="nt">“' + esc(c.note) + '”</div>';
        h += '</div>';
      });
      el.innerHTML = h;
    }
    function refresh() { chainReg = null; computeChain(state.pinned || state.hover); renderCard(); renderer.refresh(); }
    renderer.on('enterNode', (e) => { state.hover = e.node; refresh(); });
    renderer.on('leaveNode', () => { state.hover = null; refresh(); });
    renderer.on('clickNode', (e) => { state.pinned = state.pinned === e.node ? null : e.node; refresh(); });
    renderer.on('clickStage', () => { state.pinned = null; state.found = null; refresh(); });

    // ---------- UI
    const dl = $('names');
    polities.slice().sort((a, b) => a.name.localeCompare(b.name)).forEach((p) => { const o = document.createElement('option'); o.value = p.name; dl.appendChild(o); });
    $('search').addEventListener('change', (e) => {
      const q = e.target.value.trim().toLowerCase(); if (!q) return;
      const p = polities.find((x) => x.name.toLowerCase() === q) || polities.find((x) => x.name.toLowerCase().indexOf(q) >= 0);
      if (!p) return;
      state.found = p.id; state.pinned = p.id; refresh();
      const a = renderer.getNodeDisplayData(p.id);
      if (a) renderer.getCamera().animate({ x: a.x, y: a.y, ratio: 0.3 }, { duration: 600 });
    });
    $('help').addEventListener('click', () => { $('helptext').hidden = !$('helptext').hidden; });
    $('legend').innerHTML =
      '<div><span class="ramp"></span>start year, old to new</div>' +
      '<div><span class="ink" style="background:#4ee6a0;box-shadow:0 0 6px #4ee6a0"></span>claim: handover</div>' +
      '<div><span class="ink" style="background:#ff5a6e;box-shadow:0 0 6px #ff5a6e"></span>claim: seizure</div>' +
      '<div><span class="ink" style="background:#e070ff;box-shadow:0 0 6px #e070ff"></span>claim: assertion</div>' +
      '<div><span class="dust"></span>computed candidate</div>' +
      '<div><span class="halo"></span>approx. region</div>';
    refresh();
  }).catch((e) => { console.error(e); document.body.insertAdjacentHTML('beforeend', '<p style="position:absolute;top:50px;left:10px;color:#f66">' + e.message + '</p>'); });
})();
