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
| Lines | `tree.js` 345, `tree.css` 75; each `app.js` 9 and `index.html` 22 (`wc -l`) |
| sigma instances | 1, in `tree.js` (`grep -c "new Sigma"`) |
| URL state | `id` read with `readUrlState()`, written with `writeUrlState({ id })`; no own query parsing (`grep -n "UrlState\|URLSearchParams\|history\." tree.js`) |
| Click dims to lineage | yes: a pinned or hovered name keeps its ancestors and descendants lit (`lineageOf` in `tree.js`) |

## Queued

TODO rows: none yet. The rows themselves live in [`../../TODO.md`](../../TODO.md).

## Open questions

None recorded yet.

## Decision log

- 2026-12-08 (loop): radial taxonomy trees through one shared `tree.js`.
- 2026-12-25 (D4): contract created when `ui-designer` was split into `ui-kit` and `view-builder`.
- 2026-12-26: `tree.js` adopts `readUrlState`/`writeUrlState` for `id` (presentation.md rule 7). Other keys such as `year` now stay in the address when a name is chosen or closed; before, they were dropped.
- 2026-12-26 (TODO #95): `tree.css` drops its copy of the galaxy palette; `body.galaxy` in `reading-room.css` holds it. Screenshots pixel-identical on all three pages.
