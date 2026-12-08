# Frontend loop — viewer pages, one round at a time

Started 2026-12-08 at the owner's request, on branch `frontend-loop`. It runs back to back until the owner stops it. Nothing gets pushed, and each round is one commit that can be reverted.

## Round

1. **Pick.** Choose the page at the top of the rotation with the oldest entry in the log.
2. **Baseline.** Make sure `npm start` is serving on :3000. Take a headless screenshot (see the lab.md screenshot notes) and run `npx impeccable detect http://localhost:3000/<page>/`.
3. **Build.** A ui-designer agent works on that page.
   - **Write set:** `public/<page>/` and `public/shared/`.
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

## Log

| Date | Page | Result | Commit note |
|---|---|---|---|
| 2026-12-08 | polity | pass (after 1 fix) | sigma time-axis star chart; claims band vs computed-candidates band; dark palette; detector clean; TODO #88–90 |
