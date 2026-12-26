# Contract: Presentation

Owner role: `ui-kit`; each page's own contract is in `../frontend/views/` and its writer is that view's `view-builder`. Last re-measured: 2026-11-22 (the two Current state rows, on the running server). Write sets are in [`../ARCHITECTURE.md`](../ARCHITECTURE.md).

## Purpose

Let people read the dataset. Presentation shows what the data says and never adds facts.

## What belongs here

Pages, routes, and the JSON contract in [`api.md`](./api.md).

`public/lab/` holds throwaway prototypes served at `/lab/` and not linked from the site. Its rules and page status live in [`../frontend/lab.md`](../frontend/lab.md).

## What does not

Data fixes go to a curator. A need the routes do not meet becomes a change to `api.md`, not a workaround. Build owns `data/index.js`; the new-route handoff is in `build.md`.

## Rules

1. Pages read data only through the routes in `api.md`. Nothing here reads a CSV.
2. Candidates and claims are never shown as the same thing (`graph.md`).
3. The server binds to `127.0.0.1`, and any path built from a request stays inside its own folder.
4. Breaking a route follows `api.md` section 5.
5. Pages take colour, type and spacing from `public/shared/reading-room.css`. The dark network pages put `class="galaxy"` on `body`, which sets the near-black galaxy palette there (the usual tokens plus `--glow`, `--people` sand for a people, and `--label-faint` for a plain label). Ink is what a person decided; pencil is what a script computed. Computed data is never set in the ink style.
6. Transfer-mode colours and short words (`MODE`, `MODE_WORD`) have one home: `SuccessionKit` in `public/shared/succession-kit.js`, which also holds the time scale and small drawing helpers the sigma pages share. A view reads them from there and does not redefine them. Load it after `site.js`. Legends and graph labels use the short `MODE_WORD` ('declared'); panels and sentences use `transferModeText()` from `site.js` ('declared by the heir').
7. A reader's choices live in the query string under the keys below, read with `readUrlState()` and written with `writeUrlState(patch)` from `public/shared/site.js` (`history.replaceState`, so choosing does not fill the back button). A view's default is left out of the address. A new key is added to `URL_KEYS` in `site.js` and to this table first. Exception: a view may use `history.pushState` for a key it documents in its own contract, so Back steps through that choice; `/history/` does this for `panel`.

## URL state

| Key | Means | Values | Used by |
|---|---|---|---|
| `id` | the entity the page is about | its id: a polity on `/polity/`, `/graph.html`, `/strata/`; a territory on `/territory/`; a row on the taxonomy trees | all of these |
| `year` | the chosen year | nonzero safe integer, BCE negative, CE positive; there is no year 0, so `0` reads as none, as does anything else | `/strata/`, `/territory/`; the site nav carries it to every page |
| `evidence` | which computed candidates are drawn | `chosen`, `all`; absent is none | `/graph.html` |
| `view` | a named camera or layout | the page's own view names; absent is its default | `/strata/` |
| `range` | the year range shown | `full`; absent is the default range | `/strata/` |
| `panel` | the history panel shown | panel id | `/history/` |

The site nav (`site.js`) carries `year` only, never `id`, and to every page; a page that does not read `year` ignores it. A link to another view carries choices with `urlWithState(path, keys)`. It carries `id` only between views where `id` names the same kind of entity (the three polity views above); `year` and `evidence` may cross any view that reads them.

`/strata/` used `polity` for `id`; `readUrlState()` still reads it on every page, and `writeUrlState` drops it when `id` is written.

## How to validate

Run `npm start` and request each changed page and route. Builders take before and after screenshots (`../frontend/views/README.md`), and a fresh auditor compares them. Target, not yet true: a Playwright review at desktop and phone widths. Done means the page works and `api.md` matches the route.

## Current state (measured 2026-11-22)

| Measure | Value (source) |
|---|---|
| Panels reachable from the UI | 72 of 72 (`/api/panel`, read by `public/history/app.js`) |
| API routes serving claims | 2: `/api/claim` and `/api/polity/:id/claims` (`server.js`) |

