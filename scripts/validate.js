#!/usr/bin/env node

/**
 * Anagnosis data validator — runs against the AUTHORED layer (csvs/, panels/)
 * plus the derived succession CSV. It does not read data/, so it needs no build.
 *
 * Run: node scripts/validate.js   (also `npm test`)
 *
 * Checks
 *   1. Every CSV has exactly the expected header (schema drift)
 *   2. No duplicate primary keys; no CRLF line endings; no list-commas in id-like fields
 *   3. Required fields; start_year <= end_year
 *   4. Every foreign key resolves (polity, junction tables, city tables, figures)
 *   5. Taxonomy parent_id resolves and has no cycles
 *   6. derived/polity_succession.csv: endpoints exist, no self-loops, no duplicate edges,
 *      shared_territories resolve
 *   7. panels/: every cell polity ref resolves (warning — stubs may not exist yet);
 *      every cell ethnicity ref resolves, and no entry has both keys (errors)
 *   8. source.csv: licence is allowlisted, required fields present;
 *      fact_source.csv: table, row, field, and source all resolve
 *   9. id format; year sanity; territory lat/lon range (empty is a warning)
 *  10. Inheritance layer: checks 1-12 of docs/model/inheritance.md (12 is a warning)
 *  11. Plausibility metrics (detail in data/plausibility.md)
 *  12. Documents and roles: every doc indexed, index links resolve, every role in
 *      the write sets (errors); repo paths cited in docs exist (target, counted apart)
 *
 * Warnings and metrics are ratcheted in scripts/warning-baseline.json: they may
 * shrink, never grow. Refresh with: node scripts/validate.js --update-baseline
 *
 * Errors fail the run (exit 1). Warnings are reported in aggregate.
 */

const fs   = require('fs');
const path = require('path');
const csv  = require('../code/lib/csv');
const { ALLOWED_LICENCES } = require('../code/lib/licences');

const ROOT    = path.join(__dirname, '..');
const CSVS    = path.join(ROOT, 'csvs');
const DERIVED = path.join(ROOT, 'derived');
const PANELS  = path.join(ROOT, 'panels');

// ── Expected schemas (authored layer) ─────────────────────────────────────────

const SCHEMA = {
  'polity':            ['id', 'name', 'id_ruling_ethnicity', 'id_ruling_language', 'id_ruling_religion', 'government', 'start_year', 'end_year', 'policies', 'note', 'start_basis', 'end_basis'],
  'polity_territory':  ['territory_id', 'polity_id', 'start_year', 'end_year'],
  'polity_dynasty':    ['polity_id', 'dynasty_id', 'start_year', 'end_year'],
  'territory':         ['id', 'name', 'lat', 'lon'],
  'dynasty':           ['id', 'name', 'ethnicity', 'origin_region', 'note'],
  'figure':            ['polity_id', 'figure_id', 'name', 'role', 'years', 'significance'],
  'government':        ['id', 'name', 'finer_type', 'weber_legitimacy', 'description'],
  'ethnicity':         ['id', 'name', 'parent_id', 'description', 'founded'],
  'language':          ['id', 'name', 'parent_id', 'description', 'founded'],
  'religion':          ['id', 'name', 'parent_id', 'description', 'founded'],
  'city':              ['id', 'name', 'lat', 'lon', 'founding_year', 'abandonment_year', 'region', 'modern_country', 'note'],
  'city_name':         ['city_id', 'name', 'language', 'start_year', 'end_year', 'note'],
  'city_succession':   ['from_city_id', 'to_city_id', 'succession_type', 'year', 'note'],
  'source':            ['id', 'name', 'url', 'licence', 'version', 'retrieved', 'citation', 'note'],
  'fact_source':       ['entity_table', 'entity_id', 'field', 'source_id', 'source_record', 'note'],
  'inheritance_claim': ['id', 'heir_polity_id', 'source_id', 'source_type', 'source_temporal_status', 'transfer_year', 'topology', 'mechanism', 'transfer_mode', 'exclusivity', 'provenance', 'note'],
  'inheritance_axis':  ['claim_id', 'axis', 'stance', 'strength', 'title_key', 'note'],
  'inheritance_recognition': ['claim_id', 'observer_id', 'observer_type', 'degree', 'year', 'note'],
  'axis_terminus':     ['polity_id', 'axis', 'year', 'note'],
};

// Free-text columns where commas are prose, not list separators.
const PROSE_COLUMNS = new Set(['note', 'description', 'significance', 'name', 'citation']);

// Empty means the date has not been assessed yet. See docs/model/polity.md.
const DATE_BASIS = new Set(['', 'recorded', 'estimated', 'first_attested']);

// ── Reporting ─────────────────────────────────────────────────────────────────

// coverage: curation-coverage findings (check 12 of inheritance.md). Reported with
// their own count and excluded from the warning ratchet (owner, 2026-12-06).
// drift: repo paths cited in docs/ that do not exist (section 12). A target, not a
// check: reported with its own count, never fails the run and is not ratcheted.
const report = { errors: 0, warnings: 0, coverage: 0, drift: 0 };
const groups = new Map(); // category → { level, items[] }

function add(level, category, msg) {
  if (!groups.has(category)) groups.set(category, { level, items: [] });
  groups.get(category).items.push(msg);
  report[level === 'error' ? 'errors' : level === 'coverage' || level === 'drift' ? level : 'warnings']++;
}
const err  = (cat, msg) => add('error', cat, msg);
const warn = (cat, msg) => add('warning', cat, msg);
const coverage = (cat, msg) => add('coverage', cat, msg);
const drift = (cat, msg) => add('drift', cat, msg);

