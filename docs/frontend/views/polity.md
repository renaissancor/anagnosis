# View: polity

Writer: `view-builder` for `polity`. Its files are the `View polity` row of the Write sets table in [`../../ARCHITECTURE.md`](../../ARCHITECTURE.md#write-sets). Last measured: 2026-12-26. Shared rules and the way work is sent out: [`README.md`](README.md).

## Question

What is one polity: its span, its identity, and the decided claims into and out of it? Served at `/polity/`.

## Data

Routes, as defined in [`../../model/api.md`](../../model/api.md): `/api/claim`, `/api/government`, `/api/polity`, `/api/polity/:id`, `/api/polity/:id/claims`, `/api/taxonomy/ethnicity`, `/api/taxonomy/language`, `/api/taxonomy/religion`. A need they do not meet is a request to `ui-kit` or `build-owner`.

## Rules

1. A time-axis star chart with a decided-claims band apart from a computed-candidates band (loop, 2026-12-08).
2. The polity's own bar and its claims stay clear of the panel at every width (loop round 16).

## How to validate

Run `npm start`, open the URL at 1440 and 390 wide, take before and after screenshots, and check the rules above and those in `README.md`. Done means a fresh auditor passes the change.

## Current state (measured 2026-12-26)

| Measure | Value (command) |
|---|---|
| Lines | `app.js` 706, `index.html` 46, `style.css` 88 (`wc -l`) |
| sigma instances | 1 (`grep -c "new Sigma" public/polity/app.js`) |
| Local galaxy colour variables | 0 (`grep -c "^  --" public/polity/style.css`); read from `body.galaxy` in `reading-room.css` |
| Local `MODE` copies | 0 (`grep -c "const MODE =" public/polity/app.js`); read from `SuccessionKit` |

## Queued

None. #117 (this view's part), #126 (this view's copy) and #121 (PNG) were done 2026-12-26. The rows themselves live in [`../../TODO.md`](../../TODO.md).

## Open questions

- The facts panel's strata link carries `id`, but `/strata/` reads only `polity` until the strata view adopts `readUrlState()`; until then it opens strata without the polity chosen.
- Reach for the dimming is computed over every decided claim, so a lit polity can be two claims away through a claim this entry does not draw. Whether reach should use only the drawn claims is open.

## Decision log

- 2026-12-08 (loop): sigma time-axis star chart; claims band and candidates band.
- 2026-12-12 (loop round 16): load and Fit share one view.
- 2026-12-25 (D4): contract created when `ui-designer` was split into `ui-kit` and `view-builder`.
- 2026-12-26 (#126, #117): `MODE`, `MODE_WORD` and the drawing helpers come from `SuccessionKit`; the id is read with `readUrlState()` and an old `?polity=` address is rewritten to `?id=` with `writeUrlState()`. Screenshots unchanged pixel for pixel.
- 2026-12-26 (#117): choosing a polity in a claim dims everything outside its reach of one or two decided claims, direction ignored; the panel's "Open entry" link still opens it. On an entry, when an ink partner is picked, this polity's bar stays lit and the pencil band stays dim; picking a candidate dims nothing. The facts panel links to the graph and to strata with `urlWithState`.
- 2026-12-26 (#95): `style.css` drops its galaxy colour variables and the backdrop's hex colours; they come from `body.galaxy` in `reading-room.css` (`--glow`, `--paper`). Screenshots unchanged pixel for pixel.
- 2026-12-26 (#121): a PNG button after the search box saves the chart with the api.md 2.11 polity call (`#grid`, `#overlay`, `#axis`, background `stage`, key from the legend's triples); files `polity-<id>` and `polity-all`. It stays hidden until the renderer exists, so a failed load leaves no button. At 390 the search box shrinks so the button shares the dates row; the header keeps two rows. No Gephi Lite link (held for an owner deploy decision).
