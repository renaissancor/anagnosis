# View: territory

Writer: `view-builder` for `territory`. Its files are the `View territory` row of the Write sets table in [`../../ARCHITECTURE.md`](../../ARCHITECTURE.md#write-sets). Last measured: 2026-12-25. Shared rules and the way work is sent out: [`README.md`](README.md).

## Question

Which polities held which zone, and when? Served at `/territory/`.

## Data

Routes, as defined in [`../../model/api.md`](../../model/api.md): `/api/polity`, `/api/succession`, `/api/territory`. A need they do not meet is a request to `ui-kit` or `build-owner`.

## Rules

1. Index: a sigma star map of zones over a land backdrop, linked by shared holders.
2. Entry: a time chart; curated spans solid, lifespan-only spans hollow and dimmed at `?year` (TODO #13); candidates in a side gutter (loop, 2026-12-08).
3. The first row recorded in the chosen year is never covered by the panel (loop round 16).

## How to validate

Run `npm start`, open the URL at 1440 and 390 wide, take before and after screenshots, and check the rules above and those in `README.md`. Done means a fresh auditor passes the change.

## Current state (measured 2026-12-25)

| Measure | Value (command) |
|---|---|
| Lines | `app.js` 294, `entry.js` 639, `index.html` 50, `style.css` 102 (`wc -l`) |
| sigma instances | 1, in `app.js`; `entry.js` draws SVG (`grep -c "new Sigma"`) |

## Queued

TODO rows: #117, #123; defect #96; data defect #13 (curator). The rows themselves live in [`../../TODO.md`](../../TODO.md).

## Open questions

None recorded yet.

## Decision log

- 2026-12-08 (loop): star map index; dark time chart entry.
- 2026-12-12 (loop round 16): chosen-year row always free.
- 2026-12-25 (D4): contract created when `ui-designer` was split into `ui-kit` and `view-builder`.
