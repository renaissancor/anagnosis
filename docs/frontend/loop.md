# Frontend loop — viewer pages, one round at a time

Started 2026-12-08 at the owner's request, on branch `frontend-loop`. It runs back to back until the owner stops it. Nothing gets pushed, and each round is one commit that can be reverted.

## Round

1. **Pick.** Choose the page at the top of the rotation with the oldest entry in the log.
2. **Baseline.** Make sure `npm start` is serving on :3000. Take a headless screenshot (see the lab.md screenshot notes) and run `npx impeccable detect http://localhost:3000/<page>/`.
3. **Build.** The page's `view-builder` works on it (before 2026-12-25 this role was `ui-designer`).
   - **Write set:** the page's own files (`public/<page>/`, or `public/graph.*` for the graph page) and `public/shared/`. If a shared file has other users, the page gets its own copy instead.
   - **sigma.js:** use the vendored sigma 4 and graphology wherever the data is a network: succession, trees, families, links.
   - **Fix:** the detector findings.
   - **Look:** the owner likes the dark, glowing, free-zoom galaxy look.
4. **Audit.** A fresh auditor gets the before and after screenshots and the diff. It checks meaning first, using the lab.md rules: no invented ranking, no arrows running backward in time, claims and candidates kept apart, nothing the model docs do not say. Then it checks the text budget, the detector rerun, and whether pages shared through `public/shared/` still render.
5. **Fix once** if the audit fails, then audit again. If the page still fails, revert the round and log it as `failed`.
6. **Commit** with a log line added below.

## Rules

- Every page stays a diagram, and the diagram carries the meaning.
- **Text budget** (from lab.md):
  - Header: one line.
  - Legend: 6 items or fewer, each at most 3 words.
  - No tables or paragraphs.
  - Panels: key: value lines.
- Data defects go to `docs/TODO.md`. This loop never touches `csvs/`, `panels/`, `derived/` or `data/`.

## Rotation

polity · graph · history · territory · strata · religion · language · ethnicity · index

## Later passes and the stop rule

- **Survey first.** Pass 1 rebuilt every page. From pass 2 on, a fresh read-only survey decides which pages still need work. Rounds then go worst first, and pages that need nothing are skipped. Rounds whose write sets don't overlap may run in parallel.
- **Touch-ups.** A failure that the audit pins to a one-line fix may get one touch-up, gated on the auditor's own probe instead of a revert. The log says so whenever this happens.
- **Stop rule.** The loop stops when two surveys in a row find nothing worth changing (adopted 2026-12-09, matching the shared design-loop skill).
- **After the stop.** Once this loop stops, run the shared `/design-loop` skill (from the parrhesia session) on these pages. Until then, only this sigma.js loop runs (owner, 2026-12-10).

## Log