function section(title) { console.log(`\n── ${title} ${'─'.repeat(Math.max(0, 56 - title.length))}`); }
function flush(maxExamples = 8) {
  for (const [category, { level, items }] of groups) {
    const mark = level === 'error' ? '✗' : level === 'coverage' || level === 'drift' ? '·' : '⚠';
    console.log(`  ${mark}  ${category}: ${items.length}`);
    // Drift prints every cited path that does not exist. That includes deliberate
    // mentions of past or proposed files, so it is a list to read, not a work order.
    const shown = level === 'drift' ? items.length : maxExamples;
    items.slice(0, shown).forEach(m => console.log(`       ${m}`));
    if (items.length > shown) console.log(`       … ${items.length - shown} more`);
  }
  groups.clear();
}
function ok(msg) { console.log(`  ✓  ${msg}`); }

// ── Load ──────────────────────────────────────────────────────────────────────

const T = {};   // table name → rows
const RAW = {}; // table name → raw text
for (const name of Object.keys(SCHEMA)) {
  const file = path.join(CSVS, `${name}.csv`);
  if (!fs.existsSync(file)) { err('missing CSV', `csvs/${name}.csv`); T[name] = []; continue; }
  RAW[name] = fs.readFileSync(file, 'utf8');
  T[name] = csv.parse(RAW[name]);
}

const ids = {
  polity:     new Set(T.polity.map(r => r.id)),
  territory:  new Set(T.territory.map(r => r.id)),
  dynasty:    new Set(T.dynasty.map(r => r.id)),
  government: new Set(T.government.map(r => r.id)),
  ethnicity:  new Set(T.ethnicity.map(r => r.id)),
  language:   new Set(T.language.map(r => r.id)),
  religion:   new Set(T.religion.map(r => r.id)),
  city:       new Set(T.city.map(r => r.id)),
};

// ── 1. Schema ─────────────────────────────────────────────────────────────────

section('CSV schema');
for (const [name, expected] of Object.entries(SCHEMA)) {
  if (!RAW[name]) continue;
  const actual = csv.headersOf(RAW[name]);
  if (actual.join(',') !== expected.join(',')) {
    err('header mismatch', `${name}.csv has [${actual.join(',')}] expected [${expected.join(',')}]`);
  }
  const rows = csv.parseRows(RAW[name]).slice(1).filter(r => !(r.length === 1 && r[0] === ''));
  const wide = rows.filter(r => r.length !== expected.length).length;
  if (wide) err('ragged rows', `${name}.csv: ${wide} row(s) with a field count ≠ ${expected.length}`);
}
for (const f of fs.readdirSync(CSVS)) {
  if (f.endsWith('.csv') && !SCHEMA[f.slice(0, -4)]) err('CSV not in SCHEMA', f);
}
if (!groups.size) ok('all headers match, no ragged rows'); flush();

// ── 2. Keys, line endings, list-commas ────────────────────────────────────────

section('Primary keys & file hygiene');
const PK = { inheritance_claim: ['id'], inheritance_axis: ['claim_id', 'axis'], inheritance_recognition: ['claim_id', 'observer_id'], axis_terminus: ['polity_id', 'axis'], polity: ['id'], territory: ['id'], dynasty: ['id'], government: ['id'], ethnicity: ['id'], language: ['id'], religion: ['id'], city: ['id'], figure: ['figure_id'],
  polity_territory: ['territory_id', 'polity_id', 'start_year'], polity_dynasty: ['polity_id', 'dynasty_id', 'start_year'], city_name: ['city_id', 'name', 'start_year'], city_succession: ['from_city_id', 'to_city_id'],
  source: ['id'], fact_source: ['entity_table', 'entity_id', 'field', 'source_id'] };
for (const [name, cols] of Object.entries(PK)) {
  const seen = new Set();
  for (const r of T[name]) {
    const key = cols.map(c => r[c]).join('|');
    if (cols.some(c => !r[c]) && cols.length === 1) { err('empty primary key', `${name}.csv row with empty ${cols[0]}`); continue; }
    if (seen.has(key)) err('duplicate primary key', `${name}.csv: ${key}`); else seen.add(key);
  }
}
for (const [name, text] of Object.entries(RAW)) {
  if (text.includes('\r\n')) warn('CRLF line endings', `${name}.csv (normalise to LF: any write through code/lib/csv.js does this)`);
}
for (const [name, expected] of Object.entries(SCHEMA)) {
  for (const r of T[name]) {
    for (const col of expected) {
      if (!PROSE_COLUMNS.has(col) && r[col] && r[col].includes(',')) {
        warn('comma in list/id field', `${name}.csv ${r.id || r[expected[0]]}.${col} = "${r[col]}" (use | for lists, ; in prose)`);
      }
    }
  }
}
if (!groups.size) ok('keys unique, LF endings, no stray commas'); flush();

// ── 3. Required fields & dates ────────────────────────────────────────────────

