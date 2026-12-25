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
| Lines | `app.js` 509, `index.html` 36, `history.css` 71 (`wc -l`) |
| Library | SVG only |
| Palette | `reading-room.css` `body.galaxy`; `KIND.people` and `KIND.label` read `--people`, `--people-fill`, `--people-text`, `--label-faint`, `--label-faint-fill` (`app.js` `css()`); `KIND.entry` stays literal |
| Picker write | pushState sets `panel` on the current query, so other keys (for example `year`) stay |

## Queued

None for this view (#95 view part done 2026-12-26). The rows live in [`../../TODO.md`](../../TODO.md).

## Open questions

None recorded yet.

## Decision log

- 2026-12-08 (loop): lane chart.
- 2026-12-08 (loop pass 2): keyboard pinning and focus return.
- 2026-12-25 (D4): contract created when `ui-designer` was split into `ui-kit` and `view-builder`.
- 2026-12-26: rule 3 written down (it records existing behaviour, as presentation.md rule 7 asks); `panel` now read through `readUrlState()`, still written with pushState.
- 2026-12-26 (#95): palette left in place; no shared galaxy palette exists to use (reading-room.css has only its dark palette). Requested from `ui-kit`.
- 2026-12-26 (#95 done): `history.css` drops its galaxy variables and uses `reading-room.css` `body.galaxy` (backdrop now `--glow` to `--paper`); `KIND.people` and `KIND.label` read their colours from it. Screenshots at 1440 and 390 are byte-identical before and after. The picker's pushState now keeps other query keys; Back and Forward still step through panels.
