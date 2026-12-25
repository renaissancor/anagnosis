# View: strata

Writer: `view-builder` for `strata`. Its files are the `View strata` row of the Write sets table in [`../../ARCHITECTURE.md`](../../ARCHITECTURE.md#write-sets). Last measured: 2026-12-26. Shared rules and the way work is sent out: [`README.md`](README.md).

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

## Current state (measured 2026-12-26)

| Measure | Value (command) |
|---|---|
| Lines | `app.js` 1079, `index.html` 53, `style.css` 114 (`wc -l`) |
| Shared code | `MODE`, `MODE_WORD`, `PHONE`, `kv` from `SuccessionKit`; galaxy palette from `reading-room.css` `body.galaxy`; URL state through `readUrlState` and `writeUrlState` (keys `view`, `year`, `id`, `range`) |
| Arc ends on lifespan-only blocks | 15 of 20 (10 drawn claims); 16 before dated blocks were preferred. Each is named in the claim panel as a stand-in place (clicking every claim in the keyboard list) |
| Library | three.js, vendored (`public/shared/vendor/three.module.min.js`) |

## Queued

TODO rows: #122; defect #98 (the `api.md` and `presentation.md` parts, for `ui-kit`); #99 waits on TODO #13 for dated holdings. The rows themselves live in [`../../TODO.md`](../../TODO.md).

## Open questions

- An arc end on a lifespan-only block still sits on a territory picked by nearness, not by data (TODO #99). The panel now says so; a truer place needs dated holdings (TODO #13).

## Decision log

- 2026-11-22: first 3D page.
- 2026-12-08 (loop pass 2): candidates undirected; claim and not-drawn lists by year.
- 2026-12-25 (D4): contract created when `ui-designer` was split into `ui-kit` and `view-builder`.
- 2026-12-26: reads `MODE` and `MODE_WORD` from `SuccessionKit` (TODO #126); URL state through `site.js`, `id` replaces `polity` and old links still open (TODO #117). TODO #98 view parts: axis notes open on click or Enter, Escape and the close button leave focus on the drawing, territories with no map position are links. TODO #99: arc ends prefer dated blocks, and an end on a lifespan-only block is named as a stand-in place in the claim panel.
- 2026-12-26 (audit note): the placeLink tie-break also moves 41 of 1492 computed-candidate anchors to another territory; their style, default (hidden) and direction (undirected) are unchanged. `writeUrlState` keeps keys from other views such as `evidence`, and a non-integer year such as `1500abc` now reads as no year.
- 2026-12-26: no year 0. The slider steps from 1 BCE to 1 CE and back, its thumb never rests on 0, and the page never shows "0 CE" or writes `year=0`; `year=0` in a link reads as no year (`readUrlState`).
- 2026-12-26 (TODO #95): the page keeps no copy of the galaxy palette; `style.css` and the WebGL colours shared with the page (`pencil`, `rim`, `axis`, `night`) read `reading-room.css` `body.galaxy`. Screenshots are pixel-identical at 1440 and 390.
- 2026-12-26: `PHONE` and `kv` come from `SuccessionKit`; the local copies were identical and are gone.
