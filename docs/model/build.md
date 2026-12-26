# Contract: Build

Owner role: `build-owner`. Last re-measured: 2026-12-26. Write sets are in [`../ARCHITECTURE.md`](../ARCHITECTURE.md).

## Purpose

Turn authored data into derived and built data, and check it. Build never decides what the data says.

## What belongs here

Generators, tools, the validator, the database schema and the data loader.

## What does not

Authored rows belong to the curators. Routes belong to `ui-kit` and each page to its `view-builder`.

## Rules

1. All CSV reading and writing goes through `code/lib/csv.js`. Add no bypass.
2. Generators read `csvs/` and `derived/`, and write only `derived/` or `data/`.
3. A script never writes layer 1. `dedup_and_link.js` and `extract_missing_polities.js --write` are known exceptions, and only a curator runs them.
4. Never run `validate.js --update-baseline` to make a check pass. Refresh the baseline only after explaining the change in the commit.
5. Scripts in `scripts/archive/` are dead. Do not run them.

## Handoffs

**Schema change.** A curator proposes it in the table contract's open questions. After the owner approves, `build-owner` changes `validate.js`, the DDL, the loader and the generator, and the curator updates the CSV and contract. Both land in one branch.

**Retiring a polity.** The curator edits the rows and the contract, then returns the `SYNONYM_MAP` or `STRIP_LIST` entry for `build-owner` and the `merge_map.md` entry for the main session (`polity.md` section 4).

A polity named in an inheritance table is not retired this way: the curator stops and returns it for `succession-curator` and the owner.

**Warning ratchet.** A correct row can raise a metric. The curator returns the growth with the reason, and after the owner agrees, `build-owner` refreshes the baseline in a commit that explains it.

**New route.** `build-owner` adds the loader in `data/index.js`. Then `ui-kit` adds the route and updates `api.md`.

## How to validate

```bash
npm run validate   # layers 1 and 2, no build
npm test           # make:all, then the validator
npm run make:db    # needs DuckDB
```

Done means `npm test` passes and the `derived/` diff is reviewed.

## Current state (measured 2026-12-26)

| Measure | Value (command) |
|---|---|
| Validator warnings | 1,700 (`npm run validate`) |
| Warning baseline | 1,700 (`scripts/warning-baseline.json`) |
| DDL tables | 22 (`grep -ci '^create table' docs/model/erd.sql`) |
| Doc path drift, a target that is counted and never fails | 7 (`npm run validate`, section 12) |

## Open questions

None recorded yet.

## Decision log

