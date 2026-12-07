// Lab C: time-anchored force. x is locked to the start year (piecewise-compressed scale);
// y is settled by our own deterministic 1-D relaxation (springs along succession edges,
// repulsion between polities whose lifespans overlap). Fetches /api/* only.
(function () {
  'use strict';
  const NOW = 2025, ROW = 30, XS = 0.62;
  const $ = (id) => document.getElementById(id);

  // ---- time scale: px per year, denser toward the present --------------------------------
  const SEG = [[-3500, 0.22], [-1000, 0.9], [0, 1.5], [1000, 3], [1500, 5], [1800, 8], [2100, 8]];
  const SEGX = [0]; for (let i = 1; i < SEG.length; i++) SEGX[i] = SEGX[i - 1] + (SEG[i][0] - SEG[i - 1][0]) * SEG[i - 1][1] * XS;
  function fx(yr) {
    yr = Math.max(SEG[0][0], Math.min(yr, SEG[SEG.length - 1][0]));
    let i = 0; while (i < SEG.length - 2 && yr > SEG[i + 1][0]) i++;
    return SEGX[i] + (yr - SEG[i][0]) * SEG[i][1] * XS;
  }
  function invfx(x) {
    let i = 0; while (i < SEG.length - 2 && x > SEGX[i + 1]) i++;
    return SEG[i][0] + (x - SEGX[i]) / (SEG[i][1] * XS);
  }
  const fmtYear = (y) => (y < 0 ? -y + ' BCE' : y === 0 ? '0' : y + ' CE');

  // ---- region from territory position (presentation grouping, not a fact) ----------------
  const REGIONS = [
    ['Americas', '#b5603a'], ['Europe', '#3b5f9a'], ['North Africa & Middle East', '#c29a2e'],
    ['Sub-Saharan Africa', '#7a4e8a'], ['South Asia', '#c0477a'], ['Central Asia & steppe', '#5f8a3a'],
    ['East Asia', '#c23b3b'], ['Southeast Asia & Oceania', '#2c9a9a'], ['Unplaced', '#8a8578']];
  function regionOf(lat, lon) {
    if (lon < -30) return 0;
    if (lat < 15 && lon < 52) return 3;
    if (lon >= 150 || (lon >= 95 && lat < 20)) return 7;
    if (lon >= 95) return lat >= 20 ? 6 : 7;
    if (lon >= 65 && lat < 33) return 4;
    if (lon >= 45 && lat >= 35) return 5;
    if (lon >= 65) return 5;
    if (lon >= 26 && lat < 42) return 2;
    if (lat >= 36 && lon < 45) return 1;
    if (lon >= 45) return 2;
    return 2;
  }
  const ETH_COLORS = ['#3b5f9a', '#c23b3b', '#c29a2e', '#5f8a3a', '#7a4e8a', '#2c9a9a', '#b5603a', '#c0477a', '#4a4a8a', '#8a6a3a', '#3a8a5a'];

  Promise.all(['polity', 'succession', 'claim', 'territory'].map((r) => fetch('/api/' + r).then((x) => x.json())))
    .then(([polities, succ, claims, terr]) => build(polities, succ, claims, terr))
    .catch((e) => { $('status').textContent = 'failed to load: ' + e.message; console.error(e); });

  function build(polities, succ, claims, terr) {
    const P = new Map(polities.map((p) => [p.id, p]));
    const tpos = new Map(terr.map((t) => [t.id, t]));

    // node facts
    const info = new Map();
    polities.forEach((p) => {
      const cnt = {}; let sLat = 0, sLon = 0, n = 0;
      (p.territories || []).forEach((t) => {
        const T = tpos.get(t); if (!T) return;
        const r = regionOf(T.lat, T.lon); cnt[r] = (cnt[r] || 0) + 1; sLat += T.lat; sLon += T.lon; n++;
      });
      let reg = 8; let best = 0;
      for (const r in cnt) if (cnt[r] > best) { best = cnt[r]; reg = +r; }
      info.set(p.id, { region: reg, lon: n ? sLon / n : 0, end: p.end == null ? NOW : p.end });
    });

    // ---- edges: claims (ink) + best computed candidate per heir (pencil) + alternates (hover)
    const claimEdges = [];
    const claimPair = new Set();
    claims.forEach((c) => {
      if (c.source_type !== 'polity' || !P.has(c.source_id) || !P.has(c.heir_polity_id)) return;
      claimEdges.push({ from: c.source_id, to: c.heir_polity_id, claim: c });
      claimPair.add(c.source_id + '>' + c.heir_polity_id);
    });
    const PRIO = { continuation: 3, replacement: 3, revival: 2, later_occupant: 1 };
    const CHAINABLE = { continuation: 1, replacement: 1, revival: 1 }; // later_occupant is too weak to call a lineage
    const bestIn = new Map(); const alts = [];
    succ.forEach((e) => {
      const a = P.get(e.from), b = P.get(e.to);
      if (!a || !b || !PRIO[e.relation] || a.start >= b.start) return;
      if (claimPair.has(e.from + '>' + e.to)) return;
      const gap = Math.abs(e.temporal_gap_years || 0);
      const score = PRIO[e.relation] * 100 + e.shared_territory_count * 5 + (e.same_ethnicity ? 30 : 0) + (e.same_language ? 10 : 0) - gap * 0.2;
      e.score = score; alts.push(e);
      if (!CHAINABLE[e.relation]) return;
      const cur = bestIn.get(e.to);
      if (!cur || score > cur.score) bestIn.set(e.to, e);
    });
    const primaries = [...bestIn.values()];
    const primKey = new Set(primaries.map((e) => e.from + '>' + e.to));

    // ---- y relaxation ------------------------------------------------------------------
    const ids = polities.map((p) => p.id).sort((a, b) => P.get(a).start - P.get(b).start || (a < b ? -1 : 1));
    const idx = new Map(ids.map((id, i) => [id, i]));
    const N = ids.length;
    const BAND = 22;
    const y0 = new Float64Array(N), y = new Float64Array(N);
    const regCount = new Array(9).fill(0); ids.forEach((id) => regCount[info.get(id).region]++);
    const bandStart = []; { let acc = 0; for (let r = 0; r < 9; r++) { bandStart[r] = acc; acc += Math.max(6, Math.sqrt(regCount[r]) * 3.2); } }
    const bandSize = (r) => Math.max(6, Math.sqrt(regCount[r]) * 3.2);
    ids.forEach((id, i) => {
      const f = info.get(id); const lons = [...(P.get(id).territories || [])];
      // within-band position by longitude, normalised per region
      y0[i] = bandStart[f.region] + (((f.lon + 180) % 90) / 90) * bandSize(f.region);
      y[i] = y0[i] + ((i * 7919) % 13) / 13 * 0.4; // deterministic jitter to break ties
    });
    const springs = [];
    claimEdges.forEach((e) => springs.push([idx.get(e.from), idx.get(e.to), 3]));
    primaries.forEach((e) => springs.push([idx.get(e.from), idx.get(e.to), 1]));
    const nbr = Array.from({ length: N }, () => []);
    springs.forEach(([a, b, w]) => { nbr[a].push([b, w]); nbr[b].push([a, w]); });
    const lo = ids.map((id) => P.get(id).start), hi = ids.map((id) => info.get(id).end);
    const pairs = [];
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
      if (lo[j] > hi[i]) { continue; } // sorted by start: j starts after i ended => no overlap (not break: hi varies)
      pairs.push(i, j);
    }
    const MIN = 1;
    function relax(iters, springK, anchorK) {
      for (let it = 0; it < iters; it++) {
        const ny = new Float64Array(N);
        for (let i = 0; i < N; i++) {
          let sw = anchorK, s = anchorK * y0[i];
          const ns = nbr[i];
          for (let k = 0; k < ns.length; k++) { sw += springK * ns[k][1]; s += springK * ns[k][1] * y[ns[k][0]]; }
          ny[i] = sw > 0 ? y[i] + (s / sw - y[i]) * 0.5 : y[i];
        }
        for (let p = 0; p < pairs.length; p += 2) {
          const i = pairs[p], j = pairs[p + 1];
          let d = ny[j] - ny[i];
          if (Math.abs(d) < MIN) {
            const sgn = d === 0 ? ((i + j) % 2 ? 1 : -1) : Math.sign(d);
            const push = (MIN - Math.abs(d)) * 0.5 * 0.5;
            ny[i] -= sgn * push; ny[j] += sgn * push;
          }
        }
        y.set(ny);
      }
    }
    relax(260, 1, 0.06);
    relax(120, 0.15, 0.0); // let spacing win; springs still keep chains from drifting apart
    relax(80, 0, 0);
    let ymin = Infinity; for (let i = 0; i < N; i++) ymin = Math.min(ymin, y[i]);

    // ---- graph -------------------------------------------------------------------------
    const G = new graphology.Graph({ multi: false, type: 'directed' });
    ids.forEach((id, i) => {
      G.addNode(id, { x: fx(P.get(id).start), y: (y[i] - ymin) * ROW, size: 7, label: P.get(id).name, color: '#888' });
    });
    claimEdges.forEach((e, k) => { if (!G.hasEdge(e.from, e.to)) G.addDirectedEdgeWithKey('c' + k, e.from, e.to, { kind: 'claim', size: 3.2 }); });
    const seen = new Set();
    [...primaries, ...alts].forEach((e, k) => {
      const kk = e.from + '>' + e.to; if (seen.has(kk) || G.hasEdge(e.from, e.to)) return; seen.add(kk);
      G.addDirectedEdgeWithKey('e' + k, e.from, e.to, { kind: primKey.has(kk) ? 'cand' : 'alt', relation: e.relation, size: 1.4 });
    });

    // adjacency over displayed edges (claims + primary candidates) for chain tracing
    const succs = new Map(), preds = new Map();
    G.forEachEdge((k, a, s, t) => {
      if (a.kind === 'alt') return;
      (succs.get(s) || succs.set(s, []).get(s)).push(t);
      (preds.get(t) || preds.set(t, []).get(t)).push(s);
    });
    const DEPTH = 5; // hops each way; unlimited chains swallow half the map through hubs
    function chain(id) {
      const out = new Set([id]);
      const walk = (m) => { let fr = [id]; const seen = new Set([id]); for (let d = 0; d < DEPTH && fr.length; d++) { const nx = []; fr.forEach((c) => (m.get(c) || []).forEach((n) => { if (!seen.has(n)) { seen.add(n); out.add(n); nx.push(n); } })); fr = nx; } };
      walk(succs); walk(preds);
      return out;
    }
    // the strongest few non-chosen candidates touching each polity, shown only while it is in focus
    const altShow = new Map();
    G.forEachEdge((k, a, s, t) => { if (a.kind !== 'alt') return; const sc = alts.find((e) => e.from === s && e.to === t).score; a.score = sc; });
    G.forEachNode((id) => {
      const es = G.edges(id).filter((k) => G.getEdgeAttribute(k, 'kind') === 'alt').sort((a, b) => G.getEdgeAttribute(b, 'score') - G.getEdgeAttribute(a, 'score')).slice(0, 5);
      altShow.set(id, new Set(es));
    });

    // ---- colours / legend ---------------------------------------------------------------
    let mode = 'region'; const hiddenCats = new Set();
    const ethCount = {}; polities.forEach((p) => { ethCount[p.ruling_ethnicity] = (ethCount[p.ruling_ethnicity] || 0) + 1; });
    const topEth = Object.keys(ethCount).filter((k) => k !== 'null').sort((a, b) => ethCount[b] - ethCount[a]).slice(0, ETH_COLORS.length);
    const catOf = (id) => mode === 'region' ? String(info.get(id).region) : (topEth.includes(P.get(id).ruling_ethnicity) ? P.get(id).ruling_ethnicity : 'other');
    const colorOf = (id) => {
      const c = catOf(id);
      if (mode === 'region') return REGIONS[+c][1];
      return c === 'other' ? '#8a8578' : ETH_COLORS[topEth.indexOf(c)];
    };
    function legend() {
      const el = $('legend'); el.innerHTML = '';
      const items = mode === 'region' ? REGIONS.map((r, i) => [String(i), r[0], r[1]]) : [...topEth.map((e, i) => [e, e.replace(/_/g, ' '), ETH_COLORS[i]]), ['other', 'other / unnamed', '#8a8578']];
      items.forEach(([k, name, col]) => {
        const d = document.createElement('div'); if (hiddenCats.has(k)) d.className = 'off';
        d.innerHTML = '<i style="background:' + col + '"></i>' + name;
        d.onclick = () => { hiddenCats.has(k) ? hiddenCats.delete(k) : hiddenCats.add(k); legend(); recolor(); };
        el.appendChild(d);
      });
    }
    function recolor() {
      G.forEachNode((id) => G.setNodeAttribute(id, 'color', colorOf(id)));
      sigma.refresh(); sigma.scheduleRender();
    }

    // ---- sigma --------------------------------------------------------------------------
    let hover = null, pinned = null, showCand = true, hl = null;
    const focus = () => pinned || hover;
    function setHl() { const f = focus(); hl = f ? chain(f) : null; }
    const nodeHidden = (id) => hiddenCats.has(catOf(id));
    const sigma = new Sigma(G, $('sigma'), {
      primitives: { edges: { extremities: [Sigma.rendering.extremityArrow({ lengthRatio: 6, widthRatio: 4 })] } },
      settings: { labelRenderedSizeThreshold: 0, labelDensity: 0.7, labelGridCellSize: 130, enableEdgeEvents: false, hideEdgesOnMove: false, minCameraRatio: 0.01, maxCameraRatio: 3 },
      styles: { stage: { background: 'rgba(0,0,0,0)' } },
      nodeReducer: (id, d) => {
        if (nodeHidden(id)) return { visibility: 'hidden', labelVisibility: 'hidden' };
        const f = focus();
        if (!f) return { color: colorOf(id) };
        if (id === f) return { color: colorOf(id), size: 12, labelVisibility: 'visible', depth: 'topNodes', zIndex: 3 };
        if (hl.has(id)) return { color: colorOf(id), size: 8, labelVisibility: 'auto', depth: 'topNodes', zIndex: 2 };
        return { color: '#cfc7b3', size: 4, labelVisibility: 'hidden', opacity: 0.6 };
      },
      edgeReducer: (k, d, a, st, gs, g) => {
        const [s, t] = g.extremities(k);
        if (nodeHidden(s) || nodeHidden(t)) return { visibility: 'hidden' };
        const f = focus();
        const claim = a.kind === 'claim';
        if (a.kind === 'alt') {
          if (!f || !altShow.get(f).has(k)) return { visibility: 'hidden' };
          return { color: '#a39c88', size: 1, head: 'arrow', depth: 'edges', opacity: 0.8 };
        }
        const base = claim ? { color: '#2a5a4c', size: 3.2, head: 'arrow' } : { color: '#8a8578', size: 1.3, head: 'arrow' };
        if (!claim && !showCand) return { visibility: 'hidden' };
        if (!f) return Object.assign(base, { opacity: claim ? 1 : 0.55 });
        if (hl.has(s) && hl.has(t)) return Object.assign(base, claim ? { size: 4 } : { color: '#3d3a33', size: 2.2 }, { depth: 'topEdges', opacity: 1, zIndex: 2 });
        return Object.assign(base, { opacity: 0.07 });
      },
    });

    // ---- overlay: lifespans + time grid ---------------------------------------------------
    const under = $('under'), over = $('over');
    function fit(c) { const r = $('stage').getBoundingClientRect(), dpr = window.devicePixelRatio || 1; c.width = r.width * dpr; c.height = r.height * dpr; c.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0); return [r.width, r.height]; }
    function drawOverlay() {
      const [W, H] = fit(under); fit(over);
      const u = under.getContext('2d'), o = over.getContext('2d');
      u.clearRect(0, 0, W, H); o.clearRect(0, 0, W, H);
      // grid
      const gx = (x) => sigma.graphToViewport({ x, y: 0 }).x;
      const y1 = invfx(sigma.viewportToGraph({ x: 0, y: 0 }).x), y2 = invfx(sigma.viewportToGraph({ x: W, y: 0 }).x);
      const span = Math.max(1, y2 - y1), steps = [10, 25, 50, 100, 250, 500, 1000];
      let step = 1000; for (const s of steps) if (W / (span / s) >= 70) { step = s; break; }
      o.font = '11px system-ui,sans-serif';
      let lastR = -1e9;
      for (let yr = Math.ceil(Math.max(y1, SEG[0][0]) / step) * step; yr <= Math.min(y2, 2025); yr += step) {
        const x = gx(fx(yr)); const major = yr % (step * 2) === 0 || step >= 500;
        u.strokeStyle = yr === 0 ? '#8a7f6b' : '#d8cfb8'; u.lineWidth = yr === 0 ? 1.2 : 1;
        u.beginPath(); u.moveTo(Math.round(x) + .5, 0); u.lineTo(Math.round(x) + .5, H); u.stroke();
        if (major && x > lastR + 4) { lastR = x + 60; o.fillStyle = 'rgba(246,241,228,.85)'; const t = fmtYear(yr), w = o.measureText(t).width; o.fillRect(x + 2, 2, w + 6, 15); o.fillStyle = '#5c5b54'; o.font = '11px system-ui,sans-serif'; o.textBaseline = 'top'; o.fillText(t, x + 5, 4); }
      }
      // lifespans
      const f = focus();
      u.lineCap = 'round';
      G.forEachNode((id, a) => {
        if (nodeHidden(id)) return;
        const P0 = P.get(id), e = info.get(id).end;
        const p1 = sigma.graphToViewport({ x: a.x, y: a.y }), p2 = sigma.graphToViewport({ x: fx(e), y: a.y });
        if (p2.x < 0 || p1.x > W || p1.y < -5 || p1.y > H + 5) return;
        const inHl = !f || hl.has(id);
        u.strokeStyle = inHl ? colorOf(id) : '#cfc7b3';
        u.globalAlpha = inHl ? (f ? 0.8 : 0.5) : 0.35; u.lineWidth = inHl && f ? 4 : 3;
        u.beginPath(); u.moveTo(p1.x, p1.y); u.lineTo(p2.x, p2.y); u.stroke();
      });
      u.globalAlpha = 1;
      // region band names at the left edge (mean row of each region's polities)
      o.font = '600 11px system-ui,sans-serif'; o.textBaseline = 'middle';
      if (mode === "region") REGIONS.forEach((r, ri) => {
        let sy = 0, n = 0; G.forEachNode((id, a) => { if (info.get(id).region === ri) { sy += a.y; n++; } });
        if (!n) return; const vy = sigma.graphToViewport({ x: 0, y: sy / n }).y;
        if (vy < 20 || vy > H - 5) return; const w = o.measureText(r[0]).width;
        o.fillStyle = 'rgba(246,241,228,.8)'; o.fillRect(4, vy - 8, w + 8, 16); o.fillStyle = r[1]; o.fillText(r[0], 8, vy);
      });
    }
    sigma.on('afterRender', drawOverlay);
    window.addEventListener('resize', () => { sigma.scheduleRender(); });

    // ---- interaction --------------------------------------------------------------------
    function describe() {
      const f = focus(); const el = $('info');
      if (!f) { el.innerHTML = '<p>Hover a polity to trace its chain of predecessors and successors; click to pin it.</p>'; return; }
      const p = P.get(f);
      const li = (ids) => ids.length ? '<ul>' + ids.map((i) => '<li>' + P.get(i).name + ' <span class="p">' + fmtYear(P.get(i).start) + '</span></li>').join('') + '</ul>' : '<p class="p">none</p>';
      const dc = [], dp = [], cand = { out: [], inn: [] };
      claimEdges.forEach((e) => { if (e.to === f) dp.push(e.from); if (e.from === f) dc.push(e.to); });
      const altIn = alts.filter((e) => e.to === f).map((e) => e.from + ' (' + e.relation + ')');
      el.innerHTML = '<h2>' + p.name + '</h2><p class="p">' + fmtYear(p.start) + ' – ' + (p.end == null ? 'ongoing' : fmtYear(p.end)) + ' · ' + REGIONS[info.get(f).region][0] + (p.ruling_ethnicity ? ' · ' + p.ruling_ethnicity.replace(/_/g, ' ') : '') + '</p>' +
        '<p><b>Decided claims</b> (ink) — inherits from</p>' + li(dp) + '<p>handed on to</p>' + li(dc) +
        '<p><b>Computed chain</b> (pencil): ' + (hl.size - 1) + ' polities linked before/after, via best-candidate links.</p>' +
        '<p class="p">Other computed candidates into it: ' + (altIn.length ? altIn.map((s) => P.get(s.split(' ')[0]).name + ' ' + s.slice(s.indexOf('('))).join('; ') : 'none') + '</p>';
    }
    function refocus() { setHl(); describe(); sigma.refresh(); sigma.scheduleRender(); }
    sigma.on('enterNode', ({ node }) => { hover = node; if (!pinned) refocus(); $('stage').style.cursor = 'pointer'; });
    sigma.on('leaveNode', () => { hover = null; if (!pinned) refocus(); $('stage').style.cursor = ''; });
    sigma.on('clickNode', ({ node }) => { pinned = pinned === node ? null : node; refocus(); });
    sigma.on('clickStage', () => { if (pinned) { pinned = null; refocus(); } });
    $('mode').onchange = (e) => { mode = e.target.value; hiddenCats.clear(); legend(); recolor(); };
    $('cand').onchange = (e) => { showCand = e.target.checked; sigma.refresh(); };
    const dl = $('names');
    const byName = new Map();
    polities.slice().sort((a, b) => a.name.localeCompare(b.name)).forEach((p) => {
      byName.set(p.name.toLowerCase(), p.id);
      const o = document.createElement('option'); o.value = p.name; dl.appendChild(o);
    });
    $('q').addEventListener('change', (e) => {
      const q = e.target.value.trim().toLowerCase();
      let id = byName.get(q);
      if (!id) { const hit = polities.find((p) => p.name.toLowerCase().includes(q)); id = hit && hit.id; }
      if (!id) return;
      pinned = id; refocus();
      const d = sigma.getNodeDisplayData(id);
      flyTo(id, 600);
    });
    function flyTo(id, ms) {
      const set = hl || new Set([id]); let x1 = 1e9, x2 = -1e9, y1 = 1e9, y2 = -1e9;
      set.forEach((n) => { const d = sigma.getNodeDisplayData(n); const e = fx(info.get(n).end); x1 = Math.min(x1, d.x); x2 = Math.max(x2, d.x); y1 = Math.min(y1, d.y); y2 = Math.max(y2, d.y); });
      const dm = sigma.getDimensions(), asp = dm.width / dm.height;
      // framed coords: ratio 1 shows a window as wide as the larger graph side; scale by viewport aspect
      const bw = Math.max(x2 - x1, 0.02) * 1.1, bh = Math.max(y2 - y1, 0.02) * 1.6;
      const ratio = Math.max(0.02, Math.min(1, Math.max(bw, bh * asp)));
      const c = { x: (x1 + x2) / 2, y: (y1 + y2) / 2, ratio };
      ms ? sigma.getCamera().animate(c, { duration: ms }) : sigma.getCamera().setState(c);
    }
    legend(); recolor();
    window.__lab = { sigma, G, pin: (id) => { pinned = id; refocus(); flyTo(id, 0); } };
    $('status').textContent = N + ' polities · ' + claimEdges.length + ' decided claims · ' + primaries.length + ' best candidates (computed) · ' + alts.length + ' alternates on hover';
  }
})();
