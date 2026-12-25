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
| Lines | `app.js` 358, `entry.js` 639, `index.html` 60, `style.css` 99 (`wc -l`) |
| sigma instances | 1, in `app.js`, sigma 4.1 with `@sigma/layer-maplibre`; `entry.js` draws SVG (`grep -c "new Sigma"`) |
| Requests off the server | 0 on index and entry at 1440 and 390 (playwright request log); MapLibre loads only on the index |
| Own `history` calls | 0; URL state goes through `readUrlState` and `writeUrlState` (`grep -c "history.replaceState\|history.pushState"`) |

## Queued

TODO rows: defect #96 (waits on the curator's call on `roman_empire`'s 380 split); data defect #13 (curator). The rows themselves live in [`../../TODO.md`](../../TODO.md).

## Open questions

None recorded yet.

## Decision log

- 2026-12-08 (loop): star map index; dark time chart entry.
- 2026-12-12 (loop round 16): chosen-year row always free.
- 2026-12-25 (D4): contract created when `ui-designer` was split into `ui-kit` and `view-builder`.
- 2026-12-26 (TODO #117): `id` and `year` read with `readUrlState`, `year` written with `writeUrlState`, so the site nav carries it. The typed year box still takes "300 BCE"; the address holds the integer, and an older text year in it is rewritten. The picker and timeline links carry `year`.
- 2026-12-26 (TODO #117): on the index, the first click on a star pins it and dims all but it and zones sharing a holder; a second click on it, or the panel link, opens the timeline. It lights 1-step (shared-holder) zones only, a deliberate reading of #117's "1–2 step" for the zone graph, where two steps already reach most zones.
- 2026-12-26 (TODO #95): `style.css` drops its copy of the galaxy palette and takes it from `body.galaxy` in `reading-room.css`. Screenshots of index and entry at 1440 and 390 match pixel for pixel.
- 2026-12-26 (TODO #121): a PNG button by the zoom buttons on the index calls `SigmaExport.downloadPng` (`territories.png`). Checked on a saved file: it holds the stars and links on a flat background; the land backdrop (`#map` canvas) and the names (`#overlay` SVG) sit outside sigma's container and are not in it, which the tooltip said. (Superseded below: since the api.md 2.11 call, land and names are in it.) On phone the legend narrows to clear the wider button row; the entry page, which hides the zoom row, is unchanged.
- 2026-12-26 (TODO #123): the index draws over a MapLibre land layer (sigma 4.1, `@sigma/layer-maplibre`, `/shared/land-style.json`) instead of its own canvas land; `setCustomBBox` and the `#map` canvas are gone, as the layer owns the frame. On screen: the map is Web Mercator, so high latitudes stretch (Greenland, Canada, Siberia large) where the old plate carrée was even; the land is a flat dark fill over a flat `--paper` sea that covers the radial glow. One world only (`renderWorldCopies: false`): the camera pans within it and zooms out no further than its width, since a copy showed land without stars. The first frame and Fit fit every star with a margin for names (page code, not sigma's default); `minCameraRatio` went 0.04 → 0.01, as the coordinates are now [0, 1]. Names: the star in hand (pinned, hovered, a picked link's end) may cover a neighbour star when nothing else fits, so it is always named; first frame at 1440 shows 54 names (47 before the layer), at 390 18. At 390 wide the zoom-out limit means the first frame leaves 8 stars off-frame (alaska, hawaii, japanese_archipelago, korean_peninsula, manchuria, okinawa, yangtze, yellow_river) and the reader pans. `maplibre-gl.css` and MapLibre load from `app.js` on the index only. Pin, dim, URL state, panel and legend unchanged; entry screenshots match pixel for pixel. The PNG still held stars and links only: the MapLibre canvas came out blank. (Superseded below.) A failed PNG message clears on the next export or any click on the map (star, link or stage); `.stage` takes `--glow`/`--paper`.
- 2026-12-26 (TODO #123 audit): the map is put under sigma's view once it loads and one frame after every resize, since the layer syncs only on a camera change after load. Checked with the map alone (sigma canvas and names hidden) against Natural Earth 110m point-in-polygon at each star: first frame 1440 and 390, and after resizes 1440→390, 1440→1000 and 390→1440, no star off its land except `caribbean`, an anchor in the sea at 110m whose pixel falls on an island (before: 14, 1, 14, 20, 0).
- 2026-12-26 (TODO #121, map layer): the PNG takes the api.md 2.11 "territory index on the map layer" call: `layers: ['#overlay']`, `maps: [map]` (the `map` from `bindMaplibreLayer`), `background: 'stage'` and the territory key (territory, more holders, shared holder). The image now holds the land, stars, links and names on the stage colour and glow, with the key and credit in a strip below; the tooltip says so. Checked headless on saved files at 1440 (DPR 1) and 390 (DPR 2), first frame and with Anatolia pinned: all five present, the stage part matching the screen. Stars on their land in the image: the same call with sigma's canvases and names hidden, against Natural Earth 110m at each star in frame (56 at 1440, 48 at 390), no star off its land; `caribbean`, a sea anchor, falls on an island pixel at 390; grid agreement 99.0–99.4 %. Every star in frame is lit at its pixel in the saved first-frame file. 0 console errors, no request off the server; screen screenshots unchanged pixel for pixel.
- 2026-12-26, decided by the main session 2026-12-26: while a star is pinned the key adds `pinned` (`#ffffff`, the pinned star's colour) and `dimmed` (`#8fd3ff`, `kind: 'dim'`, opacity 0.18, the dimmed star's), 5 items, in the PNG and in the HTML legend alike; both are built from one function (`keyItems()` in `app.js`, the `KEY` array plus the two items), and the star colours come from the same constants. Checked headless: legend 3 rows → 5 when pinned → 3 after Escape; PNG at 1440 (DPR 1) and 390 (DPR 2), pinned and not, stars still on their land (same probe, 0 off); unpinned screens unchanged pixel for pixel; 0 console errors.
- 2026-12-26 (audit fix): a picked link also draws its two stars white and the rest dimmed, so the key adds the same two items then, the white one worded `link ends`; hover dims too but only previews, so the key does not change on hover. The legend glyphs take `--pinned` and `--dim`, set on `#legend` from `PINNED` and `DIM` in `app.js`, so the glyphs, the PNG key and the stars share one source. Checked headless at 1440 and 390: legend and PNG key 3 at first; 5 with egypt|levant picked (3 before this fix); 3 after picking the link again, Escape or a stage click; 5 with Anatolia pinned; 5 (`link ends`) on a link picked while pinned; 3 after Escape; glyphs `rgb(255, 255, 255)` and opacity 0.18; 0 console errors.
