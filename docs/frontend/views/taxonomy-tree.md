# View: taxonomy-tree

Writer: `view-builder` for `taxonomy-tree`. Its files are the `View taxonomy-tree` row of the Write sets table in [`../../ARCHITECTURE.md`](../../ARCHITECTURE.md#write-sets). Last measured: 2026-12-26. Shared rules and the way work is sent out: [`README.md`](README.md).

## Question

How are religions, languages and ethnicities nested, and how many polities sit under each name? Served at `/religion/`, `/language/`, `/ethnicity/`.

## Data

Routes, as defined in [`../../model/api.md`](../../model/api.md): `/api/polity`, `/api/taxonomy/:type`. A need they do not meet is a request to `ui-kit` or `build-owner`.

## Rules

1. Three pages share `public/shared/tree.js`; each page's `app.js` only names its type.
2. Radial sigma tree, parent links only; dot size is the direct polity count, glow includes branches; names with no polity stay dim; `?id=` opens a name (loop, 2026-12-08).

## How to validate

Run `npm start`, open the URL at 1440 and 390 wide, take before and after screenshots, and check the rules above and those in `README.md`. Done means a fresh auditor passes the change.

## Current state (measured 2026-12-26)

| Measure | Value (command) |
|---|---|
| Lines | `tree.js` 369, `tree.css` 77; each `app.js` 9 and `index.html` 23 (`wc -l`) |
| sigma instances | 1, in `tree.js` (`grep -c "new Sigma"`) |
| URL state | `id` read with `readUrlState()`, written with `writeUrlState({ id })`; no own query parsing (`grep -n "UrlState\|URLSearchParams\|history\." tree.js`) |
| Click dims to lineage | yes: a pinned or hovered name keeps its ancestors and descendants lit (`lineageOf` in `tree.js`) |
| PNG export | `#png` in the zoom group calls the api.md 2.11 tree call (`grep -n "downloadPng" tree.js`); exported at 1440 (DPR 1) and 390 (DPR 2) on all three pages, pinned (`?id=`) or not: names (the pinned name always among them, unless a name outside its lineage is hovered), glow, key and credit present; pinned, the key and the HTML legend both show `pinned` and `dimmed` in place of `more polities`; 0 console errors |

## Queued

TODO rows: none yet. The rows themselves live in [`../../TODO.md`](../../TODO.md).

- At 390 the export reuses the screen layout, so the docked panel blocks the ancestors' labels in the image. Re-place labels for the export without the panel as a blocker (design change).

## Open questions

None recorded yet.

## Decision log

- 2026-12-08 (loop): radial taxonomy trees through one shared `tree.js`.
- 2026-12-25 (D4): contract created when `ui-designer` was split into `ui-kit` and `view-builder`.
- 2026-12-26: `tree.js` adopts `readUrlState`/`writeUrlState` for `id` (presentation.md rule 7). Other keys such as `year` now stay in the address when a name is chosen or closed; before, they were dropped.
- 2026-12-26 (TODO #95): `tree.css` drops its copy of the galaxy palette; `body.galaxy` in `reading-room.css` holds it. Screenshots pixel-identical on all three pages.
- 2026-12-26 (TODO #121): PNG button through `SigmaExport.downloadPng` with the api.md 2.11 call (`#glow`, `#overlay`, `'stage'`, `TREE_KEY`). Tooltip names what the image holds and that the panel is left out; on touch the label says only `PNG`, and the image carries its own key and credit. Phone legend max-width now leaves room for four buttons (it overlapped the zoom group by 27px).
- 2026-12-26 (TODO #121, fix round after audit): with a name pinned, the on-screen legend and the export key both list `pinned` (white dot) and `dimmed` (`dim` kind) in place of `more polities`, so the two say the same thing. One `legendRows()` feeds both. ui-kit's soft glow swatch (main 146da0f) keeps the glow item apart from the dimmed dots. This answers the open question about pinned exports.
- 2026-12-26 (TODO #121, second fix round): when a name is pinned or hovered, dimmed dots no longer block labels, so hover labelling changed too. The pinned name is always labelled in the PNG: if no spot is free, it takes its first in-view spot. At 390 that spot can sit under the docked panel on screen, where the panel heading names it instead. Hovering a name outside the pinned lineage drops the pinned label.
