# View: territory

Writer: `view-builder` for `territory`. Its files are the `View territory` row of the Write sets table in [`../../ARCHITECTURE.md`](../../ARCHITECTURE.md#write-sets). Last measured: 2026-12-26. Shared rules and the way work is sent out: [`README.md`](README.md).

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

## Current state (measured 2026-12-26)

| Measure | Value (command) |
|---|---|
| Lines | `app.js` 307, `entry.js` 639, `index.html` 52, `style.css` 97 (`wc -l`) |
| sigma instances | 1, in `app.js`; `entry.js` draws SVG (`grep -c "new Sigma"`) |
| Own `history` calls | 0; URL state goes through `readUrlState` and `writeUrlState` (`grep -c "history.replaceState\|history.pushState"`) |

## Queued

TODO rows: #123; defect #96 (waits on the curator's call on `roman_empire`'s 380 split); data defect #13 (curator). The rows themselves live in [`../../TODO.md`](../../TODO.md).

## Open questions

None recorded yet.

## Decision log

- 2026-12-08 (loop): star map index; dark time chart entry.
- 2026-12-12 (loop round 16): chosen-year row always free.
- 2026-12-25 (D4): contract created when `ui-designer` was split into `ui-kit` and `view-builder`.
- 2026-12-26 (TODO #117): `id` and `year` read with `readUrlState`, `year` written with `writeUrlState`, so the site nav carries it. The typed year box still takes "300 BCE"; the address holds the integer, and an older text year in it is rewritten. The picker and timeline links carry `year`.
- 2026-12-26 (TODO #117): on the index, the first click on a star pins it and dims all but it and zones sharing a holder; a second click on it, or the panel link, opens the timeline. It lights 1-step (shared-holder) zones only, a deliberate reading of #117's "1–2 step" for the zone graph, where two steps already reach most zones.
- 2026-12-26 (TODO #95): `style.css` drops its copy of the galaxy palette and takes it from `body.galaxy` in `reading-room.css`. Screenshots of index and entry at 1440 and 390 match pixel for pixel.
- 2026-12-26 (TODO #121): a PNG button by the zoom buttons on the index calls `SigmaExport.downloadPng` (`territories.png`). Checked on a saved file: it holds the stars and links on a flat background; the land backdrop (`#map` canvas) and the names (`#overlay` SVG) sit outside sigma's container and are not in it, which the tooltip says. On phone the legend narrows to clear the wider button row; the entry page, which hides the zoom row, is unchanged.
