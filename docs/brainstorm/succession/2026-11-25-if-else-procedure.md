# Succession as one if-else procedure (PROPOSED)

Drafted 2026-11-25 by `succession-curator` at the main session's request. **Nothing here is decided.** The owner's goal (2026-11-24): "전부 다 if else 로 만드는 게 목표다 succession은".

- The procedure is built from `docs/model/inheritance.md` as it stands on 2026-11-25 (R-A, R-B and R-C included).
- Two refinements are folded in and marked **[P1]** and **[P2]**. The owner has approved neither.
- Steps marked **[FITTED]** have no decided rule behind them. They are fitted to the precedents so that the procedure has no hole, and they are proposals too.
- No CSV and no model doc was changed. No new source was opened: every fact below comes from `inheritance.md`, the Rome-cluster cards ([`2026-11-22-rome-cluster-cards.md`](./2026-11-22-rome-cluster-cards.md)) and `csvs/polity.csv`, `csvs/polity_dynasty.csv`, `csvs/inheritance_*.csv`. Markers follow the cards: [S] snapshot, [FC] fact check, [flag] unconfirmed.

Notation: `H` heir row, `S` source row, `Y` transfer year, `k` a `title_key`.

---

## 1. The procedure

Every step is **COMPUTED** (from columns, no human) or **JUDGED** (a human answers one yes/no question from cited evidence). The order differs from the section order of `inheritance.md` in one place: the title test (10–14) runs before the source (15–18), because P2 needs the `title_key` to find the source.

### The two proposals, stated exactly

**[P1] Structural colleague test.** Two `exclusive` claims with an `affirmed` row on the same `title_key` are colleagues, and not in contest, when all four hold: same `source_id`, same `transfer_year`, both `transfer_mode = handover`, both `topology = fission`. Mutual `recognized` rows (R-A) stay as a second path.

**[P2] Computable source candidates.** `Holders(k, Y)` is the set of polity rows that hold `k` in year `Y`:

- the origin holder of `k`, from a seed list (`roman_emperor` → `roman_empire`; `caliph` → the first caliphate row), while `start_year ≤ Y ≤ end_year`; and
- the heir of any claim that is `exclusive`, has an `affirmed` row with `k`, and is active on `k` in `Y`: claim `transfer_year ≤ Y ≤` the earlier of the heir's `end_year` and the heir's `axis_terminus` year for the axis carrying `k`.

A claim that carries `k` must take its source from `Holders(k, Y)`, never `H` itself. One candidate: it is the source. Several: the curator picks and the validator checks membership.

### A. Is it a claim at all?

| # | Kind | Step |
|---:|---|---|
| 1 | COMPUTED | Is `H` a row in `polity.csv`? **No → STOP, blocked;** return to the `curator` (card 14). |
| 2 | JUDGED | **Q: Does a cited source give a year for an event in which this heir row received, took or declared something concerning `S`?** Evidence: a librarian citation with a year. A tradition first recorded centuries later is not a dated event (card 10). **No → NO CLAIM** (drift, legend). |
| 3 | JUDGED | **Q: Is the event only one of these: (a) a change of ruling house; (b) a personal union; (c) suzerainty, vassalage, tribute or investiture by a sovereign that went on existing; (d) recovery of the heir's own land from a temporary occupier?** Evidence: the same citation; for (c), `S.end_year > Y`. **Yes → NO CLAIM** ((a) is a `polity_dynasty` row). |

### B. Mode

Ask in order; the first answer that applies decides.

