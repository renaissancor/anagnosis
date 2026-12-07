// Lab B: ForceAtlas2 galaxy of polities over computed candidate succession edges.
// Reads only /api/* routes. Candidates are evidence, not decisions.
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const DEFAULT_RELS = ['continuation', 'replacement', 'revival'];
  const REL_NOTE = {
    continuation: 'continuation', replacement: 'replacement', revival: 'revival',
    later_occupant: 'later occupant', coexisted: 'coexisted', kin: 'kin (no shared land)'
  };
  const ETH_COLORS = ['#e6a23c', '#4fc3f7', '#ef5350', '#9ccc65', '#ba68c8', '#ffd54f', '#26a69a', '#f06292', '#8d9bff', '#ff8a65'];
  const REGION_COLORS = {
    'Europe': '#4fc3f7', 'Middle East & N. Africa': '#e6a23c', 'Sub-Saharan Africa': '#9ccc65',
    'Central Asia': '#ba68c8', 'South Asia': '#ef5350', 'East Asia': '#f06292',
    'SE Asia & Oceania': '#26a69a', 'Americas': '#ffd54f', 'Unplaced': '#6e7681'
  };
  // viridis-like ramp, old (dark violet) -> new (yellow)
  const RAMP = [[68, 1, 84], [59, 82, 139], [33, 144, 140], [93, 201, 99], [253, 231, 37]];
  function ramp(t) {
    t = Math.max(0, Math.min(1, t));
    const f = t * (RAMP.length - 1), i = Math.min(RAMP.length - 2, Math.floor(f)), u = f - i;
    const c = RAMP[i].map((v, k) => Math.round(v + (RAMP[i + 1][k] - v) * u));
    return 'rgb(' + c.join(',') + ')';
  }
  // deterministic PRNG so the layout (and screenshots) are reproducible
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  function regionOf(lat, lon) {
    if (lon < -30) return 'Americas';
    if (lon >= 95 && lat < 20 || lon >= 100 && lat < 25 || lon > 110 && lat < 0) return 'SE Asia & Oceania';
    if (lon >= 95 || (lon >= 90 && lat >= 25)) return 'East Asia';
    if (lat < 12 && lon < 55) return 'Sub-Saharan Africa';
    if (lon >= 60 && lat < 33) return 'South Asia';
    if (lon >= 60 && lat >= 33) return 'Central Asia';
    if (lat < 42 && lon >= 25 && lon < 62 || lat < 38 && lon < 25) return 'Middle East & N. Africa';
    return 'Europe';
  }
  const j = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); });

  Promise.all([j('/api/polity'), j('/api/succession'), j('/api/territory')]).then(([polities, edges, terrs]) => {
    const terr = {}; terrs.forEach((t) => { terr[t.id] = t; });
    const byId = {}; polities.forEach((p) => { byId[p.id] = p; });

    // ---------- node attributes
    const starts = polities.map((p) => p.start).sort((a, b) => a - b);
    const rank = (y) => { let lo = 0, hi = starts.length; while (lo < hi) { const m = (lo + hi) >> 1; if (starts[m] < y) lo = m + 1; else hi = m; } return lo / (starts.length - 1); };
    const ethCount = {}; polities.forEach((p) => { ethCount[p.ruling_ethnicity] = (ethCount[p.ruling_ethnicity] || 0) + 1; });
    const topEth = Object.keys(ethCount).sort((a, b) => ethCount[b] - ethCount[a]).slice(0, ETH_COLORS.length);
    polities.forEach((p) => {
      const ts = (p.territories || []).map((t) => terr[t]).filter((t) => t && t.lat != null);
      p.region = ts.length ? regionOf(ts.reduce((a, t) => a + t.lat, 0) / ts.length, ts.reduce((a, t) => a + t.lon, 0) / ts.length) : 'Unplaced';
      p.trank = rank(p.start);
      p.ethColor = topEth.indexOf(p.ruling_ethnicity) >= 0 ? ETH_COLORS[topEth.indexOf(p.ruling_ethnicity)] : '#5b6573';
    });

    // ---------- graph + layout (layout uses the default relations only)
    const G = new graphology.DirectedGraph();
    const rnd = mulberry32(20261207);
    const y0 = starts[0], y1 = starts[starts.length - 1];
    polities.forEach((p) => {
      // seed: x random, y loosely follows start-year rank, so the settled layout keeps a faint time tilt
      G.addNode(p.id, { label: p.name, x: (rnd() - 0.5) * 60, y: (p.trank - 0.5) * 60 + (rnd() - 0.5) * 12, size: 3, color: '#888', start: p.start });
    });
    const W = { continuation: 3, replacement: 1, revival: 1 };
    edges.forEach((e) => {
      if (!byId[e.from] || !byId[e.to]) return;
      G.addDirectedEdgeWithKey(e.from + '>' + e.to, e.from, e.to, { rel: e.relation, weight: W[e.relation] || 0.5, size: 1.4 });
    });
    // layout graph = undirected copy of default relations
    const L = new graphology.UndirectedGraph();
    G.forEachNode((n, a) => L.addNode(n, { x: a.x, y: a.y }));
    G.forEachEdge((k, a, s, t) => { if (DEFAULT_RELS.indexOf(a.rel) >= 0 && !L.hasEdge(s, t)) L.addEdge(s, t, { weight: a.weight }); });
    const fa2 = graphologyLibrary.layoutForceAtlas2;
    const settings = Object.assign(fa2.inferSettings(L), { barnesHutOptimize: true, gravity: 0.25, scalingRatio: 14, slowDown: 2, edgeWeightInfluence: 1, linLogMode: false });
    fa2.assign(L, { iterations: 700, settings: settings, getEdgeWeight: 'weight' });
    L.forEachNode((n, a) => { G.mergeNodeAttributes(n, { x: a.x, y: a.y }); });

    // ---------- state
    const state = { mode: 'time', rels: new Set(DEFAULT_RELS), unlinked: false, depth: 3, hover: null, pinned: null, chain: null, edgeChain: null, found: null };
    let deg = {};
    function recomputeDegree() {
      deg = {};
      G.forEachEdge((k, a, s, t) => { if (state.rels.has(a.rel)) { deg[s] = (deg[s] || 0) + 1; deg[t] = (deg[t] || 0) + 1; } });
    }
    recomputeDegree();

    function baseColor(p) {
      if (state.mode === 'time') return ramp(p.trank);
      if (state.mode === 'region') return REGION_COLORS[p.region];
      return p.ethColor;
    }
    function nodeSize(id) { const d = deg[id] || 0; return 2 + Math.sqrt(d) * 1.3; }

    // chain: BFS back along predecessors and forward along successors through shown edges
    function computeChain(id) {
      if (!id) { state.chain = null; state.edgeChain = null; return; }
      const depth = state.depth, nodes = new Map([[id, 0]]), ek = new Set();
      [[true, -1], [false, 1]].forEach(([back, sign]) => {
        let frontier = [id], seen = new Set([id]);
        for (let d = 1; d <= depth && frontier.length; d++) {
          const next = [];
          frontier.forEach((n) => {
            (back ? G.inEdges(n) : G.outEdges(n)).forEach((k) => {
              const a = G.getEdgeAttributes(k); if (!state.rels.has(a.rel)) return;
              const o = back ? G.source(k) : G.target(k);
              ek.add(k);
              if (!seen.has(o)) { seen.add(o); next.push(o); if (!nodes.has(o)) nodes.set(o, sign * d); }
            });
          });
          frontier = next;
        }
      });
      state.chain = nodes; state.edgeChain = ek;
    }

    function fmtYear(y) { return y == null ? 'present' : (y < 0 ? Math.abs(y) + ' BCE' : String(y)); }
    function renderChain() {
      const box = $('chain'), id = state.pinned || state.hover;
      if (!id) { box.innerHTML = '<p class="hint">Hover a node: its predecessors and successors light up and list here in time order. Click to pin.</p>'; return; }
      const p = byId[id], list = [...state.chain.keys()].sort((a, b) => byId[a].start - byId[b].start || state.chain.get(a) - state.chain.get(b));
      const MAX = 45; let shown = list;
      if (list.length > MAX) { const i = list.indexOf(id); const lo = Math.max(0, Math.min(i - 20, list.length - MAX)); shown = list.slice(lo, lo + MAX); }
      let html = '<h2>' + esc(p.name) + (state.pinned ? ' <span class="hint">(pinned)</span>' : '') + '</h2>';
      html += '<div class="hint">' + fmtYear(p.start) + ' &ndash; ' + fmtYear(p.end) + ' &middot; ' + esc(p.ruling_ethnicity || '') + ' &middot; ' + esc(p.region) + '</div>';
      html += '<div class="pre">Candidate chain, oldest first (' + list.length + ' polities, ' + state.depth + (state.depth === 99 ? '' : '-step') + ')</div><ol>';
      shown.forEach((n) => {
        const q = byId[n], s = state.chain.get(n);
        html += '<li class="' + (n === id ? 'me' : '') + '"><span class="y">' + fmtYear(q.start) + '&ndash;' + fmtYear(q.end) + '</span><span class="ar">' + (n === id ? '&#9654;' : s < 0 ? '&#8592;' + (-s) : s + '&#8594;') + '</span> ' + esc(q.name) + '</li>';
      });
      html += '</ol>' + (list.length > shown.length ? '<div class="hint">+' + (list.length - shown.length) + ' more not listed</div>' : '');
      box.innerHTML = html;
    }
    function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

    // ---------- sigma
    const P = Sigma.primitives, R = Sigma.rendering;
    const arrow = R.extremityArrow({ lengthRatio: 5, widthRatio: 3.2 });
    const primitives = {
      edges: Object.assign({}, P.DEFAULT_EDGE_PRIMITIVES, {
        extremities: [arrow],
        layers: [R.layerGradient({ stops: [{ node: 'source' }, { node: 'target' }] })],
        defaultHead: arrow.name
      })
    };
    const renderer = new Sigma(G, $('stage'), {
      primitives: primitives,
      labelRenderedSizeThreshold: 5, labelDensity: 0.5, labelGridCellSize: 90,
      minCameraRatio: 0.05, maxCameraRatio: 8,
      defaultDrawEdges: true,
      nodeReducer: (id, d) => {
        const p = byId[id], out = { color: baseColor(p), size: nodeSize(id), labelColor: '#d8dee9' };
        const linked = (deg[id] || 0) > 0;
        if (!linked && !state.unlinked) out.visibility = 'hidden';
        const focus = state.pinned || state.hover;
        if (state.found === id) { out.size += 5; out.labelVisibility = 'visible'; out.label = p.name; out.highlighted = true; out.labelColor = '#111'; }
        if (state.chain && focus) {
          if (state.chain.has(id)) {
            out.size = Math.max(out.size, 4) + (id === focus ? 3 : 0); out.labelVisibility = 'visible'; out.zIndex = 5;
            if (id === focus) { out.highlighted = true; out.labelColor = '#111'; }
          } else { out.color = '#2a313c'; out.size = out.size * 0.7; out.label = null; }
        }
        return out;
      },
      edgeReducer: (k, d) => {
        const a = G.getEdgeAttributes(k);
        const out = { size: 1.1, opacity: 0.55, head: arrow.name };
        if (!state.rels.has(a.rel)) { out.visibility = 'hidden'; return out; }
        if (a.rel !== 'continuation' && a.rel !== 'replacement' && a.rel !== 'revival') out.opacity = 0.18;
        if (state.edgeChain) {
          if (state.edgeChain.has(k)) { out.size = 2.6; out.opacity = 1; out.zIndex = 5; } else out.opacity = 0.03;
        }
        return out;
      }
    });
    window.__sigma = renderer;

    function refresh() { computeChain(state.pinned || state.hover); renderChain(); renderer.refresh(); }
    renderer.on('enterNode', (e) => { state.hover = e.node; refresh(); });
    renderer.on('leaveNode', () => { state.hover = null; refresh(); });
    renderer.on('clickNode', (e) => { state.pinned = state.pinned === e.node ? null : e.node; refresh(); });
    renderer.on('clickStage', () => { state.pinned = null; state.found = null; refresh(); });

    // ---------- UI
    const dl = $('names');
    polities.slice().sort((a, b) => a.name.localeCompare(b.name)).forEach((p) => { const o = document.createElement('option'); o.value = p.name; dl.appendChild(o); });
    $('search').addEventListener('change', (e) => {
      const q = e.target.value.trim().toLowerCase();
      const p = polities.find((x) => x.name.toLowerCase() === q) || polities.find((x) => x.name.toLowerCase().indexOf(q) >= 0);
      if (!p) return;
      state.found = p.id; state.pinned = p.id;
      const a = renderer.getNodeDisplayData(p.id);
      refresh();
      if (a) renderer.getCamera().animate({ x: a.x, y: a.y, ratio: 0.35 }, { duration: 600 });
    });
    const relBox = $('rels'); const relCount = {};
    G.forEachEdge((k, a) => { relCount[a.rel] = (relCount[a.rel] || 0) + 1; });
    Object.keys(REL_NOTE).forEach((r) => {
      const l = document.createElement('label');
      l.innerHTML = '<input type="checkbox" value="' + r + '"' + (state.rels.has(r) ? ' checked' : '') + '> ' + REL_NOTE[r] + ' <span class="hint" style="color:#6e7681">(' + (relCount[r] || 0) + ')</span>';
      relBox.appendChild(l);
    });
    relBox.addEventListener('change', (e) => { if (e.target.checked) state.rels.add(e.target.value); else state.rels.delete(e.target.value); recomputeDegree(); refresh(); updateStat(); });
    $('unlinked').addEventListener('change', (e) => { state.unlinked = e.target.checked; refresh(); updateStat(); });
    $('depth').addEventListener('change', (e) => { state.depth = +e.target.value; refresh(); });
    document.querySelectorAll('input[name=mode]').forEach((r) => r.addEventListener('change', (e) => { state.mode = e.target.value; legend(); refresh(); }));

    function legend() {
      const el = $('legend');
      if (state.mode === 'time') {
        const q = (f) => fmtYear(starts[Math.round(f * (starts.length - 1))]);
        el.innerHTML = '<div class="ramp" style="background:linear-gradient(90deg,' + RAMP.map((c) => 'rgb(' + c + ')').join(',') + ')"></div><div class="ticks"><span>' + q(0) + '</span><span>' + q(0.25) + '</span><span>' + q(0.5) + '</span><span>' + q(0.75) + '</span><span>' + q(1) + '</span></div><div class="hint" style="color:#6e7681">Even spacing by rank of start year, not by calendar.</div>';
      } else if (state.mode === 'region') {
        el.innerHTML = Object.keys(REGION_COLORS).map((r) => '<div class="k"><span class="sw" style="background:' + REGION_COLORS[r] + '"></span>' + r + '</div>').join('');
      } else {
        el.innerHTML = topEth.map((e, i) => '<div class="k"><span class="sw" style="background:' + ETH_COLORS[i] + '"></span>' + esc(e) + '</div>').join('') + '<div class="k"><span class="sw" style="background:#5b6573"></span>other</div>';
      }
    }
    function updateStat() {
      const n = Object.keys(deg).length, m = G.filterEdges((k, a) => state.rels.has(a.rel)).length;
      $('stat').textContent = n + ' linked polities of ' + polities.length + ' &middot; '.replace('&middot;', '·') + m + ' candidate edges shown. Layout: ForceAtlas2 (seeded) over the three default relations.';
    }
    legend(); updateStat(); refresh();
  }).catch((e) => { console.error(e); document.body.insertAdjacentHTML('beforeend', '<p style="position:absolute;top:10px;left:10px;color:#f66">' + e.message + '</p>'); });
})();
