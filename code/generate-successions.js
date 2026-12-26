#!/usr/bin/env node

/**
 * Generate candidate succession edges from the authored data:
 *   - polity_territory (territorial handoffs)
 *   - polity (ethnicity, language, religion, dates)
 *
 * Signals that make a pair an edge:
 *   1. TERRITORY:  Consecutive or overlapping control of the same territory
 *   2. ETHNICITY:  Same ruling ethnicity and a shared territory
 *   3. LANGUAGE:   Same ruling language, and a shared territory or the same ruling ethnicity
 *   4. RELIGION:   Same ruling religion and a shared territory
 *
 * Each edge gets one `relation` class (decided 2026-12-03, docs/model/graph.md):
 *   shared territory count == 0              → kin
 *   temporal_gap < -10 (overlap > 10 years)  → coexisted
 *   temporal_gap <= 50                       → continuation (same ethnicity) | replacement
 *   otherwise                                → revival (same ethnicity) | later_occupant
 * Language and religion are display flags only.
 *
 * These columns are evidence, not a verdict: a candidate never asserts
 * succession. Curated claims live in csvs/inheritance_*.csv.
 *
 * Output: derived/polity_succession.csv (computed — never hand-edit)
 */

const fs = require('fs');
const path = require('path');

const csv = require('./lib/csv');

// ── Load all data ───────────────────────────────────────────────────────────

const politiesRaw = csv.readFile(path.join(__dirname, '../csvs/polity.csv'));
const tpRaw      = csv.readFile(path.join(__dirname, '../csvs/polity_territory.csv'));

const polities = politiesRaw.map(r => ({
  id:       r.id,
  name:     r.name,
  ethStr:   r.id_ruling_ethnicity || null,
  lang:     r.id_ruling_language  || null,
  rel:      r.id_ruling_religion  || null,
  start:    parseInt(r.start_year),
  end:      r.end_year ? parseInt(r.end_year) : null,
}));

const tp = tpRaw.map(t => ({
  territory_id: t.territory_id,
  polity_id:    t.polity_id,
  start:        parseInt(t.start_year),
  end:          t.end_year ? parseInt(t.end_year) : null,
}));

// ── Build lookups ───────────────────────────────────────────────────────────

const polityById = {};
polities.forEach(r => { polityById[r.id] = r; });

// Territories per polity
const polityTerritories = {};
tp.forEach(p => {
  if (!polityTerritories[p.polity_id]) polityTerritories[p.polity_id] = [];
  polityTerritories[p.polity_id].push(p);
});

// Territory periods grouped by territory
const byTerritory = {};
tp.forEach(p => {
  if (!byTerritory[p.territory_id]) byTerritory[p.territory_id] = [];
  byTerritory[p.territory_id].push(p);
});

// ── Edge accumulator ────────────────────────────────────────────────────────

const edgeMap = {};
const edgeKey = (a, b) => `${a}→${b}`;

function addEdge(fromId, toId, signals) {
  if (fromId === toId) return;
  const key = edgeKey(fromId, toId);

  if (!edgeMap[key]) {
    edgeMap[key] = {
      from:       fromId,
      to:         toId,
      signals:    { ...signals },
      territories: signals.territory ? [signals.territory] : [],
    };
  } else {
    const e = edgeMap[key];
    // Merge signals (keep truthy values)
    Object.entries(signals).forEach(([k, v]) => {
      if (k === 'territory' && v) {
        if (!e.territories.includes(v)) e.territories.push(v);
        return;
      }
      if (v && !e.signals[k]) e.signals[k] = v;
    });
  }
}

// ── Strategy 1: Territory-based (consecutive control) ───────────────────────

const TERRITORY_GAP = 150; // years tolerance for "consecutive"

Object.entries(byTerritory).forEach(([territoryId, periods]) => {
  periods.sort((a, b) => a.start - b.start || (b.end || 9999) - (a.end || 9999));

  for (let i = 0; i < periods.length; i++) {
    const curr = periods[i];
    const fromR = polityById[curr.polity_id];
    if (!fromR) continue;

    for (let j = i + 1; j < periods.length; j++) {
      const next = periods[j];
      if (curr.polity_id === next.polity_id) continue;
      const toR = polityById[next.polity_id];
      if (!toR) continue;

      const gap = next.start - (curr.end || next.start);
      if (gap > TERRITORY_GAP) break;

      addEdge(curr.polity_id, next.polity_id, { territory: territoryId });
    }

    // Overlapping periods need no second loop: starts are sorted, so any overlap
    // has a negative gap and is added above before the break (graph.md Q8).
  }
});

