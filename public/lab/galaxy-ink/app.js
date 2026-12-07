// Round 3: ForceAtlas2 galaxy, honest. Decided claims are bright "ink" arrows; computed candidates are faint "dust".
// Position carries no time (seed has no year); time is node colour only. Reads only /api/* routes.
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const REL = ['continuation', 'replacement', 'revival'];
  const MODE = { handover: '#4fd1a5', seizure: '#ff7a3d', assertion: '#b49cff' };
  const RAMP = [[68, 1, 84], [59, 82, 139], [33, 144, 140], [93, 201, 99], [253, 231, 37]];
  function ramp(t) {
    t = Math.max(0, Math.min(1, t));
    const f = t * (RAMP.length - 1), i = Math.min(RAMP.length - 2, Math.floor(f)), u = f - i;
    return 'rgb(' + RAMP[i].map((v, k) => Math.round(v + (RAMP[i + 1][k] - v) * u)).join(',') + ')';
  }
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const j = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); });
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fy = (y) => y == null ? 'present' : (y < 0 ? Math.abs(y) + ' BCE' : String(y));

  Promise.all([j('/api/polity'), j('/api/succession'), j('/api/claim')]).then(([polities, edges, claims]) => {
    const byId = {}; polities.forEach((p) => { byId[p.id] = p; });
    const starts = polities.map((p) => p.start).sort((a, b) => a - b);
    const rank = (y) => { let lo = 0, hi = starts.length; while (lo < hi) { const m = (lo + hi) >> 1; if (starts[m] < y) lo = m + 1; else hi = m; } return lo / (starts.length - 1); };
    polities.forEach((p) => { p.color = ramp(rank(p.start)); });

    const ink = claims.filter((c) => byId[c.source_id] && byId[c.heir_polity_id]);
    const inkIds = new Set(); ink.forEach((c) => { inkIds.add(c.source_id); inkIds.add(c.heir_polity_id); });

    // ---------- graph; seed is a seeded disc, no year involved
    const G = new graphology.MultiDirectedGraph();
    const rnd = mulberry32(20261207);
    polities.forEach((p) => {
      const a = rnd() * 6.2832, r = 30 * Math.sqrt(rnd());
      G.addNode(p.id, { label: p.name, x: r * Math.cos(a), y: r * Math.sin(a), size: 3, color: p.color });
    });
    edges.forEach((e) => {
      if (REL.indexOf(e.relation) < 0 || !byId[e.from] || !byId[e.to]) return;
      G.addDirectedEdgeWithKey('d:' + e.from + '>' + e.to, e.from, e.to, { kind: 'dust', rel: e.relation });
    });
    ink.forEach((c) => {
      G.addDirectedEdgeWithKey('g:' + c.id, c.source_id, c.heir_polity_id, { kind: 'glow', claim: c });
      G.addDirectedEdgeWithKey('i:' + c.id, c.source_id, c.heir_polity_id, { kind: 'ink', claim: c });
    });

    // ---------- ForceAtlas2 over an undirected copy (candidates plus ink)
    const L = new graphology.UndirectedGraph();
    G.forEachNode((n, a) => L.addNode(n, { x: a.x, y: a.y }));
    G.forEachEdge((k, a, s, t) => {
      if (a.kind === 'glow' || s === t) return;
      const w = a.kind === 'ink' ? 4 : 1;
      if (L.hasEdge(s, t)) { if (a.kind === 'ink') L.setEdgeAttribute(L.edge(s, t), 'weight', 4); } else L.addEdge(s, t, { weight: w });
    });
    const fa2 = graphologyLibrary.layoutForceAtlas2;
    fa2.assign(L, { iterations: 700, getEdgeWeight: 'weight', settings: Object.assign(fa2.inferSettings(L), { barnesHutOptimize: true, gravity: 0.25, scalingRatio: 14, slowDown: 2, edgeWeightInfluence: 1 }) });
    L.forEachNode((n, a) => G.mergeNodeAttributes(n, { x: a.x, y: a.y }));

    const deg = {};
    G.forEachEdge((k, a, s, t) => { if (a.kind === 'dust') { deg[s] = (deg[s] || 0) + 1; deg[t] = (deg[t] || 0) + 1; } });

    // ---------- focus chain over candidates, depth 3, direction kept
    const st = { hover: null, pinned: null, nodes: null, edges: null, found: null };
    function chain(id) {
      if (!id) { st.nodes = st.edges = null; return; }
      const nodes = new Map([[id, 0]]), ek = new Set();
      [true, false].forEach((back) => {
        let fr = [id]; const seen = new Set([id]);
        for (let d = 1; d <= 3 && fr.length; d++) {
          const nx = [];
          fr.forEach((n) => (back ? G.inEdges(n) : G.outEdges(n)).forEach((k) => {
            if (G.getEdgeAttribute(k, 'kind') !== 'dust') return;
            ek.add(k); const o = back ? G.source(k) : G.target(k);
            if (!seen.has(o)) { seen.add(o); nx.push(o); if (!nodes.has(o)) nodes.set(o, back ? -d : d); }
          }));
          fr = nx;
        }
      });
      st.nodes = nodes; st.edges = ek;
    }

    function panel() {
      const box = $('info'), id = st.pinned || st.hover;
      if (!id) { box.hidden = true; return; }
      const p = byId[id]; let h = '<h2>' + esc(p.name) + '</h2>';
      h += '<div><b>years: </b>' + fy(p.start) + ' – ' + fy(p.end) + '</div>';
      if (p.ruling_ethnicity) h += '<div><b>ethnicity: </b>' + esc(p.ruling_ethnicity) + '</div>';
      let before = 0, after = 0; st.nodes.forEach((v) => { if (v < 0) before++; else if (v > 0) after++; });
      h += '<div><b>candidate chain, before: </b>' + before + '</div><div><b>candidate chain, after: </b>' + after + '</div>';
      ink.forEach((c) => {
        const keys = c.axes.map((a) => a.title_key).filter(Boolean).filter((v, i, a) => a.indexOf(v) === i);
        if (c.heir_polity_id === id) {
          h += '<div><b>claims from: </b>' + esc(c.source_name || c.source_id) + '</div><div><b>mode: </b><span style="color:' + MODE[c.transfer_mode] + '">' + c.transfer_mode + '</span>, ' + fy(c.transfer_year) + '</div>';
          if (keys.length) h += '<div><b>title: </b>' + esc(keys.join(', ')) + '</div>';
          if (c.note) h += '<div class="q">“' + esc(c.note) + '”</div>';
        } else if (c.source_id === id) {
          h += '<div><b>claimed by: </b>' + esc(c.heir_name || c.heir_polity_id) + ' (' + c.transfer_mode + ')</div>';
          if (keys.length) h += '<div><b>title: </b>' + esc(keys.join(', ')) + '</div>';
        }
      });
      box.innerHTML = h; box.hidden = false;
    }

    // ---------- sigma 4: options live in settings
    const P = Sigma.primitives, R = Sigma.rendering;
    const arrow = R.extremityArrow({ lengthRatio: 4, widthRatio: 3 });
    const renderer = new Sigma(G, $('stage'), {
      primitives: { edges: Object.assign({}, P.DEFAULT_EDGE_PRIMITIVES, { extremities: [arrow], layers: [R.layerPlain()], defaultHead: 'none' }) },
      settings: { labelRenderedSizeThreshold: 7.5, labelDensity: 0.5, labelGridCellSize: 90, minCameraRatio: 0.05, maxCameraRatio: 8, zoomToSizeRatioFunction: (r) => Math.pow(r, 0.5) },
      nodeReducer: (id) => {
        const p = byId[id], o = { color: p.color, size: 2 + Math.sqrt(deg[id] || 0) * 1.2, labelColor: '#d8dee9' };
        const isInk = inkIds.has(id), focus = st.pinned || st.hover;
        if (!(deg[id] > 0) && !isInk) { o.visibility = 'hidden'; return o; }
        if (isInk) { o.size = Math.max(o.size, 6); o.labelVisibility = 'visible'; o.zIndex = 4; }
        if (st.nodes && focus) {
          if (st.nodes.has(id)) { o.size = Math.max(o.size, 4) + (id === focus ? 3 : 0); o.labelVisibility = 'visible'; o.zIndex = 5; if (id === focus) o.highlighted = true; }
          else if (!isInk) { o.opacity = 0.25; o.label = null; }
        }
        if (st.found === id) { o.size += 4; o.labelVisibility = 'visible'; o.highlighted = true; }
        return o;
      },
      edgeReducer: (k, d, a) => {
        const at = G.getEdgeAttributes(k);
        if (at.kind === 'glow') return { color: MODE[at.claim.transfer_mode], size: 13, opacity: 0.3, head: 'none', depth: 'edges', zIndex: 6 };
        if (at.kind === 'ink') return { color: MODE[at.claim.transfer_mode], size: 3.2, opacity: 1, head: arrow.name, depth: 'topEdges', zIndex: 7 };
        if (st.edges && st.edges.has(k)) return { color: '#cfe3ff', size: 1.5, opacity: 0.9, head: arrow.name, zIndex: 3 };
        return { color: '#5a6a85', size: 0.8, opacity: st.edges ? 0.03 : 0.3, head: 'none' };
      }
    });
    window.__sigma = renderer;

    function refresh() { chain(st.pinned || st.hover); panel(); renderer.refresh(); }
    renderer.on('enterNode', (e) => { st.hover = e.node; refresh(); });
    renderer.on('leaveNode', () => { st.hover = null; refresh(); });
    renderer.on('clickNode', (e) => { st.pinned = st.pinned === e.node ? null : e.node; refresh(); });
    renderer.on('clickStage', () => { st.pinned = null; st.found = null; refresh(); });

    const dl = $('names');
    polities.slice().sort((a, b) => a.name.localeCompare(b.name)).forEach((p) => { const o = document.createElement('option'); o.value = p.name; dl.appendChild(o); });
    $('search').addEventListener('change', (e) => {
      const q = e.target.value.trim().toLowerCase();
      const p = polities.find((x) => x.name.toLowerCase() === q) || polities.find((x) => x.name.toLowerCase().indexOf(q) >= 0);
      if (!p) return;
      st.found = p.id; st.pinned = p.id; refresh();
      const a = renderer.getNodeDisplayData(p.id);
      if (a) renderer.getCamera().animate({ x: a.x, y: a.y, ratio: 0.35 }, { duration: 600 });
    });
    $('help').addEventListener('click', () => { $('about').hidden = !$('about').hidden; });
    const q = (f) => fy(starts[Math.round(f * (starts.length - 1))]);
    $('ticks').innerHTML = '<span>' + q(0) + '</span><span>start</span><span>' + q(1) + '</span>';
    refresh();
  }).catch((e) => { console.error(e); document.body.insertAdjacentHTML('beforeend', '<p style="position:absolute;top:50px;left:12px;color:#f66">' + e.message + '</p>'); });
})();
