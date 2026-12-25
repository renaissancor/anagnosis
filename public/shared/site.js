/**
 * Shared page frame and text helpers.
 * Each page has <div id="site-header"></div>, <main id="main"> and
 * <div id="site-footer"></div>. Load this before the page's own script.
 */
const NAV = [
  ['/polity/', 'Polities'], ['/territory/', 'Territories'], ['/history/', 'History'],
  ['/graph.html', 'Graph'], ['/strata/', 'Strata'], ['/religion/', 'Religions'], ['/language/', 'Languages'],
  ['/ethnicity/', 'Peoples'],
];

function currentTheme() {
  const set = document.documentElement.dataset.theme;
  if (set) return set;
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function renderFrame() {
  const here = location.pathname;
  const header = document.getElementById('site-header');
  if (header) {
    header.outerHTML = `
      <a class="skip-link" href="#main">Skip to content</a>
      <header class="site-header">
        <a class="site-name" href="/">Anagnosis</a>
        <nav class="site-nav" aria-label="Sections">
          ${NAV.map(([href, label]) => `<a href="${href}" data-base="${href}"${here === href ? ' aria-current="page"' : ''}>${label}</a>`).join('')}
        </nav>
        <button type="button" class="theme-toggle" id="theme-toggle"></button>
      </header>`;
    refreshNavLinks();
    const button = document.getElementById('theme-toggle');
    const label = () => { button.textContent = currentTheme() === 'dark' ? 'Light theme' : 'Dark theme'; };
    label();
    button.addEventListener('click', () => {
      const next = currentTheme() === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem('theme', next); } catch { /* the choice lasts this page only */ }
      label();
      document.dispatchEvent(new CustomEvent('themechange'));
    });
  }
  const footer = document.getElementById('site-footer');
  if (footer) {
    footer.outerHTML = `<footer class="site-footer"><p>Coverage is uneven by design: a gap here means not yet curated, not that nothing happened. <a href="/#how-to-read">How to read this dataset</a></p></footer>`;
  }
}

try {
  const saved = localStorage.getItem('theme');
  if (saved) document.documentElement.dataset.theme = saved;
} catch { /* follow the system theme */ }

