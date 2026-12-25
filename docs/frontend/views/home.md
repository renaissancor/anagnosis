# View: home

Writer: `view-builder` for `home`. Its files are the `View home` row of the Write sets table in [`../../ARCHITECTURE.md`](../../ARCHITECTURE.md#write-sets). Last measured: 2026-12-26. Shared rules and the way work is sent out: [`README.md`](README.md).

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

## Current state (measured 2026-12-26)

| Measure | Value (command) |
|---|---|
| Lines | `index.html` 53, `home.js` 274, `home.css` 51 (`wc -l`) |
| Shared colour | galaxy palette from `reading-room.css` `body.galaxy`; mode colours from `SuccessionKit.MODE` (`grep -c '#4fd1a5' public/index.html public/home.css` = 0) |
| Draws with | SVG; no sigma (`grep -c sigma public/index.html public/home.js` = 0) |

## Queued

TODO rows: none for this view; #88 and #94 keep only their `api.md` parts (ui-kit). The rows themselves live in [`../../TODO.md`](../../TODO.md).

## Open questions

- The polity card's caption names claims, but its thumbnail draws lifespans only; should the thumbnail add the decided-claims band the /polity/ index draws on top?

## Decision log

- 2026-12-08 (loop): eight live diagram cards in navigation order, lazy-drawn; ink, pencil and gap key.
- 2026-12-09 (loop pass 2): thumbnail coloured by transfer mode.
- 2026-12-25 (D4): contract created when `ui-designer` was split into `ui-kit` and `view-builder`.
- 2026-12-26: adopted the shared galaxy palette (TODO #95) and `SuccessionKit.MODE`; captions now read "Lifespans and claims" and "Panel lanes by era" (TODO #88, #94, home part). No visible change except the two captions.
