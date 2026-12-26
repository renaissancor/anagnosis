#!/usr/bin/env node
// ============================================================
// Deduplicate panel labels → canonical entities, then write
// `polity` fields back into history JSON files.
//
// Usage: node scripts/dedup_and_link.js [--dry-run]
//
// Without --dry-run it writes:
//   derived/canonical_entities.csv  — deduplicated entity list (always rewritten)
//   panels/**/*.json               — layer 1; each panel whose polity fields change
//
// With --dry-run it writes nothing. It prints the same summary, then
// the panel files it would rewrite and whether canonical_entities.csv
// would change.
//
// A real run writes layer 1, so only a curator runs it (docs/ARCHITECTURE.md,
// Write sets).
// ============================================================

const fs = require('fs');
const path = require('path');
const csv = require('../code/lib/csv');

const DRY_RUN = process.argv.includes('--dry-run');
const BASE = path.join(__dirname, '..');
const HISTORY_DIR = path.join(BASE, 'panels');
const ENTITIES_OUT = path.join(BASE, 'derived', 'canonical_entities.csv');

// ─── LOAD EXISTING POLITIES ──────────────────────────────

const existingPolities = new Map( // id → name
  csv.readFile(path.join(BASE, 'csvs', 'polity.csv')).filter(r => r.id).map(r => [r.id, r.name])
);

// ─── NORMALIZATION HELPERS ────────────────────────────────

// Strip native script in parens: (清), (唐), (한국), (Кирилл)
function stripNativeScript(label) {
  return label
    .replace(/\s*\([^)]*[\u4e00-\u9fff\u3040-\u309f\u30a0-\u30ff\uac00-\ud7af\u0400-\u04ff][^)]*\)/g, '')
    .trim();
}

// Strip ALL parenthetical qualifiers — handles unclosed parens too
function stripAllParens(label) {
  return label
    .replace(/\s*\([^)]*\)?/g, '')
    .trim();
}

// Strip trailing state descriptors
const TRAILING_DESCRIPTORS = /\b(forming|declining|continued|continuing|briefly|restored|expanding|consolidating|fragmentation|fragmenting|remnants?|resists?\s+\w+|semi[- ]independent|de facto|nominal|puppet|vassal|tributary)$/i;

function stripTrailingDescriptors(label) {
  let result = label;
  // Iteratively strip trailing descriptors
  for (let i = 0; i < 3; i++) {
    const prev = result;
    result = result.replace(TRAILING_DESCRIPTORS, '').replace(/[\s,·—]+$/, '').trim();
    if (result === prev) break;
  }
  return result || label; // don't return empty
}

// Extract core entity from a label
function extractCore(label) {
  // Step 1: Strip native script
  let core = stripNativeScript(label);

  // Step 2: Take only the part before em-dash (polity part)
  const dashIdx = core.indexOf('—');
  if (dashIdx > 0) {
    core = core.substring(0, dashIdx).trim();
  }

  // Step 3: Remove arrow transitions — take first part
  const arrowIdx = core.indexOf('→');
  if (arrowIdx > 0) {
    core = core.substring(0, arrowIdx).trim();
  }

  // Step 4: Strip parenthetical qualifiers
  core = stripAllParens(core);

  // Step 5: Strip trailing descriptors
  core = stripTrailingDescriptors(core);

  // Step 6: Strip middle-dot lists to first item if the items aren't part of name
  if (core.includes('·')) {
    const parts = core.split('·').map(s => s.trim());
    if (parts[0].split(/\s+/).length >= 2) {
      core = parts[0];
    }
  }

  // Step 7: Split on " / " — take first part for combined labels
  // e.g., "Ghaznavid / Ghurid" → "Ghaznavid"
  if (core.includes(' / ')) {
    core = core.split(' / ')[0].trim();
  }

  return core.trim();
}