- 2026-11-01: contract created from `ARCHITECTURE.md`, `code/README.md` and `migration/csv_workflow.md`.
- 2026-11-05: baseline refreshed with the owner's approval after the `tibetan_plateau` and `horn_of_africa` zones and 11 new polities. Warnings 1,773 → 1,775; `no_people_no_land_edges` 1,145 → 1,184; `gap_over_200` 315 → 318; `start_inversions` 24 → 23.
- 2026-11-05: baseline refreshed with the owner's approval after the Wattasid religion became `sunni` (Wikidata Q970799 P140; commit 78800fd). Warnings 1,775 → 1,773; `no_people_no_land_edges` 1,184 → 1,197; `gap_over_200` 318 → 324. All 19 added items have `wattasid_dynasty` as an endpoint; none were removed.
- 2026-11-21: baseline refreshed with the owner's approval after the Byzantine split (`byzantine_empire` 395–1204; new `later_byzantine_empire` 1204–1453). Warnings 1,773 → 1,766; `no_people_no_land_edges` 1,197 → 1,201; `start_inversions` 23 → 24. Added items, all with a Byzantine endpoint: `later_byzantine_empire → despotate_of_epirus`, `byzantine_catepanate_of_italy → later_byzantine_empire`, `byzantine_empire → serbian_despotate`, `first_bulgarian_empire → later_byzantine_empire`; inversion `despotate_of_epirus → later_byzantine_empire`. None were removed. The first no-land item is a generator artifact: territory edges follow territory start order, while attribute edges follow polity start order (returned as a defect for `docs/TODO.md`).
- 2026-12-03: with the owner's approval, `derived/polity_succession.csv` replaces the weighted `strength` score with one `relation` class per edge (`kin`, `coexisted`, `continuation`, `replacement`, `revival`, `later_occupant`; rule in `code/generate-successions.js` and `model/graph.md`) and drops the dead `related_ethnicity` column. Rows are sorted by relation, then shared-territory count descending, then gap. The edge set is unchanged (3,839). The never-filled DDL columns `status` (ethnicity, language, religion), `founder` and `founded_region` (religion) are dropped, along with their always-null JSON fields. No metric moved, so the baseline is unchanged at 1,701 warnings.
- 2026-12-06: inheritance step 7, code part (`inheritance.md` Migration status). The validator enforces checks 1–12 on the target headers, and `inheritance.js` emits `transfer_year`, `transfer_mode`, a one-commit `legitimacy_mode` alias, the computed status, gap and contests, `title_key` and recognition `year`. The DDL and loader follow the CSV columns. With the owner's decision of the same day, check 12 findings (935 polity boundaries without a claim or `axis_terminus` row) are a curation-coverage metric: reported with their own count and excluded from the warning ratchet. The baseline stays at 1,701 for all other warnings. Also by the owner on 2026-12-06: check 12 reads a boundary narrowly. A start is covered only by a claim with the polity as heir and a transfer year within one year of `start_year`. An end is covered by a claim with the polity as a polity source and a transfer year within one year of `end_year`, or by an `axis_terminus` row on the polity. A claim acquired mid-life covers no boundary. Three contest edge cases in `inheritance.js` were also fixed: `contested_with_source` is false when a terminus empties the claim's active period; the colleague test no longer requires `observer_type` `polity`; and two claims by the same heir are never in contest. That last rule is not in `inheritance.md`; it is the simplest reading and stays open.
- 2026-12-26: with the owner's decision of 2026-12-12 (`brainstorm/succession/2026-12-12-pilot-russian-chain.md`, To apply step 1), `start_inversions` compares tenure with tenure. An edge that lists shared territories is in order when, on at least one of them, a from-polity tenure sorts no later than a to-polity tenure, by start and then the longer end first, as the generator sorts; when start and end are both equal the generator's input order decides, which the check cannot see. An edge with none is still ordered by polity `start_year`. The metric went from 24 to 0, all 24 having been territory edges that the generator had ordered by tenure. This settles the inversion half of the 2026-11-21 artifact only; its no-land item (`later_byzantine_empire → despotate_of_epirus`, TODO #67) is still reported under `no_people_no_land_edges`. A scratch fixture with one territory edge and one attribute edge reversed reported both and failed the ratchet. The baseline was refreshed, with warnings unchanged at 1,701. The same step adds `grand_duchy_moscow`, `tsardom_russia` and `principality_of_moscow` → `russian_empire` to both synonym maps. Those entries are inert until a curator runs `dedup_and_link.js` or `normalize_labels.js`, which should wait for the curator's polity merge.
- 2026-12-26: baseline refreshed with the owner's agreement of the same day, after TODO #141 added 13 polities (`gojoseon`, `taebong`, `later_baekje`, `later_liang_386`, `western_liang_555`, `wu_zhou_1673`, `carolingian_kingdom_of_italy`, `bourbon_restoration`, `july_monarchy`, `tahirid_sultanate`, `mauro_roman_kingdom`, `yueban`, `company_rule_in_india`). Warnings unchanged at 1,701; `no_people_no_land_edges` 1,204 → 1,270; `gap_over_200` 324 → 354. All 66 and 30 added items have a new polity as an endpoint, and none were removed (compared against `derived/polity_succession.csv` at 50e03db^). The cause is the generator's language strategy in `code/generate-successions.js`, which links two polities with the same ruling language when the later one starts within 300 years of the earlier one's end, with no shared territory or ethnicity required. The generator is unchanged; tightening that strategy is returned for `docs/TODO.md`.
- 2026-12-26: TODO #147, with the owner's decision of the same day that shared territory and the same ruling ethnicity are independent conditions. The language strategy in `code/generate-successions.js` now links two same-language polities only when they also share a territory anywhere in either lifetime or have the same ruling ethnicity; the 300-year window is kept. Edges 3,996 → 3,341: 655 removed, all `kin`, none added, no surviving row changed. In the same change `no_people_no_land_edges` in `scripts/validate.js` reads layer 1 as the generator does: the two polities' `id_ruling_ethnicity` instead of the `same_ethnicity` flag, and any territory both held in `polity_territory.csv` instead of `shared_territory_count`, which lists only the territory strategy's hits. Applied to the edges before this change, it counts exactly the 655 that were removed. Baseline refreshed down: `no_people_no_land_edges` 1,267 → 0; `gap_over_200` 351 → 241; warnings 1,700, unchanged (the baseline file still read 1,270, 354 and 1,701 from before the Russian merge). Check 12 and the candidates for all 14 claim pairs are unchanged. `shared_territories` still lists only the territory strategy's territories (`model/graph.md`), so a language or religion edge that fires on shared land without a territory-strategy match is still `kin`; that is left for the owner.
