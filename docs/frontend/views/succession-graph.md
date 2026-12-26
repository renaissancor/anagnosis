# View: succession-graph

Writer: `view-builder` for `succession-graph`. Its files are the `View succession-graph` row of the Write sets table in [`../../ARCHITECTURE.md`](../../ARCHITECTURE.md#write-sets). Last measured: 2026-12-26. Shared rules and the way work is sent out: [`README.md`](README.md).

## Question

Which polity succeeded which by decided claim, and what computed candidates sit around one chosen polity? Served at `/graph.html`.

## Data

Routes, as defined in [`../../model/api.md`](../../model/api.md): `/api/claim`, `/api/polity`, `/api/polity/:id`, `/api/succession`. A need they do not meet is a request to `ui-kit` or `build-owner`.

## Rules

1. `?id=<polity>` chooses a polity; `&evidence=chosen|all` adds candidates (`public/graph.js:10`).
2. Candidates appear only on request, as faint undirected pencil lines, one per pair (`public/graph.js:5`, `:228`).
3. Decided claims are glowing arrows coloured by transfer mode, with a tick at the transfer year (loop, 2026-12-08).
4. The chosen polity and its claim partners are never covered by the panel or a name (loop round 15).

## How to validate

Run `npm start`, open the URL at 1440 and 390 wide, take before and after screenshots, and check the rules above and those in `README.md`. Done means a fresh auditor passes the change.

## Current state (measured 2026-12-26)

| Measure | Value (command) |
|---|---|
| Lines | `graph.js` 1028, `graph.html` 55, `graph-view.css` 99 (`wc -l`) |
| Claim-arrow crossings, greedy rows against RowOrder rows | 0 and 0, so the greedy rows stay; pass-overs 0 and 0; both layouts 9–10 ms; page load 643–796 ms against 633–783 before (`#graph` `data-crossings`, `data-passovers`, `data-layout-ms`; headless, 1440 and 390, bare, Ottoman `chosen` and `all`) |
| Pairs with more than one decided claim | 0 of 14 claims (`/api/claim`), so no arc shows today |
| sigma stage height against `#graph` | 658 vs 657.9 at 1440 (DPR 1); 470 vs 469.7 at 390 (DPR 2) (canvas CSS height, set from sigma's dimensions; 750 and 554 before the #114 strip took 92 and 84 pixels; 583 at 390 before #140) |
| sigma instances | 1 (`grep -c "new Sigma" public/graph.js`) |

## Queued

Kept by this view's `view-builder` since 2026-12-26 (#138). TODO rows: #125 (PROPOSED, stays in the lab); defects #53, #55. Done 2026-12-26 on this view: #114, #115, #116, #117 (view part), #119, #121 (view part), #122 (step 2), #126, #131, #140. The rows themselves live in [`../../TODO.md`](../../TODO.md).

## Open questions

- On a phone a tapped star is kept clear of the panel, but its claim partners can sit under it (rule 4); the click only pans the least distance for the star itself. Unchanged by #117.

- The #114 brush range is not in the address: `from`/`to` (the lab's keys) are not in `URL_KEYS`, and `range` is `/strata/`'s with the one value `full`. A key needs `ui-kit` (`site.js`, `model/presentation.md`). Brushing keeps `id` and `evidence` as they are.
- The PNG holds the chart only, not the #114 strip; the legend and the image key carry the dimmed item.
- With a polity chosen under `evidence=chosen` and no range, every legend glyph is on screen, so the 6-item cap drops the "no decided claim" ring item (the last resort in `legend()`); the rings are then unkeyed. The cap is a README rule, not this contract's to change.
- Left as they are after the #114 audit: a strip bin that crosses a brush edge is drawn whole, so a block can stand half outside the band; a claim polity alive in the range but in no claim in it ("quiet") takes the candidate-neighbour star style.
- The #114 brush takes a pointer drag only (mouse or touch; touch not run headless); keyboard readers keep the claim list (`#graph-reading`).
- #122: RowOrder rows put two unrelated claims of one connected group on one row when dagre gives them one; the greedy rows forbid that within 600 graph units (`sameLevel`). The guard counts crossings and pass-overs only, so such a row is not refused.
- The #114 strip takes 84 of the 390 view's height: the stage is 470 pixels tall, and under `?id=ottoman_empire&evidence=chosen` the polity panel covers its lower half.

## Decision log

- 2026-12-08 (loop): sigma star chart at start year; claims as glowing arrows; candidates off, chosen or all.
- 2026-12-12 (loop round 16): chosen and partner stars stay clear of the panel.
- 2026-12-25 (D4): contract created when `ui-designer` was split into `ui-kit` and `view-builder`.
- 2026-12-26 (#126, #117 URL part): `MODE`, `MODE_WORD`, the time scale and the drawing helpers come from `SuccessionKit`; `id` and `evidence` are read with `readUrlState()` and written with `writeUrlState()`. Screenshots unchanged pixel for pixel.
- 2026-12-26 (#115): several decided claims on one pair are drawn as parallel arcs with sigma 4.0.6's core `curved` path, bent per claim (its own parallel spread is removed, as it would split a claim from its glow); a lone claim stays straight. No pair holds two claims in today's data, so the arcs were checked with injected test claims. Hovering a claim shows a card in the existing panel (heir, year, mode, because = `mechanism`) and puts the panel back on leave: 4.0.6 label attachments hang on node labels only. The claim panel now gives mode with `transferModeText()` and the same "because" line in place of "by".
- 2026-12-26 (#116): star positions were already placed once, from polities and claims only; what moved on a candidate toggle was the camera reframing. The camera now holds still on a toggle; choosing a polity and Fit still frame it.
- 2026-12-26 (#119): a polity in a drawn candidate pair and in no decided claim gets one dashed pencil ring behind its star, the same for every such polity (fainter under `all`). It is derived from candidates, so it shows only when candidates are on (rule 2). sigma 4.0.6 core has no border layer, so the ring is SVG. The legend keeps 6 items by dropping "chosen polity" first when the ring item is added.
- 2026-12-26 (#117 view part): a click on a star chooses it (`id` in the URL, no navigation) and dims every star, claim, ring, name and axis tick outside its decided-claim neighbourhood two steps out; with candidates on, its own candidate pairs stay lit too.
- 2026-12-26 (audit fix, main session): the #119 ring shows only under `evidence=chosen` (under `all` it marked 475 of 478 non-claim polities); its set excludes every party to any decided claim, drawn or not. #117 candidates light one step only (decided). The claim hover card redraws the panel from state on leave. Rule line references updated to `graph.js:8` and `:145` (numbers only).
- 2026-12-26 (#121 view part): a PNG button at the end of the zoom group (`aria-label` "Zoom and export") calls `SigmaExport.downloadPng` exactly as `model/api.md` 2.11 gives it; `legendItems` keeps the triples the legend was last drawn from, so the image's key matches the legend. The tooltip says what the image holds. The group grows from 108 to 158 pixels; after #140 the 390 framing of `?id=ottoman_empire&evidence=chosen` is close to the framing before the button (every claim partner named), and the bare and `all` 390 views keep theirs. No Gephi Lite link (held for the owner).
- 2026-12-26 (#131 re-check, unaudited merge): at 1440 and 390, a pair panel turns into the chosen polity's panel when candidates go off; a claim hover card gives way on leave to the polity panel, or to nothing when none was open; a pair panel with no chosen polity could not be opened to test: candidate lines never take a hover or a click (none found at 1440 under `all`, nor under `chosen` across 64 Ottoman lines), and the reading list gives pairs only for a chosen polity. That branch (`closePanel()`) was read, not run.
- 2026-12-26 (#140): sigma measured `#graph` once, before the header, legend and zoom group settled, so at 390 its stage stayed 583 pixels tall in a 553.7 pixel container and stars sat about 15 pixels low until the next render (the same cause put them off their names in the PNG). A `ResizeObserver` on `#graph` now calls `renderer.resize()` and `refresh()` on every size change. The six exports at 1440 and 390 put stars beside their names.
- 2026-12-26 (#121 audit round): the header is not in the PNG, so the legend's ink items, which the image key repeats, now say they are claims: "claim handed over", "claim by force", "claim declared" (view-local words; `MODE_WORD` is unchanged elsewhere). The tooltip reads "stars, claims, names, axis and key; candidates and rings when shown". Noted, not fixed: at 390 on `?id=ottoman_empire&evidence=chosen` the frame moved about 24 pixels with #140, and the Abbasid Caliphate star now sits unnamed at the left edge.
- 2026-12-26 (#114): the year histogram from `/lab/claim-histogram/` sits under the stage: one block per decided claim in its transfer-year bin, stacked by mode, following the graph camera. A drag sets a year range; a click without a drag, or Escape with no panel open, clears it. The range only restyles (no star moves, the camera holds still, #116): claims outside it dim as a chosen polity's do; stars neither joined by a claim in it nor alive in it dim; a claim polity alive in it but in no claim in it is drawn lit, not as ink; a candidate line stays only if both ends are alive in it. With a polity chosen, both dimmings apply. Transfer-year ticks show only for lit claims: under a range, the axis keeps ticks (and a dashed line up the chart) for the claims in it, and the strip ticks them under its baseline; with no range the axis is as before. Range years are kept between 3000 BCE and the present. The strip's one line gives the range and its claim count. Hovering a block shows the claim's card in the panel. The PNG call and its key are unchanged; ten exports were taken at 1440 (DPR 1) and 390 (DPR 2), with and without a range; the three looked at (1440 bare with a range, 390 Ottoman with a range, 390 bare) put stars beside their names, and every key matched its legend.
- 2026-12-26 (#114 audit round): while a range is set, the legend and the PNG key end with one item from the same triple, a dimmed dot (opacity 0.35, the dimmed claim's) reading "outside <range>" (e.g. "outside 1888–2026", "outside 3000–713 BCE", at most 3 words); at 6 items the "polity start year" dot gives way. The strip's count and its block opacity and ticks follow the chart's lit rule, both dimmings ("1 of 14 claims" under the Ottoman Empire for 1888–2026). A drag wholly after the present or before 3000 BCE sets no range; one that crosses an end is clamped to it. A strip block's hover card is no longer cleared by sigma's later leave event: the leave handler clears only a card an arrow set (`hoverFrom`). That ordering was not reproduced headless before or after the fix; star-to-block and arrow-to-block moves showed the block's card 10 of 10 times and gave back the polity panel on leave.
- 2026-12-26 (#114 second audit round): the dimmed item is worded for what dims: "outside 1888–2026" under a range only, "beyond chosen polity" with a polity chosen and no range, "outside selection" with both. Its glyph is a faded neutral arrow, not a dot, so it no longer looks like the start-year dot. "polity start year" always stays; when room is needed an item whose glyph is not on screen gives way first (a mode with no lit claim in view, candidates or rings with none in view), then the ring item. The legend is recomputed after each render and redrawn only when it changes, so the PNG key is the legend as shown. A drag is tested on the graph x, since `timeYear` clamps at 3000 BCE: a drag wholly before it or wholly after the present sets no range. The strip also takes a block's hover on `pointerover`. Rule line references updated to `graph.js:10` and `:164` (numbers only).
- 2026-12-26 (#122 step 2): `RowOrder` (`model/api.md` 2.12) is loaded and laid out once in `build()` with the drawn claims only, one dagre run per connected group of claims, groups stacked in bands with the earliest start on top. Its rows replace the greedy rows only when they cross fewer claim arrows (`RowOrder.crossings`) and pass within 26 graph units of no more claim polities than the greedy rows; a tie keeps the greedy rows. Candidates stay out of the layout: those under `chosen` depend on the chosen polity, which a click changes without a reload, and #116 keeps every star where it is. Today both orders cross 0 times, so the page is unchanged: all ten screenshots and exports match the before ones byte for byte. With injected test claims (route intercept, not data) RowOrder won one set (4 crossings to 1, no pass-overs; stars held still across a candidate toggle; the PNG at 1440 and 390 put stars beside their names) and lost another (11 to 8 crossings, but 15 pass-overs to 0).
