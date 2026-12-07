// Lab round 3: hive plot. Axis = approx. region (from territory lat/lon), distance from the centre = start year.
// Reads only /api/*. Decided claims are bold glowing arrows; candidates are faint ribbons (evidence, not decisions).
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const REGIONS = [
    ['Americas', '#ffd54f'], ['Europe', '#4fc3f7'], ['Middle East & N. Africa', '#f0a24a'],
    ['Sub-Saharan Africa', '#9ccc65'], ['South Asia', '#ef5b5b'], ['East & SE Asia', '#f06ab0'], ['Central Asia', '#b98cf0']
  ];
  const NA = REGIONS.length;
  const RCOL = REGIONS.map((r) => r[1]);
  const RELS = ['continuation', 'replacement', 'revival', 'later_occupant', 'coexisted', 'kin'];
  const REL_LABEL = { continuation: 'continuation', replacement: 'replacement', revival: 'revival', later_occupant: 'later occupant', coexisted: 'coexisted', kin: 'kin' };
  const MCOL = { handover: '#9dff8a', seizure: '#ff5d5d', assertion: '#ffe45c' };
  const MODE = { handover: 'handed over', seizure: 'taken by force', assertion: 'declared by the heir' };
  const TICKS = [-1000, 0, 1000, 1500, 2000];
  const EXP = 1.8;
  const on = new Set(['continuation', 'replacement', 'revival']);

  function regionIndex(lat, lon) {
    let n;
    if (lon < -30) n = 'Americas';
    else if (lon >= 90 && lat < 25 || lon > 110 && lat < 0 || lon >= 95) n = 'East & SE Asia';
    else if (lat < 12 && lon < 55) n = 'Sub-Saharan Africa';
    else if (lon >= 60 && lat < 33) n = 'South Asia';
    else if (lon >= 60) n = 'Central Asia';
    else if (lat < 42 && lon >= 25 && lon < 62 || lat < 38 && lon < 25) n = 'Middle East & N. Africa';
    else n = 'Europe';
    return REGIONS.findIndex((r) => r[0] === n);
  }
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10000) / 10000; };
  const fmtYear = (y) => y == null ? 'present' : (y < 0 ? (-y) + ' BCE' : String(y));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const j = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); });

  Promise.all([j('/api/polity'), j('/api/succession'), j('/api/claim'), j('/api/territory')]).then(([polities, succ, claims, terrs]) => {
    const terr = {}; terrs.forEach((t) => { terr[t.id] = t; });
    const ymin = Math.min.apply(null, polities.map((p) => p.start)), ymax = Math.max.apply(null, polities.map((p) => p.start));
    const claimParty = new Set(); claims.forEach((c) => { claimParty.add(c.heir_polity_id); claimParty.add(c.source_id); });

    // ---- canvas + geometry
    const cv = $('c'), ctx = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1, cx = 0, cy = 0, R = 300, R0 = 20;
    let T = d3.zoomIdentity;
    const ang = (i) => -Math.PI / 2 + i * 2 * Math.PI / NA;
    const rOf = (y) => R0 + Math.pow(Math.max(0, (y - ymin) / (ymax - ymin)), EXP) * (R - R0);

    const nodes = [], nodeById = {};
    let unplaced = 0;
    polities.forEach((p) => {
      const ts = (p.territories || []).map((t) => terr[t]).filter((t) => t && t.lat != null);
      if (!ts.length) { unplaced++; return; }
      const ai = regionIndex(ts.reduce((a, t) => a + t.lat, 0) / ts.length, ts.reduce((a, t) => a + t.lon, 0) / ts.length);
      const n = { p, ai, jit: (hash(p.id) - .5) * 15, claim: claimParty.has(p.id), x: 0, y: 0 };
      nodes.push(n); nodeById[p.id] = n;
    });
    const nAxis = REGIONS.map((_, i) => nodes.filter((n) => n.ai === i).length);

    function place() {
      nodes.forEach((n) => {
        const a = ang(n.ai), r = rOf(n.p.start);
        n.x = Math.cos(a) * r - Math.sin(a) * n.jit; n.y = Math.sin(a) * r + Math.cos(a) * n.jit;
      });
      all.forEach(geom); claimEdges.forEach(geom);
      qt = d3.quadtree().x((n) => n.x).y((n) => n.y).addAll(nodes);
    }
    let qt;
    function geom(e) {
      const a = e.a, b = e.b, a1 = ang(a.ai), a2 = ang(b.ai), r1 = rOf(a.p.start), r2 = rOf(b.p.start);
      e.g = [a.x, a.y];
      if (a.ai === b.ai) {
        const d = 12 + 0.28 * Math.abs(r2 - r1), px = -Math.sin(a1) * d * -1, py = Math.cos(a1) * d * -1;
        e.g.push(a.x + px, a.y + py, b.x + px, b.y + py);
      } else {
        const c1 = .72 * (.3 * r1 + .7 * r2), c2 = .72 * (.3 * r2 + .7 * r1);
        e.g.push(Math.cos(a1) * c1, Math.sin(a1) * c1, Math.cos(a2) * c2, Math.sin(a2) * c2);
      }
      e.g.push(b.x, b.y);
    }
    const all = [];
    succ.forEach((s) => { const a = nodeById[s.from], b = nodeById[s.to]; if (a && b && a !== b) all.push({ a, b, rel: s.relation }); });
    const claimEdges = [];
    claims.forEach((c) => { const a = nodeById[c.source_id], b = nodeById[c.heir_polity_id]; if (a && b) claimEdges.push({ a, b, c }); });

    // ---- indexes for focus
    const inc = new Map(); // node -> {out:[], inn:[]} over all candidates
    const cinc = new Map();
    nodes.forEach((n) => { inc.set(n, { out: [], inn: [] }); cinc.set(n, []); });
    all.forEach((e) => { inc.get(e.a).out.push(e); inc.get(e.b).inn.push(e); });
    claimEdges.forEach((e) => { cinc.get(e.a).push(e); cinc.get(e.b).push(e); });

    // ---- focus state
    let hover = null, pinned = null;
    const focus = () => hover || pinned;

    function bez(g) { ctx.moveTo(g[0], g[1]); ctx.bezierCurveTo(g[2], g[3], g[4], g[5], g[6], g[7]); }
    function arrow(g, size, col) {
      const dx = g[6] - g[4], dy = g[7] - g[5]; const l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
      ctx.beginPath(); ctx.moveTo(g[6], g[7]);
      ctx.lineTo(g[6] - ux * size - uy * size * .5, g[7] - uy * size + ux * size * .5);
      ctx.lineTo(g[6] - ux * size + uy * size * .5, g[7] - uy * size - ux * size * .5);
      ctx.closePath(); ctx.fillStyle = col; ctx.fill();
    }
    const shown = (e) => on.has(e.rel);

    let labelBoxes;
    function label(txt, x, y, col, size, align) {
      const w = txt.length * size * .56, h = size;
      const bx = align === 'end' ? x - w : x, by = y - h / 2;
      for (const b of labelBoxes) if (bx < b[0] + b[2] && bx + w > b[0] && by < b[1] + b[3] && by + h > b[1]) return;
      labelBoxes.push([bx, by, w, h]);
      ctx.font = size + 'px system-ui,sans-serif'; ctx.fillStyle = col; ctx.textAlign = align || 'start'; ctx.textBaseline = 'middle';
      ctx.fillText(txt, x, y);
    }

    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.save();
      ctx.translate(T.x, T.y); ctx.scale(T.k, T.k); ctx.translate(cx, cy);
      const k = T.k, lw = 1 / Math.sqrt(k);
      labelBoxes = [];
      const f = focus();
      const fn = f && f.type === 'node' ? f.n : null, fa = f && f.type === 'axis' ? f.i : null;

      // rings and spokes
      ctx.lineWidth = 1 / k;
      TICKS.forEach((y) => { ctx.beginPath(); ctx.arc(0, 0, rOf(y), 0, 7); ctx.strokeStyle = 'rgba(120,140,180,.10)'; ctx.stroke(); });
      for (let i = 0; i < NA; i++) {
        const a = ang(i), hi = fa === i;
        const g = ctx.createLinearGradient(0, 0, Math.cos(a) * R, Math.sin(a) * R);
        g.addColorStop(0, 'rgba(255,255,255,.05)'); g.addColorStop(1, RCOL[i]);
        ctx.beginPath(); ctx.moveTo(Math.cos(a) * R0 * .5, Math.sin(a) * R0 * .5); ctx.lineTo(Math.cos(a) * R * 1.02, Math.sin(a) * R * 1.02);
        ctx.strokeStyle = g; ctx.globalAlpha = hi ? .9 : .38; ctx.lineWidth = (hi ? 3 : 1.6) / k; ctx.stroke(); ctx.globalAlpha = 1;
        // year ticks
        ctx.font = (9 / Math.sqrt(k)) + 'px system-ui,sans-serif'; ctx.fillStyle = 'rgba(160,175,200,.55)'; ctx.textBaseline = 'middle';
        TICKS.forEach((y) => {
          const r = rOf(y), px = Math.cos(a) * r, py = Math.sin(a) * r, nx = -Math.sin(a), ny = Math.cos(a);
          ctx.beginPath(); ctx.moveTo(px - nx * 3, py - ny * 3); ctx.lineTo(px + nx * 3, py + ny * 3); ctx.strokeStyle = 'rgba(160,175,200,.5)'; ctx.lineWidth = 1 / k; ctx.stroke();
          ctx.textAlign = Math.cos(a) < -.2 ? 'end' : 'start'; ctx.fillText(String(y), px + nx * 6 * (Math.cos(a) < -.2 ? -1 : 1), py + ny * 6 * (Math.cos(a) < -.2 ? -1 : 1));
        });
        // axis name
        const lx = Math.cos(a) * (R + 34), ly = Math.sin(a) * (R + 34);
        ctx.font = '600 ' + (12 / Math.sqrt(k)) + 'px system-ui,sans-serif'; ctx.fillStyle = RCOL[i]; ctx.globalAlpha = hi ? 1 : .85;
        ctx.textAlign = Math.abs(Math.cos(a)) < .25 ? 'center' : (Math.cos(a) > 0 ? 'start' : 'end'); ctx.textBaseline = 'middle';
        ctx.fillText(REGIONS[i][0], lx, ly + (Math.sin(a) > .5 ? 6 : 0)); ctx.globalAlpha = 1;
      }

      // ---- candidates
      const rel = all.filter(shown);
      const isFocusEdge = (e) => fn ? (e.a === fn || e.b === fn) : fa != null ? (e.a.ai === fa || e.b.ai === fa) : false;
      ctx.globalCompositeOperation = 'lighter';
      const base = f ? .018 : (rel.length > 600 ? .2 : .3);
      for (let i = 0; i < NA; i++) {
        ctx.beginPath(); let any = false;
        rel.forEach((e) => { if (e.a.ai === i && !(f && isFocusEdge(e))) { bez(e.g); any = true; } });
        if (any) { ctx.strokeStyle = RCOL[i]; ctx.globalAlpha = base * 1.0; ctx.lineWidth = .9 * lw; ctx.stroke(); }
      }
      ctx.globalAlpha = 1;
      if (f) {
        const fe = rel.filter(isFocusEdge);
        if (fn) {
          [[(e) => e.a === fn, '#ffb347'], [(e) => e.b === fn, '#4dd0ff']].forEach(([test, col]) => {
            ctx.beginPath(); fe.filter(test).forEach((e) => bez(e.g));
            ctx.strokeStyle = col; ctx.globalAlpha = .5; ctx.lineWidth = 1.5 * lw; ctx.stroke(); ctx.globalAlpha = 1;
          });
        } else {
          for (let i = 0; i < NA; i++) {
            ctx.beginPath(); let any = false; fe.forEach((e) => { if (e.a.ai === i) { bez(e.g); any = true; } });
            if (any) { ctx.strokeStyle = RCOL[i]; ctx.globalAlpha = .3; ctx.lineWidth = 1.1 * lw; ctx.stroke(); ctx.globalAlpha = 1; }
          }
        }
      }
      ctx.globalCompositeOperation = 'source-over';
      if (fn) {
        rel.filter(isFocusEdge).forEach((e) => { if (rel.length < 4000) arrow(e.g, 5 * lw, e.a === fn ? 'rgba(255,179,71,.85)' : 'rgba(77,208,255,.85)'); });
      }

      // ---- nodes
      nodes.forEach((n) => {
        let lit = true;
        if (fn) lit = n === fn || inc.get(fn).out.some((e) => e.b === n && shown(e)) || inc.get(fn).inn.some((e) => e.a === n && shown(e)) || cinc.get(fn).some((e) => e.a === n || e.b === n);
        else if (fa != null) lit = n.ai === fa;
        n._lit = lit;
        const r = (n.claim ? 3.6 : 1.9) / Math.sqrt(k) * (lit && f ? 1.3 : 1);
        ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, 7);
        ctx.globalAlpha = f && !lit ? .25 : (n.claim ? 1 : .8);
        ctx.fillStyle = RCOL[n.ai]; ctx.fill();
        if (n.claim) { ctx.lineWidth = 1.2 / Math.sqrt(k); ctx.strokeStyle = '#fff'; ctx.stroke(); }
        ctx.globalAlpha = 1;
      });

      // ---- decided claims: bold, glowing, always above the candidates
      claimEdges.forEach((e) => {
        const rel1 = !f || (fn ? (e.a === fn || e.b === fn) : (e.a.ai === fa || e.b.ai === fa));
        ctx.save();
        ctx.globalAlpha = rel1 ? 1 : .35;
        const mc = MCOL[e.c.transfer_mode] || '#fff3c4'; ctx.shadowColor = mc; ctx.shadowBlur = 16; ctx.lineCap = 'round';
        ctx.beginPath(); bez(e.g); ctx.strokeStyle = mc; ctx.lineWidth = 3.2 * lw; ctx.stroke();
        ctx.shadowBlur = 0; ctx.beginPath(); bez(e.g); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2 * lw; ctx.stroke();
        arrow(e.g, 9 * lw, mc);
        ctx.restore();
      });

      // ---- labels: claim parties, focus neighbourhood
      ctx.save();
      const fs = 10.5 / Math.sqrt(k);
      const toLabel = [];
      if (fn) { toLabel.push(fn); nodes.forEach((n) => { if (n !== fn && n._lit) toLabel.push(n); }); }
      else if (fa != null) nodes.forEach((n) => { if (n.ai === fa && n.claim) toLabel.push(n); });
      else nodes.forEach((n) => { if (n.claim) toLabel.push(n); });
      if (!f && k > 2.2) nodes.forEach((n) => { if (!n.claim && Math.hypot(n.x * k + T.x + cx * k - W / 2, 0) >= 0 && n.p.start < 1900) { /* sparse names when zoomed */ if (hash(n.p.id + 'l') < (k - 2) * .08) toLabel.push(n); } });
      toLabel.slice(0, 80).forEach((n) => {
        const dir = 1;
        const aa = ang(n.ai), tx = -Math.sin(aa) * (Math.cos(aa) < 0 ? -1 : 1), ty = Math.cos(aa) * (Math.cos(aa) < 0 ? -1 : 1);
        label(n.p.name, n.x + 8 / Math.sqrt(k) + tx * 4 / Math.sqrt(k), n.y - 6 / Math.sqrt(k) + ty * 0, n === fn ? '#fff' : (n.claim ? 'rgba(255,255,255,.9)' : 'rgba(220,228,240,.8)'), n === fn ? fs * 1.2 : fs, dir > 0 ? 'start' : 'end');
      });
      ctx.restore();
      ctx.restore();
    }
    let raf = 0; const redraw = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(); }); };

    // ---- sizing
    function size() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      cx = W / 2; cy = H / 2 + 12;
      R = Math.max(160, Math.min(W, H) / 2 - 62); R0 = R * .05;
      place(); redraw();
    }
    window.addEventListener('resize', size); size();

    d3.select(cv).call(d3.zoom().scaleExtent([.6, 14]).on('zoom', (ev) => { T = ev.transform; redraw(); }));

    // ---- picking
    function world(ev) { const r = cv.getBoundingClientRect(); return [(ev.clientX - r.left - T.x) / T.k - cx, (ev.clientY - r.top - T.y) / T.k - cy]; }
    function pick(ev) {
      const [wx, wy] = world(ev), rad = 9 / T.k;
      const n = qt.find(wx, wy, rad);
      if (n) return { type: 'node', n };
      const d = Math.hypot(wx, wy); if (d > R * 1.06 || d < 3) return null;
      let best = null, bd = 1e9;
      for (let i = 0; i < NA; i++) {
        const a = ang(i), along = wx * Math.cos(a) + wy * Math.sin(a), perp = Math.abs(-wx * Math.sin(a) + wy * Math.cos(a));
        if (along > 0 && perp < bd) { bd = perp; best = i; }
      }
      return best != null && bd < 11 / T.k ? { type: 'axis', i: best } : null;
    }
    const same = (a, b) => (a === b) || (a && b && a.type === b.type && a.n === b.n && a.i === b.i);
    cv.addEventListener('pointermove', (ev) => {
      if (ev.buttons) return;
      const h = pick(ev); if (!same(h, hover)) { hover = h; cv.style.cursor = h ? 'pointer' : 'grab'; panel(); redraw(); }
    });
    cv.addEventListener('pointerleave', () => { if (hover) { hover = null; panel(); redraw(); } });
    cv.addEventListener('click', (ev) => { const h = pick(ev); pinned = h && h.type === 'node' ? (pinned && pinned.n === h.n ? null : h) : null; panel(); redraw(); });

    // ---- panel + legend
    function panel() {
      const el = $('panel'), f = focus();
      if (!f) { el.style.display = 'none'; legend(); return; }
      let h = '';
      if (f.type === 'axis') {
        const cn = claimEdges.filter((e) => e.a.ai === f.i || e.b.ai === f.i).length;
        h = '<b style="color:' + RCOL[f.i] + '">' + esc(REGIONS[f.i][0]) + '</b> <span class="k">(approx.)</span><br><span class="k">polities:</span> ' + nAxis[f.i] + '<br><span class="k">decided claims touching:</span> ' + cn;
      } else {
        const n = f.n, p = n.p, o = inc.get(n), isPin = !!(pinned && pinned.n === n);
        h = '<b>' + esc(p.name) + '</b><br><span class="k">years:</span> ' + fmtYear(p.start) + ' – ' + fmtYear(p.end) +
          '<br><span class="k">region (approx.):</span> ' + esc(REGIONS[n.ai][0]) +
          (p.ruling_ethnicity ? '<br><span class="k">ruling ethnicity:</span> ' + esc(p.ruling_ethnicity.replace(/_/g, ' ')) : '') +
          '<br><span class="k">computed candidates shown:</span> ' + o.inn.filter(shown).length + ' before · ' + o.out.filter(shown).length + ' after';
        cinc.get(n).forEach((e) => {
          const c = e.c, heir = e.b === n, other = heir ? e.a : e.b;
          const tk = c.axes.map((a) => a.title_key).filter(Boolean)[0];
          h += '<div class="cl"><b>Decided claim</b> ' + (heir ? 'from ' : 'to ') + esc(other.p.name) + '<br><span class="k">' + c.transfer_year + ' · ' + MODE[c.transfer_mode] + '</span>' +
            (tk ? '<br><span class="k">title:</span> ' + esc(tk.replace(/_/g, ' ')) : '') +
            (isPin && c.note ? '<br><span class="q">“' + esc(c.note) + '”</span>' : '') + '</div>';
        });
      }
      el.innerHTML = h; el.style.display = 'block'; legend();
    }
    function legend() {
      const f = focus(), fnode = f && f.type === 'node';
      const cl = (c, t) => ['<svg viewBox="0 0 34 12"><line x1="2" y1="6" x2="26" y2="6" stroke="' + c + '" stroke-width="3" style="filter:drop-shadow(0 0 3px ' + c + ')"/><path d="M33 6l-8-4v8z" fill="' + c + '"/></svg>', t];
      const ln = (c, t) => ['<svg viewBox="0 0 34 12"><line x1="2" y1="6" x2="32" y2="6" stroke="' + c + '" stroke-width="2"/></svg>', t];
      const items = [cl(MCOL.handover, 'Claim: handed over'), cl(MCOL.seizure, 'Claim: taken by force'), cl(MCOL.assertion, 'Claim: declared')];
      if (fnode) items.push(ln('#ffb347', 'candidate: from \u2192 to'), ln('#4dd0ff', 'candidate: to \u2190 from'));
      else items.push(['<svg viewBox="0 0 34 12"><path d="M2 10C14 10 20 2 32 2" stroke="#4fc3f7" stroke-opacity=".5" fill="none"/></svg>', 'Computed candidate']);
      items.push(ln('#9aa4b2', 'Spoke: approx. region'));
      $('legend').innerHTML = items.map((i) => '<div>' + i[0] + '<span>' + i[1] + '</span></div>').join('');
    }

    // ---- chips, search, help
    const chips = $('chips');
    chips.innerHTML = '<span style="color:#7d8795;align-self:center;font-size:12px">Candidates:</span>';
    RELS.forEach((r) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'chip' + (on.has(r) ? ' on' : ''); b.textContent = REL_LABEL[r];
      b.onclick = () => { on.has(r) ? on.delete(r) : on.add(r); b.classList.toggle('on', on.has(r)); panel(); redraw(); };
      chips.appendChild(b);
    });
    $('names').innerHTML = nodes.map((n) => '<option value="' + esc(n.p.name) + '">').join('');
    $('q').addEventListener('change', (e) => {
      const v = e.target.value.trim().toLowerCase(); const n = nodes.find((x) => x.p.name.toLowerCase() === v) || nodes.find((x) => x.p.name.toLowerCase().includes(v));
      if (n && v) { pinned = { type: 'node', n }; panel(); redraw(); }
    });
    $('help').onclick = () => { const h = $('helptext'); h.hidden = !h.hidden; $('help').setAttribute('aria-expanded', String(!h.hidden)); };
    panel();
    window.__hive = { nodes, claimEdges, all, get T() { return T; }, pin: (id) => { pinned = { type: 'node', n: nodeById[id] }; panel(); redraw(); }, hoverAxis: (i) => { hover = { type: 'axis', i }; panel(); redraw(); }, clear: () => { hover = pinned = null; panel(); redraw(); }, unplaced };
  }).catch((err) => { document.body.insertAdjacentHTML('beforeend', '<p style="position:absolute;top:80px;left:14px;color:#f88">' + String(err.message) + '</p>'); });
})();
