# Lab — prototype rounds for the viewer

`public/lab/` holds throwaway prototype pages, served at `/lab/` and not linked from the site. The lab tries several diagram forms for one succession question, cuts them down by review, and promotes a winner into the viewer. It runs beside curation and does not replace it.

## Rules

- **Write set.** Lab pages are layer 4 and belong to `view-builder` for the `lab` view, one folder per run. They read `/api/*` only and never touch `csvs/`, `panels/`, `derived/` or `data/`.
- **One question per round.** A round starts from one succession question, builds 2–3 variants, and has a fresh reviewer compare them. The winning parts are merged into one page, a fresh reviewer verifies that page, and the owner looks at it and decides.
- **Meaning before looks.** Reviews check first that the page states nothing about the data that the model docs do not say. Typical failures: wording that contradicts `model/inheritance.md`, ranking candidates the data never ranked, arrows that run backward in time, and decided claims mixed with candidates.
- **Defects found by the lab go to [`../TODO.md`](../TODO.md).** The lab does not fix them.
- **Promotion.** A page moves into the viewer when it answers its question, passes a fresh review and the owner approves it. It then gets a route in `model/presentation.md`.
- **Retirement.** A page that loses is marked `retired` below and deleted after its round closes.
- Vendored libraries: sigma 4.0.6, graphology 0.26.0 and graphology-library 0.8.0, recorded in `public/shared/vendor/ORIGIN.txt`.

## Pages

| Folder | Question | Round | Status |
|---|---|---|---|
| `sigma-merged/` | How do decided claims run through time and region, and what candidate evidence sits around one polity? | 1 | testing (passed review 2026-12-07) |
| `sigma-claims/` | Same, decided claims only | 1 | retired: merged; its contest wording is wrong |
| `sigma-lanes/` | Same, region lanes | 1 | retired: merged; its arrows run backward in time |
| `sigma-anchored/` | Same, time-anchored force | 1 | retired: merged; it ranks candidates |
| `sigma-galaxy/` | Same, ForceAtlas2 | 1 | retired: superseded by `galaxy-ink/` (owner liked the look) |
| `title-lanes/` | Who claimed the same single-holder title (`title_key`), when, and where were those claims in contest? | 2 | testing (passed review 2026-12-07) |
| `title-relay/` | Same, title passed source → heir | 2 | retired: merged (handoff note); its rival wording keyed contests on the source |
| `title-rule/` | Same, per-pair rule grid | 2 | retired: merged (condition panel); grid grows n² per title |
| `galaxy-ink/` | Expressive whole-history overview: claims as ink over candidate dust | 3 | testing (meaning audit passed 2026-12-07) |
| `galaxy-nebulae/` | Same, one nebula per approx. region; cross-region bridges | 3 | testing |
| `arc-diagram/` | Same, one time line; claims above, candidates below | 3 | testing |
| `radial-ego/` | One polity's neighbours, walked hop by hop | 3 | testing |
| `hive-plot/` | Cross-region flows over time, axis per approx. region | 3 | testing |
| `claim-histogram/` | Which decided claims fall in a chosen year range, and which polities do they join? Histogram brush under the `/graph.html` star chart (TODO #114) | — | testing (built 2026-12-26; not yet audited) |
| `layout-switch/` | Does a polity's place in the force galaxy match its start year and approx. region? One switch animates the same nodes between the two layouts (TODO #118) | — | testing (built 2026-12-26; audited 2026-12-26) |
| `computed-structure/` | Over decided claims only: what do Louvain groups, candidate-only gaps between claim sets (cycled by year) and betweenness show? Each labelled computed (TODO #125) | — | PROPOSED — owner review (built 2026-12-26; audited 2026-12-26; open: TODO #132; never promoted without the owner) |

Owner review (`computed-structure/`, 2026-12-26):

- Louvain puts {later Byzantine, Tsardom of Russia} in a computed group apart from the Ottoman Empire, which can read as a "Third Rome" grouping. Left for the owner; the page claims no grouping.

## Where the lab stopped (2026-12-07)

The lab is paused while succession curation resumes. Three rounds ran on 2026-12-07.

- **Owner's verdict:** "all are not bad idea but not perfect either". No page has been picked or promoted.
- **Owner's taste so far:**
  - The dark, glowing, free-zoom galaxy look appeals.
  - Text-heavy pages do not: the owner said "too much text", so the text budget below now applies to every page.
- **Lessons:**
  - Almost every review failure was about meaning, not looks. Examples: wrong contest wording, candidates ranked by an invented score, arrows that ran backward in time, claims and candidates mixed together, and time tilted or seeded to look real.
  - Fix a meaning error by changing the drawing or by deleting the sentence. Adding caveats makes the pages wordy.
- **Text budget:** now kept in [`views/README.md`](views/README.md#rules-for-every-view).
- **Brief template:** the round-3 brief that every builder read is the model to reuse. It holds the data endpoints, the meaning rules, the text budget, the sigma 4 notes and a screenshot loop.
- **To resume:** run `npm start`, open `/lab/`, pick a question, and run a round of build → fresh audit → fix → owner picks.
- **Screenshot helper:** build pages were checked headless with playwright. Its install lived in a session scratch folder, so reinstall it when resuming (`npm i playwright` in a temp folder). Launch it with the cached chromium headless shell and `--use-gl=angle --use-angle=swiftshader` so WebGL works.
- **Open ideas not yet tried:**
  - a claim axis matrix: affirmed or repudiated per axis;
  - a rebuttal page for public visitors;
  - merging two round-3 forms, for example galaxy overview → radial walk on click.
- **Blocked by data:**
  - Region lanes and nebulae are approximate hand tables (TODO #82).
  - With only 14 claims (`/api/claim`, measured 2026-12-26), every claim view is small.
