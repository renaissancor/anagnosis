(function () {
  'use strict';
  const MODE_COLORS = { handover: '#4fc3f7', seizure: '#ff6b5a', assertion: '#ffd25a' };
  const REL = ['continuation', 'replacement', 'revival', 'later_occupant', 'coexisted', 'kin'];
  const REL_LABEL = { continuation: 'continuation', replacement: 'replacement', revival: 'revival', later_occupant: 'later occupant', coexisted: 'coexisted', kin: 'kin' };
  const REL_COLOR = { continuation: '#9fb4e8', replacement: '#b79fe8', revival: '#7fd6c4', later_occupant: '#c9b08a', coexisted: '#8a93a8', kin: '#8a93a8' };
  const REGION_COLORS = {
    'Europe': '#4fc3f7', 'Middle East & N. Africa': '#e6a23c', 'Sub-Saharan Africa': '#9ccc65',
    'Central Asia': '#ba68c8', 'South Asia': '#ef5350', 'East Asia': '#f06292',
    'SE Asia & Oceania': '#26a69a', 'Americas': '#ffd54f', 'Unplaced': '#6e7681'
  };
  const ERAS = [-2500, -1000, -500, 1, 500, 1000, 1500, 1900];
  const on = { continuation: true, replacement: true, revival: true };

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
  const fmtY = (y) => y == null ? 'now' : y < 0 ? (-y) + ' BCE' : String(y);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const j = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); });

  Promise.all([j('/api/polity'), j('/api/succession'), j('/api/claim'), j('/api/territory')]).then(([polities, edges, claims, terrs]) => {
    const terr = {}; terrs.forEach((t) => { terr[t.id] = t; });
    const byId = {};
    polities.sort((a, b) => a.start - b.start || (a.id < b.id ? -1 : 1));
    const n = polities.length, y0 = polities[0].start, y1 = polities[n - 1].start;
    // compressed time axis: half rank (sparse BCE gets room), half linear year; monotone in start year
    polities.forEach((p, i) => {
      byId[p.id] = p; p.i = i;
      p.u = 0.55 * i / (n - 1) + 0.45 * (p.start - y0) / (y1 - y0);
      const ts = (p.territories || []).map((t) => terr[t]).filter((t) => t && t.lat != null);
      p.region = ts.length ? regionOf(ts.reduce((a, t) => a + t.lat, 0) / ts.length, ts.reduce((a, t) => a + t.lon, 0) / ts.length) : 'Unplaced';
      p.color = '#a9b6d8';
      p.cin = []; p.cout = []; p.ein = []; p.eout = [];
    });
    function uOfYear(y) {
      if (y <= polities[0].start) return polities[0].u;
      for (let i = 1; i < n; i++) if (polities[i].start >= y) {
        const a = polities[i - 1], b = polities[i];
        return b.start === a.start ? b.u : a.u + (b.u - a.u) * (y - a.start) / (b.start - a.start);
      }
      return polities[n - 1].u;
    }
    const cl = claims.filter((c) => byId[c.source_id] && byId[c.heir_polity_id]).map((c) => {
      const o = { c, a: byId[c.source_id], b: byId[c.heir_polity_id], col: MODE_COLORS[c.transfer_mode] || '#fff' };
      o.a.cout.push(o); o.b.cin.push(o); return o;
    });
    const ed = edges.filter((e) => byId[e.from] && byId[e.to]).map((e) => {
      const o = { e, a: byId[e.from], b: byId[e.to] }; o.a.eout.push(o); o.b.ein.push(o); return o;
    });
    const claimed = new Set(); cl.forEach((o) => { claimed.add(o.a); claimed.add(o.b); });

    const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
    const tip = document.getElementById('tip');
    let W = 0, H = 0, dpr = 1, base = 0, M = 40;
    let tf = d3.zoomIdentity, hover = null, pinned = null;
    const sx = (u) => tf.applyX(M + u * (W - 2 * M));
    function resize() {
      dpr = window.devicePixelRatio || 1; W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; base = Math.round(H * 0.46); draw();
    }

    // ----- drawing
    function arcPath(x1, x2, h, up, k) {
      const s = up ? -1 : 1, c = base + s * h * 1.333;
      ctx.moveTo(x1, base); ctx.bezierCurveTo(x1, c, x2, c, x2, base);
    }
    const focus = () => pinned || hover;
    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const f = focus();
      // glow wash
      const gr = ctx.createRadialGradient(W / 2, base, 10, W / 2, base, Math.max(W, H) * 0.7);
      gr.addColorStop(0, '#16213f55'); gr.addColorStop(1, '#070a1200');
      ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
      // era ticks
      ctx.font = '11px system-ui'; ctx.textAlign = 'center';
      ERAS.forEach((y) => {
        const x = sx(uOfYear(y)); if (x < -20 || x > W + 20) return;
        ctx.strokeStyle = '#1a2340'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, 50); ctx.lineTo(x, H - 40); ctx.stroke();
        ctx.fillStyle = '#5f6d93'; ctx.fillText(y === 1 ? '1 CE' : fmtY(y), x, H - 16);
      });
      ctx.fillStyle = '#4a5578'; ctx.textAlign = 'right'; ctx.fillText('compressed time axis', W - 16, H - 4);
      // baseline
      ctx.strokeStyle = '#2b3a66'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, base); ctx.lineTo(W, base); ctx.stroke();

      // candidate arcs (below): hair-thin, faint
      const inFocusE = (o) => f && (o.a === f || o.b === f);
      ctx.globalCompositeOperation = 'lighter';
      REL.forEach((r) => {
        if (!on[r]) return;
        ['dim', 'hit'].forEach((pass) => {
          ctx.beginPath(); let any = false;
          ed.forEach((o) => {
            if (o.e.relation !== r) return;
            const hit = inFocusE(o); if ((pass === 'hit') !== !!hit) return;
            const x1 = sx(o.a.u), x2 = sx(o.b.u);
            if ((x1 < -60 && x2 < -60) || (x1 > W + 60 && x2 > W + 60)) return;
            const d = Math.abs(x2 - x1); if (d < 0.5) return;
            arcPath(x1, x2, d * 0.3, false); any = true;
          });
          if (!any) return;
          ctx.strokeStyle = REL_COLOR[r];
          ctx.globalAlpha = pass === 'hit' ? 0.75 : (f ? 0.03 : 0.14);
          ctx.lineWidth = pass === 'hit' ? 0.9 : 0.5; ctx.stroke();
        });
      });
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      // direction on focus: small heads at the "to" end of the focused polity's candidate arcs
      if (f) {
        ctx.fillStyle = '#cfe0ff';
        f.ein.concat(f.eout).forEach((o) => {
          if (!on[o.e.relation]) return;
          const x1 = sx(o.a.u), x2 = sx(o.b.u); if (Math.abs(x2 - x1) < 0.5) return;
          head(x2, base + 3, 90, 5, 0.8);
        });
      }

      // decided claim arcs (above): bold, glowing, arrowhead at heir
      cl.forEach((o, k) => {
        const x1 = sx(o.a.u), x2 = sx(o.b.u);
        const hit = f && (o.a === f || o.b === f), dim = f && !hit;
        const d = Math.abs(x2 - x1); if (d < 1) return;
        const h = d * 0.42 + (k % 3) * 4;
        ctx.save();
        ctx.globalAlpha = dim ? 0.15 : 1; ctx.shadowColor = o.col; ctx.shadowBlur = dim ? 0 : (hit ? 18 : 10);
        ctx.strokeStyle = o.col; ctx.lineWidth = hit ? 3.6 : 2.6; ctx.lineCap = 'round';
        ctx.beginPath(); arcPath(x1, x2, h, true); ctx.stroke();
        ctx.fillStyle = o.col; head(x2, base - 5, -90, 9, 1.2); // arrow points down into heir
        ctx.restore();
      });

      // dots
      const r0 = Math.min(5, 1.8 + Math.log2(tf.k) * 0.5);
      polities.forEach((p) => {
        const x = sx(p.u); if (x < -10 || x > W + 10) return;
        const isC = claimed.has(p), isF = f === p;
        const dim = f && !isF && !(f.ein.concat(f.eout).some((o) => (o.a === p || o.b === p) && on[o.e.relation])) && !(f.cin.concat(f.cout).some((o) => o.a === p || o.b === p));
        ctx.save();
        ctx.globalAlpha = dim ? 0.25 : 1;
        if (isC || isF) { ctx.shadowColor = p.color; ctx.shadowBlur = isF ? 22 : 12; }
        ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(x, base, isF ? r0 + 3 : isC ? r0 + 1.8 : r0, 0, 6.2832); ctx.fill();
        if (isC) { ctx.lineWidth = 1; ctx.strokeStyle = '#fff'; ctx.stroke(); }
        ctx.restore();
      });
      // labels: claim-involved polities, greedy collision
      ctx.font = '11px system-ui'; ctx.textAlign = 'center'; ctx.fillStyle = '#c9d4f0';
      const placed = [];
      const lab = [...claimed]; if (f && !claimed.has(f)) lab.unshift(f);
      lab.sort((a, b) => (a === f ? -1 : b === f ? 1 : 0)).forEach((p) => {
        const x = sx(p.u); if (x < 0 || x > W) return;
        const w = ctx.measureText(p.name).width + 6;
        if (placed.some((q) => Math.abs(q - x) < w)) return;
        placed.push(x); ctx.fillText(p.name, x, base + 18);
      });
    }
    // triangle head at (x,y), angle in degrees (screen: 90 = down), size px
    function head(x, y, ang, s) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(-ang * Math.PI / 180);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-s, -s * 0.55); ctx.lineTo(-s, s * 0.55); ctx.closePath(); ctx.fill(); ctx.restore();
    }

    // ----- hover / tip
    function nearest(mx, my) {
      if (Math.abs(my - base) > 16) return null;
      let best = null, bd = 9;
      polities.forEach((p) => { const d = Math.abs(sx(p.u) - mx); if (d < bd) { bd = d; best = p; } });
      return best;
    }
    function tipHtml(p) {
      let h = '<b>' + esc(p.name) + '</b><br><i>' + fmtY(p.start) + ' – ' + fmtY(p.end) + ' · approx. region: ' + esc(p.region) + '</i>';
      p.cin.forEach((o) => { h += '<br>heir of ' + esc(o.a.name) + ' · ' + o.c.transfer_year + ' · ' + esc(o.c.transfer_mode); });
      p.cout.forEach((o) => { h += '<br>source for ' + esc(o.b.name) + ' · ' + o.c.transfer_year; });
      const m = {}; p.ein.concat(p.eout).forEach((o) => { m[o.e.relation] = (m[o.e.relation] || 0) + 1; });
      const cs = REL.filter((r) => m[r]).map((r) => m[r] + ' ' + REL_LABEL[r]).join(', ');
      if (cs) h += '<br><i>candidates: ' + cs + '</i>';
      return h;
    }
    function showTip(p, x) {
      if (!p) { tip.hidden = true; return; }
      tip.innerHTML = tipHtml(p) + (pinned === p ? '' : ''); tip.hidden = false;
      const w = tip.offsetWidth; tip.style.left = Math.max(8, Math.min(W - w - 8, sx(p.u) - w / 2)) + 'px';
      tip.style.top = '52px';
    }
    cv.addEventListener('mousemove', (ev) => {
      const r = cv.getBoundingClientRect(); const p = nearest(ev.clientX - r.left, ev.clientY - r.top);
      if (p !== hover) { hover = p; draw(); if (!pinned) showTip(p); }
      cv.style.cursor = p ? 'pointer' : 'grab';
    });
    cv.addEventListener('mouseleave', () => { hover = null; if (!pinned) showTip(null); draw(); });
    cv.addEventListener('click', (ev) => {
      const r = cv.getBoundingClientRect(); const p = nearest(ev.clientX - r.left, ev.clientY - r.top);
      pinned = p && p !== pinned ? p : null; showTip(focus()); draw();
    });

    // ----- zoom (x only)
    const zoom = d3.zoom().scaleExtent([1, 80]).extent([[0, 0], [W || 1, H || 1]])
      .translateExtent([[0, -1e9], [1, 1e9]])
      .on('zoom', (ev) => { tf = ev.transform; draw(); if (focus()) showTip(focus()); });
    function fitExtent() { zoom.translateExtent([[0, -1e9], [W, 1e9]]).extent([[0, 0], [W, H]]); }
    const sel = d3.select(cv).call(zoom).on('dblclick.zoom', null);
    window.addEventListener('resize', () => { resize(); fitExtent(); });
    resize(); fitExtent();

    // ----- chips, legend, search
    const chips = document.getElementById('chips');
    REL.forEach((r) => {
      const c = document.createElement('span'); c.className = 'chip' + (on[r] ? ' on' : ''); c.textContent = REL_LABEL[r];
      c.onclick = () => { on[r] = !on[r]; c.classList.toggle('on', !!on[r]); draw(); };
      chips.appendChild(c);
    });
    const lg = document.getElementById('legend');
    const items = Object.keys(MODE_COLORS).map((m) => '<div><span class="g" style="border-color:' + MODE_COLORS[m] + ';box-shadow:0 0 6px ' + MODE_COLORS[m] + '"></span>' + m + '</div>');
    items.push('<div><span class="g" style="border-top-width:1px;border-color:#9fb4e8;opacity:.6"></span>candidate</div>');
    lg.innerHTML = items.join('');
    const dl = document.getElementById('names');
    polities.forEach((p) => { const o = document.createElement('option'); o.value = p.name; dl.appendChild(o); });
    document.getElementById('search').addEventListener('change', (ev) => {
      const p = polities.find((q) => q.name.toLowerCase() === ev.target.value.trim().toLowerCase()) ||
        polities.find((q) => q.name.toLowerCase().includes(ev.target.value.trim().toLowerCase()));
      if (!p) return;
      pinned = p; const k = 12, x = M + p.u * (W - 2 * M);
      sel.transition().duration(700).call(zoom.transform, d3.zoomIdentity.translate(W / 2 - x * k, 0).scale(k));
      setTimeout(() => showTip(p), 750);
    });
    document.getElementById('help').onclick = () => { const h = document.getElementById('helptext'); h.hidden = !h.hidden; };
    window.__arc = { zoom, sel, polities, setHover: (id) => { hover = byId[id]; showTip(hover); draw(); }, pin: (id) => { pinned = byId[id]; showTip(pinned); draw(); } };
  }).catch((e) => { document.body.insertAdjacentHTML('beforeend', '<pre style="color:#f88;padding:60px">' + esc(e.message) + '</pre>'); });
})();
