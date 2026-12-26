# Views — how the main session runs viewer work

The viewer is split into views. Each view has one contract here and one row in the Write sets table of [`../../ARCHITECTURE.md`](../../ARCHITECTURE.md#write-sets), which is the only place its files are listed. A `view-builder` works on one view per run. `ui-kit` owns everything the views share. This file is for the main session that sends the work out.

## Views

| View | URL | Contract | Network drawn with |
|---|---|---|---|
| home | `/` | [home.md](home.md) | SVG thumbnails |
| succession-graph | `/graph.html` | [succession-graph.md](succession-graph.md) | sigma |
| polity | `/polity/` | [polity.md](polity.md) | sigma |
| territory | `/territory/` | [territory.md](territory.md) | sigma (index), SVG (entry) |
| taxonomy-tree | `/religion/`, `/language/`, `/ethnicity/` | [taxonomy-tree.md](taxonomy-tree.md) | sigma |
| strata | `/strata/` | [strata.md](strata.md) | three.js |
| history | `/history/` | [history.md](history.md) | SVG, not a network |
| lab | `/lab/` | [`../lab.md`](../lab.md) (also the lab's contract) | varies |

## Running a batch

1. **Pick rows.** Take rows from [`../../TODO.md`](../../TODO.md#viewer-ideas) or the defect table. The owner approves any row marked "Yes".
2. **Shared first.** If a row needs a `ui-kit` file (most of `public/shared/`, `server.js`, `api.md`; the Write sets table decides), send `ui-kit` first and wait for its audit. A need for new data in a route goes to `build-owner` (handoff in `model/build.md`).
3. **Views in parallel.** Send one `view-builder` per view, each in its own worktree (`git worktree add`), with the brief below. Views have separate write sets, so they never collide. Two tasks on the same view run one after the other. An agent worktree may branch from the pushed `origin/main`, not local `main`; the brief tells the builder to `git rebase main` first (found 2026-12-26). Each parallel server takes its own port with `PORT=<n> npm start`. Stop only your own server, by its pid; never `pkill` by pattern, which can kill another agent's server. Scratch files (logs, pid files, screenshots) go in a folder named after your task, never a shared name in the scratchpad. `npm start` leaves a `node server.js` child after its own pid is stopped: serve with `PORT=<n> node server.js`, or stop the child too. A fresh worktree has an empty `data/`; run `npm run make:all` once before serving. In the main session, run a merge on its own and commit nothing after it until it succeeded: a conflicted merge followed by `git commit -a` records the conflict markers (found 2026-12-26).
4. **Audit each.** A fresh `auditor` gets the diff and before and after screenshots, and checks meaning first (the rules below), then the text budget.
5. **Fix once** if it fails, audit again; if it still fails, drop the worktree and log the row as failed.
6. **Merge** each passed worktree into the working branch and log any returned defects in `TODO.md`. The view-builder writes its own contract's decision-log line in its diff; the main session does not edit view contracts. Nothing is pushed.

A `view-builder` that needs a shared change returns it as a request. The main session sends that request to `ui-kit` and then sends the view task again.

## Brief template

```
Role: view-builder. View: <view>. Worktree: <path>. Task: TODO #<n> — <one line>.
First: `git rebase main`; `ln -s <repo>/node_modules node_modules`; serve with `PORT=<n> npm start`.
Read your role file first; it lists what to read.
Data: <the /api/* routes from the view contract you may use>.
Done when: <what the reader can now see or do, in one line>.
Out of scope: <anything nearby you must not touch>.
Return in the format of your role file.
```

## Rules for every view

- **Meaning first.** Claims are ink and candidates pencil, never mixed (`model/presentation.md` rules 2 and 5). No ranking the data does not hold, no arrow running backward in time, nothing the model docs do not say. Past failures are listed in [`../lab.md`](../lab.md#where-the-lab-stopped-2026-12-07).
- **A diagram carries the meaning.** Text budget (the one home of this rule): header one line; legend: one item per glyph kind on screen, no count cap (owner 2026-12-26: a key that follows the if-else classes may be as long as the classes are), each a glyph and at most 3 words; no tables or paragraphs; panels as key: value lines.
- **Look.** The owner likes the dark, glowing, free-zoom galaxy look.
- **sigma.js** wherever the data is a network, using the vendored files in `public/shared/vendor/`. Library choices and ideas: [`../graph-libraries.md`](../graph-libraries.md).
- **Screenshots:** the builder takes before and after screenshots with headless playwright at 1440 and 390 wide and returns their paths; the auditor compares them. Setup notes are in [`../lab.md`](../lab.md#where-the-lab-stopped-2026-12-07).