// ─── EXPLICIT SYNONYM MAP ────────────────────────────────
// From gold-standard curation (docs/merge_map.md).
// Maps normalized snake_case → canonical entity ID.
const SYNONYM_MAP = new Map([
  // ── Iran gold-standard curation ──
  ['hotaki_afghan', 'hotak_dynasty'],
  ['hotaki', 'hotak_dynasty'],
  ['hotaki_dynasty', 'hotak_dynasty'],
  ['anshan', 'anshan_kingdom'],
  ['lullubi', 'lullubi_kingdom'],
  ['mannai', 'mannai_kingdom'],
  ['marhashi', 'marhashi_kingdom'],
  ['kidarite', 'kidarites'],
  ['kidarite_kingdom', 'kidarites'],
  ['yamato_period', 'yamato_kingdom'],
  ['nara_period', 'ritsuryo_japan'],
  ['heian_period', 'ritsuryo_japan'],
  ['northern_court', 'ashikaga_shogunate'],
  ['kar_kiya_dynasty', 'karkiya_dynasty'],
  ['ildeguzids', 'eldiguzid_dynasty'],
  ['eldiguzids', 'eldiguzid_dynasty'],
  ['inju', 'injuid_dynasty'],
  ['injuid', 'injuid_dynasty'],
  ['khalji', 'khalji_dynasty'],
  ['il_khanate', 'ilkhanate'],
  ['mongol_il_khanate', 'ilkhanate'],
  ['western_liao', 'qara_khitai'],
  ['jin_jurchen', 'jin_dynasty'],
  ['hephthalite_empire', 'hephthalites'],
  ['lysimachus', 'kingdom_of_lysimachus'],
  ['egyptian_new_kingdom', 'new_kingdom_egypt'],
  ['grand_duchy_moscow', 'russian_empire'],
  ['tsardom_russia', 'russian_empire'],
  ['principality_of_moscow', 'russian_empire'],

  // ── Roman Empire merge ──
  ['roman_empire_pagan', 'roman_empire'],
  ['roman_empire_christian', 'roman_empire'],

  // ── Suffix variants (dynasty/empire/sultanate for same entity) ──
  ['samanid_dynasty', 'samanid_empire'],
  ['samanid', 'samanid_empire'],
  ['ghaznavid_dynasty', 'ghaznavid_empire'],
  ['ghaznavid', 'ghaznavid_empire'],
  ['safavid_dynasty', 'safavid_empire'],
  ['safavid', 'safavid_empire'],
  ['median_empire', 'median_kingdom'],
  ['mitanni_kingdom', 'mitanni_empire'],
  ['almohad_dynasty', 'almohad_caliphate'],
  ['ayyubid_dynasty', 'ayyubid_sultanate'],
  ['ghurid_sultanate', 'ghorid_dynasty'],
  ['ghurid', 'ghorid_dynasty'],
  ['ghorid', 'ghorid_dynasty'],

  // ── Bare name → full DB ID ──
  ['sassanid', 'sassanid_empire'],
  ['ottoman', 'ottoman_empire'],
  ['mughal', 'mughal_empire'],
  ['mughal_empire_india', 'mughal_empire'],
  ['qing', 'qing_dynasty'],
  ['ming', 'ming_dynasty'],
  ['tang', 'tang_dynasty'],
  ['sui', 'sui_dynasty'],
  ['carolingian', 'carolingian_empire'],
  ['frankish_kingdom', 'carolingian_empire'],
  ['first_turkic_empire', 'first_turkic_khaganate'],

  // ── Short form → full DB ID ──
  ['habsburg', 'habsburg_monarchy'],
  ['habsburg_empire', 'habsburg_monarchy'],
  ['alexander_the_great', 'macedonian_empire'],
  ['alexander', 'macedonian_empire'],
  ['prc', 'peoples_republic_of_china'],

  // ── Cross-panel spelling variants ──
  ['venice_republic', 'republic_of_venice'],
  ['venice', 'republic_of_venice'],
]);

// ─── BUG FIX MAP ─────────────────────────────────────────
// Known incorrect polity links found during curation.
// key = label text, value = { wrong, correct }
const BUG_FIXES = new Map([
  ['Dabuyid Dynasty', { wrong: 'buyid_dynasty', correct: 'dabuyid_dynasty' }],
  ['Tarkhan dynasty (Sindh)', { wrong: 'han_dynasty', correct: 'tarkhan_dynasty' }],
  ['Later Han — Giao Châu (Jiaozhou)', { wrong: 'later_han', correct: 'eastern_han' }],
]);