// ── Strategy 2: Ethnicity-based (same ethnicity) ─────────────────

const ETH_GAP = 300; // years

// Group by exact ethnicity (use string ID for grouping)
const politiesByEth = {};
polities.forEach(r => {
  if (!r.ethStr) return;
  if (!politiesByEth[r.ethStr]) politiesByEth[r.ethStr] = [];
  politiesByEth[r.ethStr].push(r);
});

// Same ethnicity, close in time — require shared territory to avoid noise
Object.values(politiesByEth).forEach(group => {
  if (group.length < 2) return;
  group.sort((a, b) => a.start - b.start);
  for (let i = 0; i < group.length; i++) {
    for (let j = i + 1; j < group.length; j++) {
      const gap = group[j].start - (group[i].end || group[j].start);
      if (gap > ETH_GAP) break;
      const aTerrs = new Set((polityTerritories[group[i].id] || []).map(t => t.territory_id));
      const bTerrs = (polityTerritories[group[j].id] || []).map(t => t.territory_id);
      const shared = bTerrs.some(t => aTerrs.has(t));
      if (shared) addEdge(group[i].id, group[j].id, { same_ethnicity: true });
    }
  }
});

// ── Strategy 3: Language-based ──────────────────────────────────────────────

// Group by exact language (string ID)
const politiesByLang = {};
polities.forEach(r => {
  if (!r.lang) return;
  if (!politiesByLang[r.lang]) politiesByLang[r.lang] = [];
  politiesByLang[r.lang].push(r);
});

Object.values(politiesByLang).forEach(group => {
  if (group.length < 2) return;
  group.sort((a, b) => a.start - b.start);
  for (let i = 0; i < group.length; i++) {
    for (let j = i + 1; j < group.length; j++) {
      const gap = group[j].start - (group[i].end || group[j].start);
      if (gap > 300) break;
      // Same language alone is not enough (owner, 2026-12-26, TODO #147): the
      // pair must also share a territory anywhere in either lifetime, or have
      // the same ruling ethnicity. The two conditions are independent.
      const sameEth = !!group[i].ethStr && group[i].ethStr === group[j].ethStr;
      const aTerrs = new Set((polityTerritories[group[i].id] || []).map(t => t.territory_id));
      const bTerrs = (polityTerritories[group[j].id] || []).map(t => t.territory_id);
      const shared = bTerrs.some(t => aTerrs.has(t));
      if (shared || sameEth) addEdge(group[i].id, group[j].id, { same_language: true });
    }
  }
});

// ── Strategy 4: Religion-based (same territory + same religion) ─────────────

// Group by exact religion (string ID)
const politiesByRel = {};
polities.forEach(r => {
  if (!r.rel) return;
  if (!politiesByRel[r.rel]) politiesByRel[r.rel] = [];
  politiesByRel[r.rel].push(r);
});

Object.values(politiesByRel).forEach(group => {
  if (group.length < 2) return;
  group.sort((a, b) => a.start - b.start);
  for (let i = 0; i < group.length; i++) {
    for (let j = i + 1; j < group.length; j++) {
      const gap = group[j].start - (group[i].end || group[j].start);
      if (gap > 200) break;
      // Only add religion link if they also share territory
      const aTerrs = new Set((polityTerritories[group[i].id] || []).map(t => t.territory_id));
      const bTerrs = (polityTerritories[group[j].id] || []).map(t => t.territory_id);
      const shared = bTerrs.some(t => aTerrs.has(t));
      if (shared) {
        addEdge(group[i].id, group[j].id, { same_religion: true });
      }
    }
  }
});

// ── Classify edges ──────────────────────────────────────────────────────────

// Relation classes, in rule order. The order is also the sort order.
const RELATIONS = ['continuation', 'replacement', 'revival', 'coexisted', 'later_occupant', 'kin'];
const OVERLAP_YEARS = 10; // a gap below -10 means the two coexisted
const NEAR_YEARS    = 50; // a gap up to 50 years is a direct handoff

function classify(sharedCount, gap, sameEth) {
  if (sharedCount === 0)      return 'kin';
  if (gap < -OVERLAP_YEARS)   return 'coexisted';
  if (gap <= NEAR_YEARS)      return sameEth ? 'continuation' : 'replacement';
  return sameEth ? 'revival' : 'later_occupant';
}

