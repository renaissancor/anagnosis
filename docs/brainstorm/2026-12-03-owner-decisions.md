# Owner decisions open on 2026-12-03

Everything left open by today's work, one line each, with no recommendation. The owner decided or delegated every item later on 2026-12-03 (marked on each); still open: item 12's vassal question. Audited by a fresh agent on 2026-12-03 (no factual errors; four citation fixes applied).

## Succession (collapse rule)

Evidence: [decision brief](archive/2026-12-03-collapse-decision-brief.md) (0a695a0); [trial](archive/2026-12-03-collapse-rule-trial.md) (c269751, 5982bd0); [A/B experiment](succession/2026-12-03-collapse-ab-experiment.md) (69d2342, 111937f). Branch `strata-3d`.

1. ~~**Organs against installing.**~~ **DECIDED 2026-12-03: organs clause, Southern Ming `handover`** (`inheritance.md` question 3 and decision log). When the source's own organs carry on after a collapse and install a member of its house, is that a `handover` (organs clause) or an `assertion` (question 1's installing clause)? Case: Southern Ming 1644; Mamluk 1261 must stay outside either way.
2. ~~**Earlier break.**~~ **DECIDED 2026-12-03: no earlier-break clause; ordinary questions only, otherwise computed candidates** (`inheritance.md` decision log). When an office-holder broke with a centre that still functioned, is the transfer the break or the later collapse? Case: Soissons, `seizure` 461 against likely U or no claim.
3. *(Withdrawn, open only to objection.)* Russia 1917 is `seizure` under the contract's existing "revolution even when the ministries carry on" line.

## Rule 8 coverage

Evidence: `docs/brainstorm/archive/2026-12-03-rule8-coverage.md` (67f95db, ef794d4), kept as tag `archive/rule8-coverage`.

4. **DECIDED: yes** (`ARCHITECTURE.md`). **Database as consumer.** Does loading into `anagnosis.db` count as "a consumer in layer 2 or 3"? If not, `city`, `city_name`, `city_succession`, `source` and `fact_source` are dead data.
5. **DONE: updated.** **Stale counts in `ARCHITECTURE.md`.** `polity.csv` 492 (now 493) and `polity_territory.csv` 812 (now 814): update them or leave them?
6. **DONE: dropped** (DDL, load SQL, makejson). **DDL columns that are never filled.** `status` (ethnicity, language, religion), `founder` and `founded_region` (religion) are empty in the database and the JSON. Keep, fill or drop?

## Validator warning triage

Evidence: `docs/brainstorm/archive/2026-12-03-warning-triage.md` (3a47955, 36a6ee3, f4d9b05), kept as tag `archive/warning-triage`.

7. **DECIDED: no bulk promotion; one at a time by §2.2** (`polity.md` Q11). **`polity.md` Q11, promotion from stubs.** 1,679 panel ids are unresolved; a blind sample puts about half as polities and about a quarter as peoples, events or cultures. Who promotes them, by what test, and does a panel ref count as an inbound foreign key?
8. **DECIDED: `none` id; 18 rows filled, 4 named** (`polity.md` Q6). **`polity.md` Q6, an empty religion.** Two classifiers agreed that 18 of the 48 empty rows are states with no state religion and 8 are unknown. Does the column need a `none` or `mixed` value?
9. **DONE: keep it; all 24 empty governments filled.** **`polity.md` Q5, `chinese_imperial`.** It bears on 7 of the 24 rows with an empty `government`.
10. **DONE: pointed at the cluster ids.** **`dynasty.ethnicity` near misses.** `berber`, `turkic`, `indo_aryan` and `germanic` (15 rows): point them at existing ids or add leaf ethnicities? A curator's choice under `ethnicity.md`.
11. **DONE: updated.** **Stale counts in `polity.md`.** 1,686 unresolved panel ids (now 1,679, at lines 274 and 364), and Rows 492 (now 493): update or leave?

## Territory holdings