## Open questions

See `api.md` section 6.

## Decision log

- 2026-12-26: the PNG key has no item cap (it was 6), following the legend rule in `../frontend/views/README.md`; it wraps to as many rows as it needs and the image grows to fit (`api.md` section 2.11). A key of 6 or fewer items gives the same image as before.
- 2026-12-26: `public/shared/row-order.js` (`RowOrder.layout`, `RowOrder.crossings`) orders rows with fewer crossings while x stays the year, by running the vendored dagre with `ranker: 'none'` (TODO #122, shared part; `api.md` section 2.12). No page loads it yet; `/graph.html` adopts it in its own commit.
- 2026-12-26: `api.md` section 2.11 lists each view's PNG call as the code on main makes it, and says the image matches the screen only while the camera is still and that the tree glow matches `i.glow` only at the caller's alpha .45 (TODO #139, docs only; the camera race stays open).
- 2026-12-26: with layers, the PNG export lets sigma resize its stage and the page redraw its overlays before copying, so names no longer sit under their stars on `/graph.html` at 390 wide (`api.md` section 2.11). The no-option call is unchanged.
- 2026-12-26: in the PNG key, `glow: true` on a dot is a soft radial fade, as the tree legend's `i.glow`, not a solid disc, which looked like a dimmed dot in a pinned tree; `keyFrom` gives the graph and polity legends' box-shadow as `glow: 'shadow'`. A `dim` kind draws a dimmed dot, and a view adds `pinned` and `dimmed` items when a name is pinned (`api.md` section 2.11).
- 2026-12-26: `SigmaExport` takes `maps`, the MapLibre maps of `@sigma/layer-maplibre`, and redraws each synchronously so its land is in the PNG instead of blank; no `preserveDrawingBuffer` needed (`api.md` section 2.11).
- 2026-12-26: the PNG export's key and credit sit in a strip below the stage, which makes the image taller, so they never cover a name (TODO #135). Canvases are copied in device pixels with no transform, so the old call's bytes equal the first version's at every ratio; the ring glyph is dashed, as on the page.
- 2026-12-26: sigma 4.1.4, `@sigma/layer-maplibre` 4.0.4, `@sigma/utils` 4.1.2 and maplibre-gl 6.23.1 (BSD-3-Clause) vendored in `public/shared/vendor/sigma-4.1/` beside sigma 4.0.6, which every page still loads (TODO #123). `public/shared/esm/` holds the shims an inline import map points `sigma` and `sigma/utils` at, and `public/shared/land-style.json` is the map style: the Natural Earth land `/strata/` draws, in `body.galaxy` colours, with no tile server. A view opts in per `../frontend/graph-libraries.md` (Opting in to sigma 4.1 and a map layer) and loads one sigma, never both. On 4.1, styles changed after construction need `setStyles`.
- 2026-12-26: `writeUrlState({ year })` removes the key for any value `readUrlState` reads as none (0, -0, a fraction, a non-year), so the two agree (TODO #95 follow-up).
- 2026-12-26: the PNG export draws a key and a credit line when the view passes `key` (TODO #121 audit, main-session decision): the HTML legend is not in the image, so without a key a reader of the file sees ink and pencil but not what they mean. Default credit `Anagnosis · data CC BY-SA 4.0`. The old call is still byte-identical.
- 2026-12-26: `SigmaExport.downloadPng` takes `layers` (the page's canvas and SVG overlays) and `background: 'stage'` (TODO #121, shared part), so the PNG holds names, glow, axes, land and the stage's radial gradient, computed from its CSS. Web fonts are embedded in the SVG copy. The old call is unchanged. Each view's call is in `api.md` section 2.11; views adopt it in their own commits.
- 2026-12-26: `/api/graph.json` edges carry `color` and `weight`, which Gephi Lite renders: claims in their `MODE` colour at weight 4, candidates grey at weight 1. `server.js` requires `succession-kit.js` for `MODE` rather than copying it, so that file's top level must stay runnable in Node (rule 6).
- 2026-12-26: the galaxy palette has one home, `body.galaxy` in `reading-room.css` (TODO #95, shared part), with the history page's people sand and faint label tint. The galaxy pages still repeat the same values in their own stylesheets until each view drops its copy; the values are identical, so nothing looks different meanwhile.
- 2026-12-26: dagre 3.1.5 vendored in `public/shared/vendor/` (global `dagre`, MIT) for row order on time-axis pages (TODO #122); no page loads it yet.
- 2026-12-26: `public/shared/sigma-export.js` (`SigmaExport.downloadPng(renderer, {fileName})`) is the shared PNG export for sigma pages, in place of `@sigma/export-image` (`../frontend/graph-libraries.md`). The image holds the sigma canvases only: SVG axes, legends and HTML panels are left out. No page loads it yet; a view adds the script tag and its own button. (Superseded: it now also takes the page overlays; see the line above on `layers`.)
- 2026-12-26: `/api/graph.json` exports claims and candidates as graphology JSON for Gephi Lite, told apart by edge `kind` (claims directed, candidates undirected); `gephiLiteUrl()` in `site.js` builds the link, which works only for a visitor on the server's machine (`api.md` section 2.4b). No view links it yet.
- 2026-12-26: URL state keys fixed (rule 7, URL state table) with `readUrlState`, `writeUrlState` and `urlWithState` in `site.js`. Views adopt them in their own commits; until then each page parses its own query string.
- 2026-12-26: `public/shared/succession-kit.js` added as the one home for `MODE` and `MODE_WORD` (rule 6). `/graph.html`, `/polity/` and `/strata/` still carry their own copies until each view adopts the kit.
- 2026-12-07: lab added at `public/lab/`; paused after round 3.
- 2026-12-06: claims carry `transfer_year` and `transfer_mode` (`api.md` section 2.4a). `/strata/` draws each arc at the transfer year; the heir's first year is only a fallback, called a stand-in on the claim. Pages word the mode (handed over, taken by force, declared by the heir) with the year, and show a claim's computed contests in pencil inside the existing claim display, naming the rival heirs. The year slider still never dims a claim; whether it should now dim by transfer year is open (`api.md` section 6).
- 2026-11-22: `/strata/` is the first 3D page (three.js 0.180.0, vendored). Territories stand on a Natural Earth map at their `lat`/`lon`; held periods stack above them on a linear time scale, gaps are drawn as "no data yet", claims are thick ink arcs and candidates thin dashed pencil, hidden until asked for. The camera is orthographic so heights compare. Claims carry no transfer year yet (`api.md` section 6), so each arc is drawn from the source's block nearest the heir's first year to the heir's first year. That year is a stand-in: the legend and status line say so, and the year slider never dims a claim. (Superseded: the arcs now glow in their transfer-mode colour at the transfer year, and the status line and glossary are gone; what the page shows today is in `api.md` section 2.4a and `../frontend/views/strata.md`.)
- 2026-11-22, UI defaults set by the owner (defaults, not design conclusions): (1) on first load and every view change the orthographic camera is fitted to the data bounds, and on resize only when width or height changes by more than 15%, never mid-drag; block width scales with the view and never falls below 3 px. (2) The default year range is the span of the chosen lineage, or of all claim parties when nothing is chosen, plus 5% each side (at least 5 years) and never past the present; a Full range button shows the whole span. A URL year outside the default range opens on the full range; a Fit or a polity choice clears an out-of-range year. The shown range always stands half as tall as the map is wide. (3) Colliding labels give way in order of importance, the length of the held period; hidden labels return on zoom-in, and a hovered block always shows its label. (4) Set overnight by the owner's delegate, also a UI default and not a design conclusion: full range, once the reader turns it on, persists when a polity is chosen; Fit returns to the lineage or claim span.
- 2026-11-02: every page is on Reading Room. Timeline bars and history cells no longer use ethnicity colour, which implied shared identity. Territory bars show periods held, and candidates there stay hidden until asked for.
- 2026-11-01: contract created. The server binds to localhost, and panel paths stay inside `panels/`.
