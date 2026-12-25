# View: history

Writer: `view-builder` for `history`. Its files are the `View history` row of the Write sets table in [`../../ARCHITECTURE.md`](../../ARCHITECTURE.md#write-sets). Last measured: 2026-12-26. Shared rules and the way work is sent out: [`README.md`](README.md).

## Question

What did each curated regional panel record, lane by era? Served at `/history/`.

## Data

Routes, as defined in [`../../model/api.md`](../../model/api.md): `/api/panel`, `/api/panel/:region/:id`, `/api/polity`, `/api/taxonomy/ethnicity`. A need they do not meet is a request to `ui-kit` or `build-owner`.

## Rules

1. Not a network, so no sigma: a dark SVG lane chart, panel lanes by eras.
2. Polity entries glow, people are sand, labels faint; the same id lights across lanes; notes open on demand (loop, 2026-12-08).
3. The `panel` key is read with `readUrlState()` but written with `history.pushState`, not `writeUrlState`, so Back and Forward step through panels (the exception `model/presentation.md` rule 7 allows).

## How to validate

Run `npm start`, open the URL at 1440 and 390 wide, take before and after screenshots, and check the rules above and those in `README.md`. Done means a fresh auditor passes the change.

## Current state (measured 2026-12-26)

| Measure | Value (command) |
|---|---|
| Lines | `app.js` 500, `index.html` 36, `history.css` 74 (`wc -l`) |
| Library | SVG only |

## Queued

TODO rows: #95 (shared palette: ui-kit first, then this view; checked 2026-12-26, `reading-room.css` has a dark palette but no shared galaxy palette yet, so `history.css` lines 3–6 and `app.js` `KIND` stay). The rows themselves live in [`../../TODO.md`](../../TODO.md).

## Open questions

None recorded yet.

## Decision log

- 2026-12-08 (loop): lane chart.
- 2026-12-08 (loop pass 2): keyboard pinning and focus return.
- 2026-12-25 (D4): contract created when `ui-designer` was split into `ui-kit` and `view-builder`.
- 2026-12-26: rule 3 written down (it records existing behaviour, as presentation.md rule 7 asks); `panel` now read through `readUrlState()`, still written with pushState.
- 2026-12-26 (#95): palette left in place; no shared galaxy palette exists to use (reading-room.css has only its dark palette). Requested from `ui-kit`.