Evidence: `prototypes/timeline-bands/proposed/held-definitions.md` (3857dbe frozen protocol, f230c08, d2c79f4) and `proposed/README.md` (ea9ed54, 25499a5, 2471f12), tag `archive/viz-prototype` (the `prototypes/` paths exist only there), worktree `../anagnosis-viz`.

12. **PARTLY DECIDED: direct rule over any part, brief occupation included; vassal/overlord still open** (`polity_territory.md`). **`polity_territory.md` Q1, what counts as "held"?** Three wordings were tested blind on 34 Anatolia polities: direct rule (D1), suzerainty included (D2) and majority of the area (D3). D1 and D2 give nearly the same map, with years of 3+ holders at 29% and 28%. D3 gives one holder at a time but leaves 32% of years empty and drops 17 of 29 holders. Graders agreed most under D3 (19/34) and least under D2 (15/34). The proposed Anatolia rows wait on this answer.
    - **Owner leaning, 2026-12-03 (superseded by the decision above, which includes brief occupations):** direct rule, any part however small, with raids, campaigns and passing occupations excluded (the existing PROPOSED test without the "substantial part" threshold). Overlap between holders is fine. The worry about hundreds of HRE principalities or daimyo is handled by the polity admission test (an inbound reference is required), not by `held`.
    - **Still open:** in a vassal structure (HRE princes, daimyo), does the overlord hold the vassal's land? Under D1 it does not.

14. **DECIDED: adopt the 3 that pass step 4 (`lydia`, `trebizond_empire`, `cilician_armenia`); not the other 8; no rule change.** **Adopt the 11 proposed polities?** Tied to item 12. `prototypes/timeline-bands/proposed/polities-anatolia.md` (3839116, 0ccc5ff; tag `archive/viz-prototype` (the `prototypes/` paths exist only there)). Blind graders pass 11 and 10 of 11 on rule, boundaries, place and novelty. The inbound-reference step passes 3 (`lydia`, `trebizond_empire`, `cilician_armenia`), passes 3 only with a panel or dynasty edit (Bithynia, Pontus, Antigonus), and fails 5 (Pergamon, Cappadocia, Galatia, Danishmendids, Karamanids). Open with it: whether a `polity_territory` row may count as an inbound reference.

## Computed succession strength

Evidence: `prototypes/strength/REPORT.md` (protocol frozen in 449b9f3; report ff14433, a1e3c72) and `prototypes/strength/related-ethnicity.md` (edc4b39, db39c44, 33e2650), tag `archive/viz-prototype` (the `prototypes/` paths exist only there).

13. **DONE: `strength` replaced by an if-else `relation` class (kin, coexisted, continuation, replacement, revival, later_occupant; thresholds 10 and 50 years); `related_ethnicity` removed** (`graph.md`). Note: graph.md Q14 is about the claim-axis scale and stays open. **`graph.md` Q14, what `strength` is for.** At the extremes it separates continuity pairs from unrelated ones (blind mean grade 1.75 for the top 20 against 0.30 for 20 random pairs; Spearman 0.78). It barely orders pairs within the top 20 (0.11), and it does not rank the curated claims (Ottoman 1453 scores 2, 9th of 26 incoming, tied with 3). PROPOSED options, none recommended: relabel it as a continuity score; split it into a territorial and a cultural score; leave it, since candidates never decide. The dead `related_ethnicity` term is already `graph.md` Q8: remove it, or repair it (+62 edges, or +29 at one level).

## Branches and worktrees made today

> 2026-12-07: all worktrees below were removed; the side branches are kept as `archive/*` tags (`git tag -l 'archive/*'`).

| Branch | Worktree | Tip | Merged into `strata-3d` | Pushed |
|---|---|---|---|---|
| `strata-3d` (existing) | `~/code/anagnosis` | latest commit touching this file | — | no |
| `rule8-coverage` | `~/code/anagnosis-rule8` | ef794d4 | no | no |
| `warning-triage` | `~/code/anagnosis-warn` | f4d9b05 | no | no |
| `viz-prototype` | `~/code/anagnosis-viz` | see the day digest | no | no |

Older worktrees from earlier sessions (`.claude/worktrees/agent-*` and five prunable ones in an old scratchpad) were not touched.
