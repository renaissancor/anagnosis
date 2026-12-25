# View: succession-graph

Writer: `view-builder` for `succession-graph`. Its files are the `View succession-graph` row of the Write sets table in [`../../ARCHITECTURE.md`](../../ARCHITECTURE.md#write-sets). Last measured: 2026-12-25. Shared rules and the way work is sent out: [`README.md`](README.md).

## Question

Which polity succeeded which by decided claim, and what computed candidates sit around one chosen polity? Served at `/graph.html`.

## Data

Routes, as defined in [`../../model/api.md`](../../model/api.md): `/api/claim`, `/api/polity`, `/api/polity/:id`, `/api/succession`. A need they do not meet is a request to `ui-kit` or `build-owner`.

## Rules

1. `?id=<polity>` chooses a polity; `&evidence=chosen|all` adds candidates (`public/graph.js:6`).
2. Candidates appear only on request, as faint undirected pencil lines, one per pair (`public/graph.js:5`, `:134`).
3. Decided claims are glowing arrows coloured by transfer mode, with a tick at the transfer year (loop, 2026-12-08).
4. The chosen polity and its claim partners are never covered by the panel or a name (loop round 15).

## How to validate

Run `npm start`, open the URL at 1440 and 390 wide, take before and after screenshots, and check the rules above and those in `README.md`. Done means a fresh auditor passes the change.

## Current state (measured 2026-12-25)

| Measure | Value (command) |
|---|---|
| Lines | `graph.js` 682, `graph.html` 49, `graph-view.css` 98 (`wc -l`) |
| sigma instances | 1 (`grep -c "new Sigma" public/graph.js`) |

## Queued

TODO rows: #114 (as a lab prototype first), #115, #116, #117, #119, #122, #125 (PROPOSED); defects #53, #55, #126. The rows themselves live in [`../../TODO.md`](../../TODO.md).

## Open questions

None recorded yet.

## Decision log

- 2026-12-08 (loop): sigma star chart at start year; claims as glowing arrows; candidates off, chosen or all.
- 2026-12-12 (loop round 16): chosen and partner stars stay clear of the panel.
- 2026-12-25 (D4): contract created when `ui-designer` was split into `ui-kit` and `view-builder`.
- 2026-12-26 (#126, #117 URL part): `MODE`, `MODE_WORD`, the time scale and the drawing helpers come from `SuccessionKit`; `id` and `evidence` are read with `readUrlState()` and written with `writeUrlState()`. Screenshots unchanged pixel for pixel.
- 2026-12-26 (#115): several decided claims on one pair are drawn as parallel arcs with sigma 4.0.6's core `curved` path, bent per claim (its own parallel spread is removed, as it would split a claim from its glow); a lone claim stays straight. No pair holds two claims in today's data, so the arcs were checked with injected test claims. Hovering a claim shows a card in the existing panel (heir, year, mode, because = `mechanism`) and puts the panel back on leave: 4.0.6 label attachments hang on node labels only. The claim panel now gives mode with `transferModeText()` and the same "because" line in place of "by".
- 2026-12-26 (#116): star positions were already placed once, from polities and claims only; what moved on a candidate toggle was the camera reframing. The camera now holds still on a toggle; choosing a polity and Fit still frame it.
- 2026-12-26 (#119): a polity in a drawn candidate pair and in no decided claim gets one dashed pencil ring behind its star, the same for every such polity (fainter under `all`). It is derived from candidates, so it shows only when candidates are on (rule 2). sigma 4.0.6 core has no border layer, so the ring is SVG. The legend keeps 6 items by dropping "chosen polity" first when the ring item is added.
