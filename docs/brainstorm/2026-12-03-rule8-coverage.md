# Rule 8 coverage measurement, 2026-12-03 (record)

A measurement, not a change. Nothing in `csvs/`, `code/`, `scripts/` or the docs was edited. Branch `rule8-coverage`, measured at the tip of `strata-3d` (0a695a0). Written by the main session while the owner was away; audited after commit 67f95db (see [Audit](#audit)).

**Rule measured.** CLAUDE.md rule 8: every CSV needs a model doc, a `scripts/validate.js` entry, a consumer, and DDL plus load SQL. `ARCHITECTURE.md` adds: "a consumer in layer 2 or 3. A CSV nothing reads is dead data." Its "Enforced and target" section says a target is not a check and must not be fixed across the tree unasked, so this file only reports.

## Summary

| Check | Result |
|---|---|
| `npm run validate` | PASSED with 1766 warnings; every doc indexed, every role named |
| Validator schema entry | 19 of 19 CSVs |
| DDL `CREATE TABLE` in `docs/model/erd.sql` and `erd_nofk.sql` (the one `make:db` executes) | 19 of 19 in both |
| Load SQL in `scripts/load_csvs.sql` | 19 of 19 |
| Model doc | 19 of 19 covered; 12 have their own `<name>.md`, and the other 7 are covered by `city.md`, `source.md` or `inheritance.md`, as `ARCHITECTURE.md` lists |
| Consumer in `code/`, `data/`, `server.js` or `scripts/` (validator excluded) | 15 of 19 have a reader; 14 of 19 counting only build and serving code (fact_source is read only by a curation script). See finding 1 |
| CSV I/O outside `code/lib/csv.js` (heuristic: hand `split(',')`, csv-parse, papaparse, direct `.csv` reads) | none found |
| Relative markdown links in all docs (outside archive) | 0 broken. Anchors not checked |

## Findings (open questions, nothing decided)

1. **Five CSVs reach only the database.** `city.csv`, `city_name.csv`, `city_succession.csv` and `source.csv` have no reader besides `load_csvs.sql`. `fact_source.csv` is read only by `scripts/fetch_wikipedia.js`, a curation tool that `ARCHITECTURE.md` places outside the build. `anagnosis.db` is layer 3, so the load SQL may count as the consumer. `city.md` already says that `city_succession.csv` "has no consumer beyond the database (`graph.md` Q11)". Open: does loading into `anagnosis.db` satisfy "a consumer in layer 2 or 3"? If it does, rule 8 is met. If not, these five are dead data under the architecture's own sentence.
2. **Stale measured counts in `ARCHITECTURE.md`, layer 1 listing.** `polity.csv` says 492 and has 493 rows; `polity_territory.csv` says 812 and has 814. Counts were taken with `code/lib/csv.js`, and the validator agrees (Polities 493, Junction rows 814). The likely cause is the Byzantium 1204 split (c39865a); the doc was last changed 2026-11-23. Roles may update measured state.
3. **DDL columns that the load never fills.** `erd.sql` and `erd_nofk.sql` declare `status` on `ethnicity`, `language` and `religion`, and `founder` and `founded_region` on `religion`. None is in the CSV header and `load_csvs.sql` never sets them, so they are always NULL in the database. The JSON generators (`religions.js`, `ethnicities.js`, `languages.js`) also hard-code them to `null`, so they are empty in the built JSON too. `depth` is also absent from the CSVs, but the load computes it. Other header/DDL differences are mapped deliberately by the load: polity `id_ruling_ethnicity` becomes `ruling_ethnicity`, `id_ruling_language` becomes `cultural_language`, and `id_ruling_religion` becomes `religion`; figure `years` is split into `birth_year`/`death_year`; `figure_id` becomes `id`; `policies` is unnested into its own table.

## Limits

Consumer detection is a filename and table-name text match (word-bounded); a reader that builds the path from a variable would be missed. The DDL comparison parses `CREATE TABLE` blocks line by line. Anchor links were not checked.

## Audit

A fresh auditor re-measured the report after commit 67f95db and found nothing blocking. Row counts, the validator result, DDL and load coverage, the link check and findings 1–3 all re-measured the same. It confirmed finding 1 with a search for readers that build paths from variables. Fixes applied here: DDL cited in both SQL files, the polity column mapping, the JSON side of finding 3, and the consumer column relabelled. The commit message's "four DDL columns" should read five: `status` on three tables, plus `founder` and `founded_region`.

## Per-CSV table

The fifth column counts **files that mention the table name**, not direct CSV readers, so it overcounts. The direct readers of the CSV are: `dynasty.csv` and `polity_dynasty.csv`, `dynasties.js`; `figure.csv`, `polities.js`; `government.csv`, `governments.js`; `polity.csv`, `generate-successions.js`, `governments.js`, `polities.js` and seven curation scripts. The zero rows are exact.

| CSV | rows | ARCH says | model doc mentions | validate.js | files mentioning the name (code, scripts, server; validate excluded) | DDL `CREATE TABLE` | load SQL |
|---|---|---|---|---|---|---|---|
| axis_terminus.csv | 1 | — | 3 docs | yes | 1: code/makejson/inheritance.js | yes | yes |
| city.csv | 20 | — | own doc; 11 docs | yes | 0:  | yes | yes |
| city_name.csv | 26 | — | 3 docs | yes | 0:  | yes | yes |
| city_succession.csv | 7 | — | 2 docs | yes | 0:  | yes | yes |
| dynasty.csv | 192 | 192 | own doc; 9 docs | yes | 6: code/makejson/dynasties.js, data/index.js, scripts/dedup_and_link.js, scripts/extract_labels.js … | yes | yes |
| ethnicity.csv | 276 | 276 | own doc; 13 docs | yes | 3: code/generate-successions.js, code/makejson/ethnicities.js, data/index.js | yes | yes |
| fact_source.csv | 332 | — | 13 docs | yes | 1: scripts/fetch_wikipedia.js | yes | yes |
| figure.csv | 286 | 286 | own doc; 8 docs | yes | 2: code/makejson/polities.js, server.js | yes | yes |
| government.csv | 29 | 29 | own doc; 9 docs | yes | 4: code/makejson/governments.js, data/index.js, scripts/generate_stubs.js, server.js | yes | yes |
| inheritance_axis.csv | 30 | — | 2 docs | yes | 1: code/makejson/inheritance.js | yes | yes |
| inheritance_claim.csv | 10 | — | 3 docs | yes | 1: code/makejson/inheritance.js | yes | yes |
| inheritance_recognition.csv | 3 | — | 2 docs | yes | 1: code/makejson/inheritance.js | yes | yes |
| language.csv | 695 | 695 | own doc; 7 docs | yes | 2: code/makejson/languages.js, data/index.js | yes | yes |
| polity.csv | 493 | 492 | own doc; 17 docs | yes | 13: code/generate-successions.js, code/makejson/governments.js, code/makejson/polities.js, data/index.js … | yes | yes |
| polity_dynasty.csv | 274 | 274 | own doc; 10 docs | yes | 1: code/makejson/dynasties.js | yes | yes |
| polity_territory.csv | 814 | 812 | own doc; 11 docs | yes | 4: code/generate-successions.js, code/makejson/polities.js, code/makejson/territories.js, scripts/generate_stubs.js | yes | yes |
| religion.csv | 262 | 262 | own doc; 9 docs | yes | 2: code/makejson/religions.js, data/index.js | yes | yes |
| source.csv | 2 | — | own doc; 8 docs | yes | 0:  | yes | yes |
| territory.csv | 56 | 56 | own doc; 10 docs | yes | 5: code/generate-successions.js, code/makejson/territories.js, data/index.js, scripts/generate_stubs.js … | yes | yes |
