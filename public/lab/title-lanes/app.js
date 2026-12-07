// Title swimlanes (lab round 2, T1 + merged parts of T2/T3). Reads /api/* only.
(async function () {
  const NOW = 2026; // right edge for polities with no end year; drawing only
  const [claims, polities] = await Promise.all([
    fetch('/api/claim').then(r => r.json()),
    fetch('/api/polity').then(r => r.json())
  ]);
  const pol = new Map(polities.map(p => [p.id, p]));
  const MODE = { handover: '#2a8c82', seizure: '#d9822b', assertion: '#7a5aa6' };
  const MODE_TXT = { handover: 'handed over', seizure: 'taken by force', assertion: 'declared' };
  // office names come from the table in docs/model/inheritance.md (title_key values in use); an unknown key shows as the key
  const OFFICE = { roman_emperor: 'Emperor of the Romans', caliph: 'The caliphate', government_of_china: 'Sole legitimate government of China' };
  const SRC_RULE = 'An exclusive claim with an affirmed title_key row on a polity source whose computed status is ongoing is also in contest with the source itself.';
  const esc = s => String(s ?? '').replace(/[&<>]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m]));

  // ---- termini: /api/polity/:id/claims serves them per polity ---------
  const ids = new Set();
  for (const c of claims) if (c.axes.some(a => a.title_key)) { ids.add(c.heir_polity_id); if (c.source_type === 'polity') ids.add(c.source_id); }
  const termini = new Map();
  await Promise.all([...ids].map(id => fetch('/api/polity/' + id + '/claims').then(r => r.json()).then(j => termini.set(id, j.termini || []))));

  // ---- bands ----------------------------------------------------------
  const keys = new Map();
  for (const c of claims) for (const a of c.axes) {
    if (!a.title_key) continue;
    if (!keys.has(a.title_key)) keys.set(a.title_key, []);
    const heir = pol.get(c.heir_polity_id);
    const ongoing = !heir || heir.end == null;
    const end = ongoing ? NOW : heir.end;
    // doc: a terminus on the same heir and the same axis as the title_key row stops the claim counting
    const t = (termini.get(c.heir_polity_id) || []).filter(x => x.axis === a.axis && x.year > c.transfer_year).sort((p, q) => p.year - q.year)[0];
    const cut = t ? Math.min(t.year, end) : null;
    keys.get(a.title_key).push({ c, axis: a, key: a.title_key, start: c.transfer_year, end, ongoing, term: t || null, eff: cut == null ? end : cut, affirmed: a.stance === 'affirmed' });
  }
  const bands = [...keys.entries()].map(([k, rows]) => { rows.sort((a, b) => a.start - b.start || a.end - b.end); return { key: k, rows }; })
    .sort((a, b) => a.rows[0].start - b.rows[0].start);

  // ---- the pair test (condition by condition) -------------------------
  const recog = (a, b) => a.c.recognition.some(r => r.observer_id === b.c.heir_polity_id && r.degree === 'recognized');
  function test(A, B) {
    const lo = Math.max(A.start, B.start), hi = Math.min(A.eff, B.eff);
    const ok = [A.c.exclusivity === 'exclusive' && B.c.exclusivity === 'exclusive', A.affirmed && B.affirmed, lo < hi, !(recog(A, B) && recog(B, A))];
    const api = A.c.contested_with.includes(B.c.id) || B.c.contested_with.includes(A.c.id);
    const apiSym = A.c.contested_with.includes(B.c.id) === B.c.contested_with.includes(A.c.id);
    return { A, B, lo, hi, ok, rule: ok.every(Boolean), api, apiSym, bad: !apiSym || ok.every(Boolean) !== api, key: A.key };
  }
  const pairs = [];
  for (const band of bands) for (let i = 0; i < band.rows.length; i++) for (let j = i + 1; j < band.rows.length; j++) {
    const p = test(band.rows[i], band.rows[j]); p.band = band;
    p.kind = p.api ? 'contest' : (p.hi > p.lo ? 'other' : (p.hi === p.lo ? 'touch' : 'none'));
    if (p.kind !== 'none') pairs.push(p);
  }

  // ---- compressed axis derived from the data --------------------------
  const kn = new Set();
  for (const b of bands) for (const r of b.rows) { kn.add(r.start); kn.add(r.end); kn.add(r.eff); }
  for (const c of claims) if (c.contested_with_source) { const s = pol.get(c.source_id); if (s && s.end != null && s.end >= d3.min([...kn])) kn.add(s.end); }
  const ks = [...kn].sort((a, b) => a - b);
  const M = { l: 14, r: 40, t: 44 }, ROW = 54, BANDGAP = 24, BANDHEAD = 36;
  const W = Math.max(900, Math.floor(document.getElementById('chart').clientWidth) - 2);
  const iw = W - M.l - M.r;
  // each gap between two event years gets 4 + sqrt(years) weight, so short gaps stay visible and long ones shrink
  const wts = ks.slice(1).map((y, i) => 4 + Math.sqrt(y - ks[i])), wsum = d3.sum(wts);
  let acc = 0; const rng = [0, ...wts.map(w => (acc += w) / wsum * iw)];
  const X = d3.scaleLinear().domain(ks).range(rng);
  const px = t => M.l + X(Math.max(ks[0], t));

  let y = M.t; const bandY = [];
  for (const b of bands) { bandY.push(y); y += BANDHEAD + b.rows.length * ROW + BANDGAP; }
  const H = y + 6;

  const chart = d3.select('#chart'); chart.html('');
  const svg = chart.append('svg').attr('width', W).attr('height', H);
  const defs = svg.append('defs');
  defs.append('pattern').attr('id', 'hatch').attr('width', 6).attr('height', 6).attr('patternUnits', 'userSpaceOnUse').attr('patternTransform', 'rotate(45)')
    .append('line').attr('y2', 6).attr('stroke', '#7a1010').attr('stroke-width', 2);
  defs.append('pattern').attr('id', 'dots').attr('width', 6).attr('height', 6).attr('patternUnits', 'userSpaceOnUse')
    .append('circle').attr('cx', 3).attr('cy', 3).attr('r', 1).attr('fill', '#555');
  defs.append('marker').attr('id', 'arr').attr('viewBox', '0 0 8 8').attr('refX', 7).attr('refY', 4).attr('markerWidth', 7).attr('markerHeight', 7).attr('orient', 'auto')
    .append('path').attr('d', 'M0,0L8,4L0,8z').attr('fill', '#333');

  // axis ticks at event years, thinned to keep 34px between labels
  const ax = svg.append('g').attr('class', 'tick'); let lastX = -99;
  for (const t of ks) {
    const x = px(t);
    ax.append('line').attr('x1', x).attr('x2', x).attr('y1', M.t - 6).attr('y2', H - 4).attr('stroke', '#ebe7dc');
    if (x - lastX >= 34) { ax.append('text').attr('x', x).attr('y', M.t - 10).attr('text-anchor', 'middle').text(t === NOW ? 'now' : t); lastX = x; }
  }
  svg.append('text').attr('x', 4).attr('y', 11).attr('font-size', 10).attr('fill', '#777')
    .text('Compressed time axis: gridlines are the years where a claim starts or stops counting; the space between two of them grows with the square root of the years between (plus a fixed minimum).');

  bands.forEach((b, bi) => {
    const by = bandY[bi];
    svg.insert('rect', '.tick').attr('x', 2).attr('y', by).attr('width', W - 4).attr('height', BANDHEAD + b.rows.length * ROW)
      .attr('fill', bi % 2 ? '#fbfaf6' : '#f4f1e9').attr('stroke', '#ddd');
    svg.append('text').attr('class', 'band-title').attr('x', 10).attr('y', by + 15)
      .text((OFFICE[b.key] ? OFFICE[b.key] + ' (' + b.key + ')' : b.key) + ' — ' + b.rows.length + ' claim' + (b.rows.length > 1 ? 's' : ''));
    b.rows.forEach((r, ri) => { r.cy = by + BANDHEAD + ri * ROW + ROW / 2 + 4; });
    // T2 idea: where one source is the source of several claims on this title, note it at the first transfer year (a fact, not a contest)
    const bySrc = d3.group(b.rows.filter(r => r.c.source_type === 'polity'), r => r.c.source_id);
    for (const [sid, rs] of bySrc) if (rs.length > 1) {
      const x = px(d3.min(rs, r => r.start));
      svg.append('path').attr('d', `M${x - 4},${by + 22}L${x + 4},${by + 22}L${x},${by + 29}z`).attr('fill', '#555');
      svg.append('text').attr('class', 'src-note').attr('x', x + 7).attr('y', by + 30)
        .text((pol.get(sid) || {}).name + ': source of ' + rs.length + ' claims on this title');
    }
  });

  const ghostG = svg.append('g'), barG = svg.append('g'), markG = svg.append('g'), lblG = svg.append('g');
  const tip = d3.select('body').append('div').attr('id', 'tip');
  const showTip = (ev, t) => tip.style('display', 'block').style('left', (ev.clientX + 12) + 'px').style('top', (ev.clientY + 12) + 'px').text(t);
  const hideTip = () => tip.style('display', 'none');
  const name = r => r.c.heir_name + ' ← ' + r.c.source_name;
  const BH = 16, fe = e => e === NOW ? 'ongoing' : e;
  const barEls = new Map();

  for (const b of bands) for (const r of b.rows) {
    const x0 = px(r.start), xEff = px(r.eff), xEnd = px(r.end), top = r.cy - BH / 2;
    const col = MODE[r.c.transfer_mode] || '#999';
    const g = barG.append('g').attr('class', 'bar').on('click', () => selectBar(r))
      .on('mousemove', ev => showTip(ev, `${name(r)}: from ${r.start}${r.term ? ', counts in contests until ' + r.term.year + ', still active to ' + fe(r.end) : ' to ' + fe(r.end)}`)).on('mouseleave', hideTip);
    barEls.set(r, g);
    const ex = r.c.exclusivity === 'exclusive';
    g.append('rect').attr('class', 'fill').attr('x', x0).attr('y', top).attr('width', Math.max(3, xEff - x0)).attr('height', BH).attr('rx', 2)
      .attr('fill', col).attr('fill-opacity', r.affirmed ? 1 : .35).attr('stroke', ex ? '#222' : '#888').attr('stroke-width', .6).attr('stroke-dasharray', ex ? null : '4 2');
    g.append('rect').attr('x', x0).attr('y', top).attr('width', 3).attr('height', BH).attr('fill', '#111');
    if (r.term && xEnd > xEff) { // remaining life of the polity with no title
      g.append('rect').attr('x', xEff).attr('y', top).attr('width', xEnd - xEff).attr('height', BH).attr('fill', col).attr('fill-opacity', .18).attr('stroke', col).attr('stroke-dasharray', '2 2').attr('stroke-width', .8);
      lblG.append('text').attr('class', 'lbl').attr('x', xEnd + (r.ongoing ? 14 : 0)).attr('y', top + BH + 13).attr('text-anchor', 'end').attr('font-size', 10).attr('fill', '#333')
        .text('No longer counts in contests on this title from ' + r.term.year + ' — ' + r.term.note);
    }
    if (r.term) { // hard stop
      g.append('rect').attr('x', xEff - 2).attr('y', top - 4).attr('width', 4).attr('height', BH + 8).attr('fill', '#111');
      g.append('path').attr('d', `M${xEff - 5},${top - 8}L${xEff + 5},${top - 8}L${xEff},${top - 2}z`).attr('fill', '#111');
      lblG.append('text').attr('class', 'lbl').attr('x', xEff).attr('y', top - 11).attr('text-anchor', 'middle').attr('font-size', 10).attr('font-weight', 700).text(r.term.year);
    }
    if (r.ongoing) g.append('line').attr('x1', xEnd).attr('x2', xEnd + 12).attr('y1', r.cy).attr('y2', r.cy).attr('stroke', '#333').attr('stroke-width', 2).attr('marker-end', 'url(#arr)');
    // recognition rows, said plainly
    if (r.c.recognition.length) {
      const txt = r.c.recognition.map(q => q.degree + ' by ' + (q.observer_name || q.observer_id)).join('; ');
      const need = txt.length * 5.6 + 10, inside = xEff - x0 > need + 30;
      lblG.append('text').attr('class', 'lbl').attr('font-size', 10)
        .attr('x', inside ? xEff - 8 : xEnd + (r.ongoing ? 18 : 6)).attr('y', top + 12).attr('text-anchor', inside ? 'end' : 'start')
        .style('fill', inside ? '#fff' : '#333').style('stroke', inside ? 'none' : null).text(txt);
    }
    // contested_with_source: ghost row of the source's own interval beneath the bar
    if (r.c.contested_with_source) {
      const s = pol.get(r.c.source_id);
      if (s) {
        const sEnd = s.end == null ? NOW : s.end, gy = top + BH + 3;
        const sx0 = px(s.start), sx1 = px(sEnd);
        const over0 = r.start, over1 = Math.min(sEnd, r.eff);
        ghostG.append('rect').attr('x', sx0).attr('y', gy).attr('width', Math.max(2, sx1 - sx0)).attr('height', 6).attr('fill', '#999').attr('fill-opacity', .25).attr('stroke', '#777').attr('stroke-dasharray', '3 2').attr('stroke-width', .7);
        if (over1 > over0) ghostG.append('rect').attr('x', px(over0)).attr('y', gy).attr('width', Math.max(2, px(over1) - px(over0))).attr('height', 6).attr('fill', 'url(#hatch)').attr('stroke', '#7a1010').attr('stroke-width', .8);
        const gt = ghostG.append('text').attr('class', 'lbl').attr('font-size', 9).attr('x', sx0 - 3).attr('y', gy + 6).attr('text-anchor', 'end').text('its source, ' + s.name + ', ' + s.start + '–' + (s.end == null ? 'ongoing' : s.end));
        if (sx0 - M.l < 150) gt.attr('x', sx1 + 4).attr('text-anchor', 'start').attr('x', Math.max(sx1, px(over1 || sEnd)) + 4);
        ghostG.append('rect').attr('x', sx0).attr('y', gy - 1).attr('width', Math.max(2, sx1 - sx0)).attr('height', 8).attr('fill', 'transparent')
          .on('mousemove', ev => showTip(ev, `Also contests its source: ${s.name} (${s.start}–${s.end == null ? 'ongoing' : s.end}) overlaps this claim ${over0}–${fe(over1)}`)).on('mouseleave', hideTip);
      }
    }
    // label (above the bar, drawn last with a halo so lines never cross the text)
    const lx = x0 > W - 380 ? x0 + 12 : x0, anchor = x0 > W - 380 ? 'end' : 'start';
    const lend = r.term ? x0 - 6 : x0 + 60;
    lblG.append('text').attr('class', 'lbl click').attr('x', anchor === 'end' ? lend : lx).attr('y', top - 5).attr('text-anchor', anchor)
      .text(name(r) + ' (' + r.start + ')').on('click', () => selectBar(r));
  }

  for (const p of pairs) {
    const sel = ev => { ev.stopPropagation(); selectPair(p); };
    if (p.kind === 'touch') {
      const x = px(p.lo);
      markG.append('line').attr('x1', x).attr('x2', x).attr('y1', p.A.cy).attr('y2', p.B.cy).attr('stroke', '#888').attr('stroke-dasharray', '2 2').attr('pointer-events', 'none');
      continue;
    }
    const contest = p.kind === 'contest';
    const lo = p.lo, hi = Math.max(p.hi, p.lo); if (p.hi <= p.lo) continue;
    const x1 = px(lo), w = Math.max(2, px(hi) - x1);
    const stroke = contest ? '#7a1010' : '#555';
    const tx = ev => showTip(ev, `${contest ? 'In contest' : 'Overlap, not listed as a contest'}: ${p.A.c.heir_name} / ${p.B.c.heir_name}, ${lo}–${fe(hi)} — click for the conditions`);
    // bracket between the bars only (from the lower edge of the upper bar to the upper edge of the lower bar)
    for (const xx of [x1, x1 + w]) markG.append('line').attr('x1', xx).attr('x2', xx).attr('y1', p.A.cy + BH / 2).attr('y2', p.B.cy - BH / 2)
      .attr('stroke', stroke).attr('stroke-width', 1).attr('stroke-opacity', .5).attr('stroke-dasharray', contest ? null : '3 2').attr('pointer-events', 'none');
    for (const r of [p.A, p.B]) markG.append('rect').attr('class', 'ov').attr('x', x1).attr('y', r.cy - BH / 2).attr('width', w).attr('height', BH)
      .attr('fill', contest ? 'url(#hatch)' : 'url(#dots)').attr('stroke', stroke).attr('stroke-width', .8).attr('stroke-dasharray', contest ? null : '3 2')
      .on('mousemove', tx).on('mouseleave', hideTip).on('click', sel);
  }

  // ---- legend ----------------------------------------------------------
  const L = d3.select('#legend'); L.html('');
  const sw = (inner, text) => { const s = L.append('span'); s.append('svg').attr('width', 34).attr('height', 16).html(inner); s.append('span').text(text); };
  for (const m of Object.keys(MODE)) sw(`<rect x="0" y="2" width="34" height="12" rx="2" fill="${MODE[m]}" stroke="#222" stroke-width=".6"/>`, 'how the claim passed: ' + MODE_TXT[m]);
  sw('<rect x="0" y="2" width="34" height="12" rx="2" fill="#bbb" stroke="#222" stroke-width=".6"/><rect x="0" y="2" width="3" height="12" fill="#111"/>', 'solid bar: counts in contests on this title (dark edge = year it began)');
  sw('<rect x="0" y="2" width="14" height="12" fill="#bbb" stroke="#222"/><rect x="12" y="0" width="4" height="16" fill="#111"/><rect x="16" y="2" width="17" height="12" fill="#bbb" fill-opacity=".25" stroke="#777" stroke-dasharray="2 2"/>', 'black stop and faint bar: still active, but no longer counts in contests on this title from that year');
  sw('<rect x="1" y="2" width="32" height="12" fill="url(#hatch)" stroke="#7a1010" stroke-width=".8"/>', 'hatched: contested overlap of two claims (click it)');
  sw('<rect x="1" y="5" width="32" height="6" fill="#999" fill-opacity=".25" stroke="#777" stroke-dasharray="3 2"/><rect x="17" y="5" width="16" height="6" fill="url(#hatch)" stroke="#7a1010" stroke-width=".8"/>', 'thin row under a bar: the claim\'s own source; hatched where the claim also contests it');
  sw('<line x1="17" x2="17" y1="0" y2="16" stroke="#888" stroke-dasharray="2 2"/>', 'dashed tick: one claim ends the year the next begins');
  L.append('span').text('Rows are ordered by transfer year; the order is not a ranking.');

  // ---- tables ------------------------------------------------------------
  const P = d3.select('#pairs'); P.html('');
  const cont = pairs.filter(p => p.kind === 'contest'), non = pairs.filter(p => p.kind === 'other');
  const tbl = (title, rows, empty) => {
    P.append('h2').text(title);
    if (!rows.length) { P.append('p').text(empty); return; }
    const t = P.append('table'); t.append('tr').html('<th>Title</th><th>Claim A</th><th>Claim B</th><th>Overlap that counts</th><th>How they passed (A / B)</th>');
    for (const p of rows) t.append('tr').attr('class', 'click').on('click', () => selectPair(p))
      .html(`<td>${p.key}</td><td>${p.A.c.id}</td><td>${p.B.c.id}</td><td>${p.hi > p.lo ? p.lo + '–' + fe(p.hi) : 'none once cut-offs apply'}</td><td>${p.A.c.transfer_mode} / ${p.B.c.transfer_mode}</td>`);
  };
  tbl('Contested pairs (' + cont.length + ') — click a row to see why', cont, '');
  const nOver = pairs.filter(p => p.hi > p.lo).length, nRec = claims.reduce((n, c) => n + c.recognition.filter(q => q.degree === 'recognized').length, 0);
  tbl('Overlaps that are not contested (' + non.length + ')', non, 'None in the current data: all ' + nOver + ' overlapping pairs of claims on one title are contested, and ' + nRec + ' recognized row' + (nRec === 1 ? '' : 's') + ' exist (the colleague exception needs one in each direction).');
  const srcOnly = claims.filter(c => c.contested_with_source);
  P.append('h2').text('Claims that also contest their own source (' + srcOnly.length + ')');
  P.append('p').text(srcOnly.map(c => c.heir_name + ' with ' + c.source_name).join('; ') + '. The rule: ' + SRC_RULE + ' Drawn as the thin row under each such bar.');
  const noKey = claims.filter(c => !c.axes.some(a => a.title_key));
  d3.select('#limits').html('A claim is drawn from the year it passed to the end of the polity that made it (claim end years are not yet recorded). A recorded end of the title for that polity (axis_terminus) stops the claim counting in contests on that title from that year; the claim itself stays active. Claims with no title_key row are on no band: ' + noKey.map(c => c.id).join(', ') + '.');
  d3.select('#status').remove();

  // ---- panels ------------------------------------------------------------
  const panel = d3.select('#panel');
  let selEl = null;
  function selectBar(r) {
    svg.selectAll('.bar').classed('sel', false); barEls.get(r).classed('sel', true);
    const c = r.c;
    const f = [['heir', c.heir_name + ' (' + c.heir_polity_id + ')'], ['source', c.source_name + ' (' + c.source_id + ')'], ['source_temporal_status', c.source_temporal_status],
      ['transfer_year', c.transfer_year], ['active', r.start + ' → ' + fe(r.end) + ' (heir end)'], ['counts in contests on ' + r.key, r.start + ' → ' + fe(r.eff) + (r.term ? ' (axis_terminus on the ' + r.term.axis + ' axis)' : '')],
      ['transfer_mode', c.transfer_mode], ['exclusivity', c.exclusivity], ['topology', c.topology], ['mechanism', c.mechanism], ['temporal_gap_years', c.temporal_gap_years],
      ['contested_with', c.contested_with.join(', ') || '(none)'], ['contested_with_source', c.contested_with_source], ['provenance', c.provenance], ['note', c.note]];
    let h = `<h2>${esc(c.id)}</h2><dl>` + f.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('') + '</dl>';
    if (r.term) h += `<h3>Terminus</h3><p>axis_terminus: ${esc(r.term.polity_id)} / ${esc(r.term.axis)} ended ${r.term.year}. ${esc(r.term.note)}. From that year the claim stops counting in contests on <code>${esc(r.key)}</code>. It stays active to the heir's end; the claim itself does not end.</p>`;
    if (c.contested_with_source) h += `<h3>Contest with the source</h3><p>Rule (inheritance.md): ${esc(SRC_RULE)}</p><p>Here: exclusivity ${esc(c.exclusivity)}; an affirmed <code>${esc(r.key)}</code> row; source_type ${esc(c.source_type)}; source_temporal_status <b>${esc(c.source_temporal_status)}</b>. The API flags it (contested_with_source). The thin row under the bar is the source's own lifespan.</p>`;
    h += '<h3>Axis rows</h3><ul>' + c.axes.map(a => `<li><b>${esc(a.axis)}</b> ${esc(a.stance)}${a.strength != null ? ', strength ' + a.strength : ''}${a.title_key ? ', title_key <code>' + esc(a.title_key) + '</code>' : ''}<br>${esc(a.note)}</li>`).join('') + '</ul>';
    h += '<h3>Recognition rows</h3>' + (c.recognition.length ? '<ul>' + c.recognition.map(q => `<li><b>${esc(q.observer_name || q.observer_id)}</b> (${esc(q.observer_type)}) — ${esc(q.degree)}${q.year != null ? ', ' + q.year : ''}<br>${esc(q.note)}</li>`).join('') + '</ul>' : '<p>None.</p>');
    panel.html(h);
  }

  const COND = [
    'Are both claims exclusive?',
    'Does each claim have an affirmed axis row with this title_key?',
    'Do their periods of counting in contests overlap? (each runs from the transfer year to the heir\'s end, stopped early by a terminus on the title axis; touching at one year is not overlap)',
    'Is the colleague exception absent? (it needs a recognized row in both directions)'
  ];
  const mk = ok => ok ? '<svg class="mk" viewBox="0 0 20 20"><rect width="20" height="20" fill="#2a5a4c"/><path d="M4,10 8,14 16,5" stroke="#fff" stroke-width="2.6" fill="none"/></svg>'
    : '<svg class="mk" viewBox="0 0 20 20"><rect x="1" y="1" width="18" height="18" fill="#ede6d6" stroke="#8c2f2b" stroke-width="2"/><path d="M5,5 15,15M15,5 5,15" stroke="#8c2f2b" stroke-width="2.6"/></svg>';
  function selectPair(p) {
    svg.selectAll('.bar').classed('sel', false);
    const { A, B } = p, nm = r => esc(r.c.heir_name);
    const rowTxt = r => esc(r.axis.axis + ' / ' + r.axis.stance);
    const periodTxt = r => `counts in contests ${r.start}–${fe(r.eff)}` + (r.term ? `; still active to ${fe(r.end)} (terminus on the ${r.term.axis} axis, ${r.term.year})` : `; active ${r.start}–${fe(r.end)}`);
    const why = [
      'at least one claim is shared, so it asserts no single-holder title',
      'a claim has no affirmed row with this title_key',
      p.hi === p.lo ? `the periods only touch at ${p.lo} — an ordinary succession` : 'the periods of counting in contests do not meet' + (A.term || B.term ? ' (a terminus cut-off applies)' : ''),
      'each heir fully recognises the other as co-holder, so they are colleagues'
    ];
    const vals = [
      `${nm(A)}: ${esc(A.c.exclusivity)} · ${nm(B)}: ${esc(B.c.exclusivity)}`,
      `${nm(A)}: ${rowTxt(A)} · ${nm(B)}: ${rowTxt(B)}`,
      p.hi > p.lo ? `common years ${p.lo}–${fe(p.hi)}` : (p.hi === p.lo ? `touch at ${p.lo}` : 'no common years'),
      `${nm(A)} recognizes ${nm(B)} as co-holder: ${recog(A, B) ? 'recognized row' : 'no recognized row'} · reverse: ${recog(B, A) ? 'recognized row' : 'no recognized row'}`
    ];
    const ff = p.ok.indexOf(false);
    let h = `<h2>${nm(A)} vs ${nm(B)}</h2><div class="small">${esc(A.c.id)} · ${esc(B.c.id)} · title_key ${esc(p.key)}</div><div id="tl"></div>`;
    h += `<h3>Periods</h3><div class="small">${nm(A)}: ${esc(periodTxt(A))}<br>${nm(B)}: ${esc(periodTxt(B))}</div>`;
    h += '<h3>Conditions for a contest between these two claims</h3>';
    COND.forEach((q, i) => { h += `<div class="chk">${mk(p.ok[i])}<div><b>${i + 1}. ${q}</b><span class="v">${vals[i]}</span></div></div>`; });
    h += `<div class="small">Read from the data: ${p.rule ? 'all four conditions hold, so the pair is in contest' : 'no contest — first failing condition is ' + (ff + 1) + ' (' + why[ff] + ')'}.</div>`;
    h += `<div class="verdict ${p.bad ? 'bad' : (p.api ? 'yes' : 'no')}">API: ${p.api ? 'contested' : 'not contested'}${p.bad ? ' — DISAGREES with the conditions as read here' + (p.apiSym ? '' : ' (API lists the pair on one side only)') : ' — agrees'}</div>`;
    h += '<p class="small">This is the pair line of the rule. A separate line, contested_with_source, reads: ' + esc(SRC_RULE) + ' It concerns a claim and its source, not two claims.' +
      [A, B].filter(r => r.c.contested_with_source).map(r => ` Here ${nm(r)} is flagged with its source ${esc(r.c.source_name)}.`).join('') + '</p>';
    panel.html(h);
    drawTimeline(p);
  }
  function drawTimeline(p) {
    const { A, B } = p, Wd = 316, Hd = 128, l = 6, r = 10;
    const lo0 = Math.min(A.start, B.start), hi0 = Math.max(A.end, B.end), pad = (hi0 - lo0) * .04;
    const x = d3.scaleLinear().domain([lo0 - pad, hi0 + pad]).range([l, Wd - r]);
    const s = d3.select('#tl').append('svg').attr('width', Wd).attr('height', Hd);
    if (p.hi > p.lo) {
      s.append('rect').attr('x', x(p.lo)).attr('y', 6).attr('width', Math.max(2, x(p.hi) - x(p.lo))).attr('height', 72).attr('fill', '#8c2f2b').attr('opacity', .22);
      s.append('text').attr('x', Math.min((x(p.lo) + x(p.hi)) / 2, Wd - 60)).attr('y', 92).attr('text-anchor', 'middle').attr('font-size', 11).attr('font-weight', 700).attr('fill', '#8c2f2b').text('overlap ' + p.lo + '–' + fe(p.hi));
    } else if (p.hi === p.lo) {
      s.append('line').attr('x1', x(p.lo)).attr('x2', x(p.lo)).attr('y1', 6).attr('y2', 78).attr('stroke', '#222').attr('stroke-dasharray', '4 3');
      s.append('text').attr('x', x(p.lo)).attr('y', 92).attr('text-anchor', 'end').attr('font-size', 11).attr('font-weight', 700).text('touch at ' + p.lo);
    } else s.append('text').attr('x', Wd / 2).attr('y', 92).attr('text-anchor', 'middle').attr('font-size', 11).attr('font-weight', 700).text('no common years of counting');
    [[A, 22], [B, 54]].forEach(([c, yy]) => {
      const col = MODE[c.c.transfer_mode] || '#999';
      if (c.eff < c.end) s.append('rect').attr('x', x(c.eff)).attr('y', yy).attr('width', x(c.end) - x(c.eff)).attr('height', 16).attr('fill', col).attr('fill-opacity', .2).attr('stroke', col).attr('stroke-dasharray', '2 2');
      s.append('rect').attr('x', x(c.start)).attr('y', yy).attr('width', Math.max(2, x(c.eff) - x(c.start))).attr('height', 16).attr('fill', col);
      if (c.term) s.append('rect').attr('x', x(c.eff) - 1.5).attr('y', yy - 3).attr('width', 3).attr('height', 22).attr('fill', '#111');
      s.append('text').attr('x', Math.min(x(c.start), Wd - 150)).attr('y', yy - 5).attr('font-size', 10).text(c.c.heir_name + ' ' + c.start + '–' + fe(c.eff));
    });
    s.append('g').attr('transform', 'translate(0,106)').call(d3.axisBottom(x).ticks(5).tickFormat(d3.format('d')).tickSize(4)).selectAll('text').attr('font-size', 9);
  }
})().catch(e => { document.getElementById('chart').textContent = 'Failed: ' + e.message; console.error(e); });