| Date | Page | Result | Commit note |
|---|---|---|---|
| 2026-12-08 | polity | pass (after 1 fix) | sigma time-axis star chart; claims band vs computed-candidates band; dark palette; detector clean; TODO #88–90 |
| 2026-12-08 | graph | pass (after 1 fix + font touch-up) | sigma star chart at start year; claims as glowing arrows with transfer-year ticks; candidates off/chosen/all as undirected pencil; keyboard claim list and zoom buttons; detector clean; TODO #91–92 |
| 2026-12-08 | history | pass (after 1 fix + phone touch-up) | dark SVG lane chart (not a network, so no sigma); panel lanes × eras, polity entries glow, people sand, labels faint; same-id highlight; Notes on demand; full keyboard reach; detector clean; TODO #93–95 |
| 2026-12-08 | territory | pass (+ 4 touch-ups) | index: sigma star map of zones over a land backdrop, linked by shared holders; entry: dark time chart, curated spans solid, lifespan-only hollow and dimmed at ?year, candidates in a side gutter; detector clean; TODO #96–97 |
| 2026-12-08 | strata | pass (after 1 fix) | kept three.js; dark glowing arcs coloured by transfer mode with year label on the open claim; hollow lifespan-only blocks; zoom and keyboard list incl. a Not drawn group for the 4 off-map claims; detector clean; TODO #98–100 |
| 2026-12-08 | religion · language · ethnicity (one round: shared tree.js) | pass (+ 4 touch-ups) | sigma radial taxonomy trees; parent links only; dot = direct polity count, glow = with branches; zero-count names kept dim; ?id= opens a name; detector clean; TODO #101–102 |
| 2026-12-08 | index | pass after 2 audits + style touch-up (second audit failed on a glyph clash the fix introduced; fixed as a one-line touch-up rather than reverting) | 8 live diagram cards in nav order, lazy-drawn; 3-glyph ink/pencil/gap key; claim count links to /graph.html; succession thumbnail has no time axis; lifespan-only spans faint; detector clean; TODO #103–105 |
| 2026-12-08 | polity (pass 2) + shared cleanup | pass (+ cleanup touch-ups) | footer back (TODO #92 closed); keyboard list, zoom buttons, phone dock, font-true labels on /polity/; deleted shared graph.css, timeline.css, strata.css and the dead claim-row helpers/rules (#97, #98, #103 deletion parts done; contestHtml still uncalled); detector clean |
| 2026-12-08 | strata (pass 2) | pass (+ 3 touch-ups) | candidates now undirected (ids sorted, anchored at the later start year; swap-invariant render), dedupe both orders, focus returns to opener, claim and Not-drawn lists by year, header says candidate pairs drawn; TODO #106 |
| 2026-12-08 | history (pass 2) | pass after 1 fix (auditor's probes rerun by orchestrator) | Enter/Space pins any entry and focuses Close; Escape/Close return focus; polity entries are buttons, Open entry link in panel, ctrl/middle-click opens new tab; Notes focuses Close; lowercase keys; phone panel clears zoom |
| 2026-12-09 | graph (pass 2) | pass after 2 audit fails + final fix gated on the auditor's occlusion probe (0 hidden at 390 and 1440, every item; one sampled step-3 desktop run showed 1 hidden pair, not reproduced in two full runs) | keyboard Close/Escape with focus return; polities and chosen-polity candidate pairs in the list; claims by year; reveal() pans lit stars clear of list, panel, legend, status and zoom; phone legend kept; Alegreya Sans 400/500 only; debug global removed. Phone zooms out to the 3× cap on Ottoman views — little headroom |
| 2026-12-09 | index (pass 2) | pass after 1 fix (the fail traced to the orchestrator's brief keeping a white key arrow) | succession thumbnail coloured by transfer mode with per-mode heads and the heir-first arrowhead guard; key arrow drawn in the three mode colours; phone h1 one line, count link smaller; footer matches other pages |
| 2026-12-09 | territory (pass 2) | pass after 1 fix | Enter/Space pins and focuses Close on index, rows and candidates; focus survives hover (fill() on both views); candidate arcs reachable via one roving tab stop (589 on Italy), sorted by row; synthesised italics/700 removed; phone Close 44px; still open: candidate list covers the legend at 1440 |
| 2026-12-09 | sweep: all pages (pass 3) | pass | territory year panel docks above legend on phone; touch Close 44px on every panel page; no faked italic/700 on Alegreya Sans; keyboard lists stop above legends; roving single tab stop on tree lists; history '?' cells not focusable; history panel memo keeps focus through hover. Detector: 0 anti-patterns on all pages at 1440 and 390; advisories remain (flat-type-hierarchy at 390 on polity ?id and territory ?year; lab). Leftovers → round 14 |
| 2026-12-09 | leftovers: all pages (pass 3) | pass after touch-up | touch Close fully inside the panel clip (ring visible); hover no longer steals focus from Close on trees and territory index; phone panels dock above legend on strata, trees, territory index; phone h1 1.25rem clears flat-type-hierarchy. Audit FAILED once: strata dock lifted the panel over the 3D scene (labels 7→1) — touch-up capped the phone panel at 28%, gated on the auditor's strhead/dock probes (labels 7/6 = HEAD, no overlaps); history phone panel raised 5px off its legend (1px margin, fixed offset). Builder's hover probe fired 0 hovers; the fix was proven by the auditor's direct hover events. Detector: 0 findings outside /lab/ |
| 2026-12-10 | survey (pass 4) | nothing worth changing (1 of 2) | detector 0 on all viewer pages at 1440/390; keyboard, hover (direct events), phone docking, Close 44px, labels, fonts, console all clean. Cosmetic only: history phone panel fixed offset overlaps a 3-row legend at 320 (fine at 360+); history lane headers measured without letter-spacing (0 overlaps); territory candidate gutter runs under the legend at 1440 |
| 2026-12-10 | graph + territory axis (round 15) | pass after 1 fix | phone fit frames the chosen polity, its claim partners and candidate neighbours above the panel (0 of 20 covered; HEAD covered 16); a name never covers the chosen or a partner star (dimmed unrelated names may hide); right-edge axis labels inset without collisions; territory phone axis falls back to a finer tick step when a year leaves <2 labels. Audit failed once on meaning: first fit dropped candidates (holy_roman 4/55 in view) — fixed, all in view. Still open: graph years() mixes step sizes (pre-existing) |
| 2026-12-12 | survey (pass 5) | 3 pages need work (quiet count back to 0) | docked panels cover what the reader chose on polity entries, territory years and the graph; pass 4 had checked only that panels clear the legend, not the drawing. Other pages need nothing. Not compared with their data: territory spans, history cells, tree counts, home thumbnails |
| 2026-12-12 | polity + territory + graph (round 16) | pass after 1 fix (+ 1 touch-up) | polity: own bar and claims clear of the panel for all 496 at 390 and 768; load and Fit share one view. Territory: first row recorded in the chosen year always free (324 views each at 390, 768 and 1440; HEAD failed 32, 143 and 85); every row scrolls clear; at least 2 axis labels at 390. Graph: chosen and partner stars covered 0 at the eight sizes swept, 375x553 to 768x1024; a tap pans the least needed and keeps the zoom. Audit failed once: the graph fit hid the chosen star on short stages (100 of 496 at 375x553). Touch-up: late fonts no longer scroll a focused territory row away, gated on the auditor's Tab probe. Still open: at 568x320, 640x360 and 375x480 the graph has no free room and does not frame the chosen star (568x320: 42 of 42 sampled covered; HEAD 33); blank scroll room stays after a territory year is cleared, until Fit or resize; year labels clash or run off the edge on about 93 polity pages at 1440 (pre-existing) |
