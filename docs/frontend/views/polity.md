# View: polity

Writer: `view-builder` for `polity`. Its files are the `View polity` row of the Write sets table in [`../../ARCHITECTURE.md`](../../ARCHITECTURE.md#write-sets). Last measured: 2026-12-25. Shared rules and the way work is sent out: [`README.md`](README.md).

## Question

What is one polity: its span, its identity, and the decided claims into and out of it? Served at `/polity/`.

## Data

Routes, as defined in [`../../model/api.md`](../../model/api.md): `/api/claim`, `/api/government`, `/api/polity`, `/api/polity/:id`, `/api/polity/:id/claims`, `/api/taxonomy/ethnicity`, `/api/taxonomy/language`, `/api/taxonomy/religion`. A need they do not meet is a request to `ui-kit` or `build-owner`.

## Rules

1. A time-axis star chart with a decided-claims band apart from a computed-candidates band (loop, 2026-12-08).
2. The polity's own bar and its claims stay clear of the panel at every width (loop round 16).

## How to validate

Run `npm start`, open the URL at 1440 and 390 wide, take before and after screenshots, and check the rules above and those in `README.md`. Done means a fresh auditor passes the change.

## Current state (measured 2026-12-25)

| Measure | Value (command) |
|---|---|
| Lines | `app.js` 676, `index.html` 43, `style.css` 85 (`wc -l`) |
| sigma instances | 1 (`grep -c "new Sigma" public/polity/app.js`) |

## Queued

TODO rows: #117; defect #126. The rows themselves live in [`../../TODO.md`](../../TODO.md).

## Open questions

None recorded yet.

## Decision log

- 2026-12-08 (loop): sigma time-axis star chart; claims band and candidates band.
- 2026-12-12 (loop round 16): load and Fit share one view.
- 2026-12-25 (D4): contract created when `ui-designer` was split into `ui-kit` and `view-builder`.
