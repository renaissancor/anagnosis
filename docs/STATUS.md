# Status — read this first

The supervisor's entry point. Where the work stands, what waits on the owner, and how to resume. It holds pointers, not facts. Updated 2026-12-26.

## Branches

- `main` is pushed to GitHub (2026-12-26, after a history rewrite to the noreply email; SHAs before that date are dead). `viewer-ownership` is merged.
- `held/polity-gephi-lite` and `held/graph-gephi-lite` (local) keep the Gephi Lite links deferred under TODO #120.
- Abandoned or one-off branches are kept as `archive/*` tags (`git tag -l 'archive/*'`). A tag can be restored with `git branch <name> archive/<name>`. Do not merge them. Most predate the current model; `archive/rome-page` is a phone mock-up the owner rejected on 2026-12-14.

## Active work: succession curation

The step 9 pilot writes decided inheritance claims, one at a time.

- **Done:**
  - India and Pakistan from the British Raj
  - ROC from the Qing and the PRC from the ROC
  - Ottoman chain and Turkey, re-checked 2026-12-12
  - The Russian Federation from the Soviet Union, 1991
  - Evidence is in `docs/brainstorm/succession/*-pilot-*.md`.
- **Russian chain done 2026-12-26** (steps 1–5; 17 claims). The owner's rules of 2026-12-26 are in `inheritance.md`; claims A (`russian_republic_from_russian_empire`, seizure/continuation), B (`russian_sfsr_from_russian_republic`, seizure/continuation) and C (`soviet_union_from_russian_sfsr`, handover/fusion) are written. Left: librarian items (E5 Soviet decrees, the Baltic month 1991, the Republic's religion); owner, not urgent: mechanism has no rule, uncited sole-government act defaults to `shared`?, a fusion founder whose row goes on, and the audit-round clarifications (founders enter whole; year ties go to dated events; timing limits every heir count).
- **Open in the pilots:** C3 (Wang Jingwei) is not written (`2026-12-06-pilot-roc-prc.md`). Approvals are recorded in the `inheritance.md` decision log; a pilot file's own "PROPOSED" banner may predate them.
- **Next pilot:** the remaining cases in [`inheritance.md` migration step 9](model/inheritance.md) (Mexico, Gran Colombia, Carthage, three caliphs, Han revival). The owner picks which.
- **Rules:** [`model/inheritance.md`](model/inheritance.md) is the contract. The design history is indexed in [`brainstorm/succession/README.md`](brainstorm/succession/README.md).
- **Role:** `succession-curator` drafts each claim, and the owner decides it.

## Next viewer work: sigma graphs from the library research

- **Plan:** build several graphs from the ideas in [`frontend/graph-libraries.md`](frontend/graph-libraries.md), sent out from the main session as described in [`frontend/views/README.md`](frontend/views/README.md).
- **Queue:** [TODO "Viewer ideas"](TODO.md#viewer-ideas), #114–#125. Roles: `ui-kit` for shared code, one `view-builder` per view.
- **State 2026-12-26:** PNG export on every network view, the territory map on sigma 4.1, #115–#119 and the RowOrder helper (#122 step 1) are merged. #114 histogram merged. #122 stopped at step 1: RowOrder put unrelated claims on one row and the greedy rows already cross 0 times; the greedy search is now capped so it cannot hang. Next: #145, #146 (owner call on the legend cap first).

## Waiting on the owner

Each item lives in one place. Follow the link and do not copy it here.

- **Succession rules:**
  - TODO [#68, #76, #80, #84–#86, #109, #110, #113](TODO.md)
  - the open cards and questions marked "Open" in [`brainstorm/succession/README.md`](brainstorm/succession/README.md#dated-work-since-2026-11-22)
- **Polity and territory rules:**
  - TODO #22, #28, #33, #37, #39, #45, #64
  - item 12 (vassal or overlord holdings) in [`brainstorm/2026-12-03-owner-decisions.md`](brainstorm/2026-12-03-owner-decisions.md)
- **Tooling approvals:** TODO rows marked "Yes" whose owner role is `build-owner`, `ui-kit` or `view-builder`.

## Work that needs no owner decision

TODO rows whose approval column is "No" (for example #67, #71, #73, #83, #108) can be given to their role while the owner is away; still audit each and commit only.

## Deferred by the owner (2026-12-07)

- **Role smoke test:** in a fresh session, have `succession-curator` judge one open claim question from the documents alone (TODO #87, first chosen for this, was settled in the Ottoman pilot); what it asks or guesses is the next doc fix.
- **The owner decisions above:** to be taken up later.

## Paused

- **Frontend loop** (stopped between rounds 2026-12-12 after round 16). The log and stop rule are in [`frontend/loop.md`](frontend/loop.md). The next step is a fresh survey; the quiet count is 0 of 2.
- **Viewer prototype lab** (`public/lab/`, paused 2026-12-07 after 3 rounds). Resume notes are in [`frontend/lab.md`](frontend/lab.md#where-the-lab-stopped-2026-12-07). Do not restart it unless the owner asks.

## How to run a task

1. Pick one item. Find the role whose write set covers it in [`ARCHITECTURE.md`](ARCHITECTURE.md#write-sets).
2. Start that role from `.claude/agents/<role>.md`, giving it one task. A role edits only its write set. Parallel editors use separate worktrees, and you remove each worktree after it is merged.
3. Run `npm run make:all`, then `npm run validate`.
4. A fresh `auditor` reviews the diff. The author never audits its own work.
5. A role returns any defect it notices, and the main session logs it in [`TODO.md`](TODO.md).
6. Commit in small steps. Nothing is pushed or merged without the owner.