// ─── STRIP LIST ───────────────────────────────────────────
// Polity IDs that must NEVER appear as polity FKs because they describe
// events, peoples, eras, or collectives rather than polities.
// Source: docs/merge_map.md — gold-standard curation P3.6.
const STRIP_LIST = new Set([
  // Events / wars / movements
  'chu_han_contention', 'xianbei_rising', 'gothic_war', 'investiture_controversy',
  'vandal_raids_on_sicily', 'lombard_league_vs_frederick_barbarossa',
  'guelph_vs_ghibelline', 'napoleon_annexes_rome', 'leads_risorgimento',
  'lombardy_1859', 'garibaldis_expedition_of_the_thousand_1860',
  'five_barbarians_migrating_south',
  // Periods / eras
  'spring_and_autumn', 'sixteen_kingdoms', 'italian_renaissance',
  // Peoples / collectives
  'indigenous_peoples', 'northern_steppe_peoples', 'xianyun_quanrong',
  'donghu_yuezhi', 'various_steppe_peoples', 'various_mongol_khanates',
  'venetians', 'greek_colonies', 'city_communes', 'austrian_habsburg', 'qing_court',
  // Combined / multi-polity entries
  'chu_wu_yue', 'later_chu', 'republics_of_siena',
  // Narrative / sphere-of-influence
  'british_india_sphere',
  // Retired polity rows: peoples (cells carry `ethnicity`, docs/model/non_polity.md)
  'berber', 'beja', 'histri', 'illyrians', 'saka', 'cimmerian_scythian_nomads', 'dahae',
  'donghu', 'scythian', 'celts', 'tupi_guarani', 'belgae', 'germanic_tribes',
  'free_dacians', 'shiwei', 'pechenegs', 'carib_peoples', 'taino', 'sioux_nations',
  'celtic_gauls', 'oscan_samnite_peoples', 'latin_sabine_samnite_peoples',
  'italic_peoples', 'ligurians_euganei_raeti',
  // Retired polity rows: cultures
  'olmec', 'ancestral_pueblo', 'proto_elamite', 'mississippian_culture',
  // Retired polity rows: collectives
  'five_dynasties', 'ten_kingdoms', 'northern_dynasties', 'southern_dynasties',
  'sumerian_city_states', 'phoenician_states', 'maya_city_states', 'postclassic_maya',
  'lombard_principalities', 'magna_graecia', 'phoenician_colonies',
  'punic_coastal_settlements', 'giudicati_of_sardinia',
  // Retired polity rows: events
  'federalization', 'celtic_la_tene_migration',
  // Ids the labels of those cells and of former *_culture cells would otherwise generate
  'phoenician_city_states', 'ancestral_puebloans', 'chinese_southern_dynasties',
  'kura_araxes', 'jiroft',
]);

