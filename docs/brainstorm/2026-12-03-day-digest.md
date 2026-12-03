# Day digest, 2026-12-03

A five-minute read of today's work while the owner was away. **No recommendations; nothing was decided or applied.** `csvs/`, the rules and the generators are unchanged. Every document listed here, this digest included, was audited by a fresh agent and the fixes were applied. The decision brief (step 3) and the owner-decisions list (step 6) were audited last, after the digest was first written; no factual errors were found, and only citation fixes were applied. Nothing is pushed.

**Open decisions:** [owner-decisions list](2026-12-03-owner-decisions.md), items 1–2 and 4–14 (item 3 is withdrawn, open only to objection).

## Three structural findings

1. **91% of territory holdings copy their polity's lifespan.** 740 of 814 `polity_territory` rows do (step 8). Every region therefore looks fully covered, with 0–4% empty years. Researching one region (Anatolia) removes the stretching, but it does not give a clean reading: years with three or more holders rise from 5% to 28% (step 9). None of the three tested wordings of "held" fixes both at once (step 10).
2. **The collapse rule has two clauses that can both apply.** When a collapsed source's own organs install a member of its house (Southern Ming 1644), the organs clause gives `handover`, and question 1's installing clause gives `assertion`. A blind A/B test favoured one wording 7 to 5, which does not settle it (steps 1–3).
3. **Computed strength measures continuity, not the claims curated here.** Its top edges read as successions to blind graders (mean grade 1.75 against 0.30 for random edges). It does not rank the curated conquest and translatio claims: Ottoman 1453 scores 2. Ethnicity, language and religion supply 63% of the points (step 11).

## Steps

| # | Step | Result | Where |
|---|---|---|---|
| 1 | Collapse-rule trial, blind three-grader test | NOT SETTLED: all 3 graders right on the controls; only 1 of 3 new cases a hit | `succession/2026-12-03-collapse-rule-trial.md` (strata-3d) |
| 2 | Collapse-rule A/B experiment | Arm B (organs + earlier-break wording) 7 hits against 5. PROPOSED only | `succession/2026-12-03-collapse-ab-experiment.md` |
| 3 | Decision brief for the two collapse questions | The options side by side | `succession/2026-12-03-collapse-decision-brief.md` |
| 4 | Rule 8 coverage (doc, validator, consumer, DDL per CSV) | 5 CSVs with no consumer beyond the DB load (one also read by a fetch script); stale counts; 5 DDL columns never filled | `2026-12-03-rule8-coverage.md` (rule8-coverage) |
| 5 | Validator warning triage | 1,679 of 1,766 warnings are unresolved panel refs. A blind sample found about half are polities | `2026-12-03-warning-triage.md` (warning-triage) |
| 6 | Owner-decisions list | 11 items at the time; now 13 | `2026-12-03-owner-decisions.md` |
| 7 | Timeline-band viewer prototype on Anatolia | 7 observations on how the data reads | `prototypes/timeline-bands/README.md` (viz-prototype) |
| 8 | The viewer on five regions | The 91% lifespan copying; observations 1–2 reproduce everywhere | `prototypes/timeline-bands/REGIONS.md` |
| 9 | Researched Anatolia holdings (34 PROPOSED rows) | 50 of 51 quotes verbatim; blind year agreement 13/34; 11 new polities needed | `prototypes/timeline-bands/proposed/README.md` |
| 10 | Three definitions of "held", blind | Direct rule and suzerainty give nearly the same map; majority leaves 32% of years empty | `prototypes/timeline-bands/proposed/held-definitions.md` |
| 11 | Strength against curated claims, blind sample | Separates the extremes (Spearman 0.78), not the top 20 (0.11) or the claims | `prototypes/strength/REPORT.md` |
| 12 | Why `related_ethnicity` is dead | Already known (`graph.md` Q8). The cause is in the code; a repair would add 62 edges | `prototypes/strength/related-ethnicity.md` |
| 13 | 11 PROPOSED polity rows for the Anatolia holdings | Graders pass 11 and 10 on rule, boundaries, place and novelty; inbound reference passes 3, needs a panel edit for 3, fails 5. Two defects logged: Epirus linked to the Antigonid dynasty; two panel ids for Cilician Armenia | `prototypes/timeline-bands/proposed/polities-anatolia.md` |

## Branches and worktrees

| Branch | Worktree | Tip | Pushed |
|---|---|---|---|
| `strata-3d` | `~/code/anagnosis` | this commit | no |
| `rule8-coverage` | `~/code/anagnosis-rule8` | ef794d4 | no |
| `warning-triage` | `~/code/anagnosis-warn` | f4d9b05 | no |
| `viz-prototype` | `~/code/anagnosis-viz` | 0ccc5ff | no |

None of the three side branches is merged into `strata-3d`. Paths in the steps table are relative to `docs/brainstorm/` on their branch, or to the repository root for `prototypes/`.
