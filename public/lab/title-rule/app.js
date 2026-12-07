// Lab T3 — the contest rule as a proof diagram. Reads /api/claim and /api/polity only.
(async function () {
  const NOW = 2026; // right edge for ongoing periods; drawing only
  const [claims, polities] = await Promise.all([
    fetch('/api/claim').then(r => r.json()), fetch('/api/polity').then(r => r.json())]);
  const pol = new Map(polities.map(p => [p.id, p]));
  const INF = Infinity;
  const COND = [
    { n: 1, q: 'Are both claims exclusive?' },
    { n: 2, q: 'Does each claim have an affirmed axis row with this title_key?' },
    { n: 3, q: 'Do their active periods overlap? (touching at one year is not overlap)' },
    { n: 4, q: 'Is the colleague exception absent? (it needs a recognized row in both directions)' }
  ];
  const INK = '#2b2118', BIND = '#2a5a4c', SEAL = '#8c2f2b', PEN = '#5c5b54', PAPER = '#ede6d6', MAG = '#c0148c';

  const start = c => c.transfer_year;
  const end = c => { const e = (pol.get(c.heir_polity_id) || {}).end; return e == null ? INF : e; };
  const rowsFor = (c, key) => c.axes.filter(a => a.title_key === key);
  const affirmed = (c, key) => rowsFor(c, key).some(a => a.stance === 'affirmed');
  const recog = (a, b) => (a.recognition || []).some(r => r.observer_id === b.heir_polity_id && r.degree === 'recognized');
  const name = c => c.heir_name || c.heir_polity_id;
  const apiSays = (a, b) => (a.contested_with || []).includes(b.id) || (b.contested_with || []).includes(a.id);
  const apiSym = (a, b) => (a.contested_with || []).includes(b.id) === (b.contested_with || []).includes(a.id);

  function test(a, b, key) {
    const lo = Math.max(start(a), start(b)), hi = Math.min(end(a), end(b));
    const ok = [
      a.exclusivity === 'exclusive' && b.exclusivity === 'exclusive',
      affirmed(a, key) && affirmed(b, key),
      lo < hi,
      !(recog(a, b) && recog(b, a))
    ];
    const rule = ok.every(Boolean);
    const api = apiSays(a, b);
    return { a, b, key, ok, rule, api, lo, hi, bad: rule !== api || !apiSym(a, b), asym: !apiSym(a, b) };
  }
  const fmtEnd = e => e === INF ? 'ongoing' : e;

  const keys = [...new Set(claims.flatMap(c => c.axes.map(a => a.title_key).filter(Boolean)))];
  const groups = keys.map(k => {
    const cs = claims.filter(c => rowsFor(c, k).length).sort((x, y) => start(x) - start(y) || x.id.localeCompare(y.id));
    const pairs = [];
    for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++) pairs.push(test(cs[i], cs[j], k));
    return { key: k, cs, pairs };
  });
  const keyless = claims.filter(c => !c.axes.some(a => a.title_key));
  const nRecogRows = claims.reduce((n, c) => n + (c.recognition || []).filter(r => r.degree === 'recognized').length, 0);

  const bads = groups.flatMap(g => g.pairs.filter(p => p.bad));
  const banner = document.getElementById('banner');
  if (bads.length) {
    banner.hidden = false;
    banner.textContent = 'DISAGREEMENT: for ' + bads.length + ' pair(s) the API verdict differs from what the four visible conditions give — ' +
      bads.map(p => p.a.id + ' / ' + p.b.id).join('; ') + '. Neither side has been adjusted.';
  }

  // ---- glyph drawing
  function seg(g, x, y, ok, n, s, first) {
    g.append('rect').attr('x', x).attr('y', y).attr('width', s).attr('height', s * 1.15)
      .attr('fill', ok ? BIND : PAPER).attr('stroke', ok ? BIND : SEAL).attr('stroke-width', ok ? 1 : 1.6);
    if (ok) g.append('text').attr('x', x + s / 2).attr('y', y + s * 0.82).attr('text-anchor', 'middle')
      .attr('font-size', s * 0.7).attr('fill', '#fff').attr('font-family', 'sans-serif').text(n);
    else g.append('path').attr('d', `M${x + 2},${y + 2}L${x + s - 2},${y + s * 1.15 - 2}M${x + s - 2},${y + 2}L${x + 2},${y + s * 1.15 - 2}`)
      .attr('stroke', SEAL).attr('stroke-width', first ? 2.4 : 1.4).attr('opacity', first ? 1 : .55);
  }
  function glyph(g, p, w) {
    const sz = 11, gap = 2, x0 = 3;
    const firstFail = p.ok.indexOf(false);
    p.ok.forEach((ok, i) => seg(g, x0 + i * (sz + gap), 4, ok, i + 1, sz, i === firstFail));
    const vy = 22, vw = w - 6;
    if (p.api) {
      g.append('rect').attr('x', 3).attr('y', vy).attr('width', vw).attr('height', 14).attr('fill', SEAL);
      g.append('text').attr('x', 3 + vw / 2).attr('y', vy + 10.5).attr('text-anchor', 'middle').attr('font-size', 9.5).attr('fill', '#fff').attr('font-weight', 700).text('contested');
    } else {
      g.append('rect').attr('x', 3).attr('y', vy).attr('width', vw).attr('height', 14).attr('fill', 'none').attr('stroke', PEN).attr('stroke-dasharray', '3 2');
      g.append('text').attr('x', 3 + vw / 2).attr('y', vy + 10.5).attr('text-anchor', 'middle').attr('font-size', 9.5).attr('fill', PEN).text('not');
    }
    if (p.bad) {
      g.append('circle').attr('cx', w - 6).attr('cy', 8).attr('r', 7).attr('fill', MAG);
      g.append('text').attr('x', w - 6).attr('y', 12).attr('text-anchor', 'middle').attr('font-size', 11).attr('fill', '#fff').attr('font-weight', 700).text('!');
    }
  }

  // ---- grids
  const host = d3.select('#grids').html('');
  let selected = null;
  const cellEls = new Map();
  const CW = 58, CH = 42, LBLW = 290;
  groups.forEach(gr => {
    const sec = host.append('section');
    const ncont = gr.pairs.filter(p => p.api).length;
    sec.append('h2').text(gr.key + ' — ' + gr.cs.length + ' claims, ' + gr.pairs.length + ' pairs, ' + ncont + ' contested');
    sec.append('p').attr('class', 'note').text('Rows and columns are the same claims, ordered by transfer year; each pair appears once, above the diagonal.');
    const n = gr.cs.length;
    const TOP = 30 + Math.round(d3.max(gr.cs, c => name(c).length + 2) * 4.6);
    const W = LBLW + n * CW + 10, H = TOP + n * CH + 6;
    const svg = sec.append('svg').style('overflow', 'visible').style('margin-right', '3rem').attr('width', W).attr('height', H).attr('role', 'group').attr('aria-label', gr.key + ' pairs');
    const t0 = d3.min(gr.cs, start);
    const sx = d3.scaleLinear().domain([t0, NOW]).range([0, 70]);
    gr.cs.forEach((c, i) => {
      const y = TOP + i * CH;
      const via = rowsFor(c, gr.key)[0].axis;
      svg.append('text').attr('class', 'lbl').attr('x', 0).attr('y', y + 17).text((i + 1) + '  ' + name(c));
      svg.append('text').attr('class', 'lbl dim').attr('x', 0).attr('y', y + 32).text(start(c) + '–' + fmtEnd(end(c)) + (c.contested_with_source ? ' · also vs. its source' : '') + (via !== 'title' ? ' · via ' + via : ''));
      const e = end(c) === INF ? NOW : end(c);
      svg.append('rect').attr('x', LBLW - 90).attr('y', y + 12).attr('width', 70).attr('height', 5).attr('fill', '#0001');
      svg.append('rect').attr('x', LBLW - 90 + sx(start(c))).attr('y', y + 10).attr('width', Math.max(2, sx(e) - sx(start(c)))).attr('height', 9).attr('fill', BIND);
      const cx = LBLW + i * CW + CW / 2;
      svg.append('text').attr('class', 'lbl').attr('transform', `translate(${cx - 4},${TOP - 8}) rotate(-50)`).text((i + 1) + ' ' + name(c));
      svg.append('rect').attr('x', LBLW + i * CW + 2).attr('y', y + 2).attr('width', CW - 4).attr('height', CH - 4).attr('fill', '#0000000a');
      svg.append('text').attr('class', 'lbl dim').attr('x', LBLW + i * CW + CW / 2).attr('y', y + CH / 2 + 4).attr('text-anchor', 'middle').text(i + 1);
    });
    svg.append('text').attr('class', 'lbl dim').attr('x', LBLW - 90).attr('y', TOP - 8).attr('font-size', 10).text('period ' + t0 + '–' + NOW);
    gr.pairs.forEach(p => {
      const i = gr.cs.indexOf(p.a), j = gr.cs.indexOf(p.b);
      const g = svg.append('g').attr('class', 'cell' + (p.bad ? ' bad' : '')).attr('tabindex', 0).attr('role', 'button')
        .attr('aria-label', p.a.id + ' versus ' + p.b.id + ': API says ' + (p.api ? 'contested' : 'not contested'))
        .attr('transform', `translate(${LBLW + j * CW},${TOP + i * CH})`);
      g.append('rect').attr('class', 'hit').attr('x', 1).attr('y', 1).attr('width', CW - 2).attr('height', CH - 4);
      glyph(g.append('g').attr('transform', 'translate(0,1)'), p, CW);
      const pick = () => select(p, g);
      g.on('click', pick).on('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pick(); } });
      cellEls.set(p, g);
    });
  });
  host.append('p').attr('class', 'small').text(
    keyless.length + ' claim(s) (' + keyless.map(c => c.id).join(', ') + ') carry no title_key row and appear in no grid. ' +
    'Terminus cut-offs (axis_terminus) are not yet shown: no API serves them, so a period may end earlier than drawn here. ' +
    'Claim end_year is deferred; the active period is drawn from the transfer year to the end year of the heir polity. ' +
    (nRecogRows ? '' : 'No claim currently has a recognized row, so the colleague exception applies to no pair.'));

  // ---- detail
  const detail = d3.select('#detail');
  function select(p, g) {
    if (selected) cellEls.get(selected).classed('sel', false);
    selected = p; g.classed('sel', true); renderDetail(p);
  }
  function mark(ok) {
    return ok ? `<svg class="mk" viewBox="0 0 20 20"><rect width="20" height="20" fill="${BIND}"/><path d="M4,10 8,14 16,5" stroke="#fff" stroke-width="2.6" fill="none"/></svg>`
      : `<svg class="mk" viewBox="0 0 20 20"><rect x="1" y="1" width="18" height="18" fill="${PAPER}" stroke="${SEAL}" stroke-width="2"/><path d="M5,5 15,15M15,5 5,15" stroke="${SEAL}" stroke-width="2.6"/></svg>`;
  }
  const esc = s => String(s).replace(/[&<>]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[ch]));
  const rowTxt = (c, key) => rowsFor(c, key).map(a => a.axis + ' / ' + a.stance).join('; ');
  function renderDetail(p) {
    const { a, b, key } = p;
    const why = [
      'at least one claim is shared, so it asserts no single-holder title',
      'a claim has no affirmed row with this title_key',
      p.hi === p.lo ? 'the periods only touch at ' + p.lo + ' — an ordinary succession, not a contest' : 'the periods do not meet: one ends before the other begins',
      'each heir fully recognises the other as co-holder'
    ];
    const ff = p.ok.indexOf(false);
    const vals = [
      esc(name(a)) + ': ' + a.exclusivity + ' · ' + esc(name(b)) + ': ' + b.exclusivity,
      esc(name(a)) + ': ' + esc(rowTxt(a, key)) + ' · ' + esc(name(b)) + ': ' + esc(rowTxt(b, key)),
      p.hi > p.lo ? 'common years ' + p.lo + '–' + fmtEnd(p.hi) : (p.hi === p.lo ? 'touch at ' + p.lo : 'no common years'),
      esc(name(a)) + ' recognises ' + esc(name(b)) + ' as colleague: ' + (recog(a, b) ? 'recognized row' : 'no recognized row') + ' · reverse: ' + (recog(b, a) ? 'recognized row' : 'no recognized row')
    ];
    let h = `<h2>${esc(name(a))} vs ${esc(name(b))}</h2><div class="small">${esc(a.id)} · ${esc(b.id)} · title_key ${esc(key)}</div><div id="tl"></div><h3>The rule, condition by condition</h3>`;
    COND.forEach((c, i) => {
      h += `<div class="chk">${mark(p.ok[i])}<div><b>${c.n}. ${c.q}</b><span class="v">${vals[i]}</span></div></div>`;
    });
    h += '<h3>Verdict</h3>';
    h += `<div class="small">Read from the data: ${p.rule ? 'all four hold, so in contest' : 'not in contest — first failing condition ' + (ff + 1) + ' (' + why[ff] + ')'}.</div>`;
    h += `<div class="verdict ${p.bad ? 'bad' : (p.api ? 'yes' : 'no')}">API: ${p.api ? 'contested' : 'not contested'}${p.bad ? ' — DISAGREES with the visible conditions' + (p.asym ? ' (API lists the pair on one side only)' : '') : ' — agrees with the conditions'}</div>`;
    if (a.contested_with_source || b.contested_with_source) h += `<div class="small" style="margin-top:.4rem">Separately, ${[a, b].filter(c => c.contested_with_source).map(c => esc(name(c))).join(' and ')} is also in contest with its own source (contested_with_source); that is a different line of the rule and is not drawn in this pair.</div>`;
    h += `<div class="small" style="margin-top:.4rem">Terminus cut-offs are not yet shown; these periods use the heir polity's end year.</div>`;
    detail.html(h);
    drawTimeline(p);
  }
  function drawTimeline(p) {
    const { a, b } = p;
    const W = 440, H = 132, L = 8, R = 14;
    const lo0 = Math.min(start(a), start(b));
    const hi0 = Math.max(end(a) === INF ? NOW : end(a), end(b) === INF ? NOW : end(b));
    const pad = (hi0 - lo0) * 0.04;
    const x = d3.scaleLinear().domain([lo0 - pad, hi0 + pad]).range([L, W - R]);
    const svg = d3.select('#tl').append('svg').attr('width', W).attr('height', H);
    if (p.hi > p.lo) {
      const hh = p.hi === INF ? NOW : p.hi;
      svg.append('rect').attr('x', x(p.lo)).attr('y', 8).attr('width', Math.max(2, x(hh) - x(p.lo))).attr('height', 74).attr('fill', SEAL).attr('opacity', .22);
      svg.append('text').attr('x', Math.min((x(p.lo) + x(hh)) / 2, W - 60)).attr('y', 96).attr('text-anchor', 'middle').attr('font-size', 11).attr('font-weight', 700).attr('fill', SEAL).text('overlap ' + p.lo + '–' + fmtEnd(p.hi));
    } else if (p.hi === p.lo) {
      svg.append('line').attr('x1', x(p.lo)).attr('x2', x(p.lo)).attr('y1', 8).attr('y2', 82).attr('stroke', INK).attr('stroke-dasharray', '4 3').attr('stroke-width', 1.6);
      svg.append('text').attr('x', x(p.lo)).attr('y', 96).attr('text-anchor', 'end').attr('font-size', 11).attr('font-weight', 700).text('touch at ' + p.lo + ' = no overlap');
    } else {
      svg.append('text').attr('x', W / 2).attr('y', 96).attr('text-anchor', 'middle').attr('font-size', 11).attr('font-weight', 700).text('gap: no common years');
    }
    [[a, 24], [b, 58]].forEach(([c, y]) => {
      const e = end(c), ee = e === INF ? NOW : e;
      svg.append('rect').attr('x', x(start(c))).attr('y', y).attr('width', Math.max(2, x(ee) - x(start(c)))).attr('height', 16).attr('fill', BIND);
      if (e === INF) svg.append('path').attr('d', `M${x(ee)},${y - 2}l9,11l-9,11z`).attr('fill', BIND);
      svg.append('text').attr('x', Math.min(x(start(c)), W - 170)).attr('y', y - 5).attr('font-size', 11).attr('fill', INK).text(name(c) + ' ' + start(c) + '–' + fmtEnd(e));
    });
    svg.append('g').attr('transform', 'translate(0,108)').call(d3.axisBottom(x).ticks(6).tickFormat(d3.format('d')).tickSize(4))
      .selectAll('text').attr('font-size', 10);
    svg.selectAll('.domain,.tick line').attr('stroke', PEN);
  }

  // ---- legend
  (function () {
    const L = d3.select('#legend');
    L.html('<h2>How to read a cell</h2>');
    const demo = L.append('svg').attr('width', 400).attr('height', 150);
    const g = demo.append('g').attr('transform', 'translate(4,4) scale(2.2)');
    glyph(g, { ok: [true, true, false, true], api: false, bad: false }, 58);
    const t = (x, y, s) => demo.append('text').attr('x', x).attr('y', y).attr('font-size', 12).attr('font-family', 'sans-serif').attr('fill', INK).text(s);
    t(150, 18, 'squares 1–4 = the four conditions');
    t(150, 34, 'filled green + number = holds');
    t(150, 50, 'hollow red X = fails; the bold X');
    t(150, 64, 'is the first condition to fail');
    t(4, 108, 'bar under the squares = the API verdict:');
    t(4, 124, 'solid red "contested" / dashed "not"');
    demo.append('circle').attr('cx', 14).attr('cy', 140).attr('r', 7).attr('fill', MAG);
    demo.append('text').attr('x', 14).attr('y', 144).attr('text-anchor', 'middle').attr('font-size', 11).attr('fill', '#fff').attr('font-weight', 700).text('!');
    t(28, 144, 'magenta ! = API disagrees with squares');
    L.append('h3').text('The conditions');
    COND.forEach(c => L.append('div').attr('class', 'small').html('<b>' + c.n + '</b> ' + c.q));
    L.append('h3').text('Timeline parts');
    L.append('div').attr('class', 'small').html('Green bar = active period (transfer year to the heir polity&#39;s end; arrow = ongoing). Red band = overlap. Dashed line = periods only touch. Thin bars beside the row labels: each claim&#39;s period on one shared scale.');
    L.append('div').attr('class', 'small').style('margin-top', '.4rem').html('Not shown: terminus cut-offs. Claims with no title_key are in no grid.');
  })();
})().catch(e => { document.getElementById('grids').textContent = 'Error: ' + e.message; console.error(e); });