// Convert to snake_case ID
function toSnakeId(name) {
  return name
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/['']/g, '')
    .replace(/[()（）【】「」\[\]{}<>]/g, '')
    .replace(/[—–·:;,!?'"".]/g, ' ')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '')
    .slice(0, 60);
}

// ─── EXISTING POLITY MATCHING ─────────────────────────────

// Build multiple lookup indexes for existing polities
const existingById = new Map([...existingPolities.entries()]);
const existingByNorm = new Map();
const existingByShort = new Map(); // without type suffix

for (const [id, name] of existingPolities) {
  existingByNorm.set(toSnakeId(name), id);
  existingByNorm.set(id, id);

  // Strip common suffixes for fuzzy matching
  for (const suffix of ['_dynasty', '_empire', '_kingdom', '_sultanate', '_khanate',
    '_khaganate', '_caliphate', '_republic', '_period', '_state']) {
    if (id.endsWith(suffix)) {
      existingByShort.set(id.slice(0, -suffix.length), id);
    }
  }
}

function matchExistingPolity(coreName) {
  const norm = toSnakeId(coreName);
  // Check explicit synonym map first
  if (SYNONYM_MAP.has(norm)) return SYNONYM_MAP.get(norm);
  // Direct match
  if (existingByNorm.has(norm)) return existingByNorm.get(norm);
  // Try adding common suffixes
  for (const suffix of ['_dynasty', '_empire', '_kingdom', '_sultanate', '_khanate',
    '_khaganate', '_caliphate', '_republic', '_period']) {
    if (existingByNorm.has(norm + suffix)) return existingByNorm.get(norm + suffix);
  }
  // Try matching short form
  if (existingByShort.has(norm)) return existingByShort.get(norm);
  return null;
}

// ─── CATEGORIZATION ───────────────────────────────────────

const CULTURE_PAT = /\b(culture|civilization|neolithic|paleolithic|mesolithic|chalcolithic|bronze age|iron age|megalithic|archaeological|jomon|yayoi|kofun|gusuku|yangshao|longshan|hemudu|liangzhu|hallstatt|la tene|oldowan|acheulean|mousterian|aurignacian|magdalenian|gravettian|pre-pottery|corded ware|bell beaker|cucuteni|vinca|starcevo)/i;

const PEOPLE_PAT = /\b(people[s]?|tribe[s]?|tribal|chiefs|nomad[s]?|pastoral|pastoralist|indigenous|aboriginal|adivasi|settling|settlers|settlement|neanderthal|homo sapiens|early.*farmers|huns?|hunnic|hephthalite|kidarite|alchon|xionite|alans?|avars?|goths?|gothic|vandals?|lombard|suevi|suebi|cumans?|kipchak|pecheneg|rouran|emishi|ezo|ainu|hayato|kumaso|ryukyuan|scythian|sarmatian|cimmerian|xiongnu|tocharian|illyrian|thracian|dacian|phrygian|gauls?|celts?|celtic|germanic|slavic|turkic|berbers?|bedouin)/i;

const EVENT_PAT = /\b(migration[s]?|collapse|invasion|conquest|war[s]?|battle|siege|revolt|rebellion|dark ages?|interregnum|anarchy|chaos|fragmentation|disunity|depopulation|famine|plague|unification|reunification|christianization|islamization|conversion|arabization|occupation|partition|annexation|independence|raids?|expansion|crusade|age of|begins?|ends?|returned|fall of|rise of|golden age|member|joins|accession|treaty|peace|revolution|uprising|insurgency|civil war|restored|restores|reform[s]?|modernization|outside.*control|under.*control|vespers|crisis|decline|declining|forming|abolished|annexed|merged|incorporated|influence|periphery|frontier|fringe|briefly|resistance|resists|awakening|disputed|nominal|protectorate of|divided between|suzerainty|sovereignty|guaranteed|neutrality|controversies|exile|diaspora|fully|period|era\b)/i;

const DYNASTY_PAT = /\b(dynasty|house of|clan|regency|governors?|vassal|tributary)\b/i;
const DYNASTY_NUMBER_PAT = /^\d+(st|nd|rd|th)\s+(dynasty|kingdom)/i;

function categorize(label) {
  if (/^\?+$/.test(label.trim())) return 'event';
  if (/→/.test(label)) return 'event';
  if (/^~?\d+\s/.test(label)) return 'event'; // "~300 sovereign territories"
  if (CULTURE_PAT.test(label)) return 'culture';
  if (PEOPLE_PAT.test(label)) return 'people';
  if (EVENT_PAT.test(label)) return 'event';
  if (DYNASTY_PAT.test(label)) return 'dynasty';
  if (DYNASTY_NUMBER_PAT.test(label)) return 'dynasty';
  return 'polity'; // default for things with entity names
}

// ─── PROCESS ALL PANELS ───────────────────────────────────

function findPanelFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...findPanelFiles(full));
    else if (entry.name.endsWith('.json')) results.push(full);
  }
  return results;
}

// Canonical entity registry
// key = entity_id, value = { id, name, type, panels, labels }
const canonicalEntities = new Map();

function registerEntity(entityId, name, type, panelId, originalLabel) {
  if (!canonicalEntities.has(entityId)) {
    canonicalEntities.set(entityId, {
      id: entityId,
      name: name,
      type: type,
      panels: new Set(),
      labels: new Set(),
    });
  }
  const e = canonicalEntities.get(entityId);
  e.panels.add(panelId);
  e.labels.add(originalLabel);
  return entityId;
}