| # | Kind | Step |
|---:|---|---|
| 4 | COMPUTED | `source_type ≠ polity` → `assertion`; go to 9. |
| 5 | JUDGED | **Q: Did `S` itself exercise effective power over the government, territory or office-holder that `H` ended up with, up to the event (or up to its own end, no more than one year before)?** Evidence: who governed that thing in `Y − 1`, from a cited source; `polity_territory` is evidence only (zones are coarse). **No → `assertion`; go to 9.** The words "effective power" are the real-power test, still PROPOSED; the bracket is conflict C5. |
| 6 | JUDGED | **Q: Did `H`, or a patron's forces acting for `H`, obtain it by armed force against `S`'s government — including a cession, abdication or treaty signed while those forces held `S`'s seat?** Evidence: whose army; who held the seat on the date of the instrument. **Yes → `seizure`; go to 10.** |
| 7 | JUDGED | **Q: Had `S`'s centre ceased to function through someone other than `H` (a third party's conquest, internal collapse), with `H` carrying on in a part?** Evidence: who took or destroyed the seat. **No → `handover`** (abdication, agreement, partition by compact, constitutional procedure, negotiated independence); go to 10. |
| 8 | JUDGED (R-B) | **Q: Did `H`'s founder hold any office in `S`'s government before the collapse?** Evidence: a cited office with a date before the collapse. **Yes → `handover`, collapse sub-case** (sets step 22). **No → nothing passed: `assertion`; go to 9.** |
| 9 | JUDGED | Assertion path only. **Q: Does `H`'s own dated act name the source — its state, its office or its people — as what `H` continues, and not merely use a generic or territorial title or share a house?** Evidence: the wording of the act (titulature, doctrine text, coronation formula). **No → NO CLAIM** (card 9; a shared house is a `polity_dynasty` tag). |

### C. Exclusivity and `title_key` — the title test

Read the heir's own attested style, not etymology. Steps 11–13 are the three-step test from the 2026-11-24 redraft, still PROPOSED ("Still open" item 3 there).

