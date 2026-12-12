# Succession redesign — brainstorm

> **Status: archive.** This is the design reasoning behind the live layer. The operational contract is [`docs/model/inheritance.md`](../../model/inheritance.md); where the two differ, that file wins.
>
> **Provenance:** design session 2026-06-21. Captures the reasoning so it survives a context reset.

## Thesis

Succession — *inheritance between polities* — is the **load-bearing spine of Anagnosis**, not the civilization tier ([civilization is deferred](../../model/civilization.md)). The current succession model is too thin to carry that weight, and it's the wrong *kind* of thing (derived similarity, not curated judgment). This directory specs the replacement.

## The one-sentence redesign

Stop modelling succession as **one blended similarity edge per polity-pair**; model it as a **set of curated, per-axis inheritance claims**, each `(successor ← source, axis, stance, mechanism, topology)`, with **recognition as a separate perspectival relation**.

## Key decisions reached this session

1. **Succession type = Topology × Mode**, a small product space — not an ever-growing alphabet (A, B, C, D, E…). See [`02-type-system.md`](./02-type-system.md).
2. **Inheritance is per-axis and multi-parent.** One successor inherits different axes from *different* sources (the Ottoman inherits territory from Byzantium, the caliphate from the Abbasids, its dynasty from the Seljuks). See [`03-data-model.md`](./03-data-model.md).
3. **`dynastic_change` is NOT a succession.** If only the ruling house changed, the polity persists → it's a `polity_dynasty` row, not a succession edge.
4. **The new layer is curated, not derived.** Mechanism, legitimacy, and recognition are historical judgments a script cannot compute. The old generator is demoted to an *evidence / candidate suggester*. See [`01-why-redesign.md`](./01-why-redesign.md).
5. **Recognition is perspectival** — `recognized_by(claim, observer) → degree`, not a boolean. This is the same "don't collapse the perspectives, index them" move that resolved the civilization tier.
6. **Polity-split = where an edge lands** ([`07-polity-split.md`](./07-polity-split.md)). Split on foundational *ideology* change (≠ religion) or a *sovereignty* event; an interruption splits only if the polity was *extinguished* (revival), not merely *suspended* (continuation). The split question and the succession question are the same question.

## Files

| File | Contents |
|---|---|
| [`01-why-redesign.md`](./01-why-redesign.md) | Why the current model fails; the derived→curated shift |
| [`02-type-system.md`](./02-type-system.md) | Topology × Mode; the mechanism enum; legitimacy overlay; inheritable axes |
| [`03-data-model.md`](./03-data-model.md) | The proposed three-table shape + the Ottoman worked example |
| [`04-stress-tests.md`](./04-stress-tests.md) | Round 1: six real cases vs the *old* model; three breakages → three upgrades |
| [`06-stress-tests-round2.md`](./06-stress-tests-round2.md) | Round 2: four break-cases vs the *new* shape; territory→derived, extinction, exclusivity, inheritance-not-succession |
| [`07-polity-split.md`](./07-polity-split.md) | **Decided:** when to split a polity = ideology change / sovereignty event / extinction-vs-suspension; = where an edge lands |
| [`08-naming.md`](./08-naming.md) | **Decided:** layer renamed `succession_*` → `inheritance_*`; succession = the `prior`-source subset |
| [`09-axes.md`](./09-axes.md) | **Decided:** the axis list + uniform overlap/stance/recognition model; `political_legitimacy` = edge-shadow of ideology |
| [`05-open-questions.md`](./05-open-questions.md) | Unresolved: axis completeness, scoring, layer rename, migration plan |

## Dated work since 2026-11-22

Status as classified on 2026-12-07. The current state and open owner decisions are in [`docs/STATUS.md`](../../STATUS.md).

| File | Status |
|---|---|
| [`2026-11-22-rome-cluster-cards.md`](./2026-11-22-rome-cluster-cards.md) | Open: cards 4, 5 and 11–14 proposed; cited by `inheritance.md` |
| [`2026-11-25-if-else-procedure.md`](./2026-11-25-if-else-procedure.md) | Open: the two-layer target was deferred by the owner on 2026-11-29 |
| [`2026-11-29-judged-questions.md`](./2026-11-29-judged-questions.md) | Open: Part 3.6 owner questions; partly superseded by r3 |
| [`2026-11-29-judged-questions-r3.md`](./2026-11-29-judged-questions-r3.md) | Proposed, frozen: Part 2.3 departures for the owner |
| [`2026-12-03-collapse-ab-experiment.md`](./2026-12-03-collapse-ab-experiment.md) | Evidence for the organs clause in `inheritance.md` |
| [`2026-12-06-pilot-british-raj-india.md`](./2026-12-06-pilot-british-raj-india.md) | Evidence: India and Pakistan claims decided |
| [`2026-12-06-pilot-roc-prc.md`](./2026-12-06-pilot-roc-prc.md) | Evidence: ROC and PRC decided; C3 (Wang Jingwei) not written |
| [`2026-12-12-pilot-ottoman-chain.md`](./2026-12-12-pilot-ottoman-chain.md) | Evidence: Ottoman and Turkey claims re-checked; late-act and topology rules decided |
| [`2026-12-12-pilot-russian-chain.md`](./2026-12-12-pilot-russian-chain.md) | Open: title and same-event rules and the 1991 claim decided; row merge, 1917–1922 claims and `russia_from_byzantine` wait on the owner |

Settled files that no contract cites are in [`../archive/`](../archive/): the 2026-11-30 mode-unit trial, the 2026-12-03 collapse rule trial and decision brief, the day digest, and the rule 8 coverage and warning triage reports.
