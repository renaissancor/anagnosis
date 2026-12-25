/**
 * /territory/?id=<id>: one territory's holders on a dark time chart. Time runs left to right; one row per polity,
 * in order of its first holding here. Rows carry no meaning beyond that order.
 * Spans come from polity_territory, so a bar shows the holding, not the polity's life. Adjoining spans of one
 * polity are drawn as one bar. A span that only repeats the polity's whole lifespan (polity_territory.md, TODO #13)
 * is drawn hollow and dashed: the polity was here at some point, the years are not known.
 * ?year=<integer> (BCE negative; read and written with readUrlState and writeUrlState) draws a year cursor and lists who is recorded then, curated apart from lifespan only.
 * Computed candidates stay hidden until asked for, then sit in their own pencil gutter, outside the time axis,
 * as undirected arcs between rows. No decided claim is drawn here. Reads only /api/* routes (api.md).
 */
(function () {
  'use strict';
  const urlState = readUrlState();
  const territoryId = urlState.id;
  if (!territoryId) return;

  const $ = id => document.getElementById(id);
  const NOW = new Date().getFullYear();
  const FONT = "'Alegreya Sans', system-ui, sans-serif";
  const NS = 'http://www.w3.org/2000/svg';
  const SOLID = { stroke: '#8fd3ff', fill: 'rgba(143,211,255,.30)' };
  const HOLLOW = '#7f8fae';
  const CURSOR = '#ffe3a1';
  const PENCIL = '#4b5b78', PENCIL_ON = '#9fb0cf';
  const ROW = 24, BAR = 10, AXIS = 26, GUTTER = 120;

  const svg = $('plot'), status = $('status'), panel = $('panel');
  const say = text => { status.textContent = text; status.hidden = !text; };
  const kv = (k, v, cls = '') => `<p class="kv${cls ? ' ' + cls : ''}"><b>${esc(k)}:</b> ${v}</p>`;
  const closeBtn = '<p class="close"><button type="button" data-close aria-label="Close">×</button></p>';
  const yearText = y => (y < 0 ? `${-y} BCE` : String(y));
  const rangeText = (a, b) => `${yearText(a)} – ${b == null ? 'present' : yearText(b)}`;
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  const mctx = document.createElement('canvas').getContext('2d');
  const tw = (t, size, weight = 400) => { mctx.font = `${weight} ${size}px ${FONT}`; return mctx.measureText(t).width; };
  const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const polityLink = (id, name) => `<a href="/polity/?id=${encodeURIComponent(id)}">${esc(name)}</a>`;

  /** "1500", "1500 CE", "300 BCE", "-300" → integer year, BCE negative. There is no year 0. */
  function parseYear(text) {
    const match = String(text ?? '').trim().match(/^(-?\d{1,5})\s*(bce|bc|ce|ad)?\.?$/i);
    if (!match) return null;
    let year = Number(match[1]);
    if (/^bc/i.test(match[2] || '')) year = -Math.abs(year);
    return year === 0 || year > NOW ? null : year;
  }
  /** A holding counts in a year when the year falls within it, both ends included; an ongoing one has no end. */
  const holdsIn = (span, year) => span.start <= year && (span.end === null || year <= span.end);

  /** One span per unbroken holding. Adjoining periods of a polity read as one bar. */
  function holdings(territory, polityById) {
    const periods = territory.polities
      .filter(p => polityById.has(p.polity_id))
      .map(p => ({ id: p.polity_id, start: p.start_year, end: p.end_year ?? null }))
      .sort((a, b) => a.id.localeCompare(b.id) || a.start - b.start);
    const merged = [];
    for (const period of periods) {
      const last = merged[merged.length - 1];
      if (last && last.id === period.id && last.end !== null && period.start <= last.end) {
        last.end = period.end === null ? null : Math.max(last.end, period.end);
      } else merged.push({ ...period });
    }
    return merged.map(h => {
      const polity = polityById.get(h.id);
      const whole = h.start === polity.start && h.end === (polity.end ?? null);
      return { ...h, to: h.end ?? NOW, whole };
    });
  }

  let rows = [], from = 0, to = 0, P = new Map();
  // s: time zoom, never below least; ox, oy: how far past the right and bottom edges a panel lets the chart scroll.
  const cam = { s: 1, least: 1, px: 0, py: 0, ox: 0, oy: 0 };
  // Keyboard focus only lights a row (focus) or a candidate (candFocus); the panel follows a pinned row or candidate,
  // or a pointer hover. opener is the element that opened the pinned panel; Close and Escape return focus to it.
  const sel = { hover: null, focus: null, pinned: null, cand: null, candFocus: null };
  let opener = null, closing = false;
  let year = null, cands = null, layers = null;

  async function run() {
    // Set the attribute: an SVG element has no hidden property.
    for (const id of ['picker', 'year-form', 'cand', 'plot']) $(id).removeAttribute('hidden');
    for (const id of ['graph', 'map', 'overlay']) $(id).setAttribute('hidden', '');
    $('stage').setAttribute('aria-label', 'Holders over time');
    let territories, polities;
    try {
      [territories, polities] = await Promise.all([cachedFetch('/api/territory'), cachedFetch('/api/polity')]);
    } catch { renderLoadError(status, 'This territory'); return; }
    P = new Map(polities.map(p => [p.id, p]));
    const sorted = [...territories].sort((a, b) => placeName(a.id).localeCompare(placeName(b.id)));
    const picker = $('picker');
    picker.innerHTML = sorted.map(t => `<option value="${esc(t.id)}"${t.id === territoryId ? ' selected' : ''}>${esc(placeName(t.id))}</option>`).join('');
    picker.addEventListener('change', () => { location.href = urlWithState(`/territory/?id=${encodeURIComponent(picker.value)}`, ['year']); });

    const territory = territories.find(t => t.id === territoryId);
    if (!territory) {
      document.title = 'Territory not found — Anagnosis';
      $('title').textContent = 'Territory not found';
      picker.insertAdjacentHTML('afterbegin', '<option value="" selected disabled>Choose a territory</option>');
      $('year-form').hidden = $('cand').hidden = $('zoom').hidden = true;
      status.innerHTML = `No territory has the id “${esc(territoryId)}”. <a href="/territory/">All territories</a>`;
      return;
    }
    const name = placeName(territory.id);
    document.title = `${name} — Anagnosis`;
    $('title').textContent = name;

    const byPolity = new Map();
    for (const s of holdings(territory, P)) {
      if (!byPolity.has(s.id)) byPolity.set(s.id, { id: s.id, name: P.get(s.id).name, polity: P.get(s.id), segs: [] });
      byPolity.get(s.id).segs.push(s);
    }
    rows = [...byPolity.values()];
    for (const r of rows) { r.segs.sort((a, b) => a.start - b.start); r.start = r.segs[0].start; r.to = Math.max(...r.segs.map(s => s.to)); }
    rows.sort((a, b) => a.start - b.start || a.to - b.to || a.name.localeCompare(b.name));
    rows.forEach((r, i) => { r.i = i; });
    if (!rows.length) { $('year-form').hidden = $('cand').hidden = $('zoom').hidden = true; say(`No polity is recorded on ${name} yet: not curated, not empty.`); return; }

    const first = rows[0].start, lastTo = Math.max(...rows.map(r => r.to));
    const ongoing = rows.some(r => r.segs.some(s => s.end === null));
    $('count').textContent = `${rows.length} ${rows.length === 1 ? 'polity' : 'polities'} · ${rangeText(first, ongoing ? null : lastTo)}`;
    const pad = Math.max(5, (lastTo - first) * 0.02);
    from = first - pad; to = Math.min(lastTo + pad, NOW + 1);
    if (to - from < 20) to = from + 20;

    say('');
    wireYear();
    wireCandidates();
    wireCandList();
    wireCamera();
    build();
    legend();
    // The address holds an integer year (BCE negative). An older link with text such as "300 BCE" is parsed
    // here and rewritten as the integer; anything else is reported and cleared, so the nav does not carry it.
    const raw = new URLSearchParams(location.search).get('year');
    const value = urlState.year !== null ? parseYear(String(urlState.year)) : raw ? parseYear(raw) : null;
    if (value !== null) {
      year = value; $('year').value = formatYear(year);
      if (value !== urlState.year) writeUrlState({ year });
    } else if (raw) { say(`“${raw}” in the address is not a year: try 1500, 300 BCE or -300.`); writeUrlState({ year: null }); }
    showYearState();
    fit();
  }

  // ── Geometry: time on x (zoomable), rows on y (scroll) ─────────────────────────────────────────────

  const geom = () => {
    const W = svg.clientWidth, H = svg.clientHeight;
    const left = 8 + (cands ? GUTTER : 0), right = W - 8;
    return { W, H, left, right, top: AXIS, k: Math.max(1, right - left) / (to - from) * cam.s };
  };
  const X = (g, y) => g.left + (y - from) * g.k - cam.px;
  const Y = (g, i) => g.top + 8 + i * ROW - cam.py;
  const yearAt = (g, x) => Math.round(from + (x - g.left + cam.px) / g.k);

  /**
   * Edges of the plot that the legend, the zoom buttons and an open panel leave free: x1 counts for rows above `foot`,
   * which stand beside the panel. A panel that only follows the pointer is not counted unless a year is chosen.
   */
  function room(g) {
    const top = svg.getBoundingClientRect().top, tops = ['legend', 'zoom'].map($).filter(n => n.offsetParent && n.textContent.trim()).map(n => n.getBoundingClientRect().top - top);
    const free = { x1: g.right, y1: Math.min(g.H, ...tops) - 4, foot: 0 };
    if (panel.hidden || !(year !== null || sel.pinned || sel.cand)) return free;
    const p = panel.getBoundingClientRect();
    if (PHONE.matches) free.y1 = p.top - top - 4;
    else { free.x1 = p.left - svg.getBoundingClientRect().left - 6; free.foot = p.bottom - top; }
    return free;
  }
  function clampCam(g) {
    const free = room(g), width = g.right - g.left;
    // At its widest the whole time span fills the stage, or the part of it beside the chosen year's panel.
    const least = year === null ? 1 : (free.x1 - g.left) / width;
    if (cam.s <= cam.least || cam.s < least) cam.s = least;
    cam.least = least;
    // Scroll room given to a panel stays until Fit or a resize, so closing the panel never moves the chart.
    cam.ox = Math.max(cam.ox, g.right - free.x1); cam.oy = Math.max(cam.oy, g.H - free.y1);
    cam.px = clamp(cam.px, 0, Math.max(0, width * cam.s - (width - cam.ox)));
    cam.py = clamp(cam.py, 0, Math.max(0, rows.length * ROW + 16 - (g.H - g.top - cam.oy)));
  }
  function zoomAt(factor, mx) {
    const g0 = geom(), at = from + (mx - g0.left + cam.px) / g0.k;
    cam.s = clamp(cam.s * factor, cam.least, 400);
    const g = geom();
    cam.px = g.left + (at - from) * g.k - mx;
    clampCam(g); draw();
  }
  /** The whole time span from the first row; with a row pinned or a year chosen, scrolled to it. */
  function fit() {
    Object.assign(cam, { s: 0, px: 0, py: 0, ox: 0, oy: 0 });
    clampCam(geom());
    if (sel.pinned) reveal(sel.pinned); else if (year !== null) revealYear();
    draw();
  }
  /** Scrolls the least distance that stands rows a to b clear of the axis, legend and panel; a wins if both cannot. */
  function revealRows(a, b) {
    const g = geom(), over = Y(g, b.i) + ROW - room(g).y1;
    if (over > 0) cam.py += over;
    if (Y(g, a.i) < g.top) cam.py -= g.top - Y(g, a.i);
    clampCam(g);
  }
  /** Right edge of the free part of a row. */
  const rowEnd = (g, free, r) => (Y(g, r.i) < free.foot ? free.x1 : g.right);
  /** Scrolls the least distance that brings a row into the free part of the plot. */
  function reveal(r) {
    revealRows(r, r);
    const g = geom(), x0 = X(g, r.start), x1 = X(g, r.to), end = rowEnd(g, room(g), r);
    if (x1 < g.left + 20) cam.px -= g.left + 40 - x1; else if (x0 > end - 20) cam.px += x0 - end + 60;
    clampCam(g); draw();
  }
  /** Brings the rows recorded in the chosen year, as many as fit counting from the first, and the year cursor into the free part. */
  function revealYear() {
    clampCam(geom());
    if (year < from || year > to) return;
    const at = rows.filter(r => r.segs.some(s => holdsIn(s, year)));
    const g0 = geom(), fits = Math.floor((room(g0).y1 - g0.top) / ROW);
    if (at.length) revealRows(at[0], at.filter(r => r.i - at[0].i < fits).pop() ?? at[0]);
    const g = geom(), x = X(g, year), end = at.length ? rowEnd(g, room(g), at[0]) : g.right;
    if (x < g.left || x > end - 20) cam.px += x - (g.left + end) / 2;
    clampCam(g);
  }

  function wireCamera() {
    let drag = null;
    const pts = new Map();
    svg.addEventListener('wheel', ev => {
      ev.preventDefault();
      if (!ev.ctrlKey && !ev.metaKey) {
        const step = ev.deltaMode === 1 ? 16 : 1;
        cam.px += (ev.shiftKey ? ev.deltaY : ev.deltaX) * step; cam.py += (ev.shiftKey ? 0 : ev.deltaY) * step;
        clampCam(geom()); draw(); return;
      }
      const r = svg.getBoundingClientRect();
      zoomAt(Math.exp(-ev.deltaY * 0.01), ev.clientX - r.left);
    }, { passive: false });
    svg.addEventListener('pointerdown', ev => {
      pts.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      drag = { x: ev.clientX, y: ev.clientY, px: cam.px, py: cam.py, moved: false, dist: null };
      if (pts.size === 2) { const [a, b] = [...pts.values()]; drag.dist = Math.abs(a.x - b.x) || 1; }
    });
    svg.addEventListener('pointermove', ev => {
      if (!drag) return;
      pts.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      if (pts.size === 2 && drag.dist) {
        const [a, b] = [...pts.values()], d = Math.abs(a.x - b.x) || 1, r = svg.getBoundingClientRect();
        zoomAt(d / drag.dist, (a.x + b.x) / 2 - r.left);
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
    // Selecting empty space unpins a row, or sets the year there; a row stays a button.
    svg.addEventListener('click', ev => {
      if (svg.dataset.dragged) { delete svg.dataset.dragged; return; }
      if (ev.target.closest('.item')) return;
      if (sel.pinned || sel.cand) { sel.pinned = sel.cand = null; opener = null; paintPanel(); draw(); return; }
      const g = geom(), r = svg.getBoundingClientRect(), mx = ev.clientX - r.left;
      if (mx < g.left || mx > g.right) return;
      const value = yearAt(g, mx);
      setYear(value === 0 ? 1 : value);
    });
    const mid = () => (geom().left + geom().right) / 2;
    $('zoom-in').addEventListener('click', () => zoomAt(1.5, year !== null && year >= from && year <= to ? X(geom(), year) : mid()));
    $('zoom-out').addEventListener('click', () => zoomAt(1 / 1.5, mid()));
    $('zoom-fit').addEventListener('click', fit);
    addEventListener('keydown', ev => { if (ev.key === 'Escape' && (sel.pinned || sel.cand || sel.hover)) shut(); });
    panel.addEventListener('click', ev => { if (ev.target.closest('[data-close]')) shut(); });
    addEventListener('resize', () => { dock(); cam.ox = cam.oy = 0; clampCam(geom()); draw(); });
    // A face loads only once text asks for it, after the first paint: names and the panel are measured again then.
    // The view is set again too, unless the reader has already picked, closed, moved or focused anything.
    let acted = false;
    for (const t of ['pointerdown', 'click', 'keydown', 'wheel']) addEventListener(t, e => { if (e.key !== 'Tab') acted = true; }, { capture: true, passive: true });
    document.fonts?.addEventListener('loadingdone', () => { dock(); if (acted || sel.focus || sel.candFocus) draw(); else fit(); });
  }

  // ── The year cursor ────────────────────────────────────────────────────────────────────────────────

  function showYearState() {
    $('year-clear').hidden = year === null;
    legend();
    paintPanel();
  }
  function setYear(value) {
    year = value;
    $('year').value = year === null ? '' : formatYear(year);
    writeUrlState({ year });
    say('');
    showYearState();
    if (year !== null) revealYear(); else clampCam(geom());
    draw();
  }
  function wireYear() {
    const form = $('year-form'), input = $('year');
    form.addEventListener('submit', e => {
      e.preventDefault();
      const typed = input.value.trim();
      if (!typed) return setYear(null);
      const value = parseYear(typed);
      if (value === null) { say(`“${typed}” is not a year: try 1500, 300 BCE or -300.`); return; }
      setYear(value);
    });
    $('year-clear').addEventListener('click', () => { setYear(null); input.focus(); });
  }

  // ── Computed candidates: pencil arcs in their own gutter, off until asked for ─────────────────────────

  function wireCandidates() {
    const btn = $('cand');
    btn.addEventListener('click', async () => {
      if (cands) { cands = null; sel.cand = sel.candFocus = null; candList(); btn.setAttribute('aria-pressed', 'false'); legend(); paintPanel(); clampCam(geom()); draw(); return; }
      btn.setAttribute('aria-pressed', 'true');
      say('Loading candidates…');
      let all;
      try { all = await cachedFetch('/api/succession'); } catch {
        btn.setAttribute('aria-pressed', 'false');
        renderLoadError(status, 'The computed candidates');
        return;
      }
      const rowOf = new Map(rows.map(r => [r.id, r]));
      const pairs = new Map();
      for (const e of all) {
        const a = rowOf.get(e.from), b = rowOf.get(e.to);
        if (!a || !b || a === b) continue;
        const [lo, hi] = a.i < b.i ? [a, b] : [b, a];
        pairs.set(`${lo.id}|${hi.id}`, { a: lo, b: hi });
      }
      // Row order, not generator order, so the list implies no ranking.
      cands = [...pairs.values()].sort((x, y) => x.a.i - y.a.i || x.b.i - y.b.i);
      candList();
      say(cands.length ? '' : 'No computed candidate joins two holders here.');
      legend(); paintPanel(); clampCam(geom()); draw();
    });
  }

  /** Candidate names, alphabetical so the pair reads as undirected. */
  const candName = c => [c.a.name, c.b.name].sort((x, y) => x.localeCompare(y)).join(' · ');

  /**
   * Keyboard reach for the candidate arcs: a pencil list (#reading) that shows on focus, after the rows in tab order.
   * One tab stop (roving tabindex); ArrowUp/ArrowDown, Home and End move within it.
   * Focus lights the arc; Enter or Space pins it, opens its panel and moves focus to Close.
   */
  function candList() {
    const reading = $('reading');
    if (!cands?.length) { reading.innerHTML = ''; reading.setAttribute('hidden', ''); return; }
    reading.setAttribute('aria-label', 'Computed candidates');
    reading.classList.add('cands');
    reading.innerHTML = `<ul>${cands.map((c, i) => `<li><button type="button" class="pn" data-cand="${i}" tabindex="${i ? -1 : 0}">${esc(candName(c))}</button></li>`).join('')}</ul>`;
    reading.removeAttribute('hidden');
  }
  function wireCandList() {
    const reading = $('reading'), at = e => { const k = e.target.closest?.('[data-cand]')?.dataset.cand; return k == null ? null : cands?.[+k]; };
    // The open list stops above the legend, so the key stays readable.
    reading.addEventListener('focusin', e => {
      if (reading.contains(e.relatedTarget)) return;
      const lg = document.getElementById('legend'); reading.style.maxHeight = '';
      if (!lg?.offsetParent || !lg.childElementCount) return;
      const L = lg.getBoundingClientRect(), R = reading.getBoundingClientRect();
      if (L.left < R.right && L.right > R.left && L.top < R.bottom) reading.style.maxHeight = `${Math.max(96, Math.floor(L.top - R.top - 6))}px`;
    });
    reading.addEventListener('focusin', e => {
      const c = at(e);
      if (!c) return;
      // The focused button becomes the list's one tab stop.
      for (const b of reading.querySelectorAll('[data-cand]')) b.tabIndex = b === e.target ? 0 : -1;
      sel.candFocus = c; if (!closing) { reveal(c.b); reveal(c.a); } draw();
    });
    reading.addEventListener('keydown', e => {
      const list = [...reading.querySelectorAll('[data-cand]')], i = list.indexOf(document.activeElement);
      if (i < 0) return;
      const to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: list.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      list[clamp(to, 0, list.length - 1)].focus();
    });
    reading.addEventListener('focusout', () => setTimeout(() => { if (!reading.contains(document.activeElement)) { sel.candFocus = null; draw(); } }));
    reading.addEventListener('click', e => {
      const c = at(e);
      if (!c) return;
      sel.cand = c; sel.pinned = null; opener = e.target.closest('[data-cand]');
      paintPanel(); reveal(c.b); reveal(c.a);
      panel.querySelector('[data-close]')?.focus({ preventScroll: true });
    });
  }

  /** Closes the pinned panel; focus returns to the opener if it was in the panel or nowhere. */
  function shut() {
    const a = document.activeElement;
    const back = opener && (panel.contains(a) || a === document.body || a === opener) ? opener : null;
    opener = null; sel.pinned = sel.hover = sel.cand = null;
    paintPanel(); draw();
    closing = true; back?.focus({ preventScroll: true }); closing = false;
  }

  function legend() {
    const items = [];
    if (rows.some(r => r.segs.some(s => !s.whole))) items.push(['solid', 'curated years']);
    if (rows.some(r => r.segs.some(s => s.whole))) items.push(['hollow', 'lifespan only']);
    if (year !== null) items.push(['cursor', 'chosen year']);
    if (cands?.length) items.push(['arc', 'computed candidate']);
    $('legend').innerHTML = items.map(([cls, word]) => `<div><i class="${cls}"></i>${esc(word)}</div>`).join('');
  }

  // ── Drawing ────────────────────────────────────────────────────────────────────────────────────────

  /** One focusable button per row; paint() only moves its parts. */
  function build() {
    svg.innerHTML = '';
    const defs = el('defs', {}, svg);
    const f = el('filter', { id: 'glow', x: '-20%', y: '-80%', width: '140%', height: '260%' }, defs);
    el('feGaussianBlur', { stdDeviation: 3 }, f);
    layers = { bg: el('g', {}, svg), arcs: el('g', {}, svg), items: el('g', {}, svg), heads: el('g', {}, svg) };
    for (const r of rows) {
      const spans = r.segs.map(s => `${rangeText(s.start, s.end)}${s.whole ? ', lifespan only' : ''}`).join('; ');
      // Every row is a button that opens its panel; the polity link lives inside the panel.
      const a = el('g', { class: 'item', tabindex: 0, role: 'button', 'aria-label': `${r.name}: ${spans}` }, layers.items);
      r.hit = el('rect', { class: 'hit', fill: 'transparent', rx: 4 }, a);
      r.glows = r.segs.map(s => (s.whole ? null : el('rect', { rx: 3, fill: 'none', stroke: SOLID.stroke, 'stroke-width': 4, opacity: 0.6, filter: 'url(#glow)' }, a)));
      r.bars = r.segs.map(s => el('rect', s.whole
        ? { rx: 3, fill: 'none', stroke: HOLLOW, 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }
        : { rx: 3, fill: SOLID.fill, stroke: SOLID.stroke, 'stroke-width': 1 }, a));
      r.label = el('text', { 'font-size': 12.5, 'font-family': FONT, stroke: 'rgba(7,10,16,.9)', 'stroke-width': 3, 'paint-order': 'stroke' }, a);
      r.a = a;
      a.addEventListener('pointerenter', () => { sel.hover = r; paintPanel(); draw(); });
      a.addEventListener('pointerleave', () => { if (sel.hover === r) { sel.hover = null; paintPanel(); draw(); } });
      // A mouse press also focuses; moving the row then would lose the click, which reveals it anyway. Focus coming back from a closed panel moves nothing.
      a.addEventListener('focus', () => { sel.focus = r; if (!closing && a.matches(':focus-visible')) reveal(r); else draw(); });
      a.addEventListener('blur', () => { if (sel.focus === r) { sel.focus = null; draw(); } });
      // Middle, ctrl or meta click opens the polity page in a new tab, as a link would.
      const openTab = () => window.open(`/polity/?id=${encodeURIComponent(r.id)}`, '_blank', 'noopener');
      a.addEventListener('auxclick', ev => { if (ev.button === 1 && !svg.dataset.dragged) { ev.preventDefault(); openTab(); } });
      a.addEventListener('click', ev => {
        // A mouse click pins the row, or unpins it.
        if (svg.dataset.dragged) return;
        if (ev.ctrlKey || ev.metaKey) { openTab(); return; }
        const again = sel.pinned === r;
        sel.pinned = again ? null : r; sel.cand = null; opener = again ? null : a;
        paintPanel(); if (again) draw(); else reveal(r);
      });
      a.addEventListener('keydown', ev => {
        // Enter or Space pins the row, opens its panel and moves focus to Close.
        if (ev.key !== 'Enter' && ev.key !== ' ') return;
        ev.preventDefault();
        sel.pinned = r; sel.cand = null; opener = a;
        paintPanel(); reveal(r);
        panel.querySelector('[data-close]')?.focus({ preventScroll: true });
      });
    }
  }

  function occluders() {
    const base = svg.getBoundingClientRect();
    return ['legend', 'panel', 'zoom', 'status'].map($).filter(n => !n.hidden && n.offsetParent && (n.childElementCount || n.textContent.trim()))
      .map(n => { const r = n.getBoundingClientRect(); return { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height }; })
      .filter(r => r.w > 2 && r.h > 2);
  }

  function ticks(g, gap = 72) {
    const steps = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000];
    const step = steps.find(s => s * g.k >= gap) ?? 5000;
    const lo = yearAt(g, g.left), hi = Math.min(yearAt(g, g.right), NOW);
    const out = [];
    for (let y = Math.ceil(lo / step) * step; y <= hi; y += step) if (y !== 0) out.push({ y, x: X(g, y), major: y % (step * 5) === 0 });
    return out;
  }

  let queued = false;
  function draw() {
    if (!layers || queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; paint(); });
  }

  function paint() {
    const g = geom();
    if (!g.W || !g.H) return;
    const { bg, arcs, heads } = layers;
    bg.innerHTML = ''; arcs.innerHTML = ''; heads.innerHTML = '';

    // Row stripes and the year grid.
    for (const r of rows) {
      const y = Y(g, r.i);
      if (r.i % 2 && y + ROW > g.top && y < g.H) el('rect', { x: g.left, y, width: g.right - g.left, height: ROW, fill: 'rgba(143,170,220,.03)' }, bg);
    }
    // Year labels that fit the stage and clear both the label before them and the chosen year's. On a narrow stage the
    // default step can leave fewer than two, so a finer step is tried until two show.
    const cursorX = year !== null && year >= from && year <= to ? X(g, year) : null;
    const cursorText = cursorX !== null && cursorX >= g.left && cursorX <= g.right ? yearText(year) : '';
    const cw = cursorText ? tw(cursorText, 12, 500) : 0, cx = cursorText ? clamp(cursorX - cw / 2, g.left, g.right - cw) : 0;
    const labelsOf = ticks => {
      let end = -Infinity;
      return ticks.map(t => ({ x: t.x, label: yearText(t.y) })).filter(t => {
        const lw = tw(t.label, 12), x = t.x + 4;
        if (t.x < g.left || x + lw > g.W || x < end + 6 || (cursorText && x < cx + cw + 8 && x + lw > cx - 8)) return false;
        end = x + lw;
        return true;
      });
    };
    let tk = ticks(g), tl = labelsOf(tk);
    for (const gap of [48, 36]) {
      if (tl.length >= 2) break;
      const finer = ticks(g, gap), fl = labelsOf(finer);
      if (fl.length > tl.length) { tk = finer; tl = fl; }
    }
    for (const t of tk) el('line', { x1: t.x, x2: t.x, y1: g.top, y2: g.H, stroke: t.major ? 'rgba(143,170,220,.14)' : 'rgba(143,170,220,.07)' }, bg);

    const active = sel.pinned || sel.hover || sel.focus;
    const pair = sel.cand || sel.candFocus;
    const occ = occluders(), free = room(g);
    for (const r of rows) {
      const y = Y(g, r.i), cy = y + ROW / 2;
      // Full strength only where curated years include the chosen year; lifespan-only rows stay half lit.
      const atYear = year === null ? true : r.segs.some(s => holdsIn(s, year));
      const curatedAt = year === null || r.segs.some(s => !s.whole && holdsIn(s, year));
      const on = r === active || (pair && (pair.a === r || pair.b === r));
      r.a.style.opacity = on ? 1 : (sel.pinned || sel.cand) ? 0.45 : !atYear ? 0.3 : curatedAt ? 1 : 0.6;
      let x0min = Infinity, x1max = -Infinity;
      r.segs.forEach((s, j) => {
        const x0 = X(g, s.start), x1 = Math.max(X(g, s.to), x0 + 3);
        x0min = Math.min(x0min, x0); x1max = Math.max(x1max, x1);
        const lit = on || (year !== null && !s.whole && holdsIn(s, year));
        for (const rect of [r.bars[j], r.glows[j]].filter(Boolean)) {
          rect.setAttribute('x', x0); rect.setAttribute('y', cy - BAR / 2); rect.setAttribute('width', x1 - x0); rect.setAttribute('height', BAR);
        }
        if (!s.whole) r.bars[j].setAttribute('stroke', lit ? '#ffffff' : SOLID.stroke);
        else r.bars[j].setAttribute('stroke', on ? '#dfe6f3' : HOLLOW);
      });

      // Name left of the first bar; else right of the last; else over the bar, held inside the view.
      const weight = 500, w = tw(r.name, 12.5, weight);
      let lx = x0min - 6 - w;
      if (lx < g.left + 2) lx = x1max + 6;
      const end = rowEnd(g, free, r);
      if (lx + w > end - 2) lx = clamp(x0min + 6, g.left + 4, end - 4 - w);
      const box = { x: lx, y: cy - 9, w, h: 15 };
      const show = cy - 7 > g.top && cy + 7 < g.H && !occ.some(o => hit(o, box));
      r.label.textContent = show ? r.name : '';
      r.label.setAttribute('x', lx); r.label.setAttribute('y', cy + 4.5);
      r.label.setAttribute('font-weight', weight);
      r.label.setAttribute('fill', on ? '#ffffff' : r.segs.every(s => s.whole) ? '#a9b6cf' : '#e6eefb');
      const hx0 = Math.min(lx, x0min) - 2, hx1 = Math.max(lx + w, x1max) + 2;
      r.hit.setAttribute('x', hx0); r.hit.setAttribute('y', y + 2); r.hit.setAttribute('width', Math.max(0, hx1 - hx0)); r.hit.setAttribute('height', ROW - 4);
    }

    // Candidates: undirected arcs in a gutter left of the time axis, so no arc stands at a year.
    if (cands) {
      const gx = g.left - 10;
      el('rect', { x: g.left - GUTTER + 2, y: g.top, width: GUTTER - 4, height: g.H - g.top, fill: 'rgba(7,10,16,.55)' }, arcs);
      el('line', { x1: g.left - 2, x2: g.left - 2, y1: g.top, y2: g.H, stroke: '#1f2838' }, arcs);
      const many = cands.length > 120;
      const ends = new Set();
      for (const c of cands) {
        const ya = Y(g, c.a.i) + ROW / 2, yb = Y(g, c.b.i) + ROW / 2;
        if (yb < g.top || ya > g.H) continue;
        const touch = pair ? c === pair : active && (c.a === active || c.b === active);
        const d = Math.min(GUTTER - 18, 8 + (c.b.i - c.a.i) * 5);
        el('path', { d: `M${gx},${ya} C${gx - d},${ya} ${gx - d},${yb} ${gx},${yb}`, fill: 'none',
          stroke: touch ? PENCIL_ON : PENCIL, 'stroke-width': touch ? 1.2 : 0.8, 'stroke-dasharray': '2 3',
          opacity: touch ? 0.95 : active || pair ? 0.12 : many ? 0.4 : 0.65 }, arcs);
        ends.add(c.a).add(c.b);
      }
      for (const r of ends) el('circle', { cx: gx, cy: Y(g, r.i) + ROW / 2, r: 1.6, fill: r === active || (pair && (pair.a === r || pair.b === r)) ? PENCIL_ON : PENCIL }, arcs);
    }

    // The year cursor, above the rows.
    if (year !== null && year >= from && year <= to) {
      const x = X(g, year);
      if (x >= g.left && x <= g.right) el('line', { x1: x, x2: x, y1: g.top, y2: g.H, stroke: CURSOR, 'stroke-width': 1.5, opacity: 0.85 }, heads);
    }

    // Axis band, sticky along the top.
    el('rect', { x: 0, y: 0, width: g.W, height: g.top, fill: 'rgba(7,10,16,.9)' }, heads);
    el('line', { x1: 0, x2: g.W, y1: g.top - 0.5, y2: g.top - 0.5, stroke: '#1f2838' }, heads);
    for (const t of tl) el('text', { x: t.x + 4, y: 17, 'font-size': 12, 'font-family': FONT, fill: '#8a96ab' }, heads).textContent = t.label;
    if (cursorText) el('text', { x: cx, y: 17, 'font-size': 12, 'font-weight': 500, 'font-family': FONT, fill: CURSOR }, heads).textContent = cursorText;
    if (cands) el('text', { x: g.left - GUTTER + 6, y: 17, 'font-size': 12, 'font-family': FONT, fill: '#7b8aa6' }, heads).textContent = 'candidates';
  }

  // ── Panel: key: value lines for the row in hand, or the chosen year ────────────────────────────────

  // Rewrites only on change, so a repaint (a hover, say) never drops focus from the Close button.
  let shown = '';
  // A panel that only follows the pointer lets it through, so a row standing under that panel can still be clicked.
  const fill = (html, passing = false) => { if (html !== shown) panel.innerHTML = shown = html; panel.style.pointerEvents = passing ? 'none' : ''; panel.hidden = false; dock(); };
  /** On phone the panel docks just above the legend and the zoom buttons, so the key stays readable. */
  const PHONE = matchMedia('(max-width: 40rem)');
  function dock() {
    if (!PHONE.matches || panel.hidden) { panel.style.bottom = ''; return; }
    const tops = ['legend', 'zoom'].map($).filter(n => n.offsetParent && (n.childElementCount || n.textContent.trim())).map(n => n.getBoundingClientRect().top);
    if (!tops.length) { panel.style.bottom = ''; return; }
    panel.style.bottom = `${Math.round(panel.offsetParent.getBoundingClientRect().bottom - Math.min(...tops) + 6)}px`;
  }
  function paintPanel() {
    if (sel.cand) {
      const c = sel.cand, [p, q] = [c.a, c.b].sort((x, y) => x.name.localeCompare(y.name));
      fill(`${closeBtn}<h2>${esc(candName(c))}</h2>`
        + kv('computed candidate', `${polityLink(p.id, p.name)}, ${polityLink(q.id, q.name)}`, 'pn'));
      return;
    }
    const r = sel.pinned || sel.hover;
    if (r) {
      const out = [`${r === sel.pinned ? closeBtn : ''}<h2>${esc(r.name)}</h2>`];
      for (const s of r.segs) out.push(kv(s.whole ? 'lifespan only' : 'curated years', esc(rangeText(s.start, s.end))));
      if (r.segs.some(s => s.whole)) out.push(kv('tenure here', 'not known'));
      else out.push(kv('lifespan', esc(rangeText(r.polity.start, r.polity.end))));
      const others = (r.polity.territories || []).filter(t => t !== territoryId).sort();
      out.push(kv('other zones', others.length ? others.map(t => `<a href="/territory/?id=${encodeURIComponent(t)}">${esc(placeName(t))}</a>`).join(', ') : 'none'));
      if (cands) {
        const with_ = cands.filter(c => c.a === r || c.b === r).map(c => (c.a === r ? c.b : c.a)).sort((a, b) => a.i - b.i);
        out.push(kv('computed candidates here', with_.length ? with_.map(o => esc(o.name)).join(', ') : 'none', 'pn'));
      }
      out.push(`<a class="go" href="/polity/?id=${encodeURIComponent(r.id)}">Open entry →</a>`);
      fill(out.join(''), r !== sel.pinned);
      return;
    }
    if (year !== null) {
      const at = rows.map(row => ({ row, segs: row.segs.filter(s => holdsIn(s, year)) })).filter(x => x.segs.length);
      const curated = at.filter(x => x.segs.some(s => !s.whole)).map(x => x.row);
      const lifespan = at.filter(x => !x.segs.some(s => !s.whole)).map(x => x.row);
      const names = list => (list.length ? list.map(o => polityLink(o.id, o.name)).join(', ') : 'none');
      fill(`<h2>${esc(formatYear(year))}</h2>`
        + (at.length ? kv('curated years', names(curated)) + kv('lifespan only', names(lifespan)) : kv('recorded', 'nothing curated')));
      return;
    }
    panel.hidden = true;
  }

  const go = () => run().catch(err => { console.error(err); renderLoadError(status, 'This territory'); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