| # | Kind | Step |
|---:|---|---|
| 10 | JUDGED | **Q: At the event, does `H` assert an office in its own style or doctrine?** Evidence: a document, coin or seal with the style; a doctrine text. **No → no `title` row with a key; go to 14** (Michael I of Epirus, 1205). |
| 11 | JUDGED (T1) | **Q: Does the office word, as `H` uses it, name a single-holder office in the `title_key` list (emperor or caesar of the Romans; caliph)?** Evidence: the attested style; one attestation in the heir's own titulature is enough when several styles circulate (card 5). **No → the `title` row takes no key** (Sultan). |
| 12 | JUDGED (T2) | **Q: Does the qualifier name the polity or community whose one office it is (the Romans, the Roman Empire, the Muslims), and not a land or people `H` rules?** Evidence: the same style. **No → no key** (Tsar *of all Rus'*). **Yes → the `title` row takes `k`.** |
| 13 | JUDGED (T3) | **Q: Does a documented doctrine of `H` claim the office itself?** Evidence: the doctrine text and its date. **Yes → the `political_legitimacy` row takes `k`** (Russia, Third Rome). |
| 14 | COMPUTED | `exclusive` if any row took a key in 12 or 13; otherwise `shared`. Checks 8 and 9. |

How the three named titles fall out:

| Style | 11 (T1) | 12 (T2) | 13 (T3) | Result |
|---|---|---|---|---|
| Kayser-i Rum, "caesar of the Roman Empire" [FC] | yes | yes | — | `roman_emperor` on `title` |
| Sultan of Rum | **no**: sultan is not the keyed office | not reached | none shown | no key; and step 9 already answers no |
| Tsar of all Rus' | unclear (generic ruler-word, or Caesar?) | **no**: a land the heir rules | yes (Third Rome) | no key on `title`; `roman_emperor` on `political_legitimacy` |

### D. Source

| # | Kind | Step |
|---:|---|---|
| 15 | COMPUTED | Mode `handover` or `seizure`: `S` is the polity named in the answer to step 5. No separate holder rule. |
| 16 | COMPUTED [P2] | Mode `assertion` with a key `k`: `Cand = Holders(k, Y) − {H}`. **One member → it is `S`.** **None → STOP;** return (the chain of holders is uncurated, or the last holder has ended: conflicts C1–C3). **Several → 17.** |
| 17 | JUDGED (R-C) | **Q: Which candidate is the government `H` itself declared it continues?** With no key (a `shared` assertion, or a non-polity source) the same question is asked without a candidate list: the row that held that government at `Y`, or the last row that held it. Evidence: the wording of the act. For the Byzantine world R-C fixes the answer in advance: `byzantine_empire` to 1204, `later_byzantine_empire` from 1204. |
| 18 | COMPUTED | `S` exists in the table named by `source_type` (a line that is not a polity row cannot be a source); (`H`, `source_type`, `S`) is unique; [P2] if the claim carries `k` and the source is a polity, `S ∈ Holders(k, Y)`. **Fail → STOP.** |

### E. Transfer year

| # | Kind | Step |
|---:|---|---|
| 19 | JUDGED | `handover` or `seizure`. **Q: In which year did `S` lose effective power over the thing to `H`?** Not the year a title died later (Turkey: 1922, not 1924). Evidence: the dated event; on a dispute take the conventional date and write a note (editorial policy §1, §4). |
| 20 | JUDGED | `assertion`. **Q: What is the year of the earliest documented assertion made by this heir row?** Evidence: the earliest dated document, coin or ceremony. |
| 21 | COMPUTED | If the assertion predates `H.start_year` (a predecessor row made it), `Y = H.start_year`, and the earlier act belongs to a claim of the predecessor row (Russia, 1547). Then check 5: `H.start_year − 1 ≤ Y ≤ H.end_year`. **Fail → STOP.** |

### F. Topology and mechanism [FITTED]

`inheritance.md` says "no rule says which value to choose". Steps 22–26 are the smallest table that reproduces the approved claims. Paths no card exercises are marked UNRULED: return to the owner.

| # | Kind | Step |
|---:|---|---|
| 22 | COMPUTED | `assertion` → `continuation` (card-9 rule R2, PROPOSED). Collapse sub-case (step 8 yes) → `fission`, mechanism `collapse`. Both skip to 26. |
| 23 | COMPUTED | `S` ended at the transfer (`S.end_year ≤ Y`): if `H.start_year < Y`, `absorption`; if `H` is new, go to 24. `S` went on (`S.end_year > Y` or empty): if `H` is new, `secession`; if `H` already existed, UNRULED (a partial taking from a living source). |
| 24 | JUDGED | Only when `S.end_year = Y` and `H` is new. **Q: Was `S`'s government still functioning after `H` took its part?** Evidence: the order of the two dates within the year. **Yes → `secession`** (Trebizond, April 1204). No → 25. |
| 25 | JUDGED | **Q: Did `H` succeed to the whole of what `S` still held at the transfer, and not to a part while other parts went elsewhere?** Evidence: the cited account; `polity_territory` at `Y − 1` and `Y + 1` as evidence. **Yes → `continuation`. No → `fission`.** A new `H` with two or more sources ended at `Y` → `fusion`. |
| 26 | COMPUTED | Mechanism from mode × topology. `assertion`: `revival` if `S` is a polity with status `prior`, shares a `dynasty_id` with `H` in `polity_dynasty`, and `H` has an `affirmed` `dynasty` row; otherwise `translatio`. `seizure`: `absorption` or `fission` → `conquest`; `secession` → `secession`; `continuation` → `transformation`. `handover`: `fission` → `partition`; `fusion` → `unification`; `continuation`, `secession`, `absorption` → UNRULED (no card; `dissolution`, `title_transfer`, `colonial_independence` and `personal_union` have no rule). |
| 27 | COMPUTED | Check 6 (`conquest` needs `seizure`; `translatio` and `revival` need `assertion`) and check 11. |

### G. Axis rows

| # | Kind | Step |
|---:|---|---|
| 28 | JUDGED | For each non-computable axis. **Q: Did `H` do something deliberate about it, and was that affirming, repudiating or transforming it?** Evidence: a cited act. No act → no row. |
| 29 | COMPUTED | For each computable axis: compare the ids in `polity.csv`, `polity_dynasty`, `polity_territory`. Same id → no row unless step 30 says yes. |
| 30 | JUDGED | **Q: Did `H` explicitly ground its claim on this axis, or take a stance other than plain continuation (repudiated, transformed, or affirmed although the ids differ)?** Evidence: a cited act. Yes → a row with that stance. |

### H. Recognition rows (one row at a time)

| # | Kind | Step |
|---:|---|---|
| 31 | JUDGED | **Q: Is there a documented act by a historical actor (a polity row or an institution) about this claim?** Evidence: the citation; never a modern judgment. No → no row. |
| 32 | COMPUTED | Is the observer the heir of a claim in contest with this one (step 39), or the source when `contested_with_source` is true? No → 34. |
| 33 | JUDGED | **Q: Is the act something other than the observer's own competing claim, war or reconquest — a statement or treaty about `H`'s title?** No → no row; the computed contest carries it. |
| 34 | JUDGED | **Q1: Does the act accept `H` as holder of the very office claimed?** Yes → `recognized`. **Q2: If not, does it grant a lesser or different office?** Yes → `partial` (whether such rows are written is the owner's open question on card 12). Otherwise `rejected`. |
| 35 | COMPUTED | `year` = the year of the act, or empty; one row per (`claim_id`, `observer_id`); check 10. |

### I. Computed fields

| # | Kind | Step |
|---:|---|---|
| 36 | COMPUTED | `source_temporal_status`: polity source → `prior` if `S.end_year ≤ Y`, else `ongoing`. |
| 37 | COMPUTED | `temporal_gap_years = max(0, Y − S.end_year)`; check 7: `handover` or `seizure` needs a gap of 0 or 1. |
| 38 | COMPUTED | Active period on `k`: from `Y` to `H.end_year`, cut at the year of an `axis_terminus` row for (`H`, the axis carrying `k`). The claim itself does not end. |
| 39 | COMPUTED | Contest candidates: two claims, both `exclusive`, both with an `affirmed` row on the same `k`, active periods overlapping. Periods that only touch do not overlap. |
| 40 | COMPUTED (R-A) | Drop the pair if each claim has a `recognized` row whose observer is the other claim's heir. |
| 41 | COMPUTED [P1] | Drop the pair if same `S`, same `Y`, both `handover`, both `fission`. |
| 42 | COMPUTED | `contested_with` = the pairs left. |
| 43 | COMPUTED | `contested_with_source` = `exclusive`, an `affirmed` keyed row, a polity source, status `ongoing`. |

**Count: 43 steps; 22 COMPUTED, 21 JUDGED.** Six of the JUDGED steps (2, 5, 6, 19 or 20, 10, 28) are reached by nearly every claim; the rest are branch-specific.

---

## 2. Regression

Lifetimes used (`csvs/polity.csv`): `roman_empire` −27–395; `byzantine_empire` 395–1204; `western_roman_empire` 395–476; `carolingian_empire` 486–843; `holy_roman_empire` 962–1806; `latin_empire` 1204–1261; `later_byzantine_empire` 1204–1453; `despotate_of_epirus` 1205–1479; `ottoman_empire` 1299–1922; `tsardom_russia` 1547–1721; `abbasid_caliphate` 750–1258; `mamluk_sultanate` 1250–1517; `republic_of_turkey` 1923–. No Trebizond row.

"Match" compares the procedure's output with the decided or drafted values. **MISMATCH** and **UNANSWERED** are the things to look at.

### Decided claims and no-claims

| Card | Path | Output | Verdict |
|---|---|---|---|
| `hre_from_byzantine` 962 | 2 yes (coronation) · 3 no · 5 no · 9 yes · 10–12 yes · 13 no · 14 `exclusive` · 16 one candidate · 20–21 962 · 22 `continuation` · 26 `translatio` · 32–33: the Byzantine "rejection" is the source's own claim, no row · 36 `ongoing` · 43 true | `byzantine_empire`, 962, `assertion`, `continuation`/`translatio`, `exclusive`, `roman_emperor` on `title`, no recognition row, `contested_with_source` | Match. **Step 16 depends on card 3** (see P2 check) |
| `mamluk_from_abbasid` 1261 | 2 yes · 5 no (Baghdad fell 1258) · 9 yes · 10–12 yes · 13 yes · 14 `exclusive` · **16 no candidate** | STOP at 16 | **MISMATCH with decided `abbasid_caliphate`** (C1, C2). With the source supplied by hand: 1261, `assertion`, `continuation`/`translatio` (no shared `dynasty_id`), gap 3 — match |
| `ottoman_from_mamluk` 1517 | 5 yes · 6 yes · 10–12 yes · 13 yes · 15 `mamluk_sultanate` · 18 member (holds `caliph` 1261–1517) · 19 1517 · 23 `absorption` · 26 `conquest` · Safavid row: 31 yes, 32 no, 34 `rejected` · Mamluk row: 32 yes, 33 no, dropped | as decided | Match |
| `turkey_from_ottoman` 1922 | 5 yes · 6 yes · 10–12 yes (Abdülmecid II elected) · 13 no (`repudiated`) · 15 `ottoman_empire` · 18 member (1517–1922) · 19 1922 · 21 inside the one-year tolerance · 23 new heir → 25 whole → `continuation` · 26 `transformation` · 38 active 1922–1924 | as decided | Match |
| `russia_from_byzantine` 1547 | 5 no · 9 yes · 10 yes · 11 unclear · 12 no · 13 yes · 14 `exclusive` · **16 gives {`holy_roman_empire`, `ottoman_empire`}** | 17 has no right answer in the list | **MISMATCH with decided `later_byzantine_empire`** (C1). With the source supplied by hand: 1547 by step 21, `continuation`/`translatio`, gap 94, key on `political_legitimacy` only — match |
| `later_byzantine_from_byzantine` 1204 | 5 yes · 6 no (the Crusaders' force, not the heir's) · 7 yes · **8 yes on the court, but Theodore I's own office is [flag]** · 10–12 yes · 15 `byzantine_empire` · 19 1204 · 22 `fission`/`collapse` | as decided | Match. **Step 8 UNANSWERED on cited evidence** (already noted in `inheritance.md`). Step 18's membership depends on card 3 |
| Card 9, Rum ← Great Seljuk | 2 yes (1077 founding) · 3: the 1084 vassal recognition is kind (c), the house link is kind (a) · 5 no (the land was Byzantine) · 9 no (a territorial title that does not name the Great Seljuk state) | NO CLAIM | Match. The route differs from the decided wording (C10) |
| Card 10, Ottoman ← Rum | 2 no (the investiture is a tradition recorded from the 15th century) | NO CLAIM | Match |

### PROPOSED redrafts

| Card | Path | Output | Verdict |
|---|---|---|---|
| 3 `byzantine_from_roman` 395 | 5 yes · 6 no · 7 no → `handover` · 10–12 yes · 13 arguable (C9) · 15 `roman_empire` · 18 member (origin) · 23 → 25 part → `fission` · 26 `partition` · 31 no cited act → no row · 41 colleague of card 11 | 395, `handover`, `fission`/`partition`, `exclusive`, `roman_emperor`; **no recognition row** | Differs from the redraft only in dropping the `recognized` row that was pending a cited act: P1 makes it unnecessary |
| 4 `ottoman_from_byzantine` 1453 | 5 yes · 6 yes · 10–12 yes [FC] · 15 `later_byzantine_empire` · 18 member (end year inclusive) · 23 `absorption` · 26 `conquest` | as drafted | Match. Step 12 is delicate: "Rum" also names a land (C14) |
| 5 `latin_from_byzantine` 1204 | 5 yes · 6 yes · 10–12 yes ("Romanorum moderator" [S]) · 13 no (`transformed`) · 15 `byzantine_empire` · 23 new heir → 24 no → 25 part → **`fission`** · 26 `conquest` | 1204, `seizure`, **`fission`**/`conquest`, `exclusive`, `roman_emperor` | **MISMATCH on topology:** the draft keeps the seed's `absorption` (and flagged it itself). C13 |
| 11 `western_roman_from_roman` 395 | as card 3 | as card 3, no recognition row | As card 3 |
| 12 `carolingian_from_byzantine` 800 | 5 no · 9 yes ("sole Roman Emperor" [S]) · **11–12 rest on Charlemagne's own style, which is [flag]** · 16 one candidate · 20 800 (inside 486–843) · 22 `continuation` · 26 `translatio` · 812 act: 31 yes, 32 yes, 33 yes, 34 `partial` | as drafted; `contested_with_source`; contest with card 3, 800–843 | Match. **Steps 11–12 UNANSWERED** until a librarian confirms the style; **step 34 UNANSWERED** (are `partial` rows written?) |
| 13a `epirus_from_byzantine` 1205 | 2 yes · 5 yes only through the one-year bracket (C5) · 6 no ([flag]: from whom he took Arta) · 7 yes · 8 yes [FC] · 10 no · 14 `shared` · 15 `byzantine_empire` · 19 1205 · 22 `fission`/`collapse` · 37 gap 1 | as drafted | Match. Under the decided wording of mode question 1, read strictly, step 5 is no and the claim becomes an undatable assertion: no claim |
| 13b `epirus_from_later_byzantine` 1227 | 5 no · 9 yes · 10–12 yes · **16 gives several** · 17 `later_byzantine_empire` by R-C's stipulation · 20 1227 (parked; 1225–1228) · 22 `continuation` · 26 `translatio` · 38 active 1227–1242 | as drafted | Match. **Step 17 cannot be answered from the evidence** (C4): Theodore declared the Roman Empire, not Nicaea, his rival |
| 14 Trebizond 1204 | **1 fails: no polity row** | STOP | **UNANSWERED: blocked.** If a row existed: 5 yes · 6 yes (Georgian troops as patron) · 10–12 yes [FC] · 24 yes → `secession` · 26 `secession` · terminus 1282 — the drafted shape |

### P2 check: what `Holders(roman_emperor, Y)` returns

Assumes every drafted claim above exists. The heir is excluded.

| Year, claim | Candidates | Unique? | Right row inside? |
|---:|---|---|---|
| 800, card 12 | `byzantine_empire` | yes | yes |
| 962, HRE | `byzantine_empire` (Carolingian ended 843) | yes | yes |
| 1227, card 13b | `later_byzantine_empire`, `latin_empire`, `holy_roman_empire`, and Trebizond if built | **no: 3 or 4** | yes |
| 1453, card 4 | `later_byzantine_empire`, `holy_roman_empire` | no, but the mode is `seizure`, so step 15 names the source and P2 is only the membership check | yes, if the end year counts as held |
| 1547, Russia | `holy_roman_empire`, `ottoman_empire` | no | **no:** `later_byzantine_empire` ended in 1453 |
| 1261, Mamluk (`caliph`) | none | — | **no:** `abbasid_caliphate` ended in 1258, and the seed names `rashidun_caliphate` |

Three caveats:

- **800 and 962 work only if card 3 is approved as `exclusive` with `roman_emperor`.** `byzantine_empire` holds the key through `byzantine_from_roman`, which is still `shared` in the CSV and unapproved in the redraft. Without it, or without `byzantine_empire` in the seed list, P2 returns nothing for 800 and 962, and the membership check fails for both 1204 claims.
- **"Exactly one" is a fact about the curated rows, not about history.** `fatimid_caliphate`, `almohad_caliphate` (1121–1269) and `al_andalus` are rows with no `caliph` claim; a later claim on any of them changes a candidate set. So the source column must stay authored, with P2 as a default and a check, never a silent recomputation.
- **P2 needs the end year to count as held** (1453, 1204, 1517, 1922), while contests treat touching years as no overlap. Both can stand, but the two conventions must be written down.

### P1 check: 1204

| Claim | Source | Year | Mode | Topology | Colleague of Nicaea under P1? |
|---|---|---:|---|---|---|
| `later_byzantine_from_byzantine` | `byzantine_empire` | 1204 | `handover` | `fission` | — |
| `latin_from_byzantine` | `byzantine_empire` | 1204 | `seizure` | `absorption` (or `fission`, C13) | **no:** mode |
| Trebizond (if built) | `byzantine_empire` | 1204 | `seizure` | `secession` | **no:** mode and topology |
| 13a Epirus | `byzantine_empire` | 1205 | `handover` | `fission` | not tested: `shared`, no key. It would also fail on the year |
| 13b Epirus | `later_byzantine_empire` | 1227 | `assertion` | `continuation` | **no:** source, year, mode |

P1 passes: the three 1204 rivals stay in contest, and 395 (same source, 395, `handover`, `fission` on both) is settled without recognition rows. But Epirus escapes only by accident (C6).

---

## 3. The remaining JUDGED steps, ranked by how often they bite

| Rank | Step | Bites on | Can it be made computable? |
|---:|---|---|---|
| 1 | 5, did the source hold it | every polity-source claim | **Irreducible.** It is the real-power test. It can be narrowed: require the answer as one cited sentence naming who governed the thing in `Y − 1`, and let `polity_territory` overlap at `Y − 1` raise a warning when it disagrees |
| 2 | 2, a dated event | every claim | **Irreducible** (reading a source). Checkable in form: a `provenance` tag plus a `transfer_year` already force it |
| 3 | 19 and 20, the year | every claim | **Irreducible**, but the owner treats date-only choices as unimportant; editorial policy §1 gives the conventional date. Step 21 already removes the predecessor-row case |
| 4 | 6, force | every transfer | **Irreducible as a fact; reducible as a choice.** One authored answer could feed mode and mechanism together: widen check 6 into a full mechanism × mode × topology table (step 26 is a draft), so one judgment is checked three ways. Mode was decided as authored on 2026-11-16, so this only adds checks |
| 5 | 10–13, the title test | every claim that asserts a title | **Mostly computable with the deferred vocabulary table.** Give each `title_key` a list of attested styles ("Kayser-i Rum", "Imperator Romanorum", "Basileus ton Rhomaion", "Halîfe"); steps 11–12 become a lookup, and the judgment is made once per style, not once per claim. A style not listed returns to the owner. Step 13 (doctrine) stays judged |
| 6 | 28 and 30, axis stances | every axis row | **Irreducible:** a deliberate act is a reading of a source. Step 29 already computes when a row is needed |
| 7 | 25 and 24, whole or part | transfers to a new heir | **Partly computable.** Default from `polity_territory`: the heir's zones at `Y + 1` cover the source's at `Y − 1` → `continuation`, else `fission`. Zones are coarse, so an authored override is needed. Step 24 (order inside one year) is irreducible at year resolution, and rare |
| 8 | 17, pick the source | assertions with several candidates (13b; Russia after any P2 repair) | **Computable for Rome with a line rule (P2b, below); not in general.** Otherwise irreducible, and for 13b it is answered by R-C's stipulation, not by evidence |
| 9 | 9, does the act name the source | assertions | **Computable when a key is present:** a keyed style names the holders of that key by definition. It stays judged only for unkeyed assertions (Mexico and the Aztecs; Rum) |
| 10 | 31, 33, 34, recognition | each recognition row | **Irreducible:** recognition is a documented act. Step 32 computes when 33 must be asked. Step 34 would be a lookup if `partial` meant exactly "recognised under a style not listed for that key" in the vocabulary table of rank 5 |
| 11 | 3, excluded kinds | rare | (a) and (b) are self-enforcing: no heir–source pair exists inside one polity row. (c) is half computed (`S.end_year > Y` plus step 5 no). (d) is irreducible, and rare |
| 12 | 7 and 8, collapse | rare (two cases so far) | **Irreducible today.** Step 8 would be computable only with a table of offices held by figures, which no other query needs |

**P2b, a possible repair for step 16 (not requested; proposed only).** Define the line of `k` as the origin holder plus every heir reached from it through `handover` claims that affirm `k`. The source of a declared claim is the line member alive at `Y`, or, if none is alive, the member with the latest `end_year`. On the Roman cards this gives `byzantine_empire` (800, 962) and `later_byzantine_empire` (1227 and 1547) with no judgment, and it never returns the Latins, the Holy Roman Empire, Trebizond or the Ottomans, which is what R-C lists by hand. It fails for the caliphate as soon as the early chain is curated: the Abbasids took the office by revolution (`seizure`), so they would fall off the line, and 1261 would return the Umayyads. It works there only while `abbasid_caliphate` sits in the seed list.

---

## 4. Rule conflicts found

Structural first.

- **C1. P2 against R-C when the source has ended.** P2 says the source holds the key "in the transfer year". R-C says "or the last row that held it if it had ended". For Russia 1547 and the Mamluks 1261 the decided source had ended, so P2 as worded excludes it and offers the living rivals instead. P2 needs R-C's second half, and then it no longer yields one candidate.
- **C2. The origin seed against the uncurated chain.** `caliph` → "the first caliphate row" is `rashidun_caliphate`; no claim links it to the Umayyads or the Abbasids, so `abbasid_caliphate` holds nothing and `mamluk_from_abbasid` fails P2. Either the seed lists several rows per key (a stand-in for claims not yet written, which gives one fact two homes later), or P2 only warns until the chain exists, or the early claims are curated first.
- **C3. P2 makes approval order matter.** Every Roman claim after 395 depends on card 3 being `exclusive` with `roman_emperor`. Card 3 is unapproved, and its second reading proposed `shared`.
- **C4. R-C's wording against R-C's list.** "The government the heir itself declared it continues" does not describe Thessalonica 1227 or Moscow 1547: neither declared that it continued Nicaea or the Palaiologan state as a government. The list (Constantinople line; never the HRE, the Latins, Trebizond or Epirus) is a stipulation. As an if-else it is the line rule P2b, not a question about what the heir said.
- **C5. Mode question 1 against the collapse case.** Question 1 asks whether the source held the thing "until the transfer" and sends a no to `assertion`; the collapse case sits under question 3. In a collapse the centre has, by definition, already stopped. Nicaea passes inside one year; Epirus 1205 passes only through the gap-of-1 tolerance, which was adopted for whole-number years, not for this. Step 5 carries a bracket to make 13a reachable. The owner should say how long after a collapse "carrying on" may begin.
- **C6. P1 would make two collapse heirs colleagues.** Nicaea is `handover` and `fission` from `byzantine_empire` in 1204. Any second collapse-case heir of the same source in the same year that kept the imperial title would be its colleague under P1, although they were rivals. Epirus escapes only because its row starts in 1205 and Michael I used no title. Suggested fifth condition: `mechanism = partition` (the source's own arrangement), which 395 meets and a collapse never does. Separately, P1 has no end: a later break between colleagues cannot reopen the contest, and the recognition key holds one row per observer.
- **C7. `axis_terminus` has no `title_key`.** A terminus is keyed on (polity, axis). `ottoman_empire` holds two keys on the `title` axis (`roman_emperor`, `caliph`), so one `title` terminus would end both. And when one claim carries the key on two axes (`mamluk_from_abbasid`: `title` and `political_legitimacy`), the rule does not say whether a terminus on one axis stops the claim counting.
- **C8. `exclusivity` is now derivable.** Under the title test and check 8, a claim is `exclusive` exactly when a row carries a key (step 14). The column is a second home for the same fact, and break D (an `exclusive` claim whose only keyed row is `repudiated`) is the case where the two disagree.
- **C9. Which rows take the key.** Step 13 would put `roman_emperor` on card 3's `political_legitimacy` row ("unbroken imperial office") as well; the redraft says `title` only. For `mamluk_from_abbasid` and `ottoman_from_mamluk` the approval says "`title_key` `caliph`" with both rows listed, without saying which carries it. Harmless for contests, but it decides C7.
- **C10. Card 9's recorded reason.** The decision says "no assertion is datable", yet the same source dates the first use of sultan to Kilij Arslan II's reign, inside the heir's lifetime. What actually decides is the other recorded reason, that the title does not name the Great Seljuk state: step 9. The rule "an assertion must name the source" is not yet written in `inheritance.md` as a step.
- **C11. A standing assertion does not cross a polity split.** Step 21 moves Muscovy's assertion to 1547 for `tsardom_russia`. By the same logic the claim stops in 1721, and `russian_empire` holds nothing unless it gets its own claim at 1721. Every split of a claimant row silently ends its contests.
- **C12. `contested_with_source` duplicates `contested_with` under P2.** If the source must hold the key through its own claim, the heir's claim is already in contest with that claim (HRE with `byzantine_from_roman`, 962–1204). The flag adds information only when the source is the origin holder.
- **C13. One event, three topologies.** 1204 gives Nicaea `fission`, the Latins `absorption` and Trebizond `secession`. Step 23 reads `absorption` as "a heir that already existed swallowed the source", which gives the Latins `fission`. The other reading ("the heir seized the seat") keeps the Latins as `absorption` but turns `turkey_from_ottoman` into `absorption`. The owner must choose which reading owns the word.
- **C14. Step 12 on "Rum".** The same qualifier is a land in "Sultan of Rum" and the empire in "Kayser-i Rum". The cases are separated by step 11 (the office word), not by step 12, so the test as drafted in the redraft does less than it appears to.

**Data defects that feed a computed step (not touched):** `csvs/polity_dynasty.csv:27` tags `byzantine_empire` with `roman_julio_claudian` for 395–518, and `csvs/polity_dynasty.csv:42` tags `despotate_of_epirus` with `antigonid` for 1205–1318. Step 26's `revival` test reads this table.

---

## 5. Questions for the owner

1. **P2 and ended sources (C1, C4).** Adopt the line rule P2b as the if-else behind R-C, or keep the pick judged and use P2 only as a membership check over "holders alive at `Y`, or ended before `Y`"?
2. **Origin holders (C2, C3).** One row per key with the chain curated first, or a seed list of several rows per key until the chain exists? And is card 3 approved as `exclusive` with `roman_emperor`, since every later Roman claim rests on it?
3. **P1 (C6).** Approve it with the fifth condition `mechanism = partition`?
4. **Collapse and time (C5).** Is the collapse case tested before mode question 1, and how many years after the collapse may the heir begin?
5. **`absorption` (C13).** Does it mean "an existing heir swallowed the source" or "the heir seized the seat"? Latin 1204 and Turkey 1922 cannot both keep their values.
6. **Terminus and key (C7, C9).** Should `axis_terminus` carry a `title_key`, and should a key sit on one row per claim?
7. **Drop the authored `exclusivity` column (C8)** in favour of "has an `affirmed` keyed row"?
8. **A style list per `title_key`** (section 3, rank 5), so that the title test is a lookup?
9. **Successor rows (C11).** Does a claimant row's successor need its own claim, or does a standing assertion pass down a `continuation`?
