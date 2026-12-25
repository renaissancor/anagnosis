# View: home

Writer: `view-builder` for `home`. Its files are the `View home` row of the Write sets table in [`../../ARCHITECTURE.md`](../../ARCHITECTURE.md#write-sets). Last measured: 2026-12-25. Shared rules and the way work is sent out: [`README.md`](README.md).

## Question

What does the dataset hold, and which view answers my question? (heading: "A curated record of which polities succeeded which") Served at `/`.

## Data

Routes, as defined in [`../../model/api.md`](../../model/api.md): `/api/claim`, `/api/panel`, `/api/panel/:region/:id`, `/api/polity`, `/api/taxonomy/ethnicity`, `/api/taxonomy/language`, `/api/taxonomy/religion`, `/api/territory`. A need they do not meet is a request to `ui-kit` or `build-owner`.

## Rules

1. Each card is a small live diagram of one view and links to it.
2. The succession thumbnail has no time axis and is coloured by transfer mode, with the heir-first arrowhead guard (loop, 2026-12-09).
3. Lifespan-only territory spans are drawn faint (TODO #13).

## How to validate

Run `npm start`, open the URL at 1440 and 390 wide, take before and after screenshots, and check the rules above and those in `README.md`. Done means a fresh auditor passes the change.

## Current state (measured 2026-12-25)

| Measure | Value (command) |
|---|---|
| Lines | `index.html` 62, `home.js` 265, `home.css` 58 (`wc -l`) |
| Draws with | SVG; no sigma (`grep -c sigma public/index.html public/home.js` = 0) |

## Queued

TODO rows: #88, #94. The rows themselves live in [`../../TODO.md`](../../TODO.md).

## Open questions

None recorded yet.

## Decision log

- 2026-12-08 (loop): eight live diagram cards in navigation order, lazy-drawn; ink, pencil and gap key.
- 2026-12-09 (loop pass 2): thumbnail coloured by transfer mode.
- 2026-12-25 (D4): contract created when `ui-designer` was split into `ui-kit` and `view-builder`.
