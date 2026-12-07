# Lab — prototype rounds for the viewer

`public/lab/` holds throwaway prototype pages, served at `/lab/` and not linked from the site. The lab tries several diagram forms for one succession question, cuts them down by review, and promotes a winner into the viewer. It runs beside curation and does not replace it.

## Rules

- **Write set.** Lab pages are layer 4 and belong to ui-designer. They read `/api/*` only and never touch `csvs/`, `panels/`, `derived/` or `data/`.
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