section('Required fields & dates');
for (const r of T.polity) {
  if (!r.name)                err('polity missing name', r.id);
  if (!r.id_ruling_ethnicity) err('polity missing ruling ethnicity', r.id);
  if (r.start_year === '')    err('polity missing start_year', r.id);
  if (!r.id_ruling_religion)  warn('polity missing religion', r.id);
  if (!r.government)          warn('polity missing government', r.id);
  const s = csv.toInt(r.start_year), e = csv.toInt(r.end_year);
  if (r.start_year !== '' && s === null) err('non-integer year', `polity ${r.id}.start_year = "${r.start_year}"`);
  if (r.end_year !== '' && e === null)   err('non-integer year', `polity ${r.id}.end_year = "${r.end_year}"`);
  if (s !== null && e !== null && s > e) err('start after end', `polity ${r.id}: ${s} > ${e}`);
  for (const col of ['start_basis', 'end_basis']) if (!DATE_BASIS.has(r[col])) err('polity date basis invalid', `${r.id}.${col} = "${r[col]}"`);
}
for (const name of ['polity_territory', 'polity_dynasty']) {
  for (const r of T[name]) {
    const s = csv.toInt(r.start_year), e = csv.toInt(r.end_year);
    if (r.start_year !== '' && s === null) err('non-integer year', `${name} ${r.polity_id}.start_year = "${r.start_year}"`);
    if (s !== null && e !== null && s > e) err('start after end', `${name} ${r.territory_id || r.dynasty_id}/${r.polity_id}: ${s} > ${e}`);
  }
}
if (!groups.size) ok('all required fields present, dates ordered'); flush();

// ── 4. Foreign keys ───────────────────────────────────────────────────────────

section('Foreign keys');
function fk(level, table, row, col, target, label = row.id || row[Object.keys(row)[0]]) {
  const v = row[col];
  if (v && !ids[target].has(v)) add(level, `${table}.${col} → ${target}`, `${label}: "${v}"`);
}
for (const r of T.polity) {
  fk('error', 'polity', r, 'id_ruling_ethnicity', 'ethnicity');
  fk('error', 'polity', r, 'id_ruling_language',  'language');
  fk('error', 'polity', r, 'id_ruling_religion',  'religion');
  fk('error', 'polity', r, 'government',          'government');
}
for (const r of T.polity_territory) {
  fk('error', 'polity_territory', r, 'territory_id', 'territory', `${r.territory_id}/${r.polity_id}`);
  fk('error', 'polity_territory', r, 'polity_id',    'polity',    `${r.territory_id}/${r.polity_id}`);
}
for (const r of T.polity_dynasty) {
  fk('error', 'polity_dynasty', r, 'polity_id',  'polity',  `${r.polity_id}/${r.dynasty_id}`);
  fk('error', 'polity_dynasty', r, 'dynasty_id', 'dynasty', `${r.polity_id}/${r.dynasty_id}`);
}
for (const r of T.figure)          fk('error', 'figure', r, 'polity_id', 'polity', r.figure_id);
for (const r of T.dynasty)         fk('warning', 'dynasty', r, 'ethnicity', 'ethnicity');
for (const r of T.city_name)       fk('error', 'city_name', r, 'city_id', 'city', `${r.city_id}/${r.name}`);
for (const r of T.city_succession) { fk('error', 'city_succession', r, 'from_city_id', 'city', `${r.from_city_id}→${r.to_city_id}`); fk('error', 'city_succession', r, 'to_city_id', 'city', `${r.from_city_id}→${r.to_city_id}`); }
if (!groups.size) ok('all foreign keys resolve'); flush();

// ── 5. Taxonomy trees ─────────────────────────────────────────────────────────

section('Taxonomy trees (parent_id)');
for (const name of ['ethnicity', 'language', 'religion']) {
  const byId = new Map(T[name].map(r => [r.id, r]));
  for (const r of T[name]) {
    if (r.parent_id && !byId.has(r.parent_id)) err(`${name} parent_id unresolved`, `${r.id} → "${r.parent_id}"`);
    const seen = new Set([r.id]);
    let cur = byId.get(r.parent_id);
    while (cur) {
      if (seen.has(cur.id)) { err(`${name} parent cycle`, `involving ${cur.id}`); break; }
      seen.add(cur.id); cur = byId.get(cur.parent_id);
    }
  }
}
if (!groups.size) ok('all parents resolve, no cycles'); flush();

// ── 6. Derived succession edges ───────────────────────────────────────────────

section('derived/polity_succession.csv');
const succFile = path.join(DERIVED, 'polity_succession.csv');
let succ = [];
if (!fs.existsSync(succFile)) {
  warn('derived file missing', 'derived/polity_succession.csv — run `npm run make:succession-edges`');
} else {
  succ = csv.readFile(succFile);
  const seen = new Set();
  const RELATIONS = new Set(['kin', 'coexisted', 'continuation', 'replacement', 'revival', 'later_occupant']);
  for (const s of succ) {
    const key = `${s.from_polity_id}→${s.to_polity_id}`;
    if (!s.from_polity_id || !s.to_polity_id) { err('succession missing endpoint', JSON.stringify(s)); continue; }
    if (s.from_polity_id === s.to_polity_id)  err('succession self-loop', key);
    if (!ids.polity.has(s.from_polity_id))    err('succession endpoint not a polity', `from ${s.from_polity_id}`);
    if (!ids.polity.has(s.to_polity_id))      err('succession endpoint not a polity', `to ${s.to_polity_id}`);
    if (seen.has(key)) err('duplicate succession edge', key); else seen.add(key);
    for (const t of csv.splitPipe(s.shared_territories)) if (!ids.territory.has(t)) err('shared_territory unresolved', `${key}: ${t}`);
    if (!RELATIONS.has(s.relation)) err('succession bad relation', `${key}: "${s.relation}"`);
  }
  if (!groups.size) ok(`${succ.length} edges valid`);
}
flush();

