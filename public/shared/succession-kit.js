/**
 * Shared kit for the sigma succession pages (/graph.html, /polity/, and any later sigma view).
 * One home for the transfer-mode colours and words, and for the small drawing helpers those pages repeated.
 * A plain global, `SuccessionKit`, like the vendored UMD builds; no bundler. A view may destructure it:
 *   const { MODE, MODE_WORD, clamp, yearText } = SuccessionKit;
 * Load after /shared/site.js (kv() uses its esc()) and before the view's own script.
 * Holds no data and fetches nothing. server.js also requires this file for MODE (the /api/graph.json edge
 * colours), so the top level must run in Node: touch no browser global outside a function.
 */
(function (root) {
  'use strict';

  /** Arrow colour per `transfer_mode` (api.md section 2.4a). */
  const MODE = Object.freeze({ handover: '#4fd1a5', seizure: '#ff7a3d', assertion: '#b49cff' });

  /** Short word per `transfer_mode`, for legends and graph labels. Full prose is transferModeText() in site.js. */
  const MODE_WORD = Object.freeze({ handover: 'handed over', seizure: 'taken by force', assertion: 'declared' });

  /** Graph type face; shipped in 400 and 500 only, so a strong label is 500. */
  const FONT = "'Alegreya Sans', system-ui, sans-serif";

  /** Phone layout breakpoint the sigma pages share. */
  const PHONE = typeof matchMedia === 'function' ? matchMedia('(max-width: 40rem)') : null;

  const NOW = new Date().getFullYear();
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /** -44 → "44 BCE", 1453 → "1453" (graph labels carry no "CE"; site.js formatYear() does). */
  const yearText = y => (y < 0 ? `${-y} BCE` : String(y));
  const spanText = p => `${yearText(p.start)} – ${p.end == null ? 'present' : yearText(p.end)}`;

  /** A key/value line for the side panel; `v` is HTML the caller has already escaped. */
  const kv = (k, v, cls = '') => `<p class="kv${cls ? ' ' + cls : ''}"><b>${esc(k)}:</b> ${v}</p>`;
  const CLOSE_BUTTON = '<p class="close"><button type="button" data-close aria-label="Close">×</button></p>';

  /**
   * Piecewise-linear time scale: later centuries get more room. Monotone, so later is always right.
   * x(year) gives graph x; year(x) inverts it.
   */
  const KNOTS = Object.freeze([[-3000, 0], [-1000, 250], [0, 520], [1000, 900], [1500, 1350], [1800, 2000], [2030, 2700]]);
  function timeX(y) {
    if (y <= KNOTS[0][0]) return KNOTS[0][1];
    for (let i = 1; i < KNOTS.length; i++) {
      const [y1, x1] = KNOTS[i];
      if (y <= y1) { const [y0, x0] = KNOTS[i - 1]; return x0 + (y - y0) / (y1 - y0) * (x1 - x0); }
    }
    return KNOTS[KNOTS.length - 1][1];
  }
  function timeYear(x) {
    if (x <= 0) return KNOTS[0][0];
    for (let i = 1; i < KNOTS.length; i++) {
      const [y1, x1] = KNOTS[i];
      if (x <= x1) { const [y0, x0] = KNOTS[i - 1]; return y0 + (x - x0) / (x1 - x0) * (y1 - y0); }
    }
    return KNOTS[KNOTS.length - 1][0];
  }

  /** Appends an SVG element with the given attributes to `parent` and returns it. */
  const SVG_NS = 'http://www.w3.org/2000/svg';
  function svgEl(tag, attrs, parent) {
    const e = document.createElementNS(SVG_NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    parent.appendChild(e);
    return e;
  }

  /** Width in px of `t` set in FONT at `size`, weight 500 when `bold`. */
  let measure = null;
  function textWidth(t, size, bold) {
    if (!measure) measure = document.createElement('canvas').getContext('2d');
    measure.font = `${bold ? 500 : 400} ${size}px ${FONT}`;
    return measure.measureText(t).width;
  }

  root.SuccessionKit = Object.freeze({
    MODE, MODE_WORD, FONT, PHONE, NOW, clamp, yearText, spanText, kv, CLOSE_BUTTON,
    KNOTS, timeX, timeYear, SVG_NS, svgEl, textWidth,
  });
  if (typeof module === 'object' && module.exports) module.exports = root.SuccessionKit; // server.js
})(typeof window !== 'undefined' ? window : globalThis);