document.addEventListener('DOMContentLoaded', renderFrame);

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/** roman_empire → Roman empire. For ids with no served display name. */
function humanize(id) {
  const words = String(id ?? '').replace(/_/g, ' ').trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** north_africa → North Africa. Territory rows have no display name yet (api.md M3). */
function placeName(id) {
  return String(id ?? '').split('_').map(w => (w === 'us' ? 'US' : w.charAt(0).toUpperCase() + w.slice(1))).join(' ');
}

function formatYear(y) {
  return y < 0 ? `${Math.abs(y)} BCE` : `${y} CE`;
}

/** Empty end means ongoing, per the dataset's year convention. */
function formatDateRange(start, end) {
  if (start === null || start === undefined) return 'Dates not recorded';
  return `${formatYear(start)} – ${end === null || end === undefined ? 'present' : formatYear(end)}`;
}

/** A claim's source links to an entry only when it is a polity. */
function claimPartyHtml(id, name, type = 'polity') {
  return type === 'polity' ? `<a href="/polity/?id=${encodeURIComponent(id)}">${esc(name)}</a>` : esc(humanize(name));
}

function claimSentenceHtml(claim) {
  return `${claimPartyHtml(claim.heir_polity_id, claim.heir_name)} inherits from ${claimPartyHtml(claim.source_id, claim.source_name, claim.source_type)}`;
}

/** "A", "A and B", "A, B and C". */
function andList(items) {
  return items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

/** How the inheritance passed (`transfer_mode`), worded for a reader. */
const TRANSFER_MODE_WORDS = { handover: 'handed over', seizure: 'taken by force', assertion: 'declared by the heir' };

function transferModeText(claim) {
  return claim.transfer_mode ? (TRANSFER_MODE_WORDS[claim.transfer_mode] || humanize(claim.transfer_mode).toLowerCase()) : 'mode not recorded';
}

/** "in 1453 CE", or the silence said when a claim has no year. */
function transferYearText(claim) {
  return Number.isInteger(claim.transfer_year) ? `in ${formatYear(claim.transfer_year)}` : 'year not recorded';
}

/**
 * The claims a claim is in contest with, and whether it contests its own source.
 * Contests are computed by the build, so this is set in pencil, never in ink.
 * `claimsById` names the rival heirs; without it a rival falls back to its claim id.
 */
function contestHtml(claim, claimsById) {
  const rivals = (claim.contested_with || []).map(id => {
    const other = claimsById?.get(id);
    return other ? claimPartyHtml(other.heir_polity_id, other.heir_name) : esc(humanize(id));
  });
  const parts = [];
  if (rivals.length) parts.push(`contested with ${andList(rivals)}`);
  if (claim.contested_with_source) parts.push('contested with its own source, which still existed');
  if (!parts.length) return '';
  return `<p class="claim-meta pencil claim-contest"><span class="contest-mark" aria-hidden="true">⇄</span> Computed: ${parts.join('; ')}.</p>`;
}

/** A lookup from claim id to claim, for naming rivals in contestHtml. */
function claimsByIdOf(claims) {
  return new Map((claims || []).map(c => [c.id, c]));
}

/** Turns a provenance receipt into a link where its prefix is known. */
function provenanceHtml(provenance) {
  return String(provenance ?? '').split('|').map(part => {
    const receipt = part.trim();
    const wp = receipt.match(/^wp:(.+)$/);
    if (wp) return `<a href="https://en.wikipedia.org/wiki/${encodeURIComponent(wp[1])}" rel="noreferrer">Wikipedia: ${esc(wp[1].replace(/_/g, ' '))}</a>`;
    return esc(receipt);
  }).join('; ');
}

/** The failure state every page uses: says what failed and offers a retry. */
function renderLoadError(el, what) {
  el.innerHTML = `<p class="state state-error" role="alert">${esc(what)} could not be loaded from the server.</p>
    <button type="button" class="retry">Try again</button>`;
  el.querySelector('.retry').addEventListener('click', () => location.reload());
}

/**
 * URL state: the reader's choices kept in the query string, so a link reopens the same view.
 * Every view uses the same key for the same thing (presentation.md rule 7 and URL state).
 * Writes use history.replaceState, so choosing does not fill the back button.
 */
const URL_KEYS = Object.freeze(['id', 'year', 'evidence', 'view', 'range', 'panel']);
const URL_KEY_ALIASES = Object.freeze({ id: ['polity'] }); // read on every page, so old /strata/?polity= links still open

/**
 * { id, year, evidence, view, range, panel } from the address. A missing or empty key is null.
 * `year` is a nonzero safe integer (BCE negative, CE positive) or null: there is no year 0 in this
 * dataset, so `year=0` and `-0` read as none, like any other non-year. Other keys are returned as
 * the raw string, and each view checks it against its own allowed values.
 */
function readUrlState() {
  const q = new URLSearchParams(location.search);
  const state = {};
  for (const key of URL_KEYS) {
    let value = q.get(key);
    for (const alias of URL_KEY_ALIASES[key] || []) if (!value) value = q.get(alias);
    state[key] = value === null || value === '' ? null : value;
  }
  state.year = state.year !== null && isUrlYear(state.year) ? Number(state.year) : null;
  return state;
}

/** True for a nonzero safe integer, or a string of one: the only `year` values read or written. */
function isUrlYear(value) {
  const year = typeof value === 'number' ? value : /^-?\d+$/.test(String(value)) ? Number(value) : NaN;
  return Number.isSafeInteger(year) && year !== 0;
}

/**
 * Merges `patch` into the address and replaces the history entry. Only keys in URL_KEYS are accepted.
 * null, undefined, false, '' and a non-finite number remove a key (pass null for a view's default,
 * so default links stay short); `year` is also removed when readUrlState would read it as none
 * (0, -0, a fraction, any non-year). Other values are written as strings. Boolean true throws: a toggle
 * writes its named value (`range: 'full'`), never 1. Keys not in `patch` are kept.
 */
function writeUrlState(patch) {
  const url = new URL(location.href);
  for (const [key, value] of Object.entries(patch)) {
    if (!URL_KEYS.includes(key)) throw new TypeError(`writeUrlState: unknown key "${key}"; add it to URL_KEYS and presentation.md first`);
    if (value === true) throw new TypeError(`writeUrlState: "${key}" takes a named value, not true`);
    for (const alias of URL_KEY_ALIASES[key] || []) url.searchParams.delete(alias);
    let empty = value === null || value === undefined || value === false || value === '' || (typeof value === 'number' && !Number.isFinite(value));
    if (key === 'year' && !empty) empty = !isUrlYear(value);
    if (empty) url.searchParams.delete(key); else url.searchParams.set(key, String(value));
  }
  if (url.href !== location.href) history.replaceState(history.state, '', url);
  refreshNavLinks();
}

/**
 * `path` with the current values of `keys` carried over, for a link to another view:
 * urlWithState('/strata/', ['id', 'year']) → '/strata/?id=ottoman_empire&year=1453'.
 * A query or hash already in `path` is kept, and a key it already sets wins over the carried value.
 * Carry `id` only between views where it names the same kind of entity (presentation.md, URL state).
 */
function urlWithState(path, keys) {
  const now = readUrlState();
  const url = new URL(path, location.href);
  for (const key of keys) {
    if (!URL_KEYS.includes(key)) throw new TypeError(`urlWithState: unknown key "${key}"`);
    if (now[key] !== null && !url.searchParams.has(key)) url.searchParams.set(key, String(now[key]));
  }
  return url.origin === location.origin ? url.pathname + url.search + url.hash : url.href;
}

/**
 * A Gephi Lite link that opens this server's graph export (api.md section 2.4b).
 * Gephi Lite fetches the file from the visitor's browser, and the server binds 127.0.0.1,
 * so the link works only for a visitor on the same machine.
 */
const GEPHI_LITE = 'https://lite.gephi.org/v1.1.2/';
function gephiLiteUrl(path = '/api/graph.json') {
  return `${GEPHI_LITE}?file=${encodeURIComponent(new URL(path, location.origin).href)}`;
}

/** The site nav carries `year` only, to every page; a page that does not read it ignores it. `id` names a different kind of entity on each view. */
function refreshNavLinks() {
  for (const a of document.querySelectorAll('.site-nav a[data-base]')) a.setAttribute('href', urlWithState(a.dataset.base, ['year']));
}
