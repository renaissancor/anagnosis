/**
 * Polity pages, drawn as a dark star chart with sigma 4 + graphology.
 * /polity/ puts every polity's lifespan on one time axis; polities in a decided claim sit in their own band at the top.
 * /polity/?id=<id> puts one polity at the centre: decided claims (ink, above) and computed candidates (pencil, below)
 * are drawn in separate bands and never share a glyph. Claim arrows run source → heir at the transfer year.
 * Reads only /api/* routes (api.md).
 */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const {
    MODE, MODE_WORD, FONT, PHONE, NOW, clamp, yearText, spanText, kv, CLOSE_BUTTON: closeBtn,
    timeX: Xc, timeYear: invXc, svgEl: el, textWidth: tw,
  } = SuccessionKit;
  const polityId = readUrlState().id;
  const endOf = p => (p.end ?? NOW);
  const TIER = {
    focus: { color: '#ffe3a1', size: 7, glow: 24, glowOp: 0.3 },
    ink:   { color: '#e4ebf8', size: 4.5, glow: 15, glowOp: 0.18 },
    plain: { color: '#8396ba', size: 3, opacity: 0.8 },
    cand:  { color: '#58698a', size: 3, opacity: 0.9 },
  };
  const PENCIL_LINE = '#4b5b78';
  const DIM = 0.12; // opacity of whatever lies outside a chosen polity's two-claim reach
  const WIDE = 800; // a stage wider than this keeps the whole drawing beside the panel; a narrower one is fitted by room()

  const status = $('status');
  const say = text => { status.textContent = text; status.hidden = !text; };
  const openLink = id => `<a class="go" href="/polity/?id=${encodeURIComponent(id)}">Open entry →</a>`;

  let keyTriples = []; // what the HTML legend was last drawn from; the PNG key repeats it
  function legend(items) {
    keyTriples = items;
    $('legend').innerHTML = items.map(([c, cls, word]) => `<div><i class="${cls}" style="--c:${c}"></i>${esc(word)}</div>`).join('');
  }

  function fillSearch(polities, onPick) {
    const dl = $('names');
    dl.innerHTML = [...polities].sort((a, b) => a.name.localeCompare(b.name)).map(p => `<option value="${esc(p.name)}"></option>`).join('');
    $('find').addEventListener('change', e => {
      const q = e.target.value.trim().toLowerCase();
      if (!q) return;
      const p = polities.find(x => x.name.toLowerCase() === q) || polities.find(x => x.name.toLowerCase().includes(q));
      if (p) onPick(p);
    });
  }

  /** Greedy row packing in start order; rows carry no meaning beyond fitting. */
  function pack(items, X, gap) {
    const ends = [];
    for (const it of items) {
      const x0 = X(it.start), x1 = X(it.end1);
      let r = ends.findIndex(e => e + gap <= x0);
      if (r < 0) { r = ends.length; ends.push(0); }
      ends[r] = Math.max(x1, x0 + gap * 0.5);
      it.row = r;
    }
    return ends.length;
  }

  /**
   * A chosen polity's reach through decided claims (TODO #117): the polities one or two claims away, and the claims
   * that get there. Reach ignores direction: it says who is linked, not who came first, so nothing is drawn backward.
   * A non-polity source is lit with a claim whose heir is the chosen polity or one step from it.
   */
  function reach(pid, claims) {
    const adj = new Map(), add = (a, b) => { if (!adj.has(a)) adj.set(a, new Set()); adj.get(a).add(b); };
    for (const c of claims) if (c.source_type === 'polity') { add(c.heir_polity_id, c.source_id); add(c.source_id, c.heir_polity_id); }
    const dist = new Map([[pid, 0]]);
    let ring = [pid];
    for (let d = 1; d <= 2; d++) {
      const next = [];
      for (const x of ring) for (const y of adj.get(x) || []) if (!dist.has(y)) { dist.set(y, d); next.push(y); }
      ring = next;
    }
    const near = id => dist.get(id) <= 1;
    const lit = c => (c.source_type === 'polity' ? (near(c.heir_polity_id) && dist.has(c.source_id)) || (near(c.source_id) && dist.has(c.heir_polity_id)) : near(c.heir_polity_id));
    return { pids: new Set(dist.keys()), claims: new Set(claims.filter(lit).map(c => c.id)) };
  }
  const dimPid = (state, pid) => !!state.lit && !state.lit.pids.has(pid);
  const dimClaim = (state, id) => !!state.lit && !state.lit.claims.has(id);

  // ── Shared sigma stage ─────────────────────────────────────────────────────

  /**
   * Builds the renderer and the SVG overlay (year grid, axis, labels).
   * `lives` are {key, pid, name, x0, x1, y, tier}; `marks` are point labels {x, y, name}.
   */
  function stage({ G, X, invX, yearLo, yearHi, lives, marks, bands, state, onHover, onClick, onStage }) {
    const R = Sigma.rendering, P = Sigma.primitives;
    const arrow = R.extremityArrow({ lengthRatio: 3.6, widthRatio: 3 });
    const renderer = new Sigma(G, $('graph'), {
      primitives: { edges: Object.assign({}, P.DEFAULT_EDGE_PRIMITIVES, { extremities: [arrow], layers: [R.layerPlain()], defaultHead: 'none' }) },
      styles: {
        nodes: { x: { attribute: 'x' }, y: { attribute: 'y' }, size: { attribute: 'size', defaultValue: 2 }, color: { attribute: 'color' }, opacity: { attribute: 'opacity', defaultValue: 1 }, zIndex: { attribute: 'zIndex', defaultValue: 0 }, labelVisibility: 'hidden' },
        edges: { size: { attribute: 'size', defaultValue: 1 }, color: { attribute: 'color' }, opacity: { attribute: 'opacity', defaultValue: 1 }, head: { attribute: 'head', defaultValue: 'none' }, zIndex: { attribute: 'zIndex', defaultValue: 0 }, visibility: { attribute: 'visibility', defaultValue: 'visible' } },
      },
      settings: {
        enableEdgeEvents: true, hideEdgesOnMove: false, renderLabels: false, stagePadding: 40, itemSizesReference: 'screen',
        minCameraRatio: 0.02, maxCameraRatio: 3, zoomToSizeRatioFunction: () => 1,
      },
      nodeReducer: n => nodeStyle(G.getNodeAttributes(n), state),
      edgeReducer: k => edgeStyle(G.getEdgeAttributes(k), state, arrow.name),
    });

    const grid = $('grid'), over = $('overlay'), axis = $('axis');
    const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    const vp = (x, y) => renderer.graphToViewport({ x, y });

    function years(W) {
      const lo = invX(renderer.viewportToGraph({ x: 0, y: 0 }).x), hi = invX(renderer.viewportToGraph({ x: W, y: 0 }).x);
      const out = [];
      for (const step of [1000, 500, 250, 100, 50, 25, 10, 5]) {
        for (let y = Math.ceil(Math.max(lo, yearLo) / step) * step; y <= Math.min(hi, yearHi); y += step) {
          if (y === 0) continue;
          const px = vp(X(y), 0).x;
          if (px < -2 || px > W + 2) continue;
          if (out.every(c => c.y !== y && Math.abs(c.px - px) >= 70)) out.push({ y, px, step });
        }
      }
      return out;
    }

    /** Screen boxes no label may cover: legend, panel, zoom buttons, status and the open keyboard list. */
    function occluders(box) {
      return ['legend', 'panel', 'zoom', 'status', 'reading'].map($).filter(n => n && !n.hidden && n.offsetParent && n.textContent.trim())
        .map(n => { const r = n.getBoundingClientRect(); return { x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height }; })
        .filter(r => r.w > 2 && r.h > 2);
    }

    function draw() {
      const box = over.getBoundingClientRect(), W = box.width, H = box.height;
      if (!W || !H) return;
      grid.innerHTML = ''; over.innerHTML = ''; axis.innerHTML = '';
      // On a narrow stage the last year is inset, so it is never cut; a label that would meet its left neighbour is dropped.
      let end = -Infinity;
      for (const c of years(W).sort((p, q) => p.px - q.px)) {
        el('line', { x1: c.px, x2: c.px, y1: 0, y2: H, stroke: c.step >= 1000 ? 'rgba(143,170,220,.16)' : 'rgba(143,170,220,.07)' }, grid);
        const label = yearText(c.y), w = tw(label, 12), x = W <= WIDE ? Math.min(c.px + 4, W - 2 - w) : c.px + 4;
        if (x < end + 4) continue;
        end = x + w;
        el('text', { x, y: 15, 'font-size': 12, 'font-family': FONT, fill: '#8a96ab' }, axis).textContent = label;
      }
      const placed = occluders(box);
      // Narrow stages: a name slides clear of a panel standing beside its row.
      const pb = W <= WIDE && !PHONE.matches && !$('panel').hidden ? $('panel').getBoundingClientRect() : null;
      const edge = y => (pb && y > pb.top - box.top - 2 && y - 18 < pb.bottom - box.top ? pb.left - box.left - 4 : W);
      for (const b of bands || []) {
        if (!b.text) continue;
        const py = vp(0, b.y).y;
        if (py < 4 || py > H - 4) continue;
        // Width as measured, plus the .06em letter-spacing the text is set with.
        const r = { x: 8, y: py - 11, w: tw(b.text, 11) + b.text.length * 0.66, h: 14 };
        if (placed.some(p => hit(p, r))) continue;
        placed.push(r);
        el('text', { x: 8, y: py, 'font-size': 11, 'font-family': FONT, 'letter-spacing': '.06em', fill: b.color }, over).textContent = b.text;
      }
      const rowPx = Math.abs(vp(0, 0).y - vp(0, state.rowH).y);
      const active = state.pinned || state.hover;
      const order = [...lives].sort((a, b) => prio(b) - prio(a));
      function prio(l) { return (l.pid === active ? 1e6 : 0) + (dimPid(state, l.pid) ? 0 : 5e5) + (l.tier === 'focus' ? 1e5 : l.tier === 'ink' ? 1e4 : 0) + (l.x1 - l.x0); }
      for (const l of order) {
        const faint = dimPid(state, l.pid);
        const strong = !faint && (l.pid === active || l.tier === 'focus' || l.tier === 'ink');
        if (!strong && rowPx < 11) continue;
        const a = vp(l.x0, l.y), b = vp(l.x1, l.y);
        if (b.x < 0 || a.x > W || a.y < 10 || a.y > H + 4) continue;
        const size = l.tier === 'focus' ? 14 : 12, bold = l.tier === 'focus' || l.pid === active;
        // Start at the lifespan's left end; slide left only as far as needed to stay on screen.
        const w = tw(l.name, size, bold), y = a.y - (l.tier === 'focus' ? 8 : 5), x = Math.min(Math.max(a.x, 4) + 1, edge(y) - 2 - w);
        if (x < 2) continue;
        const r = { x, y: y - size + 2, w, h: size };
        if (placed.some(p => hit(p, r))) continue;
        placed.push(r);
        const fill = l.pid === active ? '#ffffff' : l.tier === 'focus' ? TIER.focus.color : l.tier === 'ink' ? '#dfe6f3' : l.tier === 'cand' ? '#8a99b6' : '#a9b6cf';
        el('text', { x, y, 'font-size': size, 'font-family': FONT, 'font-weight': bold ? 500 : 400, fill, stroke: 'rgba(7,10,16,.85)', 'stroke-width': 3, 'paint-order': 'stroke', opacity: faint ? 0.3 : 1 }, over).textContent = l.name;
      }
      for (const m of marks || []) {
        const p = vp(m.x, m.y);
        if (p.x < 0 || p.x > W || p.y < 10 || p.y > H) continue;
        const r = { x: p.x + 6, y: p.y - 15, w: tw(m.name, 12), h: 12 };
        if (placed.some(o => hit(o, r))) continue;
        placed.push(r);
        el('text', { x: p.x + 6, y: p.y - 5, 'font-size': 12, 'font-family': FONT, fill: '#dfe6f3', stroke: 'rgba(7,10,16,.85)', 'stroke-width': 3, 'paint-order': 'stroke', opacity: dimClaim(state, m.claim) ? 0.3 : 1 }, over).textContent = m.name;
      }
    }
    // Overlay and phone dock: measured in the frame after a render, once layout has settled.
    let queued = false;
    const overlay = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; dock(); draw(); });
    };
    renderer.on('afterRender', overlay);
    addEventListener('resize', overlay);
    // A face loads only once text asks for it, after the first paint: names are measured again then.
    document.fonts?.addEventListener('loadingdone', overlay);
    overlay();

    // The PNG button shows only once a renderer exists, so a failed load leaves no dead button (api.md 2.11).
    const png = $('png');
    png.onclick = () => SigmaExport.downloadPng(renderer, {
      fileName: `polity-${polityId || 'all'}`, layers: ['#grid', '#overlay', '#axis'], background: 'stage', key: SigmaExport.keyFrom(keyTriples),
    }).catch(err => console.error(err));
    png.hidden = !window.SigmaExport;

    const cam = renderer.getCamera();
    $('zoom-in').addEventListener('click', () => cam.zoomIn({ duration: 300 }));
    $('zoom-out').addEventListener('click', () => cam.zoomOut({ duration: 300 }));
    $('zoom-fit').addEventListener('click', () => (renderer.home ? cam.animate(renderer.home(), { duration: 400 }) : cam.reset({ duration: 400 })));

    const graphEl = $('graph');
    const pidOf = a => a.pid || null;
    renderer.on('enterNode', ({ node }) => { const a = G.getNodeAttributes(node); if (a.pid || a.claim) { graphEl.style.cursor = 'pointer'; onHover(pidOf(a)); } });
    renderer.on('leaveNode', () => { graphEl.style.cursor = ''; onHover(null); });
    renderer.on('enterEdge', ({ edge }) => { const a = G.getEdgeAttributes(edge); if (a.pid || a.claim) { graphEl.style.cursor = 'pointer'; onHover(pidOf(a)); } });
    renderer.on('leaveEdge', () => { graphEl.style.cursor = ''; onHover(null); });
    renderer.on('clickNode', ({ node }) => onClick(G.getNodeAttributes(node)));
    renderer.on('clickEdge', ({ edge }) => onClick(G.getEdgeAttributes(edge)));
    renderer.on('clickStage', onStage);
    return renderer;
  }

  /** On phone the panel docks just above whichever of the legend and zoom buttons stands taller. */
  function dock() {
    const panel = $('panel');
    if (!PHONE.matches) { panel.style.bottom = ''; return; }
    const stageBox = $('stage').getBoundingClientRect();
    const tops = ['legend', 'zoom'].map($).filter(n => !n.hidden && n.offsetParent).map(n => n.getBoundingClientRect().top);
    if (tops.length) panel.style.bottom = `${Math.round(stageBox.bottom - Math.min(...tops) + 6)}px`;
  }

  /** The part of a narrow stage that the axis, panel, legend and zoom buttons leave free, in #graph pixels. */
  function room() {
    dock();
    const g = $('graph').getBoundingClientRect(), panel = $('panel');
    let right = g.right, bottom = Math.min(...['legend', 'zoom'].map($).filter(n => n.offsetParent).map(n => n.getBoundingClientRect().top), g.bottom);
    if (!panel.hidden) { const p = panel.getBoundingClientRect(); if (PHONE.matches) bottom = p.top; else right = p.left; }
    return { x: 12, y: 4, w: Math.max(80, right - g.left - 24), h: Math.max(40, bottom - g.top - 10) };
  }

  /**
   * Keyboard reach and the panel's close button, shared by index and entry.
   * The list (#reading) shows on focus; focus lights an item, Enter opens its panel and moves focus to Close;
   * Close or Escape runs `close` and returns focus to the button that opened the panel.
   * items: {key, label, pencil?}; light(key|null) highlights; open(key) fills the panel; close() clears it.
   */
  function keyboard(items, { light, open, close }) {
    const reading = $('reading'), panel = $('panel');
    let opener = null;
    // The open list stops above the legend, so the key stays readable.
    reading.addEventListener('focusin', e => {
      if (reading.contains(e.relatedTarget)) return;
      const lg = document.getElementById('legend'); reading.style.maxHeight = '';
      if (!lg?.offsetParent || !lg.childElementCount) return;
      const L = lg.getBoundingClientRect(), R = reading.getBoundingClientRect();
      if (L.left < R.right && L.right > R.left && L.top < R.bottom) reading.style.maxHeight = `${Math.max(96, Math.floor(L.top - R.top - 6))}px`;
    });
    reading.innerHTML = `<ul>${items.map(i => `<li><button type="button" data-key="${esc(i.key)}"${i.pencil ? ' class="pn"' : ''}>${esc(i.label)}</button></li>`).join('')}</ul>`;
    reading.addEventListener('focusin', e => { const k = e.target.dataset?.key; if (k) light(k); });
    reading.addEventListener('focusout', () => setTimeout(() => { if (!reading.contains(document.activeElement)) light(null); }));
    reading.addEventListener('click', e => {
      const b = e.target.closest('[data-key]');
      if (!b) return;
      opener = b;
      open(b.dataset.key);
      panel.querySelector('[data-close]')?.focus();
    });
    const shut = () => {
      const back = opener && (panel.contains(document.activeElement) || document.activeElement === document.body) ? opener : null;
      opener = null;
      close();
      back?.focus();
    };
    panel.addEventListener('click', e => { if (e.target.closest('[data-close]')) shut(); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) shut(); });
  }

  function nodeStyle(a, state) {
    if (a.kind === 'cap') {
      const t = TIER[a.tier], on = a.pid === state.pinned || a.pid === state.hover;
      return { x: a.x, y: a.y, color: on ? '#ffffff' : t.color, size: t.size / 2 + (on ? 1 : 0), opacity: dimPid(state, a.pid) ? DIM : t.opacity ?? 1, zIndex: a.tier === 'focus' ? 6 : 2 };
    }
    const out = dimClaim(state, a.claim?.id) ? DIM : 1;
    if (a.kind === 'anchor') return { x: a.x, y: a.y, color: MODE[a.claim.transfer_mode] || '#ffffff', size: a.dim ? 2 : 3, opacity: out, zIndex: 8 };
    if (a.kind === 'idea') return { x: a.x, y: a.y, color: '#e4ebf8', size: 5, opacity: out, zIndex: 8 };
    return { x: a.x, y: a.y, size: 0.1, color: 'rgba(0,0,0,0)', opacity: 0 };
  }

  function edgeStyle(a, state, head) {
    const on = a.pid && (a.pid === state.pinned || a.pid === state.hover);
    const out = a.claim ? dimClaim(state, a.claim.id) : a.pid ? dimPid(state, a.pid) : false;
    const fade = v => (out ? v * DIM : v);
    if (a.kind === 'life') {
      const t = TIER[a.tier];
      return { color: on ? '#ffffff' : t.color, size: t.size + (on ? 1.5 : 0), opacity: fade(t.opacity ?? 1), head: 'none', zIndex: a.tier === 'focus' ? 5 : 2 };
    }
    if (a.kind === 'lifeglow') { const t = TIER[a.tier]; return { color: t.color, size: t.glow, opacity: fade(t.glowOp), head: 'none', zIndex: 1 }; }
    if (a.kind === 'claim') {
      const pick = state.claim === a.claim.id || state.claimLit === a.claim.id;
      return { color: MODE[a.claim.transfer_mode] || '#ffffff', size: pick ? 6 : 4.5, opacity: fade(a.dim && !pick ? 0.55 : 1), head, zIndex: 9 };
    }
    if (a.kind === 'claimglow') return { color: MODE[a.claim.transfer_mode] || '#ffffff', size: 20, opacity: fade(a.dim ? 0.12 : 0.32), head: 'none', zIndex: 7 };
    if (a.kind === 'link') return { color: on ? '#9fb0cf' : PENCIL_LINE, size: on ? 1.2 : 0.7, opacity: fade(on ? 0.9 : 0.45), head: 'none', zIndex: 0 };
    return { visibility: 'hidden' };
  }

  /** A lifespan as two cap nodes joined by an edge, plus a glow edge for ink tiers. */
  function addLife(G, life) {
    const k = life.key, base = { pid: life.pid, tier: life.tier };
    G.addNode('s:' + k, { ...base, kind: 'cap', x: life.x0, y: life.y });
    G.addNode('e:' + k, { ...base, kind: 'cap', x: Math.max(life.x1, life.x0 + 0.01), y: life.y });
    if (TIER[life.tier].glow) G.addDirectedEdgeWithKey('g:' + k, 's:' + k, 'e:' + k, { ...base, kind: 'lifeglow' });
    G.addDirectedEdgeWithKey('l:' + k, 's:' + k, 'e:' + k, { ...base, kind: 'life' });
  }

  /** Claim anchors: on each lifespan at the transfer year, clamped into it; the source anchor never lies after the heir's. */
  function claimAnchors(c, P) {
    const h = P.get(c.heir_polity_id), s = c.source_type === 'polity' ? P.get(c.source_id) : null;
    const ty = Number.isInteger(c.transfer_year) ? c.transfer_year : h.start;
    const hx = clamp(ty, h.start, endOf(h));
    const sx = s ? Math.min(clamp(ty, s.start, endOf(s)), hx) : hx;
    return { sx, hx };
  }

  function addClaim(G, c, from, to, dim) {
    const base = { claim: c, dim };
    G.addNode('ca:' + c.id, { ...base, kind: from.kind || 'anchor', x: from.x, y: from.y });
    G.addNode('cb:' + c.id, { ...base, kind: 'anchor', x: to.x, y: to.y });
    G.addDirectedEdgeWithKey('cg:' + c.id, 'ca:' + c.id, 'cb:' + c.id, { ...base, kind: 'claimglow' });
    G.addDirectedEdgeWithKey('c:' + c.id, 'ca:' + c.id, 'cb:' + c.id, { ...base, kind: 'claim' });
  }

  function claimPanel(c, claimsById, P) {
    const party = (id, name, type) => (type === 'polity' && P.has(id) ? `<a href="/polity/?id=${encodeURIComponent(id)}">${esc(name)}</a>` : esc(humanize(name)));
    const lines = [
      kv('from', party(c.source_id, c.source_name, c.source_type)),
      kv('to', party(c.heir_polity_id, c.heir_name, 'polity')),
      kv('year', Number.isInteger(c.transfer_year) ? esc(formatYear(c.transfer_year)) : 'not recorded'),
      kv('mode', `<span style="color:${MODE[c.transfer_mode] || 'inherit'}">${esc(MODE_WORD[c.transfer_mode] || transferModeText(c))}</span>`),
      kv('kind', esc(humanize(c.topology || '').toLowerCase())),
      kv('by', esc(humanize(c.mechanism || '').toLowerCase())),
    ];
    if (c.exclusivity) lines.push(kv('exclusivity', esc(c.exclusivity)));
    if (c.temporal_gap_years > 0) lines.push(kv('gap', `${c.temporal_gap_years} years`));
    if (c.source_temporal_status === 'ongoing') lines.push(kv('source', 'continues'));
    if (c.source_temporal_status === 'abstract') lines.push(kv('source', 'an idea, not a state'));
    for (const a of c.axes || []) lines.push(kv(humanize(a.axis).toLowerCase(), esc(a.stance || 'no stance') + (a.strength ? ` · ${esc(a.strength)} of 5` : '')));
    const rivals = (c.contested_with || []).map(id => { const o = claimsById.get(id); return o ? party(o.heir_polity_id, o.heir_name, 'polity') : esc(humanize(id)); });
    if (rivals.length) lines.push(kv('contested with (computed)', andList(rivals), 'pn'));
    if (c.contested_with_source) lines.push(kv('contests its source (computed)', 'yes', 'pn'));
    const rec = c.recognition || [];
    if (rec.length) for (const r of rec) lines.push(kv(r.degree || 'recognition', party(r.observer_id, r.observer_name, r.observer_type)));
    else lines.push(kv('recognition', 'none recorded'));
    if (c.provenance) lines.push(kv('cited', provenanceHtml(c.provenance)));
    if (c.note) lines.push(kv('note', esc(c.note), 'one'));
    return `${closeBtn}<h2>Decided claim</h2>${lines.join('')}`;
  }

  function stageSize() { const s = $('graph'); return { W: s.clientWidth || 1200, H: s.clientHeight || 700 }; }

  // ── Index: every polity on one time axis ───────────────────────────────────

  async function renderIndex() {
    let polities;
    try { polities = await cachedFetch('/api/polity'); } catch { renderLoadError(status, 'The list of polities'); return; }
    const claims = await cachedFetch('/api/claim').catch(() => null);
    const P = new Map(polities.map(p => [p.id, p]));
    const usable = (claims || []).filter(c => P.has(c.heir_polity_id) && (c.source_type !== 'polity' || P.has(c.source_id)));
    const claimsById = claimsByIdOf(claims);

    // Components of the claim graph keep each chain of claims in adjacent rows.
    const parent = new Map();
    const find = x => { while (parent.get(x) !== x) { parent.set(x, parent.get(parent.get(x))); x = parent.get(x); } return x; };
    const join = (a, b) => { for (const x of [a, b]) if (!parent.has(x)) parent.set(x, x); parent.set(find(a), find(b)); };
    for (const c of usable) join(c.heir_polity_id, c.source_type === 'polity' ? c.source_id : c.heir_polity_id);
    const comp = new Map();
    for (const id of parent.keys()) { const r = find(id); if (!comp.has(r)) comp.set(r, []); comp.get(r).push(P.get(id)); }
    const comps = [...comp.values()].map(ps => ps.sort((a, b) => a.start - b.start)).sort((a, b) => a[0].start - b[0].start);

    const GAP = 28;
    const item = (p, tier) => ({ p, tier, start: p.start, end1: endOf(p) });
    let rowBase = 0;
    const inkItems = [];
    for (const ps of comps) {
      const its = ps.map(p => item(p, 'ink'));
      const n = pack(its, Xc, GAP);
      its.forEach(i => { i.row += rowBase; });
      rowBase += n;
      inkItems.push(...its);
    }
    const inkRows = rowBase;
    const restItems = polities.filter(p => !parent.has(p.id)).sort((a, b) => a.start - b.start).map(p => item(p, 'plain'));
    const restRows = pack(restItems, Xc, GAP);
    const totalRows = inkRows + 1 + restRows;

    const { W, H } = stageSize();
    const span = Xc(NOW) - Xc(-3000);
    const rowH = clamp(span * (H / W) / totalRows, span / 500, span / 30);
    const yOf = (row, band) => -(band === 'ink' ? row : inkRows + 1 + row) * rowH;

    const G = new graphology.MultiDirectedGraph();
    const lives = [];
    for (const it of [...inkItems, ...restItems]) {
      const life = { key: it.p.id, pid: it.p.id, name: it.p.name, tier: it.tier, x0: Xc(it.start), x1: Xc(it.end1), y: yOf(it.row, it.tier) };
      addLife(G, life); lives.push(life);
    }
    const lifeOf = new Map(lives.map(l => [l.pid, l]));
    const marks = [];
    for (const c of usable) {
      const { sx, hx } = claimAnchors(c, P), h = lifeOf.get(c.heir_polity_id);
      const from = c.source_type === 'polity' ? { x: Xc(sx), y: lifeOf.get(c.source_id).y } : { x: Xc(hx), y: h.y + rowH * 0.9, kind: 'idea' };
      if (from.kind) marks.push({ x: from.x, y: from.y, name: humanize(c.source_name), claim: c.id });
      addClaim(G, c, from, { x: Xc(hx), y: h.y }, false);
    }

    const roles = new Map();
    for (const c of usable) {
      for (const [id, role] of [[c.heir_polity_id, 'heir'], [c.source_type === 'polity' ? c.source_id : null, 'source']]) {
        if (!id) continue;
        if (!roles.has(id)) roles.set(id, { heir: 0, source: 0 });
        roles.get(id)[role]++;
      }
    }

    const state = { hover: null, pinned: null, claim: null, claimLit: null, lit: null, rowH };
    const bands = [
      { y: rowH * 0.9, text: 'DECIDED CLAIMS', color: '#c9d4e8' },
      { y: yOf(0, 'plain') + rowH * 0.9, text: 'NO CLAIM DECIDED YET', color: '#7b8aa6' },
    ];
    if (!claims) bands[0].text = 'CLAIMS FAILED TO LOAD';
    let renderer;
    const panel = $('panel');
    const showPolity = id => {
      const p = P.get(id), r = roles.get(id);
      panel.innerHTML = `${closeBtn}<h2>${esc(p.name)}</h2>${kv('years', esc(spanText(p)))}`
        + (claims ? kv('decided claims', r ? [r.heir && `heir in ${r.heir}`, r.source && `source in ${r.source}`].filter(Boolean).join(', ') : 'none yet') : '')
        + openLink(id);
      panel.hidden = false;
    };
    const refresh = () => renderer.refresh();
    // Choosing a polity in a claim dims all but its two-claim reach; the panel's link opens its entry.
    const pin = pid => { state.pinned = pid; state.claim = null; state.lit = roles.has(pid) ? reach(pid, usable) : null; showPolity(pid); refresh(); };
    const unpin = () => { state.pinned = null; state.claim = null; state.lit = null; panel.hidden = true; refresh(); };
    renderer = stage({
      G, X: Xc, invX: invXc, yearLo: -3000, yearHi: NOW, lives, marks, bands, state,
      onHover: pid => { state.hover = pid; refresh(); },
      onClick: a => {
        if (a.claim) openClaim(a.claim);
        else if (a.pid) pin(a.pid);
      },
      onStage: unpin,
    });

    fillSearch(polities, p => {
      pin(p.id);
      const d = renderer.getNodeDisplayData('s:' + p.id);
      if (d) renderer.getCamera().animate({ x: d.x, y: d.y, ratio: 0.18 }, { duration: 600 });
    });
    legend([
      [TIER.plain.color, '', 'lifespan'],
      [TIER.ink.color, 'glow', 'in a claim'],
      [MODE.handover, 'glow arrow', MODE_WORD.handover],
      [MODE.seizure, 'glow arrow', MODE_WORD.seizure],
      [MODE.assertion, 'glow arrow', MODE_WORD.assertion],
    ]);
    const openClaim = c => { state.claim = c.id; state.pinned = null; state.lit = null; panel.innerHTML = claimPanel(c, claimsById, P); panel.hidden = false; refresh(); };
    keyboard([
      // Claims by transfer year, then id; a claim with no year goes last.
      ...[...usable].sort((a, b) => (a.transfer_year ?? Infinity) - (b.transfer_year ?? Infinity) || a.id.localeCompare(b.id)).map(c => ({ key: 'c:' + c.id, label: `Decided claim: ${c.source_name} to ${c.heir_name}, ${transferYearText(c)}` })),
      ...[...polities].sort((a, b) => a.start - b.start || a.name.localeCompare(b.name)).map(p => ({ key: 'p:' + p.id, label: `${p.name}, ${formatDateRange(p.start, p.end)}` })),
    ], {
      light: k => { state.hover = k?.startsWith('p:') ? k.slice(2) : null; state.claimLit = k?.startsWith('c:') ? k.slice(2) : null; refresh(); },
      open: k => { if (k.startsWith('c:')) openClaim(claimsById.get(k.slice(2))); else pin(k.slice(2)); },
      close: unpin,
    });
    $('dates').textContent = `${polities.length} lifespans`;
    say('');
    if (!claims) say('Decided claims could not be loaded; the top band is empty for that reason.');
  }

  // ── Entry: one polity, claims above, candidates below ──────────────────────

  async function renderEntry(id) {
    let polity;
    try { polity = await cachedFetch(`/api/polity/${encodeURIComponent(id)}`); } catch (err) {
      if (String(err.message).startsWith('404')) {
        document.title = 'Polity not found — Anagnosis';
        $('title').textContent = 'Polity not found';
        status.innerHTML = `No polity has the id “${esc(id)}”. <a href="/polity/">All polities</a>`;
      } else renderLoadError(status, 'This polity');
      return;
    }
    const [list, mine, all, names] = await Promise.all([
      cachedFetch('/api/polity').catch(() => [polity]),
      cachedFetch(`/api/polity/${encodeURIComponent(id)}/claims`).catch(() => null),
      cachedFetch('/api/claim').catch(() => null),
      displayNames(),
    ]);
    writeUrlState({ id: polity.id }); // drops the old `polity` alias; an `id` address is left as it was
    document.title = `${polity.name} — Anagnosis`;
    $('title').textContent = polity.name;
    $('dates').textContent = formatDateRange(polity.start, polity.end);

    const P = new Map(list.map(p => [p.id, p]));
    P.set(polity.id, polity);
    const claimsById = claimsByIdOf(all);
    const ok = c => P.has(c.heir_polity_id) && (c.source_type !== 'polity' || P.has(c.source_id));
    const own = mine ? [...mine.as_heir, ...mine.as_source].filter(ok) : [];
    const ownIds = new Set(own.map(c => c.id));
    const rivals = [];
    for (const c of own) for (const rid of c.contested_with || []) {
      const r = claimsById.get(rid);
      if (r && !ownIds.has(rid) && !rivals.includes(r) && ok(r)) rivals.push(r);
    }
    const shown = [...own, ...rivals];

    // Ink band: every polity in a shown claim, and each non-polity source as a point.
    const inkIds = new Set();
    for (const c of shown) { inkIds.add(c.heir_polity_id); if (c.source_type === 'polity') inkIds.add(c.source_id); }
    inkIds.delete(polity.id);
    const ideas = shown.filter(c => c.source_type !== 'polity');
    const inkItems = [...inkIds].map(pid => ({ p: P.get(pid), tier: 'ink', start: P.get(pid).start, end1: endOf(P.get(pid)) }))
      .concat(ideas.map(c => { const { hx } = claimAnchors(c, P); return { idea: c, tier: 'ink', start: hx, end1: hx }; }))
      .sort((a, b) => a.start - b.start);

    // Pencil band: computed candidates, earlier and later merged; the generator's from/to is ordering, not flow.
    const candMap = new Map();
    for (const e of [...(polity.predecessors || []), ...(polity.successors || [])]) {
      if (e.id === polity.id || inkIds.has(e.id) || !P.has(e.id)) continue;
      if (!candMap.has(e.id)) candMap.set(e.id, []);
      candMap.get(e.id).push(e);
    }
    // Count every candidate the API lists; ones already in a claim are drawn only in the claims band.
    const candCount = new Set([...(polity.predecessors || []), ...(polity.successors || [])].map(e => e.id).filter(x => x !== polity.id)).size;
    const candEdgeOf = new Map();
    for (const e of [...(polity.predecessors || []), ...(polity.successors || [])]) if (!candEdgeOf.has(e.id)) candEdgeOf.set(e.id, e);
    const candItems = [...candMap.keys()].map(pid => ({ p: P.get(pid), tier: 'cand', start: P.get(pid).start, end1: endOf(P.get(pid)) }))
      .sort((a, b) => a.start - b.start || a.p.name.localeCompare(b.p.name));

    const all3 = [polity, ...inkItems.filter(i => i.p).map(i => i.p), ...candItems.map(i => i.p)];
    const lo = Math.min(...all3.map(p => p.start), ...inkItems.map(i => i.start));
    const hi = Math.max(...all3.map(endOf));
    const span = Math.max(hi - lo, 20);
    const X = y => y, invX = x => x;
    const gap = span / 14;
    const inkRows = pack(inkItems, X, gap), candRows = pack(candItems, X, gap);
    const panel = $('panel');
    const facts = () => {
      const named = (map, v) => esc(map.get(v) || humanize(v));
      const lines = [kv('years', esc(spanText(polity)))];
      if (polity.ruling_ethnicity) lines.push(kv('ruling people', named(names.ethnicity, polity.ruling_ethnicity)));
      if (polity.cultural_language) lines.push(kv('language', named(names.language, polity.cultural_language)));
      if (polity.ideology?.religion) lines.push(kv('religion', named(names.religion, polity.ideology.religion)));
      if (polity.ideology?.government) lines.push(kv('government', named(names.government, polity.ideology.government)));
      const terr = [...(polity.territories || [])].sort();
      lines.push(kv('territories', terr.length ? terr.map(t => `<a href="/territory/?id=${encodeURIComponent(t)}">${esc(placeName(t))}</a>`).join(', ') : 'none curated'));
      if (polity.policies?.length) lines.push(kv('policies', polity.policies.map(p => esc(humanize(p))).join(', ')));
      if (polity.figures?.length) lines.push(kv('figures', polity.figures.map(f => esc(f.name || humanize(f.id)) + (f.years ? ` (${esc(String(f.years).split('/').map(v => (/^-?\d+$/.test(v) ? yearText(+v) : !v || v === 'null' ? 'present' : v)).join('–'))})` : '')).join(', ')));
      for (const t of mine?.termini || []) lines.push(kv(`${humanize(t.axis).toLowerCase()} ended`, esc(yearText(t.year))));
      lines.push(kv('decided claims', mine ? String(own.length) : 'failed to load'));
      lines.push(kv('candidates (computed)', String(candCount), 'pn'));
      if (polity.note) lines.push(kv('note', esc(polity.note), 'one'));
      return `${closeBtn}<h2>${esc(polity.name)}</h2>${lines.join('')}`
        + `<a class="go" href="${esc(urlWithState('/graph.html?evidence=chosen', ['id', 'year']))}">On the graph →</a> `
        + `<a class="go" href="${esc(urlWithState('/strata/', ['id', 'year']))}">On strata →</a>`;
    };
    const showFacts = () => { panel.innerHTML = facts(); panel.hidden = false; };
    showFacts();
    const leg = [[TIER.focus.color, 'glow', 'this polity'], [TIER.ink.color, 'glow', 'in a claim']];
    const modes = new Set(shown.map(c => c.transfer_mode));
    for (const m of Object.keys(MODE)) if (modes.has(m)) leg.push([MODE[m], 'glow arrow', MODE_WORD[m]]);
    if (candItems.length) leg.push([TIER.cand.color, 'thin', 'computed candidate']);
    legend(leg);

    const { W, H } = stageSize();
    const rows = inkRows + candRows + 3;
    let rowH = clamp(span * (H / W) / rows, span / 400, span / 10);
    // Rows above this polity's bar up to the claims band's name; rows below it, all of them and the ones that must show.
    const above = Math.max(inkRows, 1) + 1.5, below = candRows + 0.9, must = Math.min(candRows, 2) + 0.9, NAME = 12;
    if (W <= WIDE) {
      // Rows tall enough for their names, filling the room beside or above the panel; candidate rows past it run on under the panel.
      const R = room(), fit = n => (R.h - NAME) / n;
      rowH = Math.min(Math.max(16, fit(above + below)), fit(above + must), R.w / 10) * span / R.w;
    }
    const yInk = r => (r + 1.6) * rowH, yCand = r => -(r + 1.6) * rowH;

    const G = new graphology.MultiDirectedGraph();
    const lives = [];
    const focus = { key: polity.id, pid: polity.id, name: polity.name, tier: 'focus', x0: polity.start, x1: endOf(polity), y: 0 };
    addLife(G, focus); lives.push(focus);
    const lifeOf = new Map([[polity.id, focus]]);
    const marks = [];
    for (const it of inkItems) {
      if (it.idea) continue;
      const l = { key: it.p.id, pid: it.p.id, name: it.p.name, tier: 'ink', x0: it.start, x1: it.end1, y: yInk(it.row) };
      addLife(G, l); lives.push(l); lifeOf.set(l.pid, l);
    }
    for (const c of shown) {
      const { sx, hx } = claimAnchors(c, P), h = lifeOf.get(c.heir_polity_id);
      let from;
      if (c.source_type === 'polity') from = { x: sx, y: lifeOf.get(c.source_id).y };
      else { const it = inkItems.find(i => i.idea === c); from = { x: hx, y: yInk(it.row), kind: 'idea' }; marks.push({ x: hx, y: from.y, name: humanize(c.source_name), claim: c.id }); }
      addClaim(G, c, from, { x: hx, y: h.y }, !ownIds.has(c.id));
    }
    for (const it of candItems) {
      const p = it.p, l = { key: p.id, pid: p.id, name: p.name, tier: 'cand', x0: it.start, x1: it.end1, y: yCand(it.row) };
      addLife(G, l); lives.push(l);
      // A faint undirected thread: inside the shared years if any, else across the gap between the two lifespans.
      const o0 = Math.max(polity.start, p.start), o1 = Math.min(endOf(polity), endOf(p));
      let ax, bx;
      if (o0 <= o1) ax = bx = (o0 + o1) / 2;
      else if (p.start > endOf(polity)) { ax = endOf(polity); bx = p.start; } else { ax = polity.start; bx = endOf(p); }
      G.addNode('ka:' + p.id, { kind: 'pt', x: ax, y: 0 });
      G.addNode('kb:' + p.id, { kind: 'pt', x: bx, y: l.y });
      G.addDirectedEdgeWithKey('k:' + p.id, 'ka:' + p.id, 'kb:' + p.id, { kind: 'link', pid: p.id });
    }

    const bands = [
      { y: yInk(inkRows ? inkRows - 1 : 0) + rowH * 0.9, text: !mine ? 'CLAIMS FAILED TO LOAD' : inkItems.length ? 'DECIDED CLAIMS' : 'NO CLAIM DECIDED YET', color: '#c9d4e8' },
      // Named for the pencil rows drawn here; a candidate already in a claim is drawn only in the claims band.
      { y: -rowH * 0.7, text: candItems.length ? 'COMPUTED CANDIDATES' : candCount ? '' : 'NO COMPUTED CANDIDATE', color: '#7b8aa6' },
    ];

    const candPanel = pid => {
      const p = P.get(pid), e = candEdgeOf.get(pid);
      const same = [e.same_ethnicity && 'ruling people', e.same_language && 'language', e.same_religion && 'religion'].filter(Boolean);
      return `${closeBtn}<h2 class="pencil-h">Computed candidate</h2><h2>${esc(p.name)}</h2>${kv('years', esc(spanText(p)))}`
        + kv('class', esc(String(e.relation || 'unclassified').replace(/_/g, ' ')), 'pn')
        + kv('shared land', e.shared_territories?.length ? e.shared_territories.map(t => esc(placeName(t))).join(', ') : 'none listed', 'pn')
        + kv('same', same.length ? same.join(', ') : 'none', 'pn')
        + openLink(pid);
    };
    const inkPanel = pid => { const p = P.get(pid); return `${closeBtn}<h2>${esc(p.name)}</h2>${kv('years', esc(spanText(p)))}${openLink(pid)}`; };

    const state = { hover: null, pinned: null, claim: null, claimLit: null, lit: null, rowH };
    let renderer;
    const refresh = () => renderer.refresh();
    renderer = stage({
      G, X, invX, yearLo: -3000, yearHi: NOW, lives, marks, bands, state,
      onHover: pid => { state.hover = pid; refresh(); },
      onClick: a => {
        if (a.claim) { state.claim = a.claim.id; state.pinned = null; state.lit = null; panel.innerHTML = claimPanel(a.claim, claimsById, P); }
        else if (a.pid === polity.id) { state.pinned = null; state.claim = null; state.lit = null; showFacts(); }
        else if (a.pid) { pick(a.pid); return; }
        panel.hidden = false; refresh();
      },
      onStage: () => { state.pinned = null; state.claim = null; state.lit = null; showFacts(); refresh(); },
    });
    // The view on load and after Fit. Wide: the whole drawing, moved clear of the facts panel. Narrow: every year, this
    // polity's bar and its claims inside the free room, then as many candidate rows as follow.
    const pw = panel.getBoundingClientRect().width + 24, NEUTRAL = { x: 0.5, y: 0.5, ratio: 1, angle: 0 };
    renderer.home = () => {
      const { W: gw, H: gh } = stageSize();
      if (gw > WIDE) { const r = gw / (gw - pw); return { x: 0.5 + (r - 1) / 2, y: 0.5, ratio: r, angle: 0 }; }
      const R = room(), at = (x, row) => renderer.graphToViewport({ x, y: row * rowH }, { cameraState: NEUTRAL });
      const a = at(lo, above), b = at(lo + span, -below);
      const ratio = Math.max((b.x - a.x) / R.w, (at(lo, -must).y - a.y) / (R.h - NAME));
      const spare = Math.max(0, R.h - NAME - (b.y - a.y) / ratio) / 2;
      const t = renderer.viewportToFramedGraph({ x: a.x - ratio * (R.x - gw / 2), y: a.y - ratio * (R.y + NAME + spare - gh / 2) }, { cameraState: NEUTRAL });
      return { x: t.x, y: t.y, ratio, angle: 0 };
    };
    const cam = renderer.getCamera();
    // Set again once the fonts have settled the panel's height, unless the reader has already picked, closed or moved anything.
    let acted = false;
    for (const t of ['pointerdown', 'click', 'keydown', 'wheel']) addEventListener(t, e => { if (e.key !== 'Tab') acted = true; }, { capture: true, passive: true });
    const settle = () => { if (!acted) cam.setState(renderer.home()); };
    requestAnimationFrame(settle);
    document.fonts?.addEventListener('loadingdone', settle);

    fillSearch(list, p => { location.href = `/polity/?id=${encodeURIComponent(p.id)}`; });
    // A claim partner dims all but its two-claim reach over every decided claim (some of which are not drawn here);
    // this polity's own bar always stays lit, and the pencil band stays dim so ink and pencil never mix. Picking a candidate dims nothing; it is only highlighted.
    const reachable = (all || shown).filter(ok);
    const lightPartner = pid => { const r = reach(pid, reachable); for (const c of candMap.keys()) r.pids.delete(c); r.pids.add(polity.id); return r; };
    const pick = pid => { state.pinned = pid; state.claim = null; state.lit = inkIds.has(pid) ? lightPartner(pid) : null; panel.innerHTML = candMap.has(pid) ? candPanel(pid) : inkPanel(pid); panel.hidden = false; refresh(); };
    keyboard([
      { key: 'f:', label: `${polity.name}, ${formatDateRange(polity.start, polity.end)}` },
      ...shown.map(c => ({ key: 'c:' + c.id, label: `Decided claim: ${c.source_name} to ${c.heir_name}, ${transferYearText(c)}` })),
      ...inkItems.filter(i => i.p).map(i => ({ key: 'p:' + i.p.id, label: `In a claim: ${i.p.name}` })),
      ...candItems.map(i => ({ key: 'p:' + i.p.id, label: `Computed candidate: ${i.p.name}`, pencil: true })),
    ], {
      light: k => { state.hover = k === 'f:' ? polity.id : k?.startsWith('p:') ? k.slice(2) : null; state.claimLit = k?.startsWith('c:') ? k.slice(2) : null; refresh(); },
      open: k => {
        if (k === 'f:') { state.pinned = null; state.claim = null; state.lit = null; showFacts(); refresh(); }
        else if (k.startsWith('c:')) { const c = shown.find(x => x.id === k.slice(2)); state.claim = c.id; state.pinned = null; state.lit = null; panel.innerHTML = claimPanel(c, claimsById, P); panel.hidden = false; refresh(); }
        else pick(k.slice(2));
      },
      // Closing a claim or neighbour returns to this polity's facts; closing the facts hides the panel.
      close: () => { if (state.pinned || state.claim) { state.pinned = null; state.claim = null; state.lit = null; showFacts(); } else panel.hidden = true; refresh(); },
    });
    say('');
  }

  /** Display names for ids. A failed lookup falls back to the readable id. */
  async function displayNames() {
    const table = async url => { try { return new Map((await cachedFetch(url)).map(n => [n.id, n.name])); } catch { return new Map(); } };
    const [ethnicity, language, religion, government] = await Promise.all([
      table('/api/taxonomy/ethnicity'), table('/api/taxonomy/language'), table('/api/taxonomy/religion'), table('/api/government'),
    ]);
    return { ethnicity, language, religion, government };
  }

  const run = () => (polityId ? renderEntry(polityId) : renderIndex()).catch(err => { console.error(err); renderLoadError(status, 'This page'); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