// ── 7. Panels ─────────────────────────────────────────────────────────────────

section('panels/ polity references');
function walkPanels(dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walkPanels(p));
    else if (e.name.endsWith('.json')) {
      try { out.push({ file: p, data: JSON.parse(fs.readFileSync(p, 'utf8')) }); }
      catch (ex) { err('panel JSON unparsable', `${path.relative(ROOT, p)}: ${ex.message}`); }
    }
  }
  return out;
}
const panels = walkPanels(PANELS);
let cellCount = 0;
const unresolvedRefs = new Map();
for (const { file, data } of panels) {
  const panelId = data.id || path.basename(file, '.json');
  for (const row of (data.rows || [])) for (const cell of (row.cells || [])) {
    const entries = [cell, ...(cell.stack || []), ...(cell.split || [])];
    for (const entry of entries) {
      if (entry !== cell) cellCount++;
      if (entry.polity && entry.ethnicity) err('panel entry has both polity and ethnicity', `${panelId}: ${entry.label}`);
      if (entry.ethnicity && !ids.ethnicity.has(entry.ethnicity)) err('panel ethnicity ref not in ethnicity.csv', `${panelId}: "${entry.ethnicity}"`);
      if (entry.polity && !ids.polity.has(entry.polity)) {
        unresolvedRefs.set(entry.polity, (unresolvedRefs.get(entry.polity) || 0) + 1);
        if (!unresolvedRefs.has(`${entry.polity}@${panelId}`)) unresolvedRefs.set(`${entry.polity}@${panelId}`, 0);
      }
    }
  }
}
const distinctUnresolved = [...unresolvedRefs.keys()].filter(k => !k.includes('@'));
for (const id of distinctUnresolved) warn('panel polity ref not in polity.csv', `${id} (${unresolvedRefs.get(id)} cell(s))`);
if (!panels.length) warn('no panels found', 'panels/ is empty or missing');
else if (!distinctUnresolved.length) ok(`${panels.length} panels, ${cellCount} cells — all polity refs resolve`);
else console.log(`  ·  ${panels.length} panels, ${cellCount} cells, ${distinctUnresolved.length} distinct unresolved polity ids`);
flush(15);

// ── 8. Sources & provenance ───────────────────────────────────────────────────

section('Sources & provenance');
for (const r of T.source) {
  if (!ALLOWED_LICENCES.has(r.licence)) err('source licence not allowed', `${r.id}: "${r.licence}" (see docs/model/source.md)`);
  for (const col of ['name', 'url', 'version', 'citation']) if (!r[col]) err('source missing field', `${r.id}.${col}`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(r.retrieved)) err('source retrieved not YYYY-MM-DD', `${r.id}: "${r.retrieved}"`);
}
const sourceIds = new Set(T.source.map(r => r.id));
const usedSources = new Set();
const rowKeys = {}; // table name → set of primary keys, built on first use
for (const r of T.fact_source) {
  const label = `${r.entity_table}/${r.entity_id}`;
  usedSources.add(r.source_id);
  if (!sourceIds.has(r.source_id)) err('fact_source.source_id → source', `${label}: "${r.source_id}"`);
  if (!PK[r.entity_table] || r.entity_table === 'source' || r.entity_table === 'fact_source') { err('fact_source table unknown', label); continue; }
  rowKeys[r.entity_table] ??= new Set(T[r.entity_table].map(row => PK[r.entity_table].map(c => row[c]).join('|')));
  if (!rowKeys[r.entity_table].has(r.entity_id)) err('fact_source row not found', label);
  if (r.field && !SCHEMA[r.entity_table].includes(r.field)) err('fact_source field unknown', `${label}.${r.field}`);
}
for (const r of T.source) if (!usedSources.has(r.id)) warn('source unused', `${r.id} (no fact_source row points to it)`);
if (!groups.size) ok(`${T.source.length} sources, ${T.fact_source.length} provenance rows`); flush();

// ── 9. id format & year sanity ────────────────────────────────────────────────

