/* Lab D: decided inheritance claims drawn with Sigma 4. Reads /api/claim and /api/polity only. */
(function () {
  'use strict';

  const MODE = {
    handover:  { color: '#2a5a4c', label: 'Handed over', gloss: 'the source transferred it' },
    seizure:   { color: '#b0501c', label: 'Taken by force', gloss: 'the heir took it' },
    assertion: { color: '#5b4b8a', label: 'Declared by the heir', gloss: 'the heir asserted it, unilaterally' },
  };
  const INK = '#2b2118';
  const DIM = '#cfc6b0';
  const WARN = '#8c2f2b';
  const STANCE_WORD = { affirmed: 'affirmed', transformed: 'transformed', repudiated: 'repudiated' };

  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const yr = (y) => (y == null ? '?' : y < 0 ? -y + ' BCE' : String(y));
  const human = (s) => String(s || '').replace(/_/g, ' ');

  // ---- per-claim derived encodings (from the claim's own fields only) ----
  function strengthOf(c) {
    const s = c.axes.map((a) => a.strength).filter((v) => v != null);
    return s.length ? Math.max.apply(null, s) : null; // null = no axis was rated
  }
  const repudiates = (c) => c.axes.some((a) => a.stance === 'repudiated');
  const rejected = (c) => c.recognition.filter((r) => r.degree === 'rejected');

  Promise.all([fetch('/api/claim').then((r) => r.json()), fetch('/api/polity').then((r) => r.json())])
    .then(([claims, polities]) => start(claims, polities))
    .catch((e) => { $('#status').textContent = 'Could not load: ' + e.message; console.error(e); });

  function start(claims, polities) {
    const poly = new Map(polities.map((p) => [p.id, p]));
    const byId = new Map(claims.map((c) => [c.id, c]));

    // ---- graph: nodes only from claims ----
    const g = new graphology.MultiDirectedGraph();
    const names = new Map();
    claims.forEach((c) => { names.set(c.source_id, c.source_name); names.set(c.heir_polity_id, c.heir_name); });
    const x0 = new Map();
    names.forEach((n, id) => {
      const p = poly.get(id);
      let x = p && p.start != null ? p.start : null;
      if (x == null) { // fall back to the earliest transfer into it
        const ys = claims.filter((c) => c.heir_polity_id === id).map((c) => c.transfer_year);
        x = ys.length ? Math.min.apply(null, ys) : Math.min.apply(null, claims.filter((c) => c.source_id === id).map((c) => c.transfer_year)) - 50;
      }
      x0.set(id, x);
    });
    const pos = layout(claims, x0);
    names.forEach((n, id) => {
      const deg = claims.filter((c) => c.source_id === id || c.heir_polity_id === id).length;
      g.addNode(id, { label: n, x: pos.get(id).x, y: pos.get(id).y, size: 10 + Math.min(deg, 6) * 1.6, color: INK });
    });
    claims.forEach((c) => {
      const st = strengthOf(c);
      const solid = !repudiates(c);
      g.addEdgeWithKey(c.id, c.source_id, c.heir_polity_id, {
        label: String(c.transfer_year),
        color: MODE[c.transfer_mode] ? MODE[c.transfer_mode].color : '#777',
        base: MODE[c.transfer_mode] ? MODE[c.transfer_mode].color : '#777',
        size: 3 * (st == null ? 1.1 : 1.2 + st * 1.1), // screen px is about a third of this; strength 1..5 -> ~2.3..6.9 px; unrated ~1.1
        gapc: solid ? (MODE[c.transfer_mode] ? MODE[c.transfer_mode].color : '#777') : 'rgba(0,0,0,0)',
        dim: 0,
      });
    });

    // ---- sigma ----
    const R = Sigma.rendering;
    const sigma = new Sigma(g, $('#graph'), {
      primitives: {
        edges: {
          paths: [R.pathLine()],
          extremities: [R.extremityArrow({ lengthRatio: 3.2, widthRatio: 3 })],
          variables: { gapc: { type: 'color', default: 'rgba(0,0,0,0)' } },
          layers: [R.layerDashed({ dashSize: { value: 9, mode: 'pixels' }, gapSize: { value: 6, mode: 'pixels' }, gapColor: { attribute: 'gapc' }, solidExtremities: 'head' })],
          defaultHead: 'arrow',
        },
      },
      styles: {
        edges: {
          color: { attribute: 'color' },
          size: { attribute: 'size' },
          label: { attribute: 'label' },
          gapc: { attribute: 'gapc' },
          opacity: (a) => (a.dim ? 0.18 : 1),
        },
        nodes: {
          label: { attribute: 'label' },
          size: { attribute: 'size' },
          color: { attribute: 'color' },
          labelSize: 13,
          labelColor: INK,
          labelPosition: 'above',
          labelBackgroundColor: 'rgba(237,230,214,0.8)',
          labelBackgroundPadding: 2,
        },
      },
      settings: { renderEdgeLabels: false, enableEdgeEvents: true, labelDensity: 4, labelRenderedSizeThreshold: 0, stagePadding: 70, zoomToSizeRatioFunction: () => 1 },
    });
    window.__sigma = sigma;

    // ---- overlay: time axis + claim badges ----
    const svg = $('#overlay');
    const NS = 'http://www.w3.org/2000/svg';
    function el(tag, attrs, parent) {
      const e = document.createElementNS(NS, tag);
      for (const k in attrs) e.setAttribute(k, attrs[k]);
      (parent || svg).appendChild(e);
      return e;
    }
    let selected = null; // {type:'claim'|'node', id}
    function drawOverlay() {
      svg.innerHTML = '';
      const W = svg.clientWidth, H = svg.clientHeight;
      const xs = pos.get([...pos.keys()][0]);
      // axis ticks every 100 years that fall in view
      const a = sigma.graphToViewport({ x: 0, y: 0 });
      const lo = sigma.viewportToGraph({ x: 0, y: 0 }).x, hi = sigma.viewportToGraph({ x: W, y: 0 }).x;
      const years = (v) => (v - pos.t0) / pos.k; // graph x -> year
      const toX = (y) => pos.t0 + y * pos.k;
      const y1 = Math.ceil(years(lo) / 100) * 100, y2 = years(hi);
      const step = (y2 - years(lo)) > 900 ? 200 : 100;
      const dmin = Math.min.apply(null, [...x0.values()]) - 120, dmax = Math.max.apply(null, [...x0.values()]) + 120;
      for (let y = Math.max(Math.ceil(years(lo) / step) * step, Math.ceil(dmin / step) * step); y <= Math.min(y2, dmax); y += step) {
        const px = sigma.graphToViewport({ x: toX(y), y: 0 }).x;
        el('line', { x1: px, x2: px, y1: 0, y2: H - 22, stroke: '#c9bea6', 'stroke-width': 1, 'stroke-dasharray': '2 4' });
        const t = el('text', { x: px + 3, y: H - 8, fill: '#55483a', 'font-size': 12 });
        t.textContent = yr(y);
      }
      // per-claim text and marks, laid out along the edge: transfer year above, marks below
      claims.forEach((c) => {
        const s = sigma.graphToViewport(g.getNodeAttributes(c.source_id));
        const t = sigma.graphToViewport(g.getNodeAttributes(c.heir_polity_id));
        const dx = t.x - s.x, dy = t.y - s.y, len = Math.hypot(dx, dy) || 1;
        const ux = dx / len, uy = dy / len;
        let nx = -uy, ny = ux;
        if (ny < 0) { nx = -nx; ny = -ny; } // 'below' side of the line on screen
        const mx = (s.x + t.x) / 2, my = (s.y + t.y) / 2;
        const dimmed = g.getEdgeAttribute(c.id, 'dim');
        const op = dimmed ? 0.22 : 1;
        // year
        const ty = el('text', { x: mx - nx * 11, y: my - ny * 11 + 4, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: g.getEdgeAttribute(c.id, 'base'), opacity: op, stroke: '#ede6d6', 'stroke-width': 3.5, 'paint-order': 'stroke' });
        ty.textContent = yr(c.transfer_year);
        const marks = [];
        if (c.contested_with.length) marks.push('contest');
        if (c.exclusivity === 'shared') marks.push('shared');
        if (rejected(c).length) marks.push('rejected');
        marks.forEach((kind, i) => {
          const along = (i - (marks.length - 1) / 2) * 21;
          const bx = mx + ux * along + nx * 14, by = my + uy * along + ny * 14;
          const grp = el('g', { opacity: op });
          if (kind === 'contest') {
            el('circle', { cx: bx, cy: by, r: 8, fill: '#f6efe0', stroke: WARN, 'stroke-width': 2 }, grp);
            el('text', { x: bx, y: by + 4.5, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: WARN }, grp).textContent = '\u2260';
          } else if (kind === 'shared') {
            el('rect', { x: bx - 8, y: by - 8, width: 16, height: 16, rx: 3, fill: '#f6efe0', stroke: '#55483a', 'stroke-width': 1.5 }, grp);
            el('text', { x: bx, y: by + 4.5, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: '#55483a' }, grp).textContent = '\u2225';
          } else {
            el('circle', { cx: bx, cy: by, r: 8, fill: WARN }, grp);
            el('path', { d: `M${bx - 3.5} ${by - 3.5}L${bx + 3.5} ${by + 3.5}M${bx + 3.5} ${by - 3.5}L${bx - 3.5} ${by + 3.5}`, stroke: '#f6efe0', 'stroke-width': 2 }, grp);
          }
        });
      });
    }
    sigma.on('afterRender', drawOverlay);

    // ---- selection ----
    function setSelection(sel) {
      selected = sel;
      const live = new Set();
      if (!sel) claims.forEach((c) => live.add(c.id));
      else if (sel.type === 'claim') {
        live.add(sel.id);
        byId.get(sel.id).contested_with.forEach((id) => byId.has(id) && live.add(id));
      } else claims.forEach((c) => { if (c.source_id === sel.id || c.heir_polity_id === sel.id) live.add(c.id); });
      const nodesLive = new Set();
      live.forEach((id) => { const c = byId.get(id); nodesLive.add(c.source_id); nodesLive.add(c.heir_polity_id); });
      claims.forEach((c) => g.setEdgeAttribute(c.id, 'dim', live.has(c.id) ? 0 : 1));
      g.forEachNode((n) => g.setNodeAttribute(n, 'color', !sel || nodesLive.has(n) ? INK : DIM));
      sigma.refresh();
      drawOverlay();
      renderPanel(sel);
    }
    sigma.on('clickEdge', ({ edge }) => setSelection({ type: 'claim', id: edge }));
    sigma.on('clickNode', ({ node }) => setSelection({ type: 'node', id: node }));
    sigma.on('clickStage', () => setSelection(null));
    sigma.on('enterEdge', () => { $('#graph').style.cursor = 'pointer'; });
    sigma.on('leaveEdge', () => { $('#graph').style.cursor = ''; });
    sigma.on('enterNode', () => { $('#graph').style.cursor = 'pointer'; });
    sigma.on('leaveNode', () => { $('#graph').style.cursor = ''; });

    // ---- panel ----
    function claimLink(id) { const c = byId.get(id); return `<button class="lk" data-claim="${esc(id)}">${esc(c ? c.heir_name + ' from ' + c.source_name : id)}</button>`; }
    function renderPanel(sel) {
      const p = $('#panel');
      if (!sel) { p.innerHTML = '<p class="hint">Click an arrow or a polity to read the claim in full.</p>'; return; }
      if (sel.type === 'node') {
        const pol = poly.get(sel.id);
        const as = claims.filter((c) => c.source_id === sel.id), ah = claims.filter((c) => c.heir_polity_id === sel.id);
        p.innerHTML = `<h2 class="title">${esc(names.get(sel.id))}</h2>
          <dl><dt>Years</dt><dd>${pol ? yr(pol.start) + ' to ' + (pol.end == null ? 'ongoing' : yr(pol.end)) : 'not in /api/polity'}</dd>
          <dt>Inherits from</dt><dd>${ah.length ? '<ul>' + ah.map((c) => '<li>' + claimLink(c.id) + ' (' + c.transfer_year + ')</li>').join('') + '</ul>' : 'no decided claim'}</dd>
          <dt>Passes to</dt><dd>${as.length ? '<ul>' + as.map((c) => '<li>' + claimLink(c.id) + ' (' + c.transfer_year + ')</li>').join('') + '</ul>' : 'no decided claim'}</dd></dl>`;
      } else {
        const c = byId.get(sel.id);
        const m = MODE[c.transfer_mode];
        p.innerHTML = `<h2 class="title">${esc(c.source_name)} <span class="arrow">&rarr;</span> ${esc(c.heir_name)}</h2>
          <dl>
            <dt>Claim</dt><dd><code>${esc(c.id)}</code></dd>
            <dt>Transfer year</dt><dd>${yr(c.transfer_year)}${c.temporal_gap_years ? ' (gap ' + c.temporal_gap_years + ' y)' : ''}</dd>
            <dt>Transfer mode</dt><dd><b style="color:${m ? m.color : INK}">${esc(c.transfer_mode)}</b>${m ? ' — ' + m.gloss : ''}</dd>
            <dt>Mechanism</dt><dd>${esc(human(c.mechanism))}</dd>
            <dt>Topology</dt><dd>${esc(c.topology)}</dd>
            <dt>Exclusivity</dt><dd>${esc(c.exclusivity)}</dd>
            <dt>Source</dt><dd>${esc(c.source_type)}, ${esc(c.source_temporal_status)}</dd>
            <dt>Provenance</dt><dd>${esc(c.provenance)}</dd>
          </dl>
          <h2>Axes</h2>
          <ul>${c.axes.map((a) => `<li><b>${esc(human(a.axis))}</b> — ${esc(STANCE_WORD[a.stance] || a.stance)}, strength ${a.strength == null ? 'not rated' : a.strength}${a.title_key ? ' <span class="pill">' + esc(a.title_key) + '</span>' : ''}<br><span class="d">${esc(a.note)}</span></li>`).join('') || '<li>none</li>'}</ul>
          <h2>Note</h2><blockquote>${esc(c.note)}</blockquote>
          ${c.contested_with.length ? `<h2 class="tag-c">Contested (computed)</h2><p class="hint">Other heirs claiming the same source:</p><ul>${c.contested_with.map((id) => '<li>' + (byId.has(id) ? claimLink(id) : esc(id)) + '</li>').join('')}</ul>` : ''}
          ${c.recognition.length ? `<h2>Observers</h2><ul>${c.recognition.map((r) => `<li><b>${esc(r.observer_name || r.observer_id)}</b> ${esc(r.degree)}${r.year != null ? ' (' + yr(r.year) + ')' : ''}<br><span class="d">${esc(r.note)}</span></li>`).join('')}</ul>` : ''}`;
      }
      p.querySelectorAll('[data-claim]').forEach((b) => b.addEventListener('click', () => setSelection({ type: 'claim', id: b.dataset.claim })));
    }

    // ---- legend (every encoding) ----
    function swatch(color, w, dashed, arrow) {
      return `<svg width="46" height="14"><line x1="2" x2="38" y1="7" y2="7" stroke="${color}" stroke-width="${w}"${dashed ? ' stroke-dasharray="7 5"' : ''}/><path d="M36 2L45 7L36 12Z" fill="${color}"/></svg>`;
    }
    $('#legend').innerHTML = `
      <h2>Colour: transfer mode</h2>
      ${Object.keys(MODE).map((k) => `<div class="key">${swatch(MODE[k].color, 3)}<span><b>${MODE[k].label}</b> <span class="d">${k}</span></span></div>`).join('')}
      <h2>Thickness: strongest axis strength</h2>
      <div class="key">${swatch(INK, 1.5)}<span>not rated</span></div>
      <div class="key">${swatch(INK, 2.1)}<span>1</span> ${swatch(INK, 4.3)}<span>3</span> ${swatch(INK, 6.5)}<span>5</span></div>
      <h2>Line: stance</h2>
      <div class="key">${swatch(INK, 3)}<span>solid: affirmed or transformed only</span></div>
      <div class="key">${swatch(INK, 3, true)}<span>dashed: some axis is repudiated</span></div>
      <h2>Marks</h2>
      <div class="key"><svg width="22" height="18"><circle cx="11" cy="9" r="8" fill="#f6efe0" stroke="${WARN}" stroke-width="2"/><text x="11" y="13.5" text-anchor="middle" font-size="13" font-weight="700" fill="${WARN}">≠</text></svg><span><b>Contested</b> <span class="d">another heir claims the same source (computed)</span></span></div>
      <div class="key"><svg width="22" height="18"><rect x="3" y="1" width="16" height="16" rx="3" fill="#f6efe0" stroke="#55483a" stroke-width="1.5"/><text x="11" y="13.5" text-anchor="middle" font-size="12" font-weight="700" fill="#55483a">∥</text></svg><span><b>Shared</b> <span class="d">non-exclusive: both heirs inherit</span></span></div>
      <div class="key"><svg width="22" height="18"><circle cx="11" cy="9" r="8" fill="${WARN}"/><path d="M7.5 5.5L14.5 12.5M14.5 5.5L7.5 12.5" stroke="#f6efe0" stroke-width="2"/></svg><span><b>Rejected</b> <span class="d">an observer polity refused the claim</span></span></div>
      <div class="key"><span class="d">Number on an arrow = transfer year. Node size = number of claims it is in. Mechanism, topology and axes are in the panel.</span></div>`;

    $('#status').textContent = `${claims.length} decided claims, ${names.size} polities`;
    sigma.refresh();
  }

  // ---- layout: x = heir's first year (linear), y = lineage band, ordered by parents, no overlaps ----
  function layout(claims, x0) {
    const ids = [...x0.keys()];
    const parent = new Map(ids.map((i) => [i, i]));
    const find = (a) => (parent.get(a) === a ? a : (parent.set(a, find(parent.get(a))), parent.get(a)));
    claims.forEach((c) => parent.set(find(c.source_id), find(c.heir_polity_id)));
    const comps = new Map();
    ids.forEach((i) => { const r = find(i); (comps.get(r) || comps.set(r, []).get(r)).push(i); });
    // biggest lineage first
    const order = [...comps.values()].sort((a, b) => b.length - a.length);
    const slot = new Map();
    let base = 0;
    const WIN = 420; // two nodes closer than this many years must not share a row
    order.forEach((members) => {
      members.sort((a, b) => x0.get(a) - x0.get(b));
      const placed = [];
      members.forEach((id) => {
        const src = claims.filter((c) => c.heir_polity_id === id && slot.has(c.source_id)).map((c) => slot.get(c.source_id));
        let want = src.length ? src.reduce((a, b) => a + b, 0) / src.length : base;
        // try offsets 0, +-1, +-2 ... on half-steps so siblings fan out around the parent row
        let best = null;
        for (let d = 0; best == null; d += 0.5) {
          for (const s of d ? [want + d, want - d] : [want]) {
            if (!placed.some((p) => Math.abs(p.slot - s) < 0.99 && Math.abs(x0.get(p.id) - x0.get(id)) < WIN)) { best = s; break; }
          }
        }
        slot.set(id, best);
        placed.push({ id, slot: best });
      });
      const lo = Math.min.apply(null, placed.map((p) => p.slot));
      const hi = Math.max.apply(null, placed.map((p) => p.slot));
      // shift component below the previous one
      const shift = base - lo;
      placed.forEach((p) => slot.set(p.id, p.slot + shift));
      base = hi + shift + 1.15;
    });
    const xs = ids.map((i) => x0.get(i));
    const span = Math.max.apply(null, xs) - Math.min.apply(null, xs) || 1;
    const rows = Math.max.apply(null, [...slot.values()]) + 1;
    const stage = document.getElementById('stage');
    const aspect = (stage.clientHeight || 700) / (stage.clientWidth || 1100);
    const k = 1; // graph x unit = 1 year
    const rowH = span * aspect * 0.86 / rows;
    const out = new Map();
    ids.forEach((i) => out.set(i, { x: x0.get(i), y: slot.get(i) * rowH }));
    out.t0 = 0; out.k = k;
    return out;
  }
})();
