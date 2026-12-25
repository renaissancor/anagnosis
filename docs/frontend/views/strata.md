# View: strata

Writer: `view-builder` for `strata`. Its files are the `View strata` row of the Write sets table in [`../../ARCHITECTURE.md`](../../ARCHITECTURE.md#write-sets). Last measured: 2026-12-25. Shared rules and the way work is sent out: [`README.md`](README.md).

## Question

Where did each territory stand, which held periods stack above it, and how do decided claims arc between them? Served at `/strata/`.

## Data

Routes, as defined in [`../../model/api.md`](../../model/api.md): `/api/claim`, `/api/polity`, `/api/succession`, `/api/territory`. A need they do not meet is a request to `ui-kit` or `build-owner`.

## Rules

1. three.js, not sigma: territories on a map at their `lat`/`lon`, held periods stacked on a linear time scale, orthographic camera so heights compare.
2. Claims are arcs at the transfer year, coloured by transfer mode; candidates thin dashed pencil, undirected, hidden until asked for (`model/presentation.md` decision log 2026-11-22 and 2026-12-06; loop pass 2).
3. Camera, year-range and label defaults were set by the owner: `model/presentation.md` decision log, 2026-11-22.

## How to validate

Run `npm start`, open the URL at 1440 and 390 wide, take before and after screenshots, and check the rules above and those in `README.md`. Done means a fresh auditor passes the change.

## Current state (measured 2026-12-25)

| Measure | Value (command) |
|---|---|
| Lines | `app.js` 1043, `index.html` 52, `style.css` 115 (`wc -l`) |
| Library | three.js, vendored (`public/shared/vendor/three.module.min.js`) |

## Queued

TODO rows: #122; defects #98, #99. The rows themselves live in [`../../TODO.md`](../../TODO.md).

## Open questions

None recorded yet.

## Decision log

- 2026-11-22: first 3D page.
- 2026-12-08 (loop pass 2): candidates undirected; claim and not-drawn lists by year.
- 2026-12-25 (D4): contract created when `ui-designer` was split into `ui-kit` and `view-builder`.