// Type a registered ID as 'existing_polity' only if it actually resolves to
// polity.csv; otherwise it's a stale/speculative link from a prior run and
// should be typed 'unresolved_polity' so canonical_entities.csv reflects truth.
function typeForId(id) {
  return existingPolities.has(id) ? 'existing_polity' : 'unresolved_polity';
}

// Resolve a label to a canonical entity ID
function resolveLabel(label, existingPolityField, panelId) {
  // Strip non-polity IDs (events, peoples, eras, collectives) before any other check
  if (existingPolityField && STRIP_LIST.has(existingPolityField)) {
    return { id: null, strip: true };
  }

  // Apply bug fixes to incorrect existing links
  const fix = BUG_FIXES.get(label);
  if (fix && existingPolityField === fix.wrong) {
    registerEntity(fix.correct, label, typeForId(fix.correct), panelId, label);
    return { id: fix.correct, fixed: true };
  }

  // Normalize existing polity links via synonym map
  if (existingPolityField && SYNONYM_MAP.has(existingPolityField)) {
    const canonical = SYNONYM_MAP.get(existingPolityField);
    registerEntity(canonical, label, typeForId(canonical), panelId, label);
    return { id: canonical, fixed: true };
  }

  // If cell already has a polity link, keep it
  if (existingPolityField) {
    registerEntity(existingPolityField, label, typeForId(existingPolityField), panelId, label);
    return existingPolityField;
  }

  const core = extractCore(label);
  if (!core || core === '?') return null;

  // Try matching to existing polity
  // A strip-listed row that still exists must not be relinked from its label.
  const existingMatch = matchExistingPolity(core);
  if (existingMatch && !STRIP_LIST.has(existingMatch)) {
    registerEntity(existingMatch, core, typeForId(existingMatch), panelId, label);
    return existingMatch;
  }

  // Categorize
  const cat = categorize(label);
  if (cat === 'event') {
    // Events don't get entity IDs
    return null;
  }

  // Generate ID from core
  let entityId = toSnakeId(core);
  if (!entityId) return null;

  // Culture suffix
  if (cat === 'culture' && !entityId.endsWith('_culture')) {
    entityId += '_culture';
  }

  // Strip non-polity IDs that leak through label extraction
  // (e.g., "Spring and Autumn" → spring_and_autumn, "Napoleon annexes Rome"
  // → napoleon_annexes_rome). STRIP_LIST is now also checked here, not just
  // on existingPolityField, so noise doesn't pollute canonical_entities.csv.
  if (STRIP_LIST.has(entityId)) return null;

  registerEntity(entityId, core, cat, panelId, label);
  return entityId;
}

// ─── WALK PANELS AND UPDATE ───────────────────────────────

const panelFiles = findPanelFiles(HISTORY_DIR);
let totalCells = 0;
let alreadyLinked = 0;
let ethnicityLinked = 0;
let newlyLinked = 0;
let bugFixed = 0;
let stripped = 0;
let unresolved = 0;
let filesModified = 0;
const modifiedFiles = [];

for (const filePath of panelFiles) {
  const panel = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  const panelId = panel.id;
  let modified = false;

  for (const row of panel.rows) {
    for (const cell of (row.cells || [])) {
      const items = cell.stack || cell.split || [cell];
      for (const item of items) {
        if (!item.label) continue;
        totalCells++;

        // Ethnicity links are authored and never become polity links.
        if (item.ethnicity) {
          ethnicityLinked++;
          continue;
        }

        const result = resolveLabel(item.label, item.polity, panelId);

        // Only write item.polity when the resolved ID exists in polity.csv.
        // Speculative IDs (events misclassified as polities, candidate stubs)
        // would pollute curated panel data and re-surface as orphan FKs.
        if (result && typeof result === 'object' && result.strip) {
          // Non-polity ID — delete the polity field entirely
          delete item.polity;
          stripped++;
          modified = true;
        } else if (result && typeof result === 'object' && result.fixed) {
          if (existingPolities.has(result.id)) {
            item.polity = result.id;
            bugFixed++;
            modified = true;
          } else {
            unresolved++;
          }
        } else if (item.polity) {
          alreadyLinked++;
        } else if (result && existingPolities.has(result)) {
          item.polity = result;
          newlyLinked++;
          modified = true;
        } else {
          unresolved++;
        }
      }
    }
  }

  if (modified) {
    if (!DRY_RUN) fs.writeFileSync(filePath, JSON.stringify(panel, null, 2) + '\n');
    filesModified++;
    modifiedFiles.push(path.relative(BASE, filePath));
  }
}