const edges = Object.values(edgeMap).map(e => {
  const fromR = polityById[e.from];
  const toR   = polityById[e.to];
  const s     = e.signals;

  const sameEth      = !!s.same_ethnicity;
  const sameLang     = !!s.same_language;
  const sameRel      = !!s.same_religion;
  const gap          = toR.start - (fromR.end || toR.start);

  // Territorial direction: compare territory counts
  const fromTerrs = new Set((polityTerritories[e.from] || []).map(t => t.territory_id));
  const toTerrs   = new Set((polityTerritories[e.to] || []).map(t => t.territory_id));
  let territorial_direction = 'unknown';
  if (fromTerrs.size > 0 && toTerrs.size > 0) {
    const shared = [...fromTerrs].filter(t => toTerrs.has(t)).length;
    if (shared === 0) territorial_direction = 'displacement';
    else if (toTerrs.size > fromTerrs.size) territorial_direction = 'expansion';
    else if (toTerrs.size < fromTerrs.size) territorial_direction = 'contraction';
    else territorial_direction = 'same';
  }

  return {
    from:               e.from,
    from_name:          fromR.name,
    to:                 e.to,
    to_name:            toR.name,
    territorial_direction,
    relation:           classify(e.territories.length, gap, sameEth),
    shared_territories: e.territories,
    same_ethnicity:     sameEth,
    same_language:      sameLang,
    same_religion:      sameRel,
    temporal_gap:       gap,
  };
});

// Sort: relation in rule order, then more shared territories, then the gap, then ids
edges.sort((a, b) =>
  RELATIONS.indexOf(a.relation) - RELATIONS.indexOf(b.relation)
  || b.shared_territories.length - a.shared_territories.length
  || a.temporal_gap - b.temporal_gap
  || a.from.localeCompare(b.from)
  || a.to.localeCompare(b.to));

// ── Write CSV ───────────────────────────────────────────────────────────────

const headers = [
  'from_polity_id', 'from_name', 'to_polity_id', 'to_name',
  'territorial_direction', 'relation',
  'shared_territories', 'shared_territory_count',
  'same_ethnicity', 'same_language', 'same_religion',
  'temporal_gap_years',
];

const rows = edges.map(e => ({
  from_polity_id:         e.from,
  from_name:              e.from_name,
  to_polity_id:           e.to,
  to_name:                e.to_name,
  territorial_direction:  e.territorial_direction,
  relation:               e.relation,
  shared_territories:     e.shared_territories.join('|'),
  shared_territory_count: e.shared_territories.length,
  same_ethnicity:         e.same_ethnicity    ? 1 : 0,
  same_language:          e.same_language     ? 1 : 0,
  same_religion:          e.same_religion     ? 1 : 0,
  temporal_gap_years:     e.temporal_gap,
}));

const csvPath = path.join(__dirname, '../derived/polity_succession.csv');
fs.mkdirSync(path.dirname(csvPath), { recursive: true });
csv.writeFile(csvPath, rows, headers);

// ── Stats ───────────────────────────────────────────────────────────────────

const counts = { same: 0, expansion: 0, contraction: 0, displacement: 0, unknown: 0 };
edges.forEach(e => counts[e.territorial_direction] = (counts[e.territorial_direction] || 0) + 1);

const connected = new Set();
edges.forEach(e => { connected.add(e.from); connected.add(e.to); });

const relationCounts = Object.fromEntries(RELATIONS.map(r => [r, 0]));
edges.forEach(e => relationCounts[e.relation]++);

const signalCounts = { territory: 0, ethnicity: 0, language: 0, religion: 0 };
edges.forEach(e => {
  if (e.shared_territories.length) signalCounts.territory++;
  if (e.same_ethnicity)   signalCounts.ethnicity++;
  if (e.same_language)    signalCounts.language++;
  if (e.same_religion)    signalCounts.religion++;
});

console.log(`✓ Generated derived/polity_succession.csv — ${edges.length} edges, ${connected.size}/${polities.length} polities connected`);
console.log(`  Same         : ${counts.same}`);
console.log(`  Expansion    : ${counts.expansion}`);
console.log(`  Contraction  : ${counts.contraction}`);
console.log(`  Displacement : ${counts.displacement}`);
console.log(`  Unknown      : ${counts.unknown}`);
RELATIONS.forEach(r => console.log(`  ${r.padEnd(14)}: ${relationCounts[r]}`));
console.log(`  Edges with territory signal : ${signalCounts.territory}`);
console.log(`  Edges with ethnicity signal : ${signalCounts.ethnicity}`);
console.log(`  Edges with language signal  : ${signalCounts.language}`);
console.log(`  Edges with religion signal  : ${signalCounts.religion}`);
