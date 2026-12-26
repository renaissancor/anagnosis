# Graph libraries and reference viewers

What other graph viewers do, and which of their ideas fit Anagnosis. Researched 2026-12-25 by eight read-only agents that read source code and docs; nothing was run or prototyped. Ideas to act on are rows in [`../TODO.md`](../TODO.md#viewer-ideas); this file keeps the evidence behind them.

## Our stack

sigma 4.0.6, graphology 0.26.0 and graphology-library 0.8.0, vendored without a bundler (`public/shared/vendor/ORIGIN.txt`); three.js for `/strata/`; d3-style SVG for charts that are not networks. sigma 4.1.4 with `@sigma/layer-maplibre` and maplibre-gl 6.23.1 sits beside 4.0.6 in `public/shared/vendor/sigma-4.1/` (2026-12-26) for a view that opts in (below); the `/territory/` index loads it and draws its zones on the map layer, and every other sigma page loads 4.0.6.

## Licence rule

Our code is ISC and our data CC BY-SA 4.0. GPL, AGPL, NC and proprietary sources give ideas only, never code.

## Reference viewers

| Viewer | Renderer (evidence) | Licence | Ideas taken |
|---|---|---|---|
| [Gephi Lite](https://github.com/gephi/gephi-lite) | sigma 3.0.2, graphology 0.26, `@sigma/node-image` (lockfile) | GPL-3.0 | Histogram range filter; ego filter; one "colour by" switch with a clickable legend; loads a graph from `?file=<url>` (GEXF, graphology JSON) |
| [MARVEL graphs](https://github.com/boogheta/marvel) | sigma 3 alpha, graphology 0.25; layout precomputed offline (package.json, scripts) | AGPL-3.0 | Selection dims the map instead of opening a page; year histogram lights nodes on hover; state in the URL hash; positions aligned across graph variants |
| [InfraNodus](https://github.com/noduslabs/infranodus) | sigma, ForceAtlas2 (repo README, live bundle) | Non-commercial personal licence | Community colours with share bars; "structural gap" spotlight; hide a node and see what disconnects |
| [Polinode](https://docs.polinode.com/guide/networks.html) | sigma + graphology (bundle error strings); version inferred | Proprietary | Named views saved as layer stacks; "plot" switch from force layout to attribute axes; roll-up of nodes by category |
| [ipysigma](https://github.com/medialab/ipysigma) | sigma 3 alpha, graphology 0.25 | MIT | Halo and border as visual variables; synchronised small multiples (`SigmaGrid`); standalone HTML export |
| [repowise](https://github.com/repowise-dev/repowise) | sigma 3, graphology 0.26, FA2 and ELK layered in workers (package.json, `src/graph/`) | AGPL-3.0 | One vocabulary file turns each edge into a "because" line; path finder marks guessed steps; doc drift check |
| [VolWeb](https://github.com/k1nd0ne/VolWeb) | sigma 3, `@react-sigma/core`, FA2 (package.json) | GPL-3.0 | Click to expand children, label shows hidden count; event histogram that filters |

Common ground: six of seven use sigma with graphology, and none draws a graph on a time axis. Year-on-x succession layouts are ours to build.

## sigma 4 itself

From [sigmajs.org/examples](https://www.sigmajs.org/examples/) (47 examples) and the changelog:

- **In core, no package needed:** curved and parallel edges, edge styles (dashed, gradient), label attachments (hover cards; not yet checked on 4.0.6), cluster labels.
- **`@sigma/export-image`:** PNG or JPEG of the WebGL layer; our SVG axes and labels would not be in it (inferred). Not vendored (2026-12-26): 4.0.1 ships ESM and CommonJS builds (`dist/*.esm.js`, `dist/*.cjs.js`) but no browser global build, and imports `sigma` and `file-saver` (package file list checked with `npm pack --dry-run`, 2026-12-26). `public/shared/sigma-export.js` (`SigmaExport`) does the job without a bundler and holds more: sigma's canvases, the page's canvas and SVG overlays (names, axes, glow), the stage background, a MapLibre map's land, and a key and credit strip below the stage. Every sigma page's PNG button calls it; the options and each page's call are in `../model/api.md` section 2.11.
- **`@sigma/layer-webgl`:** contours and heatmaps behind nodes.
- **`@sigma/layer-maplibre`, `@sigma/layer-leaflet`:** a map under the graph; need sigma 4.1 or later. The maplibre layer is vendored with a local style (below); leaflet is not.
- **`@sigma/node-border`, `@sigma/node-piechart`, `@sigma/node-image`:** status rings, mixed-share nodes, pictures.
- **`@sigma/utils`:** camera fit helpers; needs 4.1 or later.
- **`@sigma/edge-curve`:** obsolete in 4, where curves are core.
- **Loading:** the `@sigma/*` packages ship ESM or CJS and import `sigma/*`. Without a bundler that needs an import map and shims over our UMD files; done for 4.1 and checked headless (below).
- **Upgrading to 4.1:** changing `styles` after construction stops working; use `setStyles`.

## Opting in to sigma 4.1 and a map layer

For a view-builder. Checked headless on 2026-12-26 at 1440 and 390 wide: 56 `/api/territory` zones drawn; 54 fall on the 110m land (caribbean and okinawa on water); the map following sigma's camera, no console errors, no request off the server.

1. Load sigma 4.1 instead of 4.0.6, never both (both set the global `Sigma`). In `<head>`, in this order:

```html
<link rel="stylesheet" href="/shared/vendor/sigma-4.1/maplibre-gl.css">
<script type="importmap">
{ "imports": {
  "sigma": "/shared/esm/sigma.mjs",
  "sigma/utils": "/shared/esm/sigma-utils.mjs",
  "@sigma/utils": "/shared/vendor/sigma-4.1/sigma-utils.esm.js",
  "@sigma/layer-maplibre": "/shared/vendor/sigma-4.1/sigma-layer-maplibre.esm.js",
  "maplibre-gl": "/shared/vendor/sigma-4.1/maplibre-gl.mjs"
} }
</script>
<script src="/shared/vendor/graphology.umd.min.js"></script>
<script src="/shared/vendor/sigma-4.1/sigma.min.js"></script>
```

   The import map must be inline and come before any module script. The shims in `public/shared/esm/` re-export the global and throw if the 4.0.6 file was loaded instead (4.0.6 has no `Sigma.prototype.setStyles`). `sigma` exports the same names as 4.1.4's `dist/sigma.esm.js`, `DEFAULT_STYLES`, `DEPTHLESS_STYLES` and `SDFAtlasManager` included (the key lists compared in a browser, 2026-12-26); `sigma/utils` those of its `utils` entry.
2. Turn the page script that uses the layer into `<script type="module">` (or load it with `type="module"`), then `import bindMaplibreLayer from '@sigma/layer-maplibre'`. `Sigma` stays a global; `import Sigma from 'sigma'` gives the same class. When one HTML file serves both a map page and a page without a map (`/territory/` index and entry), load the layer with `await import('@sigma/layer-maplibre')` only on the map page, so the other page never fetches MapLibre.
3. Give each node `lat` and `lng` (`/api/territory` has `lon`; copy it), and also an initial `x` and `y` (any numbers, e.g. `lon` and `lat`): `new Sigma` throws on a node without them, and the layer overwrites them when it binds. Bind the layer with the local style: `bindMaplibreLayer(renderer, { mapOptions: { style: '/shared/land-style.json', attributionControl: false } })`. Without `style` the layer fetches a third-party demo server. `land-style.json` draws `ne_110m_land.geojson` (the same file `/strata/` and `/territory/` draw) in `body.galaxy` colours.
4. The layer owns the camera frame: it overwrites `x` and `y` with Mercator positions in [0, 1], sets a custom bbox of [0, 1], `stagePadding: 0`, no rotation, pan bounds and `maxCameraRatio`. Set `itemSizesReference: 'screen'`, or node sizes are read in those [0, 1] units and fill the screen. Do not call `setCustomBBox` yourself. `layer.clean()` restores the settings.
5. At 390 wide the first frame shows only part of the world, since `maxCameraRatio` stops zooming out past the world's height; the reader pans.
   MapLibre draws copies of the world left and right by default, and the copies carry no stars. A page that passes `mapOptions.renderWorldCopies: false` must also keep sigma's `cameraPanBoundaries` inside x [0, 1] instead of the layer's [-1, 2], and cap `maxCameraRatio` at min(W, H) / max(W, H), set again on every resize after the layer's own resize handler; without both, the stars drift off their land (found by the territory view, 2026-12-26; not rechecked here).
6. PNG export: keep the `map` that `bindMaplibreLayer` returns and pass it as `maps: [map]` to `SigmaExport.downloadPng` (`../model/api.md` section 2.11). The map canvas sits in sigma's container, but its WebGL buffer is cleared after each frame, so without `maps` the land comes out blank; the export redraws the map synchronously and copies it in the same task. `mapOptions.canvasContextAttributes: { preserveDrawingBuffer: true }` also works (checked) but keeps every frame's buffer, so it is not needed.

Coming from 4.0.6: the constructor takes the same `{ styles, settings }`, and the vendored files need WebGL2, as 4.0.6 does. sigma's changelog says styles changed after construction need `renderer.setStyles(...)` in 4.1; that path was not exercised in the check above.

## Row order with the year fixed

For a view-builder (TODO #122). `RowOrder` (`public/shared/row-order.js`, `../model/api.md` section 2.12) runs dagre 3.1.5 with `ranker: 'none'`: every node keeps the layer its year gives it, and dagre only reorders and places the rows (barycenter sweeps and transposes). No barycenter code of our own is needed.

1. Load, after the page's other vendored files and before the view script:

```html
<script src="/shared/vendor/dagre.min.js"></script>
<script src="/shared/row-order.js"></script>
```

2. Call `RowOrder.layout(nodes, edges)` with `{ id, x }` nodes (x the year the page draws, so the start year on `/graph.html`) and `{ source, target }` edges; set each node's y from the returned Map and keep x as it was. Pass the edges that are drawn: claims alone lay out in milliseconds; all 3839 candidates take 21 s, or about 1 s with `{ bucket: 100 }`.
3. y is in row units with 0 at the top; scale it to the stage. Rows say nothing about a polity, so no label, legend or panel words them.

What dagre 3.1.5 does with `ranker: 'none'` (read from `dagre.min.js` and run, 2026-12-26): it takes the node attribute `rank` as given, and throws in `translateGraph` on an edge that gets no dummy node, which is an edge within one rank, one pointing to a lower rank, or one spanning a single rank. `RowOrder` therefore turns each edge from the earlier layer to the later, drops edges inside a layer, and gives layer r the rank 2r, as dagre's own rankers do. Check (headless Chromium, 2026-12-26): nodes a, b at x -500; c, d at -300; e, f at -100; g, h at 100; i, j at 300, with input rows a, c, e, g, i at 0 and b, d, f, h, j at 1. Edges a–d, b–c, c–f, d–e, e–h, f–g, g–j, h–i, a–f, b–g, c–e. The input rows cross 11 times and `RowOrder`'s 0, with every x unchanged.

## Outside sigma

| Library | Fit | Licence | Note |
|---|---|---|---|
| d3-dag, dagre | Row order with fewer crossings for time-axis pages; we set x = year ourselves | MIT | dagre 3.1.5 vendored and wrapped by `public/shared/row-order.js` (below). d3-dag 2.0.0 could also fix the layers (its `sugiyama().layering()` takes any operator that sets each node's `y`), but its IIFE is 143 KB against dagre's 50 KB, merges into the global `d3`, and bundles javascript-lp-solver (Unlicense) and quadprog and stringify-object (BSD-2-Clause) |
| ELK.js layered | Strong layered layout; the bundled file loads without a build | EPL-2.0 | Licence check needed |
| Storyline layouts (PNNL Sven, iStoryline.js) | A region's polities as strands that split and merge | Unverified | Large effort |
| `@cosmograph/cosmos` | Very large graphs | CC BY-NC | Blocked by our licence policy |
| `@cosmos.gl/graph` | Same | MIT | Too big for our graph size |
| family-chart, Topola | Person genealogy | — | Poor fit for polities |

No library for Histomap-style succession charts turned up in two searches.

## Ideas that touch meaning

These may imply a ranking or a decided grouping the data does not hold (`frontend/lab.md`: `sigma-anchored` was retired for ranking candidates). They are PROPOSED rows in the ledger and need the owner before any build:

- colouring lineages by computed communities (Louvain);
- a "next gap" button over candidate-only links;
- sizing polities by betweenness.
