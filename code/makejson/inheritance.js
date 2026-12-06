#!/usr/bin/env node

/**
 * Generate data/inheritance/ from the curated inheritance layer:
 *   csvs/inheritance_claim.csv        → the (heir, source) edges
 *   csvs/inheritance_axis.csv         → per-identity-axis payloads (nested)
 *   csvs/inheritance_recognition.csv  → perspectival recognition (nested)
 *   csvs/axis_terminus.csv            → positive extinction records
 *   csvs/polity.csv                   → heir and source years, for the computed fields
 *
 * Output:
 *   data/inheritance/claims.json   — claims with axes[] and recognition[] nested
 *   data/inheritance/terminus.json — flat terminus records
 *
 * Computed per claim (docs/model/inheritance.md, "The four tables" and "Contests"):
 *   source_temporal_status, temporal_gap_years  (polity source only)
 *   contested_with, contested_with_source
 *
 * `legitimacy_mode` is emitted with the value of `transfer_mode` for one commit
 * only (docs/model/api.md section 5); remove it once the pages read transfer_mode.
 *
 * Canonical model: docs/model/inheritance.md
 */

const fs = require('fs');
const path = require('path');
const csv = require('../lib/csv');

const CSV_DIR = path.join(__dirname, '../../csvs');
const OUT_DIR = path.join(__dirname, '../../data/inheritance');

const readCSV = file => csv.readFile(path.join(CSV_DIR, file));

// Polity end year as a number; an empty end_year is ongoing (Infinity).
const endOf = p => (p && csv.toInt(p.end_year) !== null ? csv.toInt(p.end_year) : Infinity);

// Source status and gap for a polity source: prior when the source ended on or
// before the transfer year, otherwise ongoing; gap = max(0, transfer − end),
// 0 when the source end is empty. A non-polity source keeps its authored status
// and has no gap.
function sourceTime(c, polityById, transferYear) {
  if (c.source_type !== 'polity') {
    return { status: c.source_temporal_status || null, gap: null };
  }
  const src = polityById.get(c.source_id);
  const end = endOf(src);
  if (transferYear === null || !src) return { status: null, gap: null };
  if (end === Infinity) return { status: 'ongoing', gap: 0 };
  return { status: end <= transferYear ? 'prior' : 'ongoing', gap: Math.max(0, transferYear - end) };
}

// Half-open overlap: periods that only touch (one ends in Y, the other starts
// in Y) do not overlap, so an ordinary succession is not a contest.
const overlaps = (a, b) => a.start < b.end && b.start < a.end;

function main() {
  const claims      = readCSV('inheritance_claim.csv');
  const axes        = readCSV('inheritance_axis.csv');
  const recognition = readCSV('inheritance_recognition.csv');
  const terminus    = readCSV('axis_terminus.csv');
  const polityById  = new Map(readCSV('polity.csv').map(p => [p.id, p]));

  const out = claims.filter(c => c.id).map(c => {
    const transferYear = csv.toInt(c.transfer_year);
    const { status, gap } = sourceTime(c, polityById, transferYear);
    return {
      id:                     c.id,
      heir_polity_id:         c.heir_polity_id,
      source_id:              c.source_id,
      source_type:            c.source_type,
      source_temporal_status: status,
      transfer_year:          transferYear,
      topology:               c.topology,
      mechanism:              c.mechanism,
      transfer_mode:          c.transfer_mode,
      legitimacy_mode:        c.transfer_mode, // alias for one commit (api.md §5)
      exclusivity:            c.exclusivity,
      temporal_gap_years:     gap,
      provenance:             c.provenance || null,
      note:                   c.note || null,
      contested_with:         [],
      contested_with_source:  false,
      axes: axes.filter(a => a.claim_id === c.id).map(a => ({
        axis:      a.axis,
        stance:    a.stance || null,
        strength:  csv.toInt(a.strength),
        title_key: a.title_key || null,
        note:      a.note || null,
      })),
      recognition: recognition.filter(r => r.claim_id === c.id).map(r => ({
        observer_id:   r.observer_id,
        observer_type: r.observer_type,
        degree:        r.degree,
        year:          csv.toInt(r.year),
        note:          r.note || null,
      })),
    };
  });

  computeContests(out, polityById, terminus);

  const termOut = terminus.filter(t => t.polity_id).map(t => ({
    polity_id: t.polity_id,
    axis:      t.axis,
    year:      csv.toInt(t.year),
    note:      t.note || null,
  }));

  if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(path.join(OUT_DIR, 'claims.json'), JSON.stringify(out, null, 2) + '\n');
  fs.writeFileSync(path.join(OUT_DIR, 'terminus.json'), JSON.stringify(termOut, null, 2) + '\n');

  const contested = out.filter(c => c.contested_with.length || c.contested_with_source).length;
  console.log(`✓ Written ${out.length} inheritance claims (${axes.length} axis rows, ${recognition.length} recognition rows, ${contested} contested) + ${termOut.length} terminus records → data/inheritance/`);
}

