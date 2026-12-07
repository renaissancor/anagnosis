// Radial neighbours: one polity at the centre; predecessors left, successors right; ring = hops.
(async function () {
  const [pol, suc, claims] = await Promise.all(['/api/polity', '/api/succession', '/api/claim'].map(u => fetch(u).then(r => r.json())));
  const P = new Map(pol.map(p => [p.id, p]));
  const RELS = ['continuation', 'replacement', 'revival', 'later_occupant', 'coexisted', 'kin'];
  const on = new Set(['continuation', 'replacement', 'revival']);
  const CAP = { 1: 9, 2: 11, 3: 11 }, MAXR = 3;
  const claimKey = new Map(claims.filter(c => P.has(c.source_id) && P.has(c.heir_polity_id)).map(c => [c.source_id + '>' + c.heir_polity_id, c]));
  const expanded = new Set();
  let center = decodeURIComponent(location.hash.slice(1));
  if (!P.has(center)) center = 'ottoman_empire';

  // edges: claims dominate; candidate edges with the same pair are merged into the claim.
  const edges = [...claimKey.values()].map(c => ({ from: c.source_id, to: c.heir_polity_id, claim: c }));
  for (const e of suc) {
    if (!P.has(e.from) || !P.has(e.to) || claimKey.has(e.from + '>' + e.to)) continue;
    edges.push({ from: e.from, to: e.to, rel: e.relation });
  }
  const live = e => e.claim || on.has(e.rel);
  const out = new Map(), inn = new Map();
  for (const e of edges) {
    (out.get(e.from) || out.set(e.from, []).get(e.from)).push(e);
    (inn.get(e.to) || inn.set(e.to, []).get(e.to)).push(e);
  }
  const yr = y => y == null ? '' : (y < 0 ? -y + ' BCE' : String(y));
  const span = p => yr(p.start) + '–' + (p.end == null ? 'now' : yr(p.end));
  const name = id => P.get(id).name;

  function bfs(dir) { // dir 'pred' follows incoming edges
    const depth = new Map([[center, 0]]), via = new Map();
    let fr = [center];
    for (let d = 1; d <= MAXR; d++) {
      const nx = [];
      for (const id of fr) for (const e of (dir === 'pred' ? inn : out).get(id) || []) {
        if (!live(e)) continue;
        const o = dir === 'pred' ? e.from : e.to;
        if (depth.has(o)) continue;
        depth.set(o, d); via.set(o, e); nx.push(o);
      }
      fr = nx;
    }
    return { depth, via };
  }

  function build() {
    const pr = bfs('pred'), su = bfs('succ');
    const nodes = [{ id: center, side: 0, ring: 0, x: 0, y: 0 }], more = [];
    for (const side of [-1, 1]) {
      const b = side < 0 ? pr : su, o = side < 0 ? su : pr;
      for (let r = 1; r <= MAXR; r++) {
        let ids = [...b.depth].filter(([id, d]) => d === r && !(o.depth.has(id) && o.depth.get(id) < r || o.depth.has(id) && o.depth.get(id) === r && side > 0)).map(x => x[0]);
        // pick: decided-claim-linked first, then alphabetical (no ranking of candidates)
        const cl = id => b.via.get(id).claim ? 0 : 1;
        ids.sort((a, c) => cl(a) - cl(c) || name(a).localeCompare(name(c)));
        const key = side + ':' + r, cap = expanded.has(key) ? 40 : CAP[r];
        const shown = ids.slice(0, cap), hidden = ids.length - shown.length;
        const slots = shown.length + (hidden ? 1 : 0);
        shown.sort((a, c) => P.get(a).start - P.get(c).start || a.localeCompare(c));
        const arr = shown.map(id => ({ id, side, ring: r, via: b.via.get(id) }));
        if (hidden) arr.push({ id: '+' + key, more: hidden, key, side, ring: r });
        arr.forEach((n, i) => { n.slot = i; n.slots = slots; });
        nodes.push(...arr);
      }
    }
    return nodes;
  }

  const svg = d3.select('#stage'), g = svg.append('g');
  const defs = svg.append('defs');
  const glow = defs.append('filter').attr('id', 'glow').attr('x', '-80%').attr('y', '-80%').attr('width', '260%').attr('height', '260%');
  glow.append('feGaussianBlur').attr('stdDeviation', 3.5).attr('result', 'b');
  const mg = glow.append('feMerge'); mg.append('feMergeNode').attr('in', 'b'); mg.append('feMergeNode').attr('in', 'SourceGraphic');
  const MC = { handover: '#ffe27a', seizure: '#ff6b6b', assertion: '#c58bff' };
  const mc = e => MC[e.claim.transfer_mode] || '#ffe27a';
  for (const [id, col] of [['ac_handover', MC.handover], ['ac_seizure', MC.seizure], ['ac_assertion', MC.assertion], ['ap', '#5a6a98']]) {
    defs.append('marker').attr('id', id).attr('viewBox', '0 -5 10 10').attr('refX', 10).attr('refY', 0).attr('markerWidth', id !== 'ap' ? 6 : 4.5).attr('markerHeight', id !== 'ap' ? 6 : 4.5).attr('orient', 'auto')
      .append('path').attr('d', 'M0,-4L10,0L0,4Z').attr('fill', col);
  }
  const ringG = g.append('g'), edgeG = g.append('g'), nodeG = g.append('g');
  const zoom = d3.zoom().scaleExtent([0.4, 5]).on('zoom', ev => g.attr('transform', ev.transform));
  svg.call(zoom).on('dblclick.zoom', null);

  const XS = 1.45;
  let W, H, R, cur = new Map();
  const COL = { '-1': '#59c8ff', '1': '#ffb454', 0: '#ffffff' };
  function geom() {
    W = innerWidth; H = innerHeight; R = Math.min((W / 2 - 170) / XS, (H - 90) / 2 - 20) / MAXR;
    R = Math.max(R, 80);
  }
  function place(n) {
    if (!n.ring) return [W / 2, H / 2 + 14];
    const rad = R * n.ring, spread = Math.PI * 0.86;
    const a = n.slots === 1 ? 0 : -spread / 2 + spread * n.slot / (n.slots - 1);
    return [W / 2 + n.side * rad * XS * Math.cos(a), H / 2 + 14 + rad * Math.sin(a)];
  }
  const r0 = n => n.ring === 0 ? 11 : n.more ? 11 : 5.5;

  function edgePath(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
    const sh0 = r0(a) + 1, sh1 = r0(b) + 4;
    const x1 = a.x + dx / d * sh0, y1 = a.y + dy / d * sh0, x2 = b.x - dx / d * sh1, y2 = b.y - dy / d * sh1;
    const k = 0.12; // gentle arc
    return `M${x1},${y1}Q${(x1 + x2) / 2 - dy * k},${(y1 + y2) / 2 + dx * k} ${x2},${y2}`;
  }

  function drawRings() {
    const rs = [1, 2, 3];
    ringG.selectAll('ellipse').data(rs).join('ellipse').attr('class', 'ring').attr('cx', W / 2).attr('cy', H / 2 + 14).attr('rx', d => R * d * XS).attr('ry', d => R * d);
    ringG.selectAll('line').data([0]).join('line').attr('class', 'axis').attr('x1', W / 2).attr('x2', W / 2).attr('y1', H / 2 + 14 - R * 3 - 10).attr('y2', H / 2 + 14 + R * 3 + 10);
    const lab = [];
    for (const r of rs) lab.push({ r, t: r + (r === 1 ? ' hop' : ' hops') });
    ringG.selectAll('text').data(lab).join('text').attr('class', 'ringl').attr('x', W / 2).attr('y', d => H / 2 + 14 - R * d.r - 4).text(d => d.t);
  }

  function legend() {
    const L = [];
    let hasCand = false;
    cur.forEach(n => { if (n.via) { if (!n.via.claim) hasCand = true; } });
    const sv = (inner) => `<svg viewBox="0 0 26 10">${inner}</svg>`;
    for (const m of Object.keys(MC)) if (modesShown.has(m)) L.push(sv(`<line x1="1" x2="25" y1="5" y2="5" stroke="${MC[m]}" stroke-width="3.2"/>`) + m);
    if (hasCand) L.push(sv('<line x1="1" x2="25" y1="5" y2="5" stroke="#5a6a98" stroke-width="1" stroke-dasharray="3 3"/>') + 'candidate');
    L.push(sv('<circle cx="13" cy="5" r="4" fill="#59c8ff"/>') + 'from');
    L.push(sv('<circle cx="13" cy="5" r="4" fill="#ffb454"/>') + 'to');
    document.getElementById('legend').innerHTML = L.map(x => `<span>${x}</span>`).join('');
  }

  function tip(ev, n) {
    const t = document.getElementById('tip');
    if (!n) { t.hidden = true; return; }
    let h;
    if (n.more) h = `<b>+${n.more} more</b><br><i>click to open; shown first: claim-linked then A–Z</i>`;
    else {
      const p = P.get(n.id);
      h = `<b>${p.name}</b><br>years: ${span(p)}`;
      if (p.ruling_ethnicity) h += `<br>ethnicity: ${p.ruling_ethnicity}`;
      if (n.via) {
        const e = n.via;
        if (e.claim) {
          const c = e.claim;
          h += `<br>decided claim: ${c.transfer_mode}, ${c.transfer_year}`;
          const tk = [...new Set((c.axes || []).map(a => a.title_key).filter(Boolean))];
          if (tk.length) h += `<br>title: ${tk.join(', ')}`;
          if (c.note) h += `<br><i>“${c.note}”</i>`;
        } else h += `<br>candidate: ${e.rel.replace('_', ' ')}`;
      }
    }
    t.innerHTML = h; t.hidden = false;
    t.style.left = Math.min(ev.clientX + 14, innerWidth - 310) + 'px'; t.style.top = (ev.clientY + 12) + 'px';
  }

  let busy = false, modesShown = new Set();
  function render(animate, origin) {
    geom(); drawRings();
    const nodes = build();
    const old = cur;
    const next = new Map();
    for (const n of nodes) {
      const [x, y] = place(n); n.tx = x; n.ty = y;
      const o = old.get(n.id);
      n.x0 = o ? o.x : (origin ? origin.x : x); n.y0 = o ? o.y : (origin ? origin.y : y);
      n.fresh = !o;
      if (!animate) { n.x0 = x; n.y0 = y; n.fresh = false; }
      n.x = n.x0; n.y = n.y0;
      next.set(n.id, n);
    }
    cur = next;
    // edges among visible nodes: claims anywhere; candidates only to neighbour ring or centre on same side
    const vis = nodes.filter(n => !n.more);
    const el = [];
    for (const e of edges) {
      const a = next.get(e.from), b = next.get(e.to);
      if (!a || !b || a.more || b.more || !live(e)) continue;
      const okSide = (a.side <= 0 && b.side <= 0 && a.ring - b.ring === 1) || (a.side >= 0 && b.side >= 0 && b.ring - a.ring === 1);
      if (!e.claim && !okSide) continue;
      if (e.claim && !(okSide || (a.side <= 0 && b.side >= 0))) { /* claim across sides still shown */ }
      el.push({ id: e.from + '>' + e.to, e, a, b });
    }
    modesShown = new Set(el.filter(d => d.e.claim).map(d => d.e.claim.transfer_mode));
    const es = edgeG.selectAll('path').data(el, d => d.id);
    es.exit().remove();
    const en = es.enter().append('path').attr('fill', 'none').attr('opacity', animate ? 0 : 1);
    const all = en.merge(es);
    all.attr('class', d => d.e.claim ? 'cl' : 'cd')
      .attr('stroke', d => d.e.claim ? mc(d.e) : '#5a6a98')
      .attr('stroke-width', d => d.e.claim ? 3.2 : 1)
      .attr('stroke-dasharray', d => d.e.claim ? null : '3 3')
      .attr('marker-end', d => d.e.claim ? 'url(#ac_' + (d.e.claim.transfer_mode in MC ? d.e.claim.transfer_mode : 'handover') + ')' : 'url(#ap)')
      .attr('filter', d => d.e.claim ? 'url(#glow)' : null)
      .style('opacity', d => d.e.claim ? 0.95 : 0.4);
    all.order();
    all.filter(d => d.e.claim).raise();

    const ns = nodeG.selectAll('g.node').data(nodes, d => d.id);
    ns.exit().remove();
    const nn = ns.enter().append('g').attr('class', 'node').style('opacity', animate ? 0 : 1);
    nn.append('circle'); nn.append('text');
    const na = nn.merge(ns);
    na.attr('class', d => 'node' + (d.ring === 0 ? ' c' : '')).style('opacity', 1);
    na.select('circle').attr('r', r0)
      .attr('fill', d => d.more ? '#0b1020' : COL[d.ring === 0 ? 0 : d.side])
      .attr('stroke', d => d.more ? COL[d.side] : '#fff').attr('stroke-opacity', d => d.more ? 0.8 : 0.5).attr('stroke-width', d => d.more ? 1.5 : 0.8)
      .attr('filter', d => d.more ? null : 'url(#glow)');
    na.select('text').text(d => d.more ? '+' + d.more : name(d.id))
      .attr('text-anchor', d => d.more || d.ring === 0 ? 'middle' : d.side < 0 ? 'end' : 'start')
      .attr('dx', d => d.more || d.ring === 0 ? 0 : d.side * 10).attr('dy', d => d.ring === 0 ? -17 : d.more ? 4 : 4)
      .style('font-size', d => d.more ? '10px' : null).style('fill', d => d.more ? '#fff' : null);
    na.on('mousemove', (ev, d) => tip(ev, d)).on('mouseleave', () => tip(null))
      .on('click', (ev, d) => {
        if (busy) return;
        tip(null);
        if (d.more) { expanded.add(d.key); render(true, d); return; }
        if (d.id === center) return;
        center = d.id; expanded.clear(); history.replaceState(null, '', '#' + center);
        document.getElementById('search').value = name(center);
        render(true, d);
      });

    const pos = () => {
      na.attr('transform', d => `translate(${d.x},${d.y})`);
      all.attr('d', d => edgePath(d.a, d.b));
    };
    legend(); chips();
    if (!animate) { pos(); return; }
    busy = true;
    const dur = 900, ease = d3.easeCubicInOut;
    d3.select({}).transition().duration(dur).ease(d3.easeLinear).tween('m', () => t => {
      const k = ease(t);
      for (const n of nodes) { n.x = n.x0 + (n.tx - n.x0) * k; n.y = n.y0 + (n.ty - n.y0) * k; }
      en.attr('opacity', k); nn.style('opacity', Math.min(1, k * 1.5));
      pos();
    }).on('end interrupt', () => { for (const n of nodes) { n.x = n.tx; n.y = n.ty; } en.attr('opacity', 1); nn.style('opacity', 1); pos(); busy = false; });
  }

  function chips() {
    const c = d3.select('#chips').selectAll('span').data(RELS, d => d);
    c.enter().append('span').attr('class', 'chip').text(d => d.replace('_', ' '))
      .on('click', (ev, d) => { on.has(d) ? on.delete(d) : on.add(d); expanded.clear(); render(true, cur.get(center)); });
    d3.select('#chips').selectAll('span').classed('on', d => on.has(d)).attr('title', 'candidate relation (evidence, unordered)');
  }

  const dl = document.getElementById('names'), byName = new Map();
  pol.slice().sort((a, b) => a.name.localeCompare(b.name)).forEach(p => { byName.set(p.name, p.id); dl.insertAdjacentHTML('beforeend', `<option value="${p.name.replace(/"/g, '&quot;')}">`); });
  const si = document.getElementById('search');
  si.value = name(center);
  si.addEventListener('change', () => {
    const id = byName.get(si.value); if (!id || id === center) return;
    center = id; history.replaceState(null, '', '#' + id); expanded.clear(); render(true, cur.get(center));
  });
  document.getElementById('help').onclick = () => { const h = document.getElementById('helptext'); h.hidden = !h.hidden; };
  addEventListener('resize', () => render(false));
  render(false);
})();
