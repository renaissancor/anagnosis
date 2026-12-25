/**
 * /history/: one history panel drawn as a dark lane chart.
 * Lanes are the panel's columns; rows run downward in the panel's own order, grouped into its eras.
 * Rows carry no years, so the vertical axis is ordinal: a taller box means more panel rows, not a longer span.
 * Each box is one panel entry, placed exactly where the panel puts it (span, rowspan, stack, split).
 * The panel list comes from /api/panel, and ?panel=<region>/<name> names the one shown: read with readUrlState(),
 * written with history.pushState so Back and Forward step through panels; other query keys are kept (history.md rule 3).
 * A box is a polity entry only when its polity id has an entry in /api/polity (api.md 2.9).
 * Reads only /api/* routes.
 */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const DEFAULT_PANEL = 'east_asia/china';
  // Readable group names where the panel folder name would not read well.
  const GROUP_OF_REGION = { central_asia: 'Central Asia & Persia', persia_central_asia: 'Central Asia & Persia' };
  const GROUP_OF_PANEL = { 'middle_east/morocco': 'North Africa' };

  // People and label colours come from the galaxy palette in reading-room.css (presentation.md rule 5).
  const css = name => getComputedStyle(document.body).getPropertyValue(name).trim();
  const KIND = {
    entry:  { stroke: '#8fd3ff', fill: 'rgba(143,211,255,.18)', text: '#eef8ff', glow: true },
    people: { stroke: css('--people'), fill: css('--people-fill'), text: css('--people-text'), glow: false },
    label:  { stroke: 'none', fill: css('--label-faint-fill'), text: css('--label-faint'), glow: false },
  };
  const FONT = "'Alegreya Sans', system-ui, sans-serif";
  const NS = 'http://www.w3.org/2000/svg';

  const svg = $('plot'), status = $('status'), panelBox = $('panel'), picker = $('panel-picker'), notesBtn = $('notes-toggle');
  const say = text => { status.textContent = text; status.hidden = !text; };
  const closeBtn = '<p class="close"><button type="button" data-close aria-label="Close">×</button></p>';
  const kv = (k, v) => `<p class="kv"><b>${esc(k)}:</b> ${v}</p>`;
  const yearText = y => (y < 0 ? `${-y} BCE` : String(y));
  const spanText = p => `${yearText(p.start)} – ${p.end == null ? 'present' : yearText(p.end)}`;
  const whole = v => (Number.isInteger(v) && v > 0 ? v : 1);
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  const mctx = document.createElement('canvas').getContext('2d');
  const tw = (t, size, weight = 400) => { mctx.font = `${weight} ${size}px ${FONT}`; return mctx.measureText(t).width; };
  const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

  let polities = new Map(), panels = [], peopleNames = null;
  let view = null;           // the panel on screen: {panel, items, lanes, eras, slots, rowTop, total}
  let shown = null;          // id requested last; a slower earlier fetch must not overwrite it
  const cam = { s: 1, px: 0, py: 0 };
  // The panel is keyed on the pinned entry (or Notes); a pointer hover previews it when nothing is pinned.
  // Keyboard focus only lights an entry, so Escape and Close leave the panel shut when focus returns.
  const sel = { hover: null, focus: null, pinned: null, notes: false };
  let opener = null;         // the element that opened the pinned panel; Close and Escape return focus to it

  init();

  async function init() {
    let list, pols;
    try {
      [list, pols] = await Promise.all([cachedFetch('/api/panel'), cachedFetch('/api/polity')]);
    } catch {
      renderLoadError(status, 'The history panels');
      return;
    }
    panels = list;
    polities = new Map(pols.map(p => [p.id, p]));
    picker.innerHTML = pickerHtml(panels);
    picker.addEventListener('change', () => {
      // Only `panel` changes; any other query key stays. Slashes are left readable in the address.
      const q = new URLSearchParams(location.search);
      q.set('panel', picker.value);
      history.pushState(null, '', `/history/?${q.toString().replace(/%2F/gi, '/')}`);
      show();
    });
    addEventListener('popstate', show);
    notesBtn.addEventListener('click', () => { sel.notes = !sel.notes; sel.pinned = null; opener = sel.notes ? notesBtn : null; paintPanel(); draw();
      if (sel.notes) panelBox.querySelector('[data-close]')?.focus({ preventScroll: true });
    });
    panelBox.addEventListener('click', ev => { if (ev.target.closest('[data-close]')) shut(); });
    wireCamera();
    show();
  }

  // `panel` is read with readUrlState() but written with pushState, so Back steps through panels (history.md rule 3).
  const current = () => readUrlState().panel ||
    (panels.some(p => p.id === DEFAULT_PANEL) ? DEFAULT_PANEL : panels[0]?.id);

  function groupName(panel) {
    return GROUP_OF_PANEL[panel.id] || GROUP_OF_REGION[panel.region] || placeName(panel.region);
  }
  /** "History of the Baltic States (Estonia · Latvia)" → "Baltic States". */
  const shortTitle = title => title.replace(/^History of (the )?/, '').replace(/\s*\(.*\)\s*$/, '') || title;

  function pickerHtml(list) {
    const groups = new Map();
    for (const panel of list) {
      const name = groupName(panel);
      if (!groups.has(name)) groups.set(name, []);
      groups.get(name).push({ id: panel.id, label: shortTitle(panel.title) });
    }
    return [...groups.keys()].sort().map(name => `<optgroup label="${esc(name)}">${
      groups.get(name).sort((a, b) => a.label.localeCompare(b.label))
        .map(p => `<option value="${esc(p.id)}">${esc(p.label)}</option>`).join('')
    }</optgroup>`).join('');
  }

  async function show() {
    const id = current();
    shown = id;
    picker.value = id;
    sel.hover = sel.focus = sel.pinned = opener = null; sel.notes = false;
    view = null; svg.innerHTML = ''; panelBox.hidden = true; $('legend').innerHTML = ''; notesBtn.hidden = true;
    if (!panels.some(p => p.id === id)) {
      $('title').textContent = 'Panel not found';
      document.title = 'Panel not found — Anagnosis';
      status.hidden = false;
      status.innerHTML = `No panel “${esc(id)}”. <a href="/history/">Open the first panel</a>`;
      return;
    }
    say('Loading…');
    let panel;
    try {
      const [region, name] = id.split('/');
      panel = await cachedFetch(`/api/panel/${encodeURIComponent(region)}/${encodeURIComponent(name)}`);
      if (!peopleNames && hasPeople(panel)) {
        const nodes = await cachedFetch('/api/taxonomy/ethnicity').catch(() => []);
        peopleNames = new Map(nodes.map(n => [n.id, n.name]));
      }
    } catch {
      if (shown === id) { $('title').textContent = 'History'; renderLoadError(status, 'This panel'); }
      return;
    }
    if (shown !== id) return;
    say('');
    $('title').textContent = panel.title;
    document.title = `${panel.title} — Anagnosis`;
    view = layout(panel);
    notesBtn.hidden = !panel.footnotes?.length;
    notesBtn.textContent = `Notes ${panel.footnotes?.length || ''}`.trim();
    notesBtn.setAttribute('aria-expanded', 'false');
    legend();
    build();
    fit(true);
  }

  const entriesOf = cell => cell.stack || cell.split || [cell];
  const hasPeople = panel => panel.rows.some(r => (r.cells || []).some(c => entriesOf(c).some(e => e.ethnicity)));
  const kindOf = e => (e.polity && polities.has(e.polity) ? 'entry' : e.ethnicity ? 'people' : 'label');

  // ── Layout: the panel grid, in world units (x: slots, y: weighted rows) ────────────────────────────

  function layout(panel) {
    const eraCol = panel.columns.find(c => c.type === 'era');
    const cols = panel.columns.filter(c => c.type !== 'era');
    const lanes = [];
    let s = 0;
    for (const c of cols) { lanes.push({ name: c.name, x0: s, x1: s + whole(c.slots) }); s += whole(c.slots); }
    const slots = s, nRows = panel.rows.length;

    // Place cells as the table did: a cell takes the next slot not held by a rowspan from above.
    const taken = {}, cells = [];
    panel.rows.forEach((row, r) => {
      let slot = 0;
      for (const cell of row.cells || []) {
        while (taken[r]?.[slot]) slot++;
        const cs = whole(cell.span), rs = Math.min(whole(cell.rowspan), nRows - r);
        for (let rr = r; rr < r + rs; rr++) { taken[rr] ??= {}; for (let c = slot; c < slot + cs; c++) taken[rr][c] = true; }
        cells.push({ cell, r, rs, x0: slot, x1: Math.min(slot + cs, Math.max(slots, slot + 1)) });
        slot += cs;
      }
    });

    // A row is as tall as its most crowded stack needs; heights are room for names, not durations.
    const need = new Array(nRows).fill(1);
    for (const c of cells) {
      if (!c.cell.stack) continue;
      const per = c.cell.stack.length / c.rs;
      for (let rr = c.r; rr < c.r + c.rs; rr++) need[rr] = Math.max(need[rr], per);
    }
    const rowTop = [0];
    for (let r = 0; r < nRows; r++) rowTop.push(rowTop[r] + need[r]);

    const eras = [];
    if (eraCol) panel.rows.forEach((row, r) => {
      if (row.era?.label) eras.push({ label: row.era.label, r0: r, r1: Math.min(r + whole(row.era.rowspan), nRows) });
    });
    const eraAt = r => eras.find(e => r >= e.r0 && r < e.r1)?.label;

    const items = [];
    for (const c of cells) {
      const list = entriesOf(c.cell), y0 = rowTop[c.r], y1 = rowTop[c.r + c.rs], n = list.length;
      const laneNames = lanes.filter(l => l.x0 < c.x1 && l.x1 > c.x0).map(l => l.name);
      list.forEach((e, j) => {
        const box = c.cell.split
          ? { x0: c.x0 + (c.x1 - c.x0) * j / n, x1: c.x0 + (c.x1 - c.x0) * (j + 1) / n, y0, y1 }
          : { x0: c.x0, x1: c.x1, y0: y0 + (y1 - y0) * j / n, y1: y0 + (y1 - y0) * (j + 1) / n };
        const entry = e.polity ? polities.get(e.polity) : undefined;
        items.push(Object.assign(box, {
          e, kind: kindOf(e), entry, lanes: laneNames, era: eraAt(c.r),
          name: e.label || entry?.name || humanize(e.polity) || '—',
        }));
      });
    }
    items.sort((a, b) => a.y0 - b.y0 || a.x0 - b.x0);
    items.forEach((it, i) => { it.i = i; });
    return { panel, items, lanes, eras, slots, rowTop, total: rowTop[nRows], hasEra: Boolean(eraCol) };
  }

  function legend() {
    const kinds = new Set(view.items.map(i => i.kind));
    const rows = [['entry', 'polity entry'], ['people', 'people'], ['label', 'label / no entry']].filter(([k]) => kinds.has(k))
      .map(([k, word]) => `<div><i class="${KIND[k].glow ? 'glow' : ''}" style="--c:${KIND[k].stroke};--f:${KIND[k].fill}"></i>${word}</div>`);
    if (view.eras.length) rows.push(`<div><i class="band" style="--c:#6f7f9c"></i>era boundary</div>`);
    $('legend').innerHTML = rows.join('');
  }

  // ── Camera: world → screen. Base scale keeps lanes and rows readable; zoom multiplies it. ──────────

  const geom = () => {
    const W = svg.clientWidth, H = svg.clientHeight, narrow = W < 640;
    const left = view.hasEra ? (narrow ? 72 : 112) : 8, top = 26;
    const ux = Math.max((W - left - 8) / view.slots, narrow ? 104 : 120);
    const uy = Math.max((H - top - 8) / view.total, 21);
    return { W, H, left, top, ux: ux * cam.s, uy: uy * cam.s, bx: ux, by: uy };
  };
  const sx = (g, x) => g.left + x * g.ux - cam.px;
  const sy = (g, y) => g.top + y * g.uy - cam.py;

  function clampCam(g) {
    // At full scroll the last rows stop above the legend, which sits over the bottom of the stage.
    const lg = $('legend'), under = lg.offsetParent && lg.childElementCount ? g.H - lg.offsetTop + 4 : 0;
    const spanX = view.slots * g.ux, spanY = view.total * g.uy + under, viewX = g.W - g.left - 8, viewY = g.H - g.top - 8;
    cam.px = spanX <= viewX ? -(viewX - spanX) / 2 : Math.max(0, Math.min(cam.px, spanX - viewX));
    cam.py = spanY <= viewY ? 0 : Math.max(0, Math.min(cam.py, spanY - viewY));
  }
  function minScale() {
    const g = geom();
    return Math.min(1, (g.W - g.left - 8) / (view.slots * g.bx), (g.H - g.top - 8) / (view.total * g.by));
  }
  function zoomAt(factor, mx, my) {
    if (!view) return;
    const before = geom();
    const wx = (mx - before.left + cam.px) / before.ux, wy = (my - before.top + cam.py) / before.uy;
    cam.s = Math.max(minScale(), Math.min(10, cam.s * factor));
    const g = geom();
    cam.px = before.left + wx * g.ux - mx; cam.py = before.top + wy * g.uy - my;
    clampCam(g); draw();
  }
  function fit(initial) {
    if (!view) return;
    cam.s = initial ? 1 : minScale(); cam.px = 0; cam.py = 0;
    clampCam(geom()); draw();
  }
  /** Moves the camera the least distance that brings an item fully into view. */
  function reveal(it) {
    const g = geom();
    const x0 = sx(g, it.x0), x1 = sx(g, it.x1), y0 = sy(g, it.y0), y1 = sy(g, it.y1);
    if (x0 < g.left) cam.px -= g.left - x0 + 8; else if (x1 > g.W - 8) cam.px += Math.min(x1 - g.W + 8, x0 - g.left - 8);
    if (y0 < g.top) cam.py -= g.top - y0 + 8; else if (y1 > g.H - 8) cam.py += Math.min(y1 - g.H + 40, y0 - g.top - 8);
    clampCam(g); draw();
  }

  function wireCamera() {
    let drag = null;
    const pts = new Map();
    svg.addEventListener('wheel', ev => {
      if (!view) return;
      ev.preventDefault();
      // Wheel scrolls the eras; ctrl + wheel (and a trackpad pinch) zooms.
      if (!ev.ctrlKey && !ev.metaKey) {
        const step = ev.deltaMode === 1 ? 16 : 1;
        cam.px += (ev.shiftKey ? ev.deltaY : ev.deltaX) * step; cam.py += (ev.shiftKey ? 0 : ev.deltaY) * step;
        clampCam(geom()); draw(); return;
      }
      const r = svg.getBoundingClientRect();
      zoomAt(Math.exp(-ev.deltaY * 0.01), ev.clientX - r.left, ev.clientY - r.top);
    }, { passive: false });
    svg.addEventListener('pointerdown', ev => {
      pts.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      drag = { x: ev.clientX, y: ev.clientY, px: cam.px, py: cam.py, moved: false, dist: null };
      if (pts.size === 2) { const [a, b] = [...pts.values()]; drag.dist = Math.hypot(a.x - b.x, a.y - b.y); }
    });
    svg.addEventListener('pointermove', ev => {
      if (!drag || !view) return;
      pts.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      if (pts.size === 2 && drag.dist) {
        const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y), r = svg.getBoundingClientRect();
        zoomAt(d / drag.dist, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
        drag.dist = d; drag.moved = true; return;
      }
      const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) < 4) return;
      if (!drag.moved) { drag.moved = true; svg.setPointerCapture(ev.pointerId); svg.classList.add('dragging'); }
      cam.px = drag.px - dx; cam.py = drag.py - dy;
      clampCam(geom()); draw();
    });
    const end = ev => {
      pts.delete(ev.pointerId);
      if (drag?.moved) svg.dataset.dragged = '1';
      if (!pts.size) { drag = null; svg.classList.remove('dragging'); }
    };
    svg.addEventListener('pointerup', end);
    svg.addEventListener('pointercancel', end);
    svg.addEventListener('click', ev => {
      if (svg.dataset.dragged) { delete svg.dataset.dragged; return; }
      if (!ev.target.closest('.item') && (sel.pinned || sel.notes)) { opener = null; sel.pinned = null; sel.notes = false; paintPanel(); draw(); }
    });
    const mid = () => [svg.clientWidth / 2, svg.clientHeight / 2];
    $('zoom-in').addEventListener('click', () => zoomAt(1.5, ...mid()));
    $('zoom-out').addEventListener('click', () => zoomAt(1 / 1.5, ...mid()));
    $('zoom-fit').addEventListener('click', () => fit(false));
    addEventListener('keydown', ev => {
      if (ev.key === 'Escape' && !panelBox.hidden) shut();
    });
    addEventListener('resize', () => { if (view) { clampCam(geom()); draw(); } });
    document.fonts?.ready.then(() => view && draw());
  }

  // ── Drawing ──────────────────────────────────────────────────────────────────────────────────────

  let layers = null;
  /** Builds one focusable element per entry; draw() only moves them. */
  function build() {
    svg.innerHTML = '';
    const defs = el('defs', {}, svg);
    const f = el('filter', { id: 'glow', x: '-20%', y: '-40%', width: '140%', height: '180%' }, defs);
    el('feGaussianBlur', { stdDeviation: 3 }, f);
    layers = { bg: el('g', {}, svg), items: el('g', {}, svg), heads: el('g', {}, svg) };
    for (const it of view.items) {
      const k = KIND[it.kind];
      const linked = it.kind === 'entry';
      // Every entry is a button that opens its panel; a polity entry's link lives inside the panel.
      // A "?" placeholder cell stays drawn but takes no focus: its label would say nothing.
      const label = [it.name, it.e.note].filter(Boolean).join(', ');
      const g = el('g', label === '?' ? { class: 'item' } : { class: 'item', tabindex: 0, role: 'button', 'aria-label': label }, layers.items);
      it.glow = k.glow ? el('rect', { rx: 7, fill: 'none', stroke: k.stroke, 'stroke-width': 4, opacity: 0.7, filter: 'url(#glow)' }, g) : null;
      it.box = el('rect', { class: 'box', rx: 7, fill: k.fill, stroke: k.stroke, 'stroke-width': 1 }, g);
      it.t1 = el('text', { 'font-size': 12.5, fill: k.text, 'font-family': FONT, 'font-weight': linked ? 500 : 400 }, g);
      it.t2 = el('text', { 'font-size': 11, fill: '#8f9bb0', 'font-family': FONT }, g);
      it.g = g;
      g.addEventListener('pointerenter', () => { sel.hover = it; paintPanel(); draw(); });
      g.addEventListener('pointerleave', () => { if (sel.hover === it) { sel.hover = null; paintPanel(); draw(); } });
      g.addEventListener('focus', () => { sel.focus = it; reveal(it); });
      g.addEventListener('blur', () => { if (sel.focus === it) { sel.focus = null; draw(); } });
      // Middle, ctrl or meta click on a polity entry opens its page in a new tab, as a link would.
      const openTab = () => window.open(`/polity/?id=${encodeURIComponent(it.e.polity)}`, '_blank', 'noopener');
      if (linked) g.addEventListener('auxclick', ev => { if (ev.button === 1 && !svg.dataset.dragged) { ev.preventDefault(); openTab(); } });
      g.addEventListener('click', ev => {
        // A mouse click pins the entry, or unpins it; focus stays where the pointer left it.
        if (svg.dataset.dragged) return;
        if (linked && (ev.ctrlKey || ev.metaKey)) { openTab(); return; }
        const again = sel.pinned === it;
        sel.pinned = again ? null : it; sel.notes = false; opener = again ? null : g;
        paintPanel(); draw();
      });
      g.addEventListener('keydown', ev => {
        // Enter or Space pins the entry, opens its panel and moves focus to Close.
        if (ev.key !== 'Enter' && ev.key !== ' ') return;
        ev.preventDefault();
        sel.pinned = it; sel.notes = false; opener = g;
        paintPanel(); draw();
        panelBox.querySelector('[data-close]')?.focus({ preventScroll: true });
      });
    }
  }

  /** Cuts a name to the width it has, by whole characters. */
  function fitText(text, size, weight, w) {
    if (tw(text, size, weight) <= w) return text;
    let lo = 0, hi = text.length;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (tw(text.slice(0, m) + '…', size, weight) <= w) lo = m; else hi = m - 1; }
    return lo >= 3 ? text.slice(0, lo).trimEnd() + '…' : '';
  }

  /** Screen boxes that labels must stay clear of: legend, panel, zoom buttons. */
  function occluders() {
    const base = svg.getBoundingClientRect();
    return ['legend', 'panel', 'zoom'].map($).filter(n => !n.hidden && n.offsetParent && n.childElementCount)
      .map(n => { const r = n.getBoundingClientRect(); return { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height }; })
      .filter(r => r.w && r.h);
  }

  let queued = false;
  function draw() {
    if (!view || queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; paint(); });
  }

  function paint() {
    const g = geom();
    if (!g.W || !g.H) return;
    const { bg, heads } = layers;
    bg.innerHTML = ''; heads.innerHTML = '';
    const plotR = g.W - 8, plotB = Math.min(g.H, sy(g, view.total));
    const x0 = Math.max(g.left, sx(g, 0)), x1 = Math.min(plotR, sx(g, view.slots));

    // Era bands: alternate shading, a boundary line at each era start.
    view.eras.forEach((era, i) => {
      const a = sy(g, view.rowTop[era.r0]), b = sy(g, view.rowTop[era.r1]);
      if (b < g.top || a > g.H) return;
      if (i % 2) el('rect', { x: x0, y: Math.max(a, g.top), width: Math.max(0, x1 - x0), height: Math.max(0, Math.min(b, g.H) - Math.max(a, g.top)), fill: 'rgba(143,170,220,.035)' }, bg);
      if (i && a >= g.top) el('line', { x1: 0, x2: x1, y1: a, y2: a, stroke: '#6f7f9c', 'stroke-opacity': 0.55, 'stroke-dasharray': '4 4' }, bg);
    });
    // Lane tracks: a faint rule between lanes.
    for (const lane of view.lanes.slice(1)) {
      const x = sx(g, lane.x0);
      if (x > g.left && x < plotR) el('line', { x1: x, x2: x, y1: g.top, y2: plotB, stroke: 'rgba(143,170,220,.12)' }, bg);
    }

    // Entries.
    const active = sel.pinned || sel.hover || sel.focus;
    const twin = active?.e.polity && active.kind === 'entry' ? active.e.polity : null;
    const occ = occluders();
    const pad = 3;
    for (const it of view.items) {
      const ax = sx(g, it.x0) + pad, bx = sx(g, it.x1) - pad, ay = sy(g, it.y0) + pad, by = sy(g, it.y1) - pad;
      const w = Math.max(1, bx - ax), h = Math.max(1, by - ay);
      // Off-screen entries stay in place (the SVG clips them) so Tab still reaches every one.
      const off = bx < g.left || ax > g.W || by < g.top || ay > g.H;
      const on = it === active, same = twin && it.e.polity === twin;
      for (const r of [it.box, it.glow].filter(Boolean)) { r.setAttribute('x', ax); r.setAttribute('y', ay); r.setAttribute('width', w); r.setAttribute('height', h); }
      it.box.setAttribute('stroke', on || same ? '#ffffff' : KIND[it.kind].stroke);
      it.box.setAttribute('stroke-width', on ? 2 : same ? 1.5 : 1);
      it.g.style.opacity = active && !on && !same ? 0.55 : 1;

      // Name inside the box when it fits; the note underneath when there is room for it.
      const tx = Math.max(ax + 6, g.left + 6), room = bx - 6 - tx;
      const lines = h >= 33 && it.e.note ? 2 : 1;
      const top = ay + (h - (lines === 2 ? 28 : 13)) / 2 + 11;
      const weight = it.kind === 'entry' ? 500 : 400;
      let name = off || h < 14 || top < g.top + 8 ? '' : fitText(it.name, 12.5, weight, room);
      let note = name && lines === 2 ? fitText(it.e.note, 11, 400, room) : '';
      // Only the text's own measured box must clear the legend, panel and zoom buttons.
      const textW = Math.max(name ? tw(name, 12.5, weight) : 0, note ? tw(note, 11) : 0);
      if (name && occ.some(o => hit(o, { x: tx, y: top - 11, w: Math.min(room, textW), h: note ? 28 : 14 }))) name = note = '';
      it.t1.textContent = name; it.t1.setAttribute('x', tx); it.t1.setAttribute('y', top);
      it.t2.textContent = note; it.t2.setAttribute('x', tx); it.t2.setAttribute('y', top + 15);
    }

    // Lane heads, sticky along the top.
    el('rect', { x: 0, y: 0, width: g.W, height: g.top, fill: 'rgba(7,10,16,.88)' }, heads);
    el('line', { x1: 0, x2: g.W, y1: g.top - 0.5, y2: g.top - 0.5, stroke: '#1f2838' }, heads);
    for (const lane of view.lanes) {
      const a = Math.max(sx(g, lane.x0), g.left) + 6, b = Math.min(sx(g, lane.x1), plotR) - 6;
      if (b - a < 20) continue;
      el('text', { x: a, y: 17, 'font-size': 12, 'font-weight': 500, fill: '#c3cbd9', 'font-family': FONT, 'letter-spacing': '.02em' }, heads)
        .textContent = fitText(lane.name, 12, 500, b - a);
    }
    // Era names, sticky along the left: each stays in view while its band is.
    if (view.hasEra) {
      el('rect', { x: 0, y: g.top, width: g.left - 4, height: g.H - g.top, fill: 'rgba(7,10,16,.88)' }, heads);
      el('line', { x1: g.left - 4.5, x2: g.left - 4.5, y1: g.top, y2: g.H, stroke: '#1f2838' }, heads);
      for (const era of view.eras) {
        const a = sy(g, view.rowTop[era.r0]), b = Math.min(sy(g, view.rowTop[era.r1]), g.H);
        if (b < g.top + 16 || a > g.H) continue;
        const lines = wrap(era.label, 11.5, g.left - 14, Math.max(1, Math.floor((b - Math.max(a, g.top) - 6) / 15)));
        const y = Math.max(a, g.top) + 15;
        if (occ.some(o => hit(o, { x: 0, y: y - 12, w: g.left, h: lines.length * 15 }))) continue;
        const t = el('text', { x: 6, y, 'font-size': 11.5, fill: '#a7b0c0', 'font-family': FONT }, heads);
        lines.forEach((line, i) => { el('tspan', { x: 6, dy: i ? 15 : 0 }, t).textContent = line; });
      }
    }
  }

  /** Word-wraps a label into at most `max` lines of width `w`; the last line is cut if needed. */
  function wrap(text, size, w, max) {
    const words = text.split(/\s+/), lines = [];
    let line = '';
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (tw(next, size) <= w || !line) line = next; else { lines.push(line); line = word; }
    }
    if (line) lines.push(line);
    if (lines.length > max) { const kept = lines.slice(0, max); kept[max - 1] = fitText(lines.slice(max - 1).join(' ') + ' …', size, 400, w) || '…'; return kept; }
    return lines.map(l => fitText(l, size, 400, w) || l.slice(0, 2));
  }

  // ── Side panel: key: value lines for the entry in hand, or the panel's notes ──────────────────────

  // Rewrites only on change, so a repaint (a hover, say) never drops focus from the Close button.
  let painted = '';
  const fill = html => { if (html !== painted) panelBox.innerHTML = painted = html; panelBox.hidden = false; };
  function paintPanel() {
    notesBtn.setAttribute('aria-expanded', String(sel.notes));
    if (sel.notes && view?.panel.footnotes?.length) {
      fill(`${closeBtn}<h2>Notes</h2><ul>${view.panel.footnotes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>`);
      return;
    }
    const it = sel.pinned || sel.hover;
    if (!it) { panelBox.hidden = true; return; }
    const out = [`${it === sel.pinned ? closeBtn : ''}<h2>${esc(it.name)}</h2>`];
    out.push(kv(it.lanes.length > 1 ? 'lanes' : 'lane', esc(it.lanes.join(' · '))));
    if (it.era) out.push(kv('era', esc(it.era)));
    if (it.e.note) out.push(kv('note', esc(it.e.note)));
    if (it.kind === 'entry') {
      if (it.entry.name !== it.name) out.push(kv('entry', esc(it.entry.name)));
      out.push(kv('entry years', esc(spanText(it.entry))));
      out.push(`<a class="go" href="/polity/?id=${encodeURIComponent(it.e.polity)}">Open entry →</a>`);
    } else if (it.kind === 'people') {
      out.push(kv('people', esc(peopleNames?.get(it.e.ethnicity) || humanize(it.e.ethnicity))));
    }
    fill(out.join(''));
  }

  /** Closes the pinned panel or Notes; focus returns to the opener if it was in the panel or nowhere. */
  function shut() {
    const a = document.activeElement;
    const back = opener && (panelBox.contains(a) || a === document.body || a === opener) ? opener : null;
    opener = null; sel.pinned = sel.hover = null; sel.notes = false;
    paintPanel(); draw();
    back?.focus({ preventScroll: true });
  }
})();