/**
 * Contests (inheritance.md, "Contests (computed)"). Mutates each claim's
 * contested_with and contested_with_source.
 *
 * - A claim takes part only if `exclusive`; it contests on each title_key that
 *   one of its `affirmed` axis rows carries.
 * - Its active period on a key runs from the transfer year to the heir's
 *   end_year, cut at the year of an axis_terminus row on the same heir and the
 *   axis that carries the key.
 * - Two claims are in contest when they share a key and those periods overlap.
 * - Two claims by the same heir are never in contest with each other. Not in
 *   the spec: the simplest reading, still open (build.md, 2026-12-06).
 * - Colleague exception: no contest when each heir has a `recognized` row on the
 *   other's claim (observer_id = the other claim's heir; observer_type is not
 *   tested, by the coordinator's instruction of 2026-12-06).
 *   PROPOSED in the doc, simplest reading taken: the suppression covers the
 *   whole overlap, whatever the rows' `year`.
 * - contested_with_source: exclusive, an affirmed title_key row, a polity source
 *   whose computed status is ongoing, and a non-empty active period on that
 *   key (a terminus at or before the transfer year empties it). PROPOSED in the
 *   doc, simplest reading taken: the colleague exception does not clear it.
 */
function computeContests(claims, polityById, terminus) {
  const terminusYear = new Map(); // `${polity}|${axis}` → earliest terminus year
  for (const t of terminus) {
    const y = csv.toInt(t.year);
    if (y === null) continue;
    const k = `${t.polity_id}|${t.axis}`;
    if (!terminusYear.has(k) || y < terminusYear.get(k)) terminusYear.set(k, y);
  }

  // claim id → Map(title_key → {start, end})
  const periods = new Map();
  for (const c of claims) {
    if (c.exclusivity !== 'exclusive' || c.transfer_year === null) continue;
    const heirEnd = endOf(polityById.get(c.heir_polity_id));
    const byKey = new Map();
    for (const a of c.axes) {
      if (a.stance !== 'affirmed' || !a.title_key) continue;
      const cut = terminusYear.get(`${c.heir_polity_id}|${a.axis}`);
      const end = cut !== undefined ? Math.min(heirEnd, cut) : heirEnd;
      // Two affirmed rows on one key (title and political_legitimacy): keep the longer period.
      const prev = byKey.get(a.title_key);
      if (!prev || end > prev.end) byKey.set(a.title_key, { start: c.transfer_year, end });
    }
    if (byKey.size) periods.set(c.id, byKey);
  }

  const recognizes = (claim, observerPolity) => claim.recognition.some(r =>
    r.observer_id === observerPolity && r.degree === 'recognized');
  const colleagues = (a, b) => recognizes(a, b.heir_polity_id) && recognizes(b, a.heir_polity_id);

  const contestants = claims.filter(c => periods.has(c.id));
  for (let i = 0; i < contestants.length; i++) {
    for (let j = i + 1; j < contestants.length; j++) {
      const a = contestants[i], b = contestants[j];
      if (a.heir_polity_id === b.heir_polity_id) continue; // same heir: never a contest (open)
      const pa = periods.get(a.id), pb = periods.get(b.id);
      const inContest = [...pa].some(([key, per]) => pb.has(key) && overlaps(per, pb.get(key)));
      if (!inContest || colleagues(a, b)) continue;
      a.contested_with.push(b.id);
      b.contested_with.push(a.id);
    }
  }
  for (const c of claims) {
    c.contested_with.sort();
    const live = periods.has(c.id) && [...periods.get(c.id).values()].some(p => p.start < p.end);
    c.contested_with_source = live && c.source_type === 'polity' && c.source_temporal_status === 'ongoing';
  }
}

main();