section('id format & years');
// Existing ids use unicode letters and apostrophes (goktürk_khaganate, k'iche'),
// so reject only clear mistakes.
const BAD_ID = /[\sA-Z",;]/;
const YEAR_COLS = { polity: ['start_year', 'end_year'], city: ['founding_year', 'abandonment_year'] };
const CURRENT_YEAR = new Date().getFullYear();
for (const [name, expected] of Object.entries(SCHEMA)) {
  if (!expected.includes('id')) continue;
  for (const r of T[name]) if (r.id && BAD_ID.test(r.id)) err('malformed id', `${name}.csv "${r.id}"`);
}
for (const [name, cols] of Object.entries(YEAR_COLS)) {
  for (const r of T[name]) for (const col of cols) {
    if (r[col] === '') continue;
    const y = Number(r[col]);
    if (!Number.isInteger(y) || y < -10000 || y > CURRENT_YEAR + 1) err('insane year', `${name}.csv ${r.id}.${col} = "${r[col]}"`);
  }
}
for (const r of T.city) {
  if (r.founding_year !== '' && r.abandonment_year !== '' && +r.founding_year > +r.abandonment_year) err('start after end', `city.csv ${r.id}`);
}
// Territory display anchor (docs/model/territory.md section 3). Empty is a
// warning so the run passes while the values are being filled.
for (const r of T.territory) {
  const lat = r.lat ?? '', lon = r.lon ?? '';
  if (lat === '' && lon === '') { warn('territory missing lat/lon', r.id); continue; }
  if (lat === '' || lon === '') { err('territory lat/lon half-filled', `${r.id}: lat "${lat}" lon "${lon}"`); continue; }
  const DECIMAL = /^-?\d+(\.\d+)?$/;
  const la = DECIMAL.test(lat) ? Number(lat) : NaN, lo = DECIMAL.test(lon) ? Number(lon) : NaN;
  if (!(la >= -90 && la <= 90))    err('territory lat not a number in [-90, 90]', `${r.id}.lat = "${lat}"`);
  if (!(lo >= -180 && lo <= 180)) err('territory lon not a number in [-180, 180]', `${r.id}.lon = "${lon}"`);
}
if (!groups.size) ok('all ids, years and territory coordinates well-formed'); flush();

// ── 10. Inheritance layer ─────────────────────────────────────────────────────

section('Inheritance layer');
const INH = {
  source_type:            new Set(['polity', 'ethnicity', 'religion', 'civilization', 'stateless_people']),
  topology:               new Set(['continuation', 'fission', 'fusion', 'secession', 'absorption']),
  mechanism:              new Set(['transformation', 'conquest', 'partition', 'collapse', 'unification',
                                   'personal_union', 'secession', 'dissolution', 'revival', 'translatio',
                                   'title_transfer', 'colonial_independence']),
  transfer_mode:          new Set(['handover', 'seizure', 'assertion']),
  exclusivity:            new Set(['exclusive', 'shared']),
  axis:                   new Set(['territory', 'ruling_ethnicity', 'state_religion', 'court_language',
                                   'dynasty', 'administrative_apparatus', 'legal_tradition', 'name_symbols',
                                   'political_legitimacy', 'title', 'diplomatic_personality']),
  stance:                 new Set(['affirmed', 'repudiated', 'transformed']),
  degree:                 new Set(['recognized', 'partial', 'rejected']),
  observer_type:          new Set(['polity', 'institution']),
};
// Check numbers below are those of inheritance.md, "Checks the validator enforces".
const INT_RE = /^-?\d+$/;
const TITLE_KEY_RE = /^[a-z][a-z0-9]*(_[a-z0-9]+)*$/;
const TITLE_KEY_AXES = new Set(['title', 'political_legitimacy']);
const polityIds = new Set(T.polity.map(r => r.id));
const polityRow = new Map(T.polity.map(r => [r.id, r]));
const SOURCE_SETS = { polity: polityIds, ethnicity: new Set(T.ethnicity.map(r => r.id)), religion: new Set(T.religion.map(r => r.id)) };
const claimIds = new Set();
// Check 4: one claim per (heir, source); a source is identified by its type and
// id, since ethnicity and religion ids can coincide.
const claimByHeirSource = new Map();
for (const c of T.inheritance_claim) {
  const ctx = c.id;
  if (claimIds.has(c.id)) err('inheritance duplicate claim', ctx);
  claimIds.add(c.id);
  const heirSource = `${c.heir_polity_id}|${c.source_type}|${c.source_id}`;
  if (claimByHeirSource.has(heirSource)) {
    err('inheritance duplicate (heir, source)', `${ctx} repeats ${claimByHeirSource.get(heirSource)}: ${c.heir_polity_id} ← ${c.source_type}:${c.source_id}`);
  } else claimByHeirSource.set(heirSource, ctx);
  if (!polityIds.has(c.heir_polity_id)) err('inheritance heir → polity', `${ctx}: "${c.heir_polity_id}"`);
  if (SOURCE_SETS[c.source_type] && !SOURCE_SETS[c.source_type].has(c.source_id)) err('inheritance source_id', `${ctx}: "${c.source_id}" not in ${c.source_type}`);
  // Check 11 before the enum, so dynastic_change gets its own message.
  if (c.mechanism === 'dynastic_change') err('inheritance dynastic_change is not a mechanism (check 11)', ctx);
  // Check 2 (transfer_mode) with the other claim enums.
  for (const f of ['source_type', 'topology', 'mechanism', 'transfer_mode', 'exclusivity']) {
    if (f === 'mechanism' && c.mechanism === 'dynastic_change') continue;
    if (!INH[f].has(c[f])) err('inheritance bad enum', `${ctx}.${f} = "${c[f]}"`);
  }
  // Check 3: the status is computed for a polity source, authored otherwise.
  if (c.source_type === 'polity') {
    if (c.source_temporal_status !== '') err('inheritance source_temporal_status (check 3)', `${ctx}: must be empty for a polity source, is "${c.source_temporal_status}"`);
  } else if (!['ongoing', 'abstract'].includes(c.source_temporal_status)) {
    err('inheritance source_temporal_status (check 3)', `${ctx}: must be ongoing or abstract for a ${c.source_type} source, is "${c.source_temporal_status}"`);
  }
  // Check 5: transfer year present, an integer, heir start-1 .. heir end (open when empty).
  const heir = polityRow.get(c.heir_polity_id);
  if (!INT_RE.test(c.transfer_year)) err('inheritance transfer_year (check 5)', `${ctx}: "${c.transfer_year}" is not an integer`);
  else if (heir) {
    const y = +c.transfer_year;
    if (y < +heir.start_year - 1 || (heir.end_year !== '' && y > +heir.end_year)) {
      err('inheritance transfer_year (check 5)', `${ctx}: ${y} outside heir ${heir.id} ${heir.start_year - 1}..${heir.end_year || ''}`);
    }
  }
  // Check 6: mechanism and mode agree.
  if (c.mechanism === 'conquest' && c.transfer_mode !== 'seizure') err('inheritance mechanism/mode (check 6)', `${ctx}: conquest requires seizure, is "${c.transfer_mode}"`);
  if ((c.mechanism === 'translatio' || c.mechanism === 'revival') && c.transfer_mode !== 'assertion') err('inheritance mechanism/mode (check 6)', `${ctx}: ${c.mechanism} requires assertion, is "${c.transfer_mode}"`);
  // Check 7: handed over or taken by force from a polity source → computed gap ≤ 1.
  // Gap = max(0, transfer year − source end_year); 0 when the source end is empty.
  if (c.source_type === 'polity' && (c.transfer_mode === 'handover' || c.transfer_mode === 'seizure') && INT_RE.test(c.transfer_year)) {
    const src = polityRow.get(c.source_id);
    const gap = src && src.end_year !== '' ? Math.max(0, +c.transfer_year - +src.end_year) : 0;
    if (gap > 1) err('inheritance gap rule (check 7)', `${ctx}: ${c.transfer_mode} with gap ${gap} (source ${c.source_id} ended ${src.end_year}, transfer ${c.transfer_year})`);
  }
  if (!c.id) err('inheritance empty claim id', c.heir_polity_id);
  if (!/^(wp|wd|panel|ref):.+/.test(c.provenance)) err('inheritance bad provenance', `${ctx}: "${c.provenance}"`);
}
const claimsWithTitleKey = new Set();
for (const a of T.inheritance_axis) {
  const ctx = `${a.claim_id}/${a.axis}`;
  if (!claimIds.has(a.claim_id)) err('inheritance axis → claim', ctx);
  if (!INH.axis.has(a.axis)) err('inheritance bad enum', `${ctx} axis`);
  // Check 2: stance is required and has three values (neutral is removed).
  if (!INH.stance.has(a.stance)) err('inheritance stance (check 2)', `${ctx}: "${a.stance}"`);
  if (a.strength !== '' && !(+a.strength >= 1 && +a.strength <= 5)) err('inheritance strength out of 1-5', ctx);
  // Check 9: title_key is snake_case and only on title / political_legitimacy rows.
  if (a.title_key !== '') {
    claimsWithTitleKey.add(a.claim_id);
    if (!TITLE_KEY_RE.test(a.title_key)) err('inheritance title_key format (check 9)', `${ctx}: "${a.title_key}"`);
    if (!TITLE_KEY_AXES.has(a.axis)) err('inheritance title_key axis (check 9)', `${ctx}: title_key only on title or political_legitimacy`);
  }
}
// Check 8: an exclusive claim has at least one axis row with a title_key.
for (const c of T.inheritance_claim) {
  if (c.exclusivity === 'exclusive' && !claimsWithTitleKey.has(c.id)) err('inheritance exclusive without title_key (check 8)', c.id);
}
for (const r of T.inheritance_recognition) {
  const ctx = `${r.claim_id}/${r.observer_id}`;
  if (!claimIds.has(r.claim_id)) err('inheritance recognition → claim', ctx);
  if (!INH.degree.has(r.degree)) err('inheritance bad enum', `${ctx} degree "${r.degree}"`);
  if (!INH.observer_type.has(r.observer_type)) err('inheritance bad enum', `${ctx} observer_type "${r.observer_type}"`);
  else if (r.observer_type === 'polity' && !polityIds.has(r.observer_id)) err('inheritance observer → polity', ctx);
  // Check 10: recognition year is empty or an integer.
  if (r.year !== '' && !INT_RE.test(r.year)) err('inheritance recognition year (check 10)', `${ctx}: "${r.year}"`);
}
for (const t of T.axis_terminus) {
  if (!polityIds.has(t.polity_id)) err('axis_terminus → polity', t.polity_id);
  if (!INH.axis.has(t.axis)) err('inheritance bad enum', `terminus ${t.polity_id} axis "${t.axis}"`);
}
// Check 12 (warning, as a coverage count outside the ratchet): every polity
// boundary has a claim or an axis_terminus row. Boundary reading decided by the
// owner on 2026-12-06: a START is covered only by a claim with the polity as
// heir and transfer_year within start-1..start+1; an END by a claim with the
// polity as a polity source and transfer_year within end-1..end+1, or by any
// axis_terminus row on the polity. A claim acquired mid-life covers no boundary.
{
  const near = (y, b) => INT_RE.test(y) && Math.abs(+y - +b) <= 1;
  const withTerminus = new Set(T.axis_terminus.map(t => t.polity_id));
  for (const p of T.polity) {
    const startCovered = T.inheritance_claim.some(c => c.heir_polity_id === p.id && near(c.transfer_year, p.start_year));
    if (!startCovered) coverage('inheritance boundary without claim (check 12)', `${p.id} start ${p.start_year}`);
    if (p.end_year === '' || withTerminus.has(p.id)) continue;
    const endCovered = T.inheritance_claim.some(c => c.source_type === 'polity' && c.source_id === p.id && near(c.transfer_year, p.end_year));
    if (!endCovered) coverage('inheritance boundary without claim (check 12)', `${p.id} end ${p.end_year}`);
  }
}
if (!groups.size) ok(`${T.inheritance_claim.length} claims, ${T.axis_terminus.length} terminus records`); flush();

// ── 11. Plausibility metrics ──────────────────────────────────────────────────

// Machine checks prove coherence, not truth, but wrong history tends to be
// incoherent, so these flag where review should concentrate.
section('Plausibility metrics');
const polityById = new Map(T.polity.map(p => [p.id, p]));
const plaus = { no_people_no_land_edges: [], gap_over_200: [], start_inversions: [], long_lived_polities: [] };
// start_inversions compares tenure with tenure, as the generator orders pairs:
// on each territory it sorts tenures by start, then the longer end first (an
// open end counts as longest). An edge that lists shared territories is in
// order when, on at least one of them, some from-polity tenure sorts no later
// than some to-polity tenure: an earlier start, or the same start with an end
// no shorter. When start and end are both equal, the generator falls back to
// input order, which this check cannot see, so such a pair passes either way.
// An edge with no shared territory came from an attribute match and is ordered
// by polity start_year.
const tenures = new Map(); // `${polity}|${territory}` → [{ start, end }, …]
for (const r of T.polity_territory) {
  const k = `${r.polity_id}|${r.territory_id}`;
  if (!tenures.has(k)) tenures.set(k, []);
  tenures.get(k).push({ start: +r.start_year, end: r.end_year === '' ? Infinity : +r.end_year });
}
const landOf = new Map(); // polity → Set of territories it ever held
for (const r of T.polity_territory) {
  if (!landOf.has(r.polity_id)) landOf.set(r.polity_id, new Set());
  landOf.get(r.polity_id).add(r.territory_id);
}
const sortsNoLater = (a, b) => a.start < b.start || (a.start === b.start && a.end >= b.end);
for (const e of succ) {
  const key = `${e.from_polity_id} → ${e.to_polity_id}`;
  // Neither people nor land, read from layer 1 as the generator tests them:
  // "people" is the two polities' ruling ethnicity (not the same_ethnicity flag),
  // "land" is any territory both held at any time in either lifetime (not the
  // shared_territories column, which lists only the territory strategy's hits).
  const fromP = polityById.get(e.from_polity_id), toP = polityById.get(e.to_polity_id);
  const samePeople = !!fromP && !!toP && fromP.id_ruling_ethnicity !== '' && fromP.id_ruling_ethnicity === toP.id_ruling_ethnicity;
  const fromLand = landOf.get(e.from_polity_id) || new Set();
  const sameLand = [...(landOf.get(e.to_polity_id) || [])].some(t => fromLand.has(t));
  if (!samePeople && !sameLand) plaus.no_people_no_land_edges.push(key);
  if (+e.temporal_gap_years > 200) plaus.gap_over_200.push(`${key} (gap ${e.temporal_gap_years}y)`);
  const terrs = csv.splitPipe(e.shared_territories);
  if (terrs.length) {
    const inOrder = terrs.some(tr => {
      const fromT = tenures.get(`${e.from_polity_id}|${tr}`) || [], toT = tenures.get(`${e.to_polity_id}|${tr}`) || [];
      return fromT.some(a => toT.some(b => sortsNoLater(a, b)));
    });
    if (!inOrder) plaus.start_inversions.push(`${key} (tenure on ${terrs.join('|')})`);
  } else {
    const f = polityById.get(e.from_polity_id), t = polityById.get(e.to_polity_id);
    if (f && t && +t.start_year < +f.start_year) plaus.start_inversions.push(`${key} (${t.start_year} < ${f.start_year})`);
  }
}
for (const p of T.polity) {
  if (p.end_year !== '' && +p.end_year - +p.start_year > 1200) plaus.long_lived_polities.push(`${p.id} (${p.start_year}..${p.end_year})`);
}
const plausCounts = Object.fromEntries(Object.entries(plaus).map(([k, v]) => [k, v.length]));
for (const [k, v] of Object.entries(plausCounts)) console.log(`  ·  ${k}: ${v}`);
const reportLines = ['# Plausibility report', '', 'Generated by scripts/validate.js. Do not edit.', ''];
for (const [k, list] of Object.entries(plaus)) reportLines.push(`## ${k} (${list.length})`, '', ...list.map(i => `- ${i}`), '');
fs.mkdirSync(path.join(ROOT, 'data'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'data', 'plausibility.md'), reportLines.join('\n'));

// ── 12. Documents and roles ──────────────────────────────

section('Documents and roles');
const docIndex = fs.readFileSync(path.join(ROOT, 'docs', 'README.md'), 'utf8');
const archDoc = fs.readFileSync(path.join(ROOT, 'docs', 'ARCHITECTURE.md'), 'utf8');
const walkDocs = rel => fs.readdirSync(path.join(ROOT, 'docs', rel), { withFileTypes: true }).flatMap(e => {
  const p = path.posix.join(rel, e.name);
  if (p === 'brainstorm') return [];
  return e.isDirectory() ? walkDocs(p) : e.name.endsWith('.md') ? [p] : [];
});
for (const rel of walkDocs('')) {
  if (rel !== 'README.md' && !docIndex.includes(`](${rel})`)) err('docs', `docs/${rel} is not in docs/README.md`);
}
for (const [, target] of docIndex.matchAll(/\]\(([^)#]+)[^)]*\)/g)) {
  if (!/^https?:/.test(target) && !fs.existsSync(path.join(ROOT, 'docs', target))) err('docs', `docs/README.md links to missing ${target}`);
}
const writeSets = archDoc.slice(archDoc.indexOf('### Write sets'), archDoc.indexOf('### Enforced and target')).split('\n').filter(l => l.startsWith('|')).join('\n');
for (const f of fs.readdirSync(path.join(ROOT, '.claude', 'agents'))) {
  const role = f.replace(/\.md$/, '');
  if (!role.startsWith('source-') && !writeSets.includes(`\`${role}\``)) err('docs', `role ${role} is not in the write sets`);
}
if (!groups.size) ok('every doc indexed, every role named'); flush();

// Doc path drift (target). Inline-code spans and links in docs/**/*.md outside
// docs/brainstorm/ that name a repo path must exist (fs.existsSync, not git
// ls-files, so the check needs no git). Repo paths are those under the
// directories below, the tracked data/index.js and data/README.md, and the tracked
// top-level files; other data/ paths are untracked build output and are skipped.
// Backtick paths are read from the repo root; links relative to the doc, or from
// the root when they start with /. Fenced blocks (indented too) and URLs are
// skipped, and so are paths with a glob or placeholder (* < { | [ ?). A trailing
// #anchor or :line suffix (:12, :12,40-44, :L79) is cut first.
const REPO_PATH = /^(?:(?:csvs|panels|public|code|scripts|docs|derived|\.claude)\/|data\/(?:index\.js|README\.md)$|(?:server\.js|package\.json|package-lock\.json|README\.md|CLAUDE\.md|LICENSE|LICENSE-DATA\.md)$)/;
for (const rel of walkDocs('')) {
  const text = fs.readFileSync(path.join(ROOT, 'docs', rel), 'utf8').replace(/^[ \t]*```[\s\S]*?^[ \t]*```/gm, '');
  const cited = [
    ...[...text.matchAll(/`([^`\n]+)`/g)].map(([, t]) => [t.trim().split(/\s+/)[0], false]),
    ...[...text.matchAll(/\]\(([^)\s]+)\)/g)].map(([, t]) => [t, true]),
  ];
  const seen = new Set();
  for (const [raw, isLink] of cited) {
    if (/^[a-z][a-z0-9+.-]*:/i.test(raw) || raw.startsWith('#')) continue;
    const t = raw.replace(/#.*$/, '').replace(/:L?\d[\d,–L-]*$/, '').replace(/[.,;:)]+$/, '');
    if (!t || /[*<{|[?]/.test(t)) continue;
    const repo = !isLink ? t
      : t.startsWith('/') ? path.posix.normalize(t.slice(1))
      : path.posix.normalize(path.posix.join('docs', path.posix.dirname(rel), t));
    if (!REPO_PATH.test(repo) || seen.has(repo) || fs.existsSync(path.join(ROOT, repo))) continue;
    seen.add(repo);
    drift('doc path drift (target)', `docs/${rel} cites missing ${repo}`);
  }
}
if (!report.drift) ok('every repo path cited in docs exists'); flush();

// ── Summary ───────────────────────────────────────────────────────────────────

console.log('\n' + '─'.repeat(59));
console.log(`Polities: ${T.polity.length}  |  Territories: ${T.territory.length}  |  Junction rows: ${T.polity_territory.length}  |  Dynasties: ${T.dynasty.length}`);
console.log(`Ethnicities: ${T.ethnicity.length}  |  Languages: ${T.language.length}  |  Religions: ${T.religion.length}  |  Governments: ${T.government.length}`);
console.log(`Figures: ${T.figure.length}  |  Cities: ${T.city.length}  |  Succession edges: ${succ.length}  |  Panels: ${panels.length} (${cellCount} cells)`);
console.log(`Sources: ${T.source.length}  |  Provenance rows: ${T.fact_source.length}`);
console.log(`Inheritance coverage (check 12, not ratcheted): ${report.coverage} polity boundaries without a claim or terminus`);
console.log(`Doc path drift (target, not ratcheted): ${report.drift} missing repo paths cited in docs/`);
console.log('');

// ── Warning ratchet ───────────────────────────────────────────────────────────

const baselineFile = path.join(__dirname, 'warning-baseline.json');
const baseline = fs.existsSync(baselineFile) ? JSON.parse(fs.readFileSync(baselineFile, 'utf8')) : null;
if (process.argv.includes('--update-baseline')) {
  fs.writeFileSync(baselineFile, JSON.stringify({ warnings: report.warnings, metrics: plausCounts }, null, 2) + '\n');
  console.log(`Baseline updated: ${report.warnings} warnings\n`);
} else if (baseline) {
  if (report.warnings > baseline.warnings) err('ratchet', `warning count grew: ${report.warnings} > ${baseline.warnings}`);
  for (const [k, v] of Object.entries(baseline.metrics)) {
    if ((plausCounts[k] ?? 0) > v) err('ratchet', `metric ${k} grew: ${plausCounts[k]} > ${v}`);
  }
  flush();
}

if (report.errors > 0) { console.error(`FAILED: ${report.errors} error(s), ${report.warnings} warning(s)\n`); process.exit(1); }
else if (report.warnings > 0) console.warn(`PASSED with ${report.warnings} warning(s)\n`);
else console.log('PASSED — data is clean\n');