// ─── WRITE CANONICAL ENTITIES CSV ─────────────────────────

// Under --dry-run nothing is written; the would-be file is compared with the
// one on disk so the summary can say whether it would change.
let entitiesRowCount = 0;
let entitiesChange = null; // dry run only: 'unchanged' | 'changed' | 'created'

{
  const headers = ['entity_id', 'entity_type', 'canonical_name', 'panel_count', 'panels', 'source_labels'];
  const sorted = [...canonicalEntities.values()].sort((a, b) => b.panels.size - a.panels.size);
  const rows = sorted.map(e => ({
    entity_id:      e.id,
    entity_type:    e.type,
    canonical_name: e.name,
    panel_count:    e.panels.size,
    panels:         [...e.panels].join('|'),
    source_labels:  [...e.labels].join(' | '),
  }));
  entitiesRowCount = rows.length;
  if (DRY_RUN) {
    if (!fs.existsSync(ENTITIES_OUT)) {
      entitiesChange = 'created';
    } else {
      const current = csv.stringify(csv.readFile(ENTITIES_OUT), headers);
      entitiesChange = current === csv.stringify(rows, headers) ? 'unchanged' : 'changed';
    }
  } else {
    csv.writeFile(ENTITIES_OUT, rows, headers);
  }
}

// ─── SUMMARY ──────────────────────────────────────────────

const typeCounts = {};
for (const e of canonicalEntities.values()) {
  typeCounts[e.type] = (typeCounts[e.type] || 0) + 1;
}

console.log(`\n${DRY_RUN ? '[DRY RUN] ' : ''}Processed ${totalCells} cells across ${panelFiles.length} panels\n`);
console.log('Cell linking:');
console.log(`  Already linked:   ${alreadyLinked}`);
console.log(`  Ethnicity links:  ${ethnicityLinked}`);
console.log(`  Newly linked:     ${newlyLinked}`);
console.log(`  Bug fixes:        ${bugFixed}`);
console.log(`  Stripped:         ${stripped} (non-polity polity fields deleted)`);
console.log(`  Unresolved:       ${unresolved} (events, ?, ambiguous)`);
console.log(`  Files ${DRY_RUN ? 'to modify: ' : 'modified:  '} ${filesModified}`);
console.log(`\nCanonical entities: ${canonicalEntities.size}`);
for (const [type, count] of Object.entries(typeCounts).sort((a, b) => b[1] - a[1])) {
  console.log(`  ${type.padEnd(20)} ${count}`);
}

// Show dedup effect
const multiLabel = [...canonicalEntities.values()].filter(e => e.labels.size > 1);
console.log(`\nEntities with multiple source labels (deduplication): ${multiLabel.length}`);
for (const e of multiLabel.sort((a, b) => b.labels.size - a.labels.size).slice(0, 15)) {
  console.log(`  ${e.id} (${e.labels.size} variants):`);
  for (const l of [...e.labels].slice(0, 4)) {
    console.log(`    - ${l}`);
  }
  if (e.labels.size > 4) console.log(`    ... +${e.labels.size - 4} more`);
}

if (DRY_RUN) {
  const entitiesRel = path.relative(BASE, ENTITIES_OUT);
  console.log('\n[DRY RUN] Nothing was written. A real run would write:');
  console.log(`  ${entitiesRel} (${entitiesRowCount} rows; ${entitiesChange})`);
  console.log(`  ${modifiedFiles.length} panel file(s)${modifiedFiles.length ? ':' : ''}`);
  for (const f of modifiedFiles) console.log(`    ${f}`);
} else {
  console.log(`\nOutput: ${ENTITIES_OUT}`);
}
