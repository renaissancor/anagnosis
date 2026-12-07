// Title relay: each title_key is a baton passed source -> heir. Reads /api/claim and /api/polity only.
(async function () {
  const W = 1080, ML = 200, MR = 100, ROW = 38, HEAD = 78, GAP = 26;
  const NS = 'http://www.w3.org/2000/svg';
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const status = document.getElementById('status');
  let claims, polities;
  try {
    [claims, polities] = await Promise.all([fetch('/api/claim').then(r => r.json()), fetch('/api/polity').then(r => r.json())]);
  } catch (e) { status.textContent = 'Could not load /api/claim or /api/polity.'; return; }
  status.textContent = '';
  const pol = Object.fromEntries(polities.map(p => [p.id, p]));
  const byId = Object.fromEntries(claims.map(c => [c.id, c]));
  const NOW = 2026;
  const pname = id => (pol[id] && pol[id].name) || id;
  const yr = y => y == null ? 'open' : (y < 0 ? -y + ' BCE' : String(y));

  // group claims by title_key (any axis row that carries one)
  const titles = {};
  for (const c of claims) {
    const keys = new Set(c.axes.filter(a => a.title_key).map(a => a.title_key));
    for (const k of keys) (titles[k] = titles[k] || []).push(c);
  }
  const keys = Object.keys(titles).sort((a, b) => Math.min(...titles[a].map(c => c.transfer_year)) - Math.min(...titles[b].map(c => c.transfer_year)));
  const OFFICE = { roman_emperor: 'Emperor of the Romans', caliph: 'the caliphate', government_of_china: 'sole legitimate government of China' };

  let mode = 'all', selected = null;
  const tabs = document.getElementById('tabs');
  function mkTabs() {
    tabs.innerHTML = '';
    for (const m of ['all', ...keys]) {
      const b = document.createElement('button');
      b.textContent = m === 'all' ? 'All titles' : m;
      b.setAttribute('aria-pressed', m === mode);
      b.onclick = () => { mode = m; mkTabs(); draw(); };
      tabs.appendChild(b);
    }
  }
  const el = (p, n, a = {}, t) => { const e = document.createElementNS(NS, n); for (const k in a) if (a[k] != null) e.setAttribute(k, a[k]); if (t != null) e.textContent = t; p.appendChild(e); return e; };

  function layoutTitle(key) {
    const cs = titles[key];
    const endOf = c => { const e = pol[c.heir_polity_id] && pol[c.heir_polity_id].end; return e == null ? NOW : e; };
    // node x = earliest incoming claim year in this title; roots take earliest outgoing year
    const nx = {};
    for (const c of cs) nx[c.heir_polity_id] = Math.min(nx[c.heir_polity_id] ?? 1e9, c.transfer_year);
    for (const c of cs) if (nx[c.source_id] == null) nx[c.source_id] = Math.min(...cs.filter(d => d.source_id === c.source_id).map(d => d.transfer_year));
    const isHeirOf = id => cs.some(c => c.heir_polity_id === id);
    const ids = Object.keys(nx).sort((a, b) => (isHeirOf(a) - isHeirOf(b)) || nx[a] - nx[b] || a.localeCompare(b));
    const lo = Math.min(...Object.values(nx)), hi = Math.max(...cs.map(endOf));
    const pad = (hi - lo) * 0.03;
    const x = d3.scaleLinear().domain([lo - pad, hi + pad]).range([ML, W - MR]);
    return { key, cs, nx, ids, x, endOf, lo, hi };
  }

  function draw() {
    const root = document.getElementById('chart');
    root.innerHTML = '';
    const shown = mode === 'all' ? keys : [mode];
    const L = shown.map(layoutTitle);
    const totalH = L.reduce((s, t) => s + HEAD + t.ids.length * ROW + GAP, 0) + 10;
    const svg = el(root, 'svg', { width: W, height: totalH, viewBox: `0 0 ${W} ${totalH}` });
    const defs = el(svg, 'defs');
    for (const [id, col] of [['ar', 'binding'], ['arx', 'seal']]) {
      const m = el(defs, 'marker', { id, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' });
      el(m, 'path', { d: 'M0 0L10 5L0 10z', fill: css('--' + col) });
    }
    let oy = 0;
    const edgeEls = [];
    for (const t of L) { drawTitle(svg, t, oy, edgeEls); oy += HEAD + t.ids.length * ROW + GAP; }
    function applySel() {
      edgeEls.forEach(({ g, id }) => g.classList.toggle('sel', selected === 'c:' + id));
    }
    applySel();
    svg._applySel = applySel;
    root._svg = svg;
  }

  function drawTitle(svg, t, oy, edgeEls) {
    const { key, cs, nx, ids, x, endOf, lo, hi } = t;
    const g = el(svg, 'g', { transform: `translate(0,${oy})` });
    const rowY = id => HEAD + ids.indexOf(id) * ROW + ROW / 2;
    el(g, 'text', { x: 8, y: 16, class: 'tt' }, key);
    el(g, 'text', { x: 8 + key.length * 8 + 14, y: 16, class: 'note' }, `${OFFICE[key] || ''} — ${cs.length} claims, ${ids.length} polities`);
    const sy = 54;
    el(g, 'line', { x1: ML, x2: W - MR, y1: sy, y2: sy, stroke: css('--ink'), 'stroke-width': 2 });
    const ticks = x.ticks(8);
    for (const tk of ticks) {
      el(g, 'line', { x1: x(tk), x2: x(tk), y1: sy, y2: sy + 5, stroke: css('--pencil') });
      el(g, 'text', { x: x(tk), y: sy + 16, 'text-anchor': 'middle', class: 'note' }, yr(tk));
    }
    el(g, 'text', { x: ML - 10, y: sy + 4, 'text-anchor': 'end', class: 'rowlab' }, 'spine (time)');
    for (const tk of ticks) el(g, 'line', { x1: x(tk), x2: x(tk), y1: HEAD - 6, y2: HEAD + ids.length * ROW, stroke: css('--rule'), 'stroke-dasharray': '1 4' });
    const pairs = [], seen = new Set();
    for (const c of cs) for (const o of c.contested_with) {
      if (!byId[o] || !cs.includes(byId[o])) continue;
      const k = [c.id, o].sort().join('|');
      if (!seen.has(k)) { seen.add(k); pairs.push([c, byId[o]]); }
    }
    pairs.forEach(([a, b], i) => {
      const s = Math.max(a.transfer_year, b.transfer_year), e = Math.min(endOf(a), endOf(b));
      if (e <= s) return;
      const r = el(g, 'rect', { x: x(s), y: sy - 8 - i * 4, width: Math.max(2, x(e) - x(s)), height: 3, fill: css('--seal'), opacity: .8 });
      el(r, 'title', {}, `${a.id} and ${b.id} are listed as in contest; both claims active ${yr(s)} to ${yr(e)} (heir ends; open-ended shown to ${NOW})`);
    });
    ids.forEach(id => {
      const y = rowY(id), p = pol[id];
      el(g, 'text', { x: ML - 10, y: y + 4, 'text-anchor': 'end', class: 'rowlab' }, pname(id));
      if (p) {
        const a = Math.max(p.start, lo - (hi - lo) * 0.03), b = Math.min(p.end == null ? NOW : p.end, hi + (hi - lo) * 0.03);
        if (b > a) el(g, 'rect', { x: x(a), y: y - 3, width: Math.max(1, x(b) - x(a)), height: 6, fill: css('--rule'), opacity: .8 });
      }
    });
    for (const c of cs) {
      const y = rowY(c.heir_polity_id), e = endOf(c);
      const r = el(g, 'rect', { x: x(c.transfer_year), y: y - 3, width: Math.max(2, x(e) - x(c.transfer_year)), height: 6, fill: css('--ink'), opacity: .55 });
      el(r, 'title', {}, `${c.id}: active ${yr(c.transfer_year)} to heir end (${pol[c.heir_polity_id].end == null ? 'ongoing' : yr(pol[c.heir_polity_id].end)}); claim end_year is deferred`);
    }
    const gx0 = W - MR + 14;
    pairs.slice().sort((p, q) => Math.abs(rowY(p[0].heir_polity_id) - rowY(p[1].heir_polity_id)) - Math.abs(rowY(q[0].heir_polity_id) - rowY(q[1].heir_polity_id))).forEach(([a, b], i) => {
      const ya = rowY(a.heir_polity_id), yb = rowY(b.heir_polity_id), gx = gx0 + i * 7;
      const d = `M${x(endOf(a)) + 3},${ya} H${gx} V${yb} H${x(endOf(b)) + 3}`;
      const cg = el(g, 'g', { class: 'edge' });
      el(cg, 'path', { d, class: 'hit' });
      el(cg, 'path', { d, fill: 'none', stroke: css('--seal'), 'stroke-width': 1.8, 'stroke-dasharray': '2 3', class: 'vis' });
      el(cg, 'title', {}, `contested_with: ${a.id} <-> ${b.id}`);
      cg.onclick = () => select('p:' + a.id + '|' + b.id);
    });
    if (pairs.length) el(g, 'text', { x: gx0, y: HEAD - 12, class: 'note' }, 'contests');
    const outCount = {};
    for (const c of cs) outCount[c.source_id] = (outCount[c.source_id] || 0) + 1;
    const seenOut = {};
    for (const c of cs) {
      const sId = c.source_id, hId = c.heir_polity_id;
      const k = (seenOut[sId] = (seenOut[sId] || 0) + 1) - 1;
      const off = (k - (outCount[sId] - 1) / 2) * 5;
      const x0 = x(nx[sId]), xh = x(c.transfer_year) + off, ys = rowY(sId), yh = rowY(hId);
      const eg = el(g, 'g', { class: 'edge' });
      const d = `M${x0},${ys} H${xh} V${yh - 8}`;
      el(eg, 'path', { d, class: 'hit' });
      const viaPL = !c.axes.some(a => a.title_key === key && a.axis === 'title');
      el(eg, 'path', { d, fill: 'none', stroke: css('--binding'), 'stroke-width': 2, 'stroke-dasharray': viaPL ? '6 3' : null, 'marker-end': 'url(#ar)', class: 'vis' });
      el(eg, 'title', {}, `${c.id}: ${pname(sId)} -> ${pname(hId)}, ${yr(c.transfer_year)}`);
      eg.onclick = () => select('c:' + c.id);
      edgeEls.push({ g: eg, id: c.id });
      if (c.contested_with_source) {
        el(g, 'circle', { cx: xh, cy: yh, r: 11, fill: 'none', stroke: css('--seal'), 'stroke-width': 2 });
        el(g, 'text', { x: xh + 14, y: yh + 16, class: 'note' }, 'contested_with_source');
      }
      c.recognition.forEach((r, i) => {
        const my = (ys + yh) / 2 + i * 16, mx = xh + 12;
        const rej = r.degree === 'rejected', col = css(rej ? '--seal' : '--binding');
        const mg = el(g, 'g', { class: 'node' });
        el(mg, 'circle', { cx: mx, cy: my, r: 7, fill: rej ? col : css('--paper'), stroke: col, 'stroke-width': 1.5 });
        el(mg, 'text', { x: mx, y: my + 3.5, 'text-anchor': 'middle', style: `font-size:10px;font-weight:700;fill:${rej ? css('--paper') : col}` }, rej ? '✕' : r.degree === 'recognized' ? '✓' : '½');
        el(mg, 'text', { x: mx + 11, y: my + 3.5, class: 'note' }, `${r.observer_name || r.observer_id}: ${r.degree}${r.year != null ? ' ' + r.year : ''}`);
        mg.onclick = () => select('c:' + c.id);
      });
    }
    ids.forEach(id => {
      const y = rowY(id), isHeir = cs.some(c => c.heir_polity_id === id);
      const cx = x(nx[id]);
      const ng = el(g, 'g', { class: 'node' });
      el(ng, 'circle', { cx, cy: y, r: 7, fill: isHeir ? css('--ink') : css('--paper'), stroke: css('--ink'), 'stroke-width': 2 });
      const nh = cs.filter(c => c.source_id === id).length;
      el(ng, 'text', { x: cx + 11, y: y - 8, class: 'note' }, yr(nx[id]) + (nh > 1 ? ' · passes the title to ' + nh + ' heirs' : ''));
      el(ng, 'title', {}, pname(id));
      ng.onclick = () => select('n:' + id + '@' + key);
    });
    el(g, 'text', { x: ML, y: HEAD + ids.length * ROW + 14, class: 'note' }, 'Axis terminus cut-offs are not yet shown: no API serves them, so every claim bar runs to its heir’s end (or open).');
  }

  const panel = document.getElementById('panel');
  function dl(obj, skip = []) {
    const d = document.createElement('dl');
    for (const [k, v] of Object.entries(obj)) {
      if (skip.includes(k)) continue;
      const dt = document.createElement('dt'); dt.textContent = k;
      const dd = document.createElement('dd'); dd.textContent = v == null ? 'null' : typeof v === 'object' ? JSON.stringify(v) : String(v);
      d.append(dt, dd);
    }
    return d;
  }
  function h(txt, cls) { const e = document.createElement(cls ? 'p' : 'h3'); if (cls) e.className = cls; e.textContent = txt; return e; }
  function select(sel) {
    selected = sel; panel.innerHTML = '';
    if (sel.startsWith('c:')) {
      const c = byId[sel.slice(2)];
      panel.append(h(c.id), dl(c, ['axes', 'recognition']));
      panel.append(h('axes', 'sub2'));
      c.axes.forEach(a => { const pre = document.createElement('pre'); pre.textContent = JSON.stringify(a); panel.append(pre); });
      panel.append(h('recognition', 'sub2'));
      if (!c.recognition.length) panel.append(h('[] (no rows)', 'hint'));
      c.recognition.forEach(r => { const pre = document.createElement('pre'); pre.textContent = JSON.stringify(r); panel.append(pre); });
    } else if (sel.startsWith('p:')) {
      const [a, b] = sel.slice(2).split('|');
      panel.append(h('Contest pair'), dl({ a, b, 'a.contested_with': byId[a].contested_with, 'b.contested_with': byId[b].contested_with }));
      panel.append(h('Listed by the API as in contest on a shared title_key. Not recomputed here.', 'hint'));
    } else {
      const [id, key] = sel.slice(2).split('@');
      panel.append(h(pname(id) + ' (' + key + ')'), dl(pol[id] || { id }, ['territories', 'ideology']));
      const inn = titles[key].filter(c => c.heir_polity_id === id).map(c => c.id), out = titles[key].filter(c => c.source_id === id).map(c => c.id);
      panel.append(dl({ 'claims in (as heir)': inn.join(', ') || 'none', 'claims out (as source)': out.join(', ') || 'none' }));
    }
    const r = document.getElementById('chart')._svg; if (r) r._applySel();
  }

  const lg = document.getElementById('legend');
  const sv = inner => `<svg width="46" height="18" viewBox="0 0 46 18">${inner}</svg>`;
  const ink = css('--ink'), bind = css('--binding'), seal = css('--seal'), rule = css('--rule'), paper = css('--paper');
  lg.innerHTML = `<h3>Legend</h3><ul>
  <li>${sv(`<circle cx="23" cy="9" r="6" fill="${ink}" stroke="${ink}" stroke-width="2"/>`)}<span>Polity that received the title (node at its first claim year in this title)</span></li>
  <li>${sv(`<circle cx="23" cy="9" r="6" fill="${paper}" stroke="${ink}" stroke-width="2"/>`)}<span>Polity that only passed the title on (no incoming claim in this title)</span></li>
  <li>${sv(`<path d="M2 4H30V14" fill="none" stroke="${bind}" stroke-width="2"/><path d="M26 11l4 5 4-5z" fill="${bind}"/>`)}<span>Decided claim, source → heir, at the transfer year. It runs along the source row, then drops to the heir</span></li>
  <li>${sv(`<path d="M2 4H30V14" fill="none" stroke="${bind}" stroke-width="2" stroke-dasharray="6 3"/>`)}<span>Same, but the title_key is on a political_legitimacy row, not a title row</span></li>
  <li>${sv(`<rect x="2" y="6" width="42" height="6" fill="${rule}"/>`)}<span>Polity lifespan (start to end, from /api/polity)</span></li>
  <li>${sv(`<rect x="2" y="6" width="42" height="6" fill="${ink}" opacity=".55"/>`)}<span>Claim active: transfer year to the heir's end; open if the heir is ongoing</span></li>
  <li>${sv(`<path d="M4 3 C30 3 30 15 4 15" fill="none" stroke="${seal}" stroke-width="2" stroke-dasharray="2 3"/>`)}<span>Contest pair, from the API's contested_with</span></li>
  <li>${sv(`<rect x="2" y="7" width="42" height="3" fill="${seal}" opacity=".8"/>`)}<span>On the spine: the years both claims of a contest pair were active</span></li>
  <li>${sv(`<circle cx="23" cy="9" r="8" fill="none" stroke="${seal}" stroke-width="2"/>`)}<span>contested_with_source: the claim is also in contest with its own source</span></li>
  <li>${sv(`<circle cx="23" cy="9" r="7" fill="${seal}"/><text x="23" y="12.5" text-anchor="middle" style="font-size:10px;font-weight:700;fill:${paper}">✕</text>`)}<span>Observer rejected the claim (recognition row)</span></li>
  <li>${sv(`<circle cx="15" cy="9" r="7" fill="${paper}" stroke="${bind}" stroke-width="1.5"/><text x="15" y="12.5" text-anchor="middle" style="font-size:10px;font-weight:700;fill:${bind}">✓</text><circle cx="35" cy="9" r="7" fill="${paper}" stroke="${bind}" stroke-width="1.5"/><text x="35" y="12.5" text-anchor="middle" style="font-size:10px;font-weight:700;fill:${bind}">½</text>`)}<span>recognized / partial. A colleague pair (each recognising the other) would suppress the contest; no such rows exist in this data</span></li>
  </ul>
  <p style="margin:.5rem 0 0;color:var(--pencil)">Rows are ordered by first year, not ranked. Claim end_year is deferred. Axis terminus cut-offs are not yet shown: no API serves them.</p>`;

  mkTabs(); draw();
})();
