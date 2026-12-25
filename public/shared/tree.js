/**
 * The taxonomy pages (/ethnicity/, /language/, /religion/) share this radial tree, drawn with sigma 4 + graphology.
 * Families sit on the inner ring and each branch sits one ring further out, along the `parent` links the taxonomy
 * records; nothing else is drawn, and no two polities are ever linked. A dot's size counts the polities recorded
 * against that name alone; the glow behind it counts those under it as well. Counts are counts, never a rank.
 * Reads from /api/taxonomy/:type only id, name, parent, description and founded (api.md 2.6), plus /api/polity.
 * ?id=<node id> opens that node's panel; it is read and written through readUrlState/writeUrlState (presentation.md rule 7).
 */
/** Names arrive in display case; this title-cases only a name with no lowercase letter, and none has one today. */
function readableName(name) {
  if (/\p{Ll}/u.test(name)) return name;
  return name.toLowerCase().replace(/(^|[\s\-/])(\p{L})/gu, (_, gap, letter) => gap + letter.toUpperCase());
}

async function renderTaxonomyPage(config) {
  'use strict';
  const page = document.getElementById('page');
  page.innerHTML = `
    <div class="bar">
      <h1>${esc(config.heading)}</h1>
      <span class="count" id="count"></span>
      <input type="search" id="find" list="names" placeholder="Find a name" autocomplete="off" aria-label="Find a name" />
      <datalist id="names"></datalist>
    </div>
    <section class="stage" id="stage" aria-label="${esc(config.heading)} tree">
      <canvas id="glow" aria-hidden="true"></canvas>
      <div id="graph"></div>
      <svg id="overlay" aria-hidden="true"></svg>
      <p class="status" id="status" role="status">Loading…</p>
      <nav class="reading" id="reading" aria-label="Every name in the tree"></nav>
      <div class="legend" id="legend"></div>
      <div class="zoom" id="zoom" role="group" aria-label="Zoom">
        <button type="button" id="zoom-in" aria-label="Zoom in">+</button>
        <button type="button" id="zoom-out" aria-label="Zoom out">−</button>
        <button type="button" id="zoom-fit">Fit</button>
        <button type="button" id="png" title="Save this view as PNG: tree, names, glow and key; not the panel">PNG</button>
      </div>
      <aside class="panel" id="panel" aria-label="Selected name" hidden></aside>
    </section>`;

  const $ = id => document.getElementById(id);
  const status = $('status'), panel = $('panel');
  const say = text => { status.textContent = text; status.hidden = !text; };

  let taxonomy, polities;
  try {
    [taxonomy, polities] = await Promise.all([cachedFetch(`/api/taxonomy/${config.type}`), cachedFetch('/api/polity')]);
  } catch {
    renderLoadError(status, config.what);
    return;
  }

  // ── The tree, as the taxonomy records it ──
  const nodes = new Map(taxonomy.map(n => [n.id, { ...n, name: readableName(n.name), children: [], direct: [], below: [], depth: 0 }]));
  const roots = [];
  for (const node of nodes.values()) {
    if (node.parent && nodes.has(node.parent)) nodes.get(node.parent).children.push(node);
    else roots.push(node);
  }
  const byName = (a, b) => a.name.localeCompare(b.name);
  roots.sort(byName);
  nodes.forEach(n => n.children.sort(byName));
  for (const p of polities) nodes.get(config.polityValue(p))?.direct.push(p);
  const byStart = (a, b) => (a.start ?? 0) - (b.start ?? 0);
  const order = [];
  const walk = (node, depth) => {
    node.depth = depth;
    order.push(node);
    node.children.forEach(c => walk(c, depth + 1));
    node.below = node.children.flatMap(c => [...c.direct, ...c.below]).sort(byStart);
    node.direct.sort(byStart);
  };
  roots.forEach(r => walk(r, 0));
  const total = n => n.direct.length + n.below.length;
  const parentOf = n => (n.parent ? nodes.get(n.parent) : null);

  // ── Radial layout: every leaf gets one slot round the circle, a gap separates families, a branch sits over its leaves ──
  let slot = 0;
  const place = node => {
    if (!node.children.length) { node.slot = slot++; return; }
    node.children.forEach(place);
    node.slot = (node.children[0].slot + node.children[node.children.length - 1].slot) / 2;
  };
  roots.forEach(r => { place(r); slot += 1.5; });
  const RING = [1.6, 3, 4.4, 5.8, 7.2, 8.6];
  for (const n of nodes.values()) {
    n.angle = (2 * Math.PI * n.slot) / slot - Math.PI / 2;
    const r = RING[Math.min(n.depth, RING.length - 1)];
    n.x = r * Math.cos(n.angle);
    n.y = -r * Math.sin(n.angle);
  }

  const HELD = '#8fd3ff', EMPTY = '#56647e', LINE = '#33445f', LINE_ON = '#cdeeff';
  const coreSize = n => (n.direct.length ? 2.5 + 1.1 * Math.sqrt(n.direct.length) : 1.8);
  const glowSize = n => (total(n) ? (2.5 + 1.1 * Math.sqrt(total(n))) * 2.8 : 0);

  const G = new graphology.UndirectedGraph();
  for (const n of nodes.values()) G.addNode(n.id, { x: n.x, y: n.y });
  for (const n of nodes.values()) if (parentOf(n)) G.addEdge(n.parent, n.id);

  const state = { hover: null, pinned: null };
  const active = () => state.hover || state.pinned;
  let lineage = null;
  /** The active name, the names it is part of, and the names under it. */
  function lineageOf(id) {
    if (!id) return null;
    const set = new Set();
    for (let up = nodes.get(id); up; up = parentOf(up)) set.add(up.id);
    const down = n => n.children.forEach(c => { set.add(c.id); down(c); });
    down(nodes.get(id));
    return set;
  }

  function nodeStyle(id) {
    const n = nodes.get(id), on = id === active(), dim = lineage && !lineage.has(id);
    return { x: n.x, y: n.y, size: coreSize(n) + (on ? 1.5 : 0), color: on ? '#ffffff' : n.direct.length ? HELD : EMPTY,
      opacity: dim ? 0.22 : 1, zIndex: on ? 3 : n.direct.length ? 2 : 1 };
  }
  function edgeStyle(e) {
    const [a, b] = G.extremities(e);
    if (!lineage) return { color: LINE, size: 0.8, opacity: 0.75, zIndex: 0 };
    const on = lineage.has(a) && lineage.has(b);
    return { color: on ? LINE_ON : LINE, size: on ? 1.4 : 0.8, opacity: on ? 0.85 : 0.18, zIndex: on ? 1 : 0 };
  }

  const renderer = new Sigma(G, $('graph'), {
    styles: {
      nodes: { x: { attribute: 'x' }, y: { attribute: 'y' }, size: { attribute: 'size', defaultValue: 2 }, color: { attribute: 'color' }, opacity: { attribute: 'opacity', defaultValue: 1 }, zIndex: { attribute: 'zIndex', defaultValue: 0 }, labelVisibility: 'hidden' },
      edges: { size: { attribute: 'size', defaultValue: 1 }, color: { attribute: 'color' }, opacity: { attribute: 'opacity', defaultValue: 1 }, zIndex: { attribute: 'zIndex', defaultValue: 0 } },
    },
    settings: { hideEdgesOnMove: false, renderLabels: false, stagePadding: 30, itemSizesReference: 'screen', minCameraRatio: 0.02, maxCameraRatio: 2,
      // Dots grow a little on zoom-in, so dense leaves part without the large ones swamping the view.
      zoomToSizeRatioFunction: r => Math.pow(r, 0.25) },
    nodeReducer: id => nodeStyle(id),
    edgeReducer: e => edgeStyle(e),
  });
  const cam = renderer.getCamera();

  // ── Glow and labels: drawn after every render, in the next frame ──
  const FONT = "'Alegreya Sans', system-ui, sans-serif";
  const glow = $('glow'), over = $('overlay');
  const mctx = document.createElement('canvas').getContext('2d');
  const widths = new Map();
  const tw = (t, size, weight) => {
    const k = `${weight}|${size}|${t}`;
    if (!widths.has(k)) { mctx.font = `${weight} ${size}px ${FONT}`; widths.set(k, mctx.measureText(t).width); }
    return widths.get(k);
  };
  const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  const vp = n => renderer.graphToViewport({ x: n.x, y: n.y });
  const shown = n => renderer.scaleSize(nodeStyle(n.id).size);

  function drawGlow() {
    const W = glow.clientWidth, H = glow.clientHeight, dpr = devicePixelRatio || 1;
    if (glow.width !== Math.round(W * dpr) || glow.height !== Math.round(H * dpr)) { glow.width = Math.round(W * dpr); glow.height = Math.round(H * dpr); }
    const ctx = glow.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    for (const n of nodes.values()) {
      if (!total(n)) continue;
      const p = vp(n), r = renderer.scaleSize(glowSize(n));
      if (p.x < -r || p.y < -r || p.x > W + r || p.y > H + r) continue;
      const dim = lineage && !lineage.has(n.id), on = n.id === active();
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
      const a = dim ? 0.04 : on ? 0.4 : 0.2;
      g.addColorStop(0, `rgba(143,211,255,${a})`);
      g.addColorStop(1, 'rgba(143,211,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, 2 * Math.PI);
      ctx.fill();
    }
  }

  /** Screen boxes labels must stay clear of: legend, panel, zoom buttons, status and the keyboard list. */
  function occluders() {
    const base = over.getBoundingClientRect();
    return ['legend', 'panel', 'zoom', 'status', 'reading'].map($).filter(e => !e.hidden && e.offsetParent && e.textContent.trim())
      .map(e => { const r = e.getBoundingClientRect(); return { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height }; })
      .filter(r => r.w > 2 && r.h > 2);
  }

  function drawLabels() {
    const W = over.clientWidth, H = over.clientHeight;
    over.innerHTML = '';
    const act = active();
    const onScreen = [...nodes.values()].map(n => ({ n, p: vp(n) })).filter(({ p }) => p.x > -60 && p.x < W + 60 && p.y > -20 && p.y < H + 20);
    const placed = occluders();
    // Dimmed dots do not block names: only the lit lineage is labelled then, and it may sit over the faded rest.
    for (const { n, p } of onScreen) {
      if (lineage && !lineage.has(n.id)) continue;
      const r = shown(n) + 1; placed.push({ x: p.x - r, y: p.y - r, w: 2 * r, h: 2 * r });
    }
    const rank = n => (n.id === act ? 4e9 : 0) + (lineage?.has(n.id) ? 2e9 : 0) + (n.depth === 0 ? 1e9 : 0) + total(n) * 1e3 - n.depth;
    onScreen.sort((a, b) => rank(b.n) - rank(a.n));
    for (const { n, p } of onScreen) {
      if (lineage && !lineage.has(n.id)) continue;
      const on = n.id === act, root = n.depth === 0;
      const size = on ? 14 : root ? 13 : 12, weight = on || root ? 500 : 400, w = tw(n.name, size, weight), r = shown(n);
      const right = Math.cos(n.angle) >= 0;
      const side = right ? { x: p.x + r + 4, y: p.y - size / 2 - 1 } : { x: p.x - r - 4 - w, y: p.y - size / 2 - 1 };
      const other = right ? { x: p.x - r - 4 - w, y: p.y - size / 2 - 1 } : { x: p.x + r + 4, y: p.y - size / 2 - 1 };
      const tries = [side, other, { x: p.x - w / 2, y: p.y - r - size - 3 }, { x: p.x - w / 2, y: p.y + r + 2 }];
      const inView = b => b.x >= 2 && b.x + b.w <= W - 2 && b.y >= 0 && b.y + b.h <= H;
      const boxes = tries.map(b => ({ ...b, w, h: size + 2 }));
      let box = boxes.find(b => inView(b) && !placed.some(o => hit(o, b)));
      // The pinned name is always labelled: with no free spot it takes its first in-view spot, else its first spot held inside the view.
      if (!box && n.id === state.pinned) {
        const b0 = boxes.find(inView) || boxes[0];
        box = { ...b0, x: Math.max(2, Math.min(b0.x, W - 2 - w)), y: Math.max(0, Math.min(b0.y, H - b0.h)) };
      }
      if (!box) continue;
      placed.push(box);
      const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      const attrs = { x: box.x, y: box.y + size - 1, 'font-size': size, 'font-weight': weight, 'font-family': FONT,
        fill: on ? '#ffffff' : lineage ? '#dfe6f3' : root ? '#d6e2f5' : n.direct.length ? '#b4c0d6' : '#7d8aa3',
        stroke: 'rgba(7,10,16,.9)', 'stroke-width': 3, 'paint-order': 'stroke' };
      for (const k in attrs) t.setAttribute(k, attrs[k]);
      t.textContent = n.name;
      over.appendChild(t);
    }
  }

  let queued = false;
  const overlay = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; drawGlow(); drawLabels(); });
  };
  renderer.on('afterRender', overlay);
  addEventListener('resize', overlay);
  document.fonts?.ready.then(overlay);

  // ── Panel: key: value lines for the name in hand ──
  const kv = (k, v) => `<p class="kv"><b>${esc(k)}:</b> ${v}</p>`;
  const plural = n => `${n} ${n === 1 ? 'polity' : 'polities'}`;
  const links = list => list.map(p => `<a href="/polity/?id=${encodeURIComponent(p.id)}">${esc(p.name)}</a>`).join(', ');
  // Hover repaints call this too; rewrite only when the pinned name changes, so focus on Close survives.
  let painted = '';
  function paintPanel() {
    const id = state.pinned;
    if (!id) { panel.hidden = true; if (painted) panel.innerHTML = painted = ''; return; }
    if (id === painted) return;
    painted = id;
    const n = nodes.get(id), up = parentOf(n);
    // founded is free text in the data today; only a whole number is a year.
    const founded = n.founded == null ? '' : String(n.founded).trim();
    panel.innerHTML = `<p class="close"><button type="button" data-close aria-label="Close">×</button></p>`
      + `<h2>${esc(n.name)}</h2>`
      + (up ? kv('part of', `<button type="button" class="go" data-go="${esc(up.id)}">${esc(up.name)}</button>`) : '')
      + (n.children.length ? kv(config.subName, String(n.children.length)) : '')
      + kv(typeof config.directKey === 'function' ? config.directKey(n) : config.directKey, n.direct.length ? `${plural(n.direct.length)}: ${links(n.direct)}` : 'none recorded')
      + (n.children.length ? kv(`in its ${config.subName}`, n.below.length ? plural(n.below.length) : 'none recorded') : '')
      + (founded ? kv('founded', esc(/^-?\d+$/.test(founded) ? formatYear(Number(founded)) : founded)) : '')
      + (n.description ? kv('note', esc(n.description)) : '');
    panel.hidden = false;
    panel.scrollTop = 0;
    dock();
  }
  /** On phone the panel docks just above the legend and the zoom buttons, so the key stays readable. */
  const PHONE = matchMedia('(max-width: 40rem)');
  function dock() {
    if (!PHONE.matches || panel.hidden) { panel.style.bottom = ''; return; }
    const tops = ['legend', 'zoom'].map($).filter(n => n.offsetParent && (n.childElementCount || n.textContent.trim())).map(n => n.getBoundingClientRect().top);
    if (!tops.length) { panel.style.bottom = ''; return; }
    panel.style.bottom = `${Math.round(panel.offsetParent.getBoundingClientRect().bottom - Math.min(...tops) + 6)}px`;
  }
  addEventListener('resize', dock);

  function refresh() {
    lineage = lineageOf(active());
    renderer.refresh();
    paintPanel();
  }

  function pin(id, { focus = false, fly = false } = {}) {
    state.pinned = id;
    state.hover = null;
    paintLegend();
    writeUrlState({ id });
    refresh();
    if (id && fly) {
      const d = renderer.getNodeDisplayData(id);
      if (d) cam.animate({ x: d.x, y: d.y, ratio: Math.min(cam.getState().ratio, 0.35) }, { duration: 500 });
    }
    if (id && focus) panel.querySelector('[data-close]')?.focus();
  }
  function unpin() {
    const was = state.pinned, fromPanel = panel.contains(document.activeElement);
    pin(null);
    if (fromPanel && was) reading.querySelector(`[data-id="${CSS.escape(was)}"]`)?.focus();
  }

  const graphEl = $('graph');
  renderer.on('enterNode', ({ node }) => { graphEl.style.cursor = 'pointer'; state.hover = node; refresh(); });
  renderer.on('leaveNode', () => { graphEl.style.cursor = ''; state.hover = null; refresh(); });
  renderer.on('clickNode', ({ node }) => pin(state.pinned === node ? null : node));
  renderer.on('clickStage', () => pin(null));
  panel.addEventListener('click', e => {
    const go = e.target.closest('[data-go]');
    if (go) pin(go.dataset.go, { focus: true, fly: true });
    else if (e.target.closest('[data-close]')) unpin();
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && state.pinned) unpin(); });

  $('zoom-in').addEventListener('click', () => cam.zoomIn({ duration: 300 }));
  $('zoom-out').addEventListener('click', () => cam.zoomOut({ duration: 300 }));
  $('zoom-fit').addEventListener('click', () => cam.reset({ duration: 400 }));
  // api.md 2.11: the image holds sigma's dots and lines, the glow canvas and the names; the key repeats the HTML legend below them.
  // With a name pinned, 'pinned' and 'dimmed' replace 'more polities' on screen and in the image: 5 items unpinned, 6 pinned.
  const legendRows = () => [['dot dim', 'no polity', { label: 'no polity', color: '#56647e', kind: 'dot', size: 2 }],
    ['dot', 'polities here', { label: 'polities here', color: '#8fd3ff', kind: 'dot' }],
    ...(state.pinned
      ? [['dot pin', 'pinned', { label: 'pinned', color: '#ffffff', kind: 'dot' }], ['dot faint', 'dimmed', { label: 'dimmed', color: '#8fd3ff', kind: 'dim' }]]
      : [['dot big', 'more polities', { label: 'more polities', color: '#8fd3ff', kind: 'dot', size: 7 }]]),
    ['glow', `here + ${config.subName}`, { label: 'here + ' + config.subName, color: 'rgba(143,211,255,.45)', kind: 'dot', size: 7, glow: true }],
    ['line', 'part of', { label: 'part of', color: '#33445f', kind: 'line', size: 2 }]];
  function paintLegend() {
    $('legend').innerHTML = legendRows().map(([cls, word]) => `<div><i class="${cls}"></i>${esc(word)}</div>`).join('');
  }
  $('png').addEventListener('click', () => SigmaExport.downloadPng(renderer, { fileName: config.type, layers: ['#glow', '#overlay'], background: 'stage', key: legendRows().map(r => r[2]) }));

  const sorted = [...nodes.values()].sort(byName);
  $('names').innerHTML = sorted.map(n => `<option value="${esc(n.name)}"></option>`).join('');
  $('find').addEventListener('change', e => {
    const q = e.target.value.trim().toLowerCase();
    if (!q) return;
    const n = sorted.find(x => x.name.toLowerCase() === q) || sorted.find(x => x.name.toLowerCase().includes(q));
    if (n) { say(''); pin(n.id, { fly: true }); } else say(`No name contains “${e.target.value.trim()}”.`);
  });

  // Keyboard reach: every name in tree order; focus lights it, Enter opens its panel.
  // One tab stop (roving tabindex); ArrowUp/ArrowDown, Home and End move within it.
  const reading = $('reading');
  reading.innerHTML = `<ul>${order.map((n, i) => `<li><button type="button" data-id="${esc(n.id)}" tabindex="${i ? -1 : 0}" style="padding-left:${0.4 + n.depth * 0.9}rem">${esc(n.name)}, ${plural(n.direct.length)}</button></li>`).join('')}</ul>`;
  reading.addEventListener('focusin', e => {
    const id = e.target.dataset?.id;
    if (!id) return;
    for (const b of reading.querySelectorAll('[data-id]')) b.tabIndex = b === e.target ? 0 : -1;
    state.hover = id; refresh();
  });
  reading.addEventListener('keydown', e => {
    const list = [...reading.querySelectorAll('[data-id]')], i = list.indexOf(document.activeElement);
    if (i < 0) return;
    const to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: list.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    list[Math.max(0, Math.min(to, list.length - 1))].focus();
  });
  reading.addEventListener('focusout', () => setTimeout(() => { if (!reading.contains(document.activeElement) && state.hover) { state.hover = null; refresh(); } }));
  reading.addEventListener('click', e => { const id = e.target.closest('[data-id]')?.dataset.id; if (id) pin(id, { focus: true }); });
  // The open list stops above the legend, so the key stays readable.
  reading.addEventListener('focusin', e => {
    if (reading.contains(e.relatedTarget)) return;
    const lg = document.getElementById('legend'); reading.style.maxHeight = '';
    if (!lg?.offsetParent || !lg.childElementCount) return;
    const L = lg.getBoundingClientRect(), R = reading.getBoundingClientRect();
    if (L.left < R.right && L.right > R.left && L.top < R.bottom) reading.style.maxHeight = `${Math.max(96, Math.floor(L.top - R.top - 6))}px`;
  });

  $('count').textContent = `${nodes.size} names`;
  paintLegend();
  say('');

  const asked = readUrlState().id;
  if (asked && nodes.has(asked)) pin(asked, { fly: true });
  else if (asked) say(`No name has the id “${asked}”.`);
  overlay();
}
