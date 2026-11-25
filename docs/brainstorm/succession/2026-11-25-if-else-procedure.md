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

---

## 6. Fix bundle v1 (PROPOSED)

Drafted 2026-11-25 by `succession-curator`. **Nothing here is decided.** The owner's plan: one coherent bundle for C1–C14, then every card re-run; only a bundle that passes goes to the owner. No CSV, no model doc and no source was opened or changed. Every historical fact for the probes that is not in `inheritance.md` or the cards is marked [flag]: a librarian must supply it before any card is drafted.

The bundle rests on one object, the **holding**, and everything else reads it.

- `Holding(k)`: one interval per polity that holds `title_key` `k`. The origin row of `k` holds from its `start_year`. The heir of any claim with an `affirmed` row carrying `k` holds from the claim's `transfer_year`. A holding ends at the polity's `end_year`, or earlier at a keyed terminus (F2).
- `Line(k)`: the origin row, plus the heir of every claim that (a) has an `affirmed` row with `k`, (b) has a source already in `Line(k)`, and (c) is `handover`, or `seizure` with topology `continuation`. In words: the line follows the state. An heir stays on it when the state passed by its own arrangement, when a surviving part carried on, or when a new government took the whole. An assertion, a conquest by a polity that already existed, and a secession leave the line.
- `LineSource(k, Y)`: the line member, other than the heir, whose holding contains `Y` (end year included). If none, the line member whose holding ended latest before `Y`. Two or more alive, or a tie: STOP and return to the owner (no card reaches this).
- Two conventions, written once: for **sourcing**, a holding includes its end year (1204, 1453, 1517, 1922); for **contests**, holdings that only touch do not overlap (decided 2026-11-21).

### 6.1 The fixes

| Fix | Resolves | Rule | Columns and tables | Checks | Decided cards touched |
|---|---|---|---|---|---|
| **F1. Line source** (P2b, repaired) | C1, C3, C4, C12 | The source of a keyed `assertion` is `LineSource(k, Y)`: computed. A keyed `handover` or `seizure` takes its source from the mode, and that source must hold `k` at `Y`. R-C's judged question stays only for unkeyed assertions. `contested_with_source` is no longer a separate rule: it is true when the source's holding overlaps the heir's | `source_id` stays authored (it is in the key and the id) and is checked, not recomputed. No new claim column | New 13: keyed assertion with a polity source has `source_id = LineSource(k, Y)`. New 14: keyed `handover` or `seizure` has a source that holds `k` at `Y`. A keyed claim always has `source_type = polity` | `hre_from_byzantine`, `russia_from_byzantine`, `mamluk_from_abbasid`: same source, now computed. `later_byzantine_from_byzantine`, `ottoman_from_mamluk`, `turkey_from_ottoman`: pass check 14 |
| **F2. Key table, one origin per key, keyed terminus** | C2, C7, C9 | A vocabulary table gives each key one origin row. `axis_terminus` gains `title_key`; a keyed terminus ends that polity's holding of that key and nothing else. A claim carries a key on **one** row | New `csvs/title_key.csv`: `id,office,origin_polity_id,note`. `axis_terminus` header becomes `polity_id,axis,title_key,year,note`; `title_key` empty means the axis as a whole | Check 9 becomes a foreign key to `title_key.csv`, plus "at most one keyed row per claim and key". New 17: a keyed terminus names a key the polity holds in that year | `turkey_from_ottoman`: the applied row (`republic_of_turkey`, `title`, 1924) takes `caliph`; output unchanged. `mamluk_from_abbasid`, `ottoman_from_mamluk`: `caliph` on the `title` row only (the approval listed both rows without saying which) |
| **F3. Style list** | C14, and judged steps 11–13 | Each style or doctrine is judged once, when it enters the list, and never again per claim. A `style` entry puts its key on the `title` row; a `doctrine` entry puts it on the `political_legitimacy` row; if both are attested the `title` row takes it. An entry with an empty key is a style the owner ruled is not the office. An unlisted style gives no key, and the card must show it to the owner as unlisted | New `csvs/title_style.csv`: `id,title_key,kind,text,note`; `kind` is `style` or `doctrine`. The axis table gains **no** column: the attested style is cited through `fact_source` on the row's `title_key` | `title_style.title_key` is empty or a foreign key | None changes. Seeds implied by decided rows: `kayser_i_rum` [FC], `halife_i_muslimin` and `emirul_muminin` [FC] with keys; `third_rome` (doctrine, `roman_emperor`); `sultan_of_rum` and `tsar_of_all_rus` with empty keys. The 962 and 1261 style texts are quoted in no card: [flag], librarian |
| **F4. `exclusivity` computed** | C8 | `exclusive` when the claim has an `affirmed` keyed row; otherwise `shared`. Break D disappears: a `repudiated` keyed row gives no holding | `exclusivity` leaves `inheritance_claim.csv` and becomes a computed field in `claims.json` | Check 8 is deleted. "A zero-axis claim must be `shared`" becomes true by construction | All six decided claims compute the approved value |
| **F5. Collapse gate** | C5 | A computed gate `G` is true when the source ended at the transfer: `S.end_year ≤ Y ≤ S.end_year + 1`. Inside `G`, mode question 1 asks whether the source held the thing up to **its own end**, not up to the event. The collapse questions are reachable only inside `G`. The window is one year, the number check 7 already uses, so no second number exists | None | Check 7 unchanged | `later_byzantine_from_byzantine`: same answer, and the bracket in old step 5 is gone |
| **F6. P1 with `partition`** | C6 | Two holdings are colleagues when their claims share `source_id` and `transfer_year` and both have `mechanism = partition` (the source's own arrangement; a collapse never produces it). A `rejected` recognition row from one heir about the other reopens the contest from that row's `year`. R-A's mutual `recognized` rows stay as the second path | None | None | None. Cards 3 and 11 need no recognition row |
| **F7. `absorption` redefined, one meaning** | C13 | `absorption` means the heir already existed: `H.start_year < Y`. It says nothing about the seat. A new heir is `secession` when the source goes on, and `continuation` or `fission` when it ended. The old UNRULED cell (an existing heir, a living source) becomes `absorption` | No enum change | Check 6 widens to the full mode × topology × mechanism table in step N23 | `ottoman_from_mamluk` keeps `absorption`; `turkey_from_ottoman` keeps `continuation`. Proposed card 5 moves to `fission` |
| **F8. A key rides the boundary claim** | C11, and old step 21 | A holding passes to a successor row only on that row's own claim from its predecessor: an `affirmed` keyed row there means the office was kept; no keyed row means it was dropped. A fresh keyed assertion is written only when the heir has no transfer claim from a row holding `k` at `Y`. Nothing passes silently | None | New 15 (warning): a holding ends with its polity and neither a claim sourced on that polity carries `k` nor a keyed terminus exists. New 16 (warning): a keyed assertion exists although the heir has a transfer claim from a holder of `k` | `russia_from_byzantine` passes today, because `grand_duchy_moscow` holds nothing yet. See 6.5 item 10 |
| **F9. "Names a source" becomes a step** | C10 | An unkeyed assertion needs the heir's dated act to name a polity row, a people or a religion as what it continues; otherwise no claim. A keyed assertion names its office by the list, so the question is not asked | None | None | Card 9: same outcome; the recorded reason changes (6.5 item 8) |

**The caliph line while the early chain is uncurated.** One origin cell per key, and for `caliph` it is `abbasid_caliphate`, with a note that it is a provisional anchor. When the 661 and 750 claims are written, the cell moves to `rashidun_caliphate` in the same change. Reasons: a seed list of several rows gives the chain two homes once the claims exist; curating the chain first puts two new claims and their librarian work in front of three decided cards. The cost is stated in 6.4: the line rule keeps `abbasid_caliphate` only if the 750 claim comes out `seizure` with `continuation`.

**C3 is resolved by order, not by a rule.** Check 13 fails any keyed assertion whose line does not reach `Y`, so a line is approved from its root: cards 3 and 11 go to the owner before any other Roman card is executed. R-A (2026-11-24) already recorded both as `exclusive` with `roman_emperor`; only the two claim cards are unapproved.

**Why the fixes do not collide.** F1, F2, F4, F6 and F8 all read `Holding(k)`; none defines it differently. F3 decides which row carries the key and F2 forbids a second row, so the terminus needs no axis match. F5 and F7 both read `S.end_year` against `Y` with the same one-year window. F6 reads `mechanism`, which F5's two exits set (`partition` from the own-arrangement exit, `collapse` from the office exit).

**Considered and left out.** A seed list of several origin rows (two homes). A `style_id` column on axis rows (an authored field; the citation does the work). Two `absorption` values (a new enum for one card). Holdings passing automatically down a `continuation` (hides whether the successor kept the claim). Computing topology from sibling claims (it would revise the 2026-11-21 decision that topology is authored, and touches `graph.md` Q4, which is the owner's).

### 6.2 The revised procedure, as a diff

New numbers carry an `N`. Unlisted old steps keep their text.

| New | Kind | Old | Change |
|---:|---|---|---|
| N1–N3 | C, J, J | 1–3 | unchanged |
| N4 | C | 4 | unchanged |
| N5 | C | — | **new:** gate `G` (F5) |
| N6 | J | 5 | reworded: "up to the event" when `G` is false, "up to its own end" when `G` is true. The bracket is deleted. No → `assertion` |
| N7 | J | 6 | unchanged. Yes → `seizure`. No with `G` false → `handover` |
| N8 | J | 7 | reached only when `G` is true. **Q: Did the source's own government arrange the passing to the heir (abdication, compact, constitutional procedure, agreement)?** Yes → `handover`, exit "own arrangement" |
| N9 | J | 8 | R-B, unchanged. Yes → `handover`, exit "collapse". No → `assertion` |
| N10 | J | 10 | **Q: Is an entry of `title_style.csv` attested in the heir's own usage at the event?** Evidence: the cited style or doctrine text |
| N11 | C | 11, 12, 13 | **three judged steps become one lookup** (F3) |
| N12 | C | 14 | now a computed field, not an authored column (F4) |
| N13 | C | 15, part of 18 | transfer modes: the source from N6; check 14 |
| N14 | C | 16 | keyed assertion: check 16 first (F8), then `LineSource(k, Y)`; check 13. No candidate list, no pick |
| N15 | J | 9 and 17 | **merged**, unkeyed assertions only. **Q: Does the heir's dated act name a polity row, a people or a religion as what it continues?** None → NO CLAIM (F9) |
| N16 | C | 18 | existence and uniqueness |
| N17, N18 | J, J | 19, 20 | unchanged |
| N19 | C | 21 | check 5 only. The sentence "if the assertion predates the heir, `Y = H.start_year`" is **deleted** (F8) |
| N20 | C | 22, 23 | **merged:** `assertion` → `continuation`; collapse exit → `fission`; `H.start_year < Y` → `absorption`; new heir and living source → `secession`; new heir and ended source → N21. No UNRULED cell (F7) |
| N21 | J | 25 | whole or part, now asked first. Whole → `continuation`. Two or more ended sources → `fusion` |
| N22 | J | 24 | asked only for a part and `S.end_year = Y`. Yes → `secession`; no → `fission` |
| N23 | C | 26, 27 | **merged** with checks 6 and 11. `handover` × `fission` → `partition` from the own-arrangement exit, `collapse` from the collapse exit. One cell filled for probe 2, [FITTED]: `handover` × `continuation` → `transformation`. Still UNRULED: `handover` × `secession`, `handover` × `absorption`, `seizure` × `fusion` |
| N24–N26 | J, C, J | 28–30 | unchanged |
| N27–N29 | J, C, J | 31–33 | unchanged |
| N30 | J | 34 | **Q: Under which listed style does the act address the heir?** Then a lookup: a style of the claimed key → `recognized`; any other listed style → `partial`; a refusal → `rejected`. Whether `partial` rows are written stays the owner's card-12 question |
| N31–N33 | C | 35–37 | unchanged |
| N34 | C | 38 | `Holding(k)`, cut at a keyed terminus (F2) |
| N35 | C | — | **new:** `Line(k)`; checks 13, 14, 17 |
| N36 | C | 39 | pairs of overlapping holdings on different polities. The origin holding is included, so old 43 is no longer a separate rule |
| N37 | C | 40, 41 | **merged:** drop a pair on R-A's mutual rows or on F6 |
| N38 | C | 42, 43 | `contested_with`; `contested_with_source` derived from the same pairs |
| N39 | C | — | **new:** warnings 15 and 16 (F8) |

**Counts.** Before: 43 steps, 22 COMPUTED, 21 JUDGED. After: **39 steps, 22 COMPUTED, 17 JUDGED.** Three new computed steps (N5, N35, N39); seven old steps disappear by merging (9 into 17; 11, 12, 13 into one lookup; 22 into 23; 27 into 26; 41 into 40; 43 into 42). On the commonest hard path, a keyed assertion, the judged steps fall from 11 (2, 3, 5, 9, 10, 11, 12, 13, 20, 28, 30) to 7 (N2, N3, N6, N10, N18, N24, N26).

**Authored fields.** Removed from every claim: `exclusivity`. Added: `axis_terminus.title_key`, and two small tables written once per key and once per style. Under `CLAUDE.md` rule 8 each new table needs a model doc, a validator entry, a consumer (the build's holding and line computation) and DDL; that is `build-owner` work in step 7.

### 6.3 Regression under the revised procedure

PASS means the output equals the decided or drafted values. For a probe, which has no decided answer, PASS means the procedure reaches one output with no hole. Lifetimes as in section 2; also `umayyad_caliphate` 661–750, `fatimid_caliphate` 909–1171, `eastern_han` 25–220, `cao_wei` 220–265, `shu_han` 221–263, `british_raj` 1858–1947, `republic_of_india` 1947–, `pakistan` 1947–, `russian_empire` 1721–1917.

**Lines used.** `Line(roman_emperor)` = `roman_empire` → `byzantine_empire` and `western_roman_empire` (cards 3 and 11, `handover`) → `later_byzantine_empire` (1204, `handover`). Off the line: the Latins (`seizure`, `fission`), the Ottomans (`seizure`, `absorption`), Trebizond (`seizure`, `secession`), and every assertion. `Line(caliph)` = `abbasid_caliphate` alone.

#### Decided

| Card | Path | Output | Verdict |
|---|---|---|---|
| `hre_from_byzantine` 962 | N5 `G` false · N6 no → `assertion` · N10 yes · N11 `title` takes `roman_emperor` · N12 `exclusive` · N14 no boundary claim; `LineSource(962)` = `byzantine_empire`, the only member alive · N18 962 · N20 `continuation` · N23 `translatio` · N36 overlaps the source's holding 962–1204 | as decided; `contested_with_source` true | **PASS**, once card 3 is approved (it puts `byzantine_empire` on the line). The 962 style text is [flag] |
| `mamluk_from_abbasid` 1261 | N5 `G` false (1258 + 1 < 1261) · N6 no → `assertion` · N10 yes · N11 `title` takes `caliph` · N14 none alive in 1261; last ended = `abbasid_caliphate` · N18 1261 · N20 `continuation` · N23 `translatio` (no shared `dynasty_id`) · N33 gap 3 | as decided | **PASS** (was MISMATCH). Rests on the provisional origin cell |
| `ottoman_from_mamluk` 1517 | N5 `G` true · N6 yes · N7 yes → `seizure` · N10–N11 `title` takes `caliph` · N13 `mamluk_sultanate`; check 14: holds `caliph` 1261–1517 · N17 1517 · N20 `absorption` (1299 < 1517) · N23 `conquest` · Safavid row: N27 yes, N28 no, N30 `rejected` | as decided | **PASS** |
| `turkey_from_ottoman` 1922, terminus 1924 | N5 `G` true · N6 yes · N7 yes → `seizure` · N10–N11 `title` takes `caliph` (both styles listed) · N13 `ottoman_empire`; check 14: holds 1517–1922 · N17 1922 · N19 inside the tolerance · N20 new heir, ended source · N21 whole → `continuation` · N23 `transformation` · N34 holding 1922–1924, cut by (`republic_of_turkey`, `title`, `caliph`, 1924) | as decided | **PASS** |
| `russia_from_byzantine` 1547 | N5 `G` false · N6 no → `assertion` · N10 yes · N11 `tsar_of_all_rus` has an empty key; `third_rome` is a doctrine, so `political_legitimacy` takes `roman_emperor` · N14 check 16: no transfer claim from a holder; none alive in 1547; last ended = `later_byzantine_empire` (1453) · N18 1547, the heir row's own earliest act · N23 `translatio` · N33 gap 94 | as decided | **PASS** (was MISMATCH) |
| `later_byzantine_from_byzantine` 1204 | N5 `G` true · N6 yes · N7 no · N8 no · N9 yes on the court; Theodore I's own office [flag] → `handover`, collapse exit · N10–N11 `title` takes `roman_emperor` · N13 `byzantine_empire`; check 14 · N20 `fission` · N23 `collapse` | as decided | **PASS**, once card 3 is approved. The [flag] on N9 is unchanged from `inheritance.md` |
| Card 9, Rum ← Great Seljuk | N2 yes (1077) · N5 `G` false · N6 no → `assertion` · N10 yes: `sultan_of_rum` is listed · N11 empty key · N15 no: the act names no source | NO CLAIM | **PASS** |
| Card 10, Ottoman ← Rum | N2 no | NO CLAIM | **PASS** |

#### Proposed

| Card | Path | Output | Verdict |
|---|---|---|---|
| 3 `byzantine_from_roman` 395 | N5 `G` true · N6 yes · N7 no · N8 yes → `handover`, own-arrangement exit · N11 `title` takes `roman_emperor` · N13 `roman_empire`, the origin · N21 part · N22 no → `fission` · N23 `partition` · N37 colleague of card 11 (F6) | the redraft, without the `recognized` row | **PASS** |
| 4 `ottoman_from_byzantine` 1453 | N5 `G` true · N6 yes · N7 yes → `seizure` · N11 `kayser_i_rum` → `title` · N13 `later_byzantine_empire`; check 14 (end year included) · N20 `absorption` · N23 `conquest` | as drafted | **PASS** |
| 5 `latin_from_byzantine` 1204 | N5 `G` true · N6 yes · N7 yes → `seizure` · N11 "Romanorum moderator" [S] → `title` · N20 new heir, ended source · N21 part · N22 no → `fission` · N23 `conquest` · N36 in contest with Nicaea 1204–1261 | 1204, `seizure`, `fission`/`conquest`, `exclusive` | **PASS**, with one drafted value changed on purpose: `absorption` → `fission` (F7) |
| 11 `western_roman_from_roman` 395 | as card 3 | as card 3 | **PASS** |
| 12 `carolingian_from_byzantine` 800 | N6 no → `assertion` · **N10 cannot be answered:** Charlemagne's own style is [flag] and unlisted · if listed: N14 `LineSource(800)` = `byzantine_empire` · N18 800 · `continuation`/`translatio` · 812 act: N30 gives `partial` by lookup | as drafted, if the style is admitted | **BLOCKED** on a librarian (the style) and on the owner's question whether `partial` rows are written. Neither changes a contest |
| 13a `epirus_from_byzantine` 1205 | N5 `G` true (1204 ≤ 1205 ≤ 1205) · N6 yes, up to the source's own end · N7 no ([flag]: from whom he took Arta) · N8 no · N9 yes [FC] → `handover`, collapse exit · N10 no → `shared` · N20 `fission` · N23 `collapse` · N33 gap 1 | as drafted | **PASS**. The strict-reading failure noted in section 2 is gone |
| 13b `epirus_from_later_byzantine` 1227 | N5 `G` false · N6 no → `assertion` · N11 `title` takes `roman_emperor` · N14 check 16: the 13a source stopped holding in 1204; `LineSource(1227)` = `later_byzantine_empire`, the only member alive · N18 1227 (parked) · N34 holding 1227–1242, keyed terminus | as drafted | **PASS**. The source is computed; the unanswerable pick of old step 17 is gone |
| 14 Trebizond 1204 | **N1 fails: no polity row** · if a row existed: `G` true · N6 yes · N7 yes → `seizure` · N21 part · N22 yes → `secession` · N23 `secession` · keyed terminus 1282 | — | **BLOCKED**, as before; returned to the `curator` |

#### Out-of-cluster probes

No source was opened; the facts are [flag] and only the branch structure is tested.

| Probe | Path | Output | Verdict |
|---|---|---|---|
| 1. A caliphate rival: `fatimid_caliphate` 909 | N5 `G` false · **N6:** did the Abbasid state itself hold Ifriqiya up to 909? [flag]; under the real-power test (PROPOSED) no → `assertion` · N10 a caliphal style [flag] · N11 `title` takes `caliph` · N14 `LineSource(909)` = `abbasid_caliphate`, alive · N20 `continuation` · N23 `translatio` · N36 holding 909–1171 overlaps the source's | `fatimid_from_abbasid`, 909, `assertion`, `continuation`/`translatio`, `exclusive`, `contested_with_source` | **PASS.** The same shape as the 962 claim. One fork: if nominal suzerainty counts at N6, the answer is `seizure` and `secession`, with the same source and contest. The fork is the PROPOSED real-power test, not a hole in the bundle |
| 2. A Chinese transition: `cao_wei` ← `eastern_han` 220 | N5 `G` true · N6 yes · N7 no · N8 yes (abdication) → `handover` · N10 the imperial style is unlisted → no key, shown to the owner as unlisted · N12 `shared` · N21 whole or part [flag] · whole → `continuation` · N23 `transformation` [FITTED cell] | 220, `handover`, `continuation`/`transformation`, `shared`, gap 0 | **PASS** on mode, the only value with a precedent (`inheritance.md`: `handover`). Finding below |
| 3. A colonial independence: `republic_of_india` ← `british_raj` 1947 | N5 `G` true · N6 yes · N7 no [flag] · N8 yes → `handover`, own-arrangement exit · N10 no → `shared` · N21 part · N22 no → `fission` · N23 `partition` | 1947, `handover`, `fission`/`partition`, `shared`; `pakistan` identical | **PASS.** F6 would call the two colleagues, which is harmless: neither carries a key. `colonial_independence` is never produced by N23; that value still has no rule |
| F8 demonstration: `russian_empire` ← `tsardom_russia` 1721 | N5 `G` true · N6 yes · N7 no · N8 yes [flag] → `handover` · **N10:** is `third_rome`, or another listed entry, attested for the empire in 1721? [flag] · yes → a keyed row; check 14 passes (the tsardom holds 1547–1721); holding 1721–1917 · no → no keyed row; warning 15 asks for a keyed terminus on `tsardom_russia` in 1721 · N21 whole → `continuation` · N23 `transformation` | one claim either way; the contests continue or end on a recorded fact | **BLOCKED** on a librarian for N10. The structure is deterministic, which is what C11 asked |

**Finding from probe 2.** `shu_han` 221 falls inside the gate (220 ≤ 221 ≤ 221). If N6 is yes and Liu Bei held an office in the Han government [flag], N9 makes it `handover` by the collapse exit, the same structure as Nicaea in 1204, and not an `assertion` with `revival`. Eastern Han in 25 stays an `assertion` with `revival`, because 16 years lie outside the window. The one-year window is therefore what separates "a part carried on" from "a restoration".

**Result.** Decided: 8 of 8 PASS, none changed. Proposed: 6 PASS, 2 BLOCKED (12 and 14, both blocked before the bundle too). Probes: 3 PASS. No FAIL. Section 2's two MISMATCH rows (1261 and 1547) and its topology MISMATCH (card 5) are cleared.

### 6.4 What stays JUDGED

Seventeen yes/no questions, asked per claim, axis row or recognition row.

| Step | The question |
|---|---|
| N2 | Does a cited source give a year for an event in which this heir row received, took or declared something concerning the source? |
| N3 | Is the event only a change of house, a personal union, suzerainty by a sovereign that went on existing, or the recovery of the heir's own land? |
| N6 | Did the source itself exercise effective power over what the heir ended up with, up to the event (or up to its own end, when it ended within a year)? |
| N7 | Did the heir, or a patron's forces, obtain it by armed force against the source's government? |
| N8 | Did the source's own government arrange the passing to the heir? |
| N9 | Did the heir's founder hold any office in the source's government before it ended? |
| N10 | Is a listed style or doctrine attested in the heir's own usage at the event? |
| N15 | For an unkeyed assertion: does the heir's dated act name a polity row, a people or a religion as what it continues? |
| N17, N18 | In which year did the source lose effective power over the thing? What is the year of this heir row's earliest documented assertion? (A year, not yes or no; editorial policy §1 gives the conventional date.) |
| N21 | Did the heir succeed to the whole of what the source still held at the transfer? |
| N22 | Was the source's government still functioning after the heir took its part? |
| N24 | For each non-computable axis: did the heir do something deliberate about it, and was it affirming, repudiating or transforming? |
| N26 | For each computable axis: did the heir ground its claim on it, or take a stance other than plain continuation? |
| N27 | Is there a documented act by a historical actor about this claim? |
| N29 | Is the act something other than the observer's own competing claim, war or reconquest? |
| N30 | Under which listed style does the act address the heir, or does it refuse? |

Asked **once per style**, when it enters `title_style.csv`, never per claim: does this style, as attested, name the one office of this key (the office word, and whose office it is), or is it a doctrine that claims the office? Asked **once per key**: which row is the origin holder?

Weak joints, stated so the owner can test them:

- **The line rule is fitted to Rome.** Condition (c) keeps a conquest by an existing polity off the line, as the decided 1547 source requires. For the caliphate it means any assertion after 1258 takes `abbasid_caliphate`, not the Ottomans. A key where conquest should carry the line (a Chinese imperial key, if one is ever admitted) would break it.
- **The provisional `caliph` origin** survives the curation of the early chain only if the 750 claim is judged `seizure` with `continuation` at N21. If it is judged `fission`, `abbasid_caliphate` leaves the line and 1261 fails check 13.
- **N6 still carries the PROPOSED real-power test.** The bundle does not touch it; probe 1 shows it deciding a mode.

### 6.5 What the bundle revises among decided items

| # | Decided item | What changes | Does any approved value change? |
|---:|---|---|---|
| 1 | 2026-11-16: "`exclusivity` stays authored"; 2026-11-21: the target claim header | The column is dropped and computed (F4) | No |
| 2 | 2026-11-21: check 8, and "zero-axis claims are allowed only when `shared`" | Check 8 deleted; the sentence becomes true by construction | No |
| 3 | 2026-11-21: `title_key` is format-checked only; the vocabulary table is deferred | Two tables are built now, and check 9 becomes a foreign key (F2, F3) | No |
| 4 | 2026-11-23: a terminus stops a claim counting when it matches "same heir, same axis"; `axis_terminus` "Unchanged" | The match is on `title_key`; the table gains the column; the applied 1924 row takes `caliph` (F2) | No |
| 5 | 2026-11-24, R-C: the source is "the government the heir itself declared it continues" | For a keyed assertion the source is computed from the line; R-C's question remains for unkeyed assertions; R-C's Byzantine list becomes an output, not a stipulation (F1) | No |
| 6 | 2026-11-24, R-A consequence: without a cited act, cards 3 and 11 are in contest 395–476 | F6 removes that contest without recognition rows. R-A itself stands | No approved claim; two proposed cards lose a pending row |
| 7 | 2026-11-21: the collapse case sits under mode question 3, and question 1 asks "until the transfer" | Question 1 reads "until its own end" inside a one-year gate, and the collapse questions are reachable only there (F5) | No |
| 8 | 2026-11-24, card 9: "no assertion is datable" | The recorded reason becomes "the act names no source" (F9); the other recorded reasons stand | No: still no claim |
| 9 | 2026-11-21: `contested_with_source` is true for an `exclusive` keyed claim on an `ongoing` polity source | Derived from holdings. It differs only when a living source's holding was ended by a keyed terminus | No |
| 10 | 2026-11-24, card 7: `russia_from_byzantine` at 1547, with earlier Muscovite assertions left to an open `grand_duchy_moscow` claim | Nothing today. **Contingent:** once the Muscovite claim is written, F8 puts the key on a `tsardom_russia` ← `grand_duchy_moscow` claim and warning 16 fires on card 7 | Not now; later, card 7 would be reshaped, as the 1204 split re-sourced two claims on 2026-11-22 |
| 11 | 2026-11-22: `mamluk_from_abbasid` and `ottoman_from_mamluk` carry `caliph`, with `title` and `political_legitimacy` rows listed | The key sits on the `title` row only | A clarification; the approval did not say which row |

Proposed items the bundle would settle if approved (none is decided today): the three-step title test (replaced by F3); R-A scope, whether mutual rows clear `contested_with_source` (yes, by the same pair rule, under F1).

### 6.6 Questions for the owner

Structural first. Each needs a yes or no.

1. **Line edges (F1).** Does a title line follow `handover` and `seizure` with `continuation`, and stop at a conquest by an existing polity, a secession and an assertion? Consequence to accept: a caliph assertion made after 1258 takes `abbasid_caliphate` as its source, as 1547 takes `later_byzantine_empire`.
2. **A key rides the boundary claim (F8).** A successor row holds a title only through a keyed row on its own claim from its predecessor. Consequence to accept: card 7 is reshaped when the Muscovite claim is written.
3. **`absorption` means "the heir already existed" (F7).** Consequence to accept: the Latin claim of 1204 is `fission`.
4. **The collapse window is one year (F5).** Consequence to accept: Shu Han 221 can be a collapse `handover`, while Eastern Han 25 is a `revival`.
5. **Approve cards 3 and 11 first (C3),** since the Roman line starts there, with F6 in place of the pending recognition rows.
6. **`caliph` origin:** the provisional cell `abbasid_caliphate`, or curate 661 and 750 first?
7. **Drop the authored `exclusivity` column and build the two tables now (F2, F3, F4)?** This reverses one deferral of 2026-11-21.

Carried over, unchanged: whether `partial` rows are written (card 12); the real-power test at N6; the librarian items for Theodore I's office, Charlemagne's style, and the 962, 1261 and 1721 style texts.

**Data defects noticed, not touched:** `csvs/polity_dynasty.csv:206` tags `russian_empire` with `romanov` from 1613, before the row begins in 1721. `shu_han` has no `polity_dynasty` row, so N23's `revival` test cannot see its house. `csvs/polity.csv:330` and `:331` (`first_mexican_empire`, `mexico`) both start in 1821, so a Mexican independence claim has two candidate heirs. `csvs/polity.csv:344` gives `british_raj` the government `imperial_monarchy`, while the other colonial rows use `colonial_administration`.

---

## 7. Fix bundle v2 (PROPOSED)

Drafted 2026-11-25 by `succession-curator`, after an independent model (Codex) attacked v1. **Nothing here is decided.** No CSV, no model doc and no source was opened or changed; probe facts not in `inheritance.md` or the cards are [flag]. v2 replaces F1 and F8 of v1 and re-tags the steps. F2–F7 and F9 stand as written in 6.1.

### 7.1 The attacks, checked against the v1 text

| # | Attack | Verdict | Why |
|---:|---|---|---|
| 1 | Two live line members after 395 make `LineSource` undefined | **Valid.** | v1 wrote "two or more alive: STOP … (no card reaches this)". That is a declared hole, and F6 only removes the contest. Fixed by V15's tie rule |
| 2 | Line and holding are different things; a 1924 assertion runs back to 1258 | **Valid for the caliphate; rejected for 1547.** | v1 listed this as a weak joint and made it owner question 1, but it forbade any off-line holder as a source, which no decided rule says. For Russia the owner has already answered: the decided source is `later_byzantine_empire`, not the Ottomans |
| 3 | The style list moves the judgment to the compiler; card 12 is still BLOCKED | **Valid on the tag; rejected as a defect.** | v1 said the style is "judged once, when it enters the list", but tagged the lookup COMPUTED and kept the admission question out of the count. Card 12 is blocked on a source nobody has read; no design removes that |
| 4 | F8 cuts a standing claim at an editorial row boundary | **Valid.** | v1 required a keyed row on the successor's boundary claim, which needs a fresh attestation. It also inverts the project's own rule that extinction is recorded positively |
| 5 | Steps tagged COMPUTED hide judgment | **Valid.** | Re-tagged in 7.3. One part rejected: the one-year window is a parameter the owner sets once, not a per-claim judgment; but the gate reads a judged year, so it is DERIVED too |

### 7.2 The v2 fixes

**F1′. The source of an assertion is what the heir's act names; the line is only the default** (replaces F1; resolves attacks 1 and 2).

- One judged question for every assertion, keyed or not (V14): **which polity row, people or religion does the heir's dated act name as what it succeeds or continues?**
- Keyed, and the act names a particular holder: that row, moved forward along the line while it has exactly one line child whose holding began on or before `Y`. Check 13 shrinks to a validation: the source holds `k` from a year on or before `Y`. An off-line holder is allowed (the Ottomans for a caliph claim).
- Keyed, and the act names only the office: the default. The one line member alive at `Y`; if none is alive, the one that ended latest; **if several are alive or tied, their last common ancestor on the line**, which is the last row that held the office undivided.
- Unkeyed, and the act names nothing: no claim (F9, unchanged).
- `Line(k)` is simpler than in v1: the origin, plus heirs by `handover` only. `seizure` with `continuation` is dropped; it was there only to keep `abbasid_caliphate` on the line after the early chain is curated, and that row no longer needs to be on the line, only to be a holder.
- This is R-C as the owner decided it, with the "last row that held it" clause made mechanical. v1's revision of R-C is withdrawn.

**F8′. A holding follows the state across a same-government row boundary** (replaces F8; resolves attack 4).

- When a polity holds `k` and a claim from it is `handover` with topology `continuation`, the heir holds `k` from `Y` with no keyed row and no new attestation.
- It stops only on a positive record: a keyed `axis_terminus` row, or a `repudiated` keyed row on that claim.
- Every other transfer (`fission`, any `seizure`) still needs its own `affirmed` keyed row, as the decided 395-style, 1204, 1517 and 1922 claims have.
- Warnings 15 and 16 stay. Check 14 and the computed `exclusivity` read holdings, so they count a followed holding.

**Tags** (resolves attacks 3 and 5): three kinds, defined in 7.3; the style-admission and origin questions are counted.

**Is v2 simpler than v1? No, not clearly.** It has the same 39 steps and the same 17 judged questions, and V14 is now asked on every assertion, not only unkeyed ones. It removes one line condition, one weak joint (the 750 dependency) and one revision of a decided rule; it adds the tie rule and the follow rule. What it gains is that it has no STOP in the source step and does not kill a claim at a row boundary. **The named-source design is the better one:** the line was never a fact about what an heir claimed, only about which rows are the same state, and that is all V15 now uses it for.

### 7.3 The revised procedure and the three counts

- **PURE:** inputs are ids, formats and other tables only.
- **DERIVED:** computed with no human at that step, but from a value a JUDGED step authored (year, mode, topology, key, stance, recognition, the style list).
- **JUDGED:** a human answers from cited evidence.

Polity `start_year` and `end_year` are editorial too (the split rule in `polity.md`), outside this procedure. Every DERIVED step that reads them inherits that.

| Step | v1 | Kind | Content (changes from v1 only) |
|---:|---:|---|---|
| V1 | N1 | PURE | |
| V2, V3 | N2, N3 | JUDGED | |
| V4 | N4 | PURE | |
| V5 | N5 | DERIVED | the gate reads the judged year |
| V6–V9 | N6–N9 | JUDGED | |
| V10 | N10 | JUDGED | |
| V11, V12 | N11, N12 | DERIVED | the lookup rests on the per-style judgment |
| V13 | N13 | DERIVED | |
| V14 | N15 | JUDGED | **now every assertion:** which row, people or religion does the act name? |
| V15 | N14 | DERIVED | **changed:** named holder moved along the line and validated; or the default with the last-common-ancestor tie rule (F1′) |
| V16 | N16 | PURE | |
| V17, V18 | N17, N18 | JUDGED | |
| V19, V20 | N19, N20 | DERIVED | |
| V21, V22 | N21, N22 | JUDGED | |
| V23 | N23 | DERIVED | |
| V24, V26 | N24, N26 | JUDGED | |
| V25 | N25 | PURE | |
| V27, V29, V30 | N27, N29, N30 | JUDGED | |
| V28 | N28 | DERIVED | |
| V31 | N31 | PURE | |
| V32, V33 | N32, N33 | DERIVED | |
| V34 | N34 | DERIVED | **changed:** holdings also follow `handover` × `continuation` (F8′) |
| V35 | N35 | DERIVED | **changed:** the line is `handover` only |
| V36–V39 | N36–N39 | DERIVED | |

**Counts: 39 steps; 5 PURE, 17 DERIVED, 17 JUDGED.** v1 re-tagged the same way is also 5, 17, 17; its "22 COMPUTED" was 5 pure and 17 derived. The original 43 steps: 21 JUDGED. Two more judged questions sit outside the per-claim steps and must be counted: one per style entering `title_style.csv`, one per key for its origin row.

The seventeen questions are those of 6.4, with one changed: V14 is asked of every assertion, and for a keyed one "names only the office" is an answer, not a dead end.

### 7.4 Regression under v2

Lines: `Line(roman_emperor)` as in 6.3. `Line(caliph)` = `abbasid_caliphate`. Holders of `caliph` off the line: `mamluk_sultanate` 1261–1517, `ottoman_empire` 1517–1922, `republic_of_turkey` 1922–1924.

#### Decided

Only the assertion rows change path; the three transfer rows and the two no-claims run exactly as in 6.3.

| Card | V14 and V15 | Output | Verdict |
|---|---|---|---|
| `hre_from_byzantine` 962 | names the Roman office; no particular holder is quoted in any card [flag] → default: `byzantine_empire`, the one member alive | as decided | **PASS**, once card 3 is approved |
| `mamluk_from_abbasid` 1261 | names the Abbasid house, installed at Cairo (`inheritance.md`) → `abbasid_caliphate`; validation: a holder since 750. The default gives the same row | as decided | **PASS** |
| `russia_from_byzantine` 1547 | names fallen Constantinople, or only the office: both give `later_byzantine_empire` (named; or none alive, latest ended) | as decided | **PASS** |
| `ottoman_from_mamluk` 1517, `turkey_from_ottoman` 1922 with the 1924 terminus, `later_byzantine_from_byzantine` 1204 | not assertions; own keyed rows; F8′ does not apply (`absorption`, `seizure`, `fission`) | as decided | **PASS** (1204 once card 3 is approved; Theodore I's office still [flag]) |
| Card 9 | V11 empty key · V14 names nothing | NO CLAIM | **PASS** |
| Card 10 | V2 no | NO CLAIM | **PASS** |

#### Proposed

| Card | Change of path from 6.3 | Verdict |
|---|---|---|
| 3, 11 (395) | none | **PASS** |
| 4 (1453) | none | **PASS** |
| 5 (1204) | none; `fission`, changed on purpose | **PASS** |
| 12 (800) | V10 still unanswered. If the style is admitted: V14 names the Constantinople throne or only the office; both give `byzantine_empire` | **BLOCKED** on a librarian, and on the `partial` question |
| 13a (1205) | none; no key, so F8′ has nothing to pass | **PASS** |
| 13b (1227) | V14 names only the Roman office → default: `later_byzantine_empire`, the one member alive | **PASS** |
| 14 (Trebizond) | V1 fails | **BLOCKED**, no polity row |

#### Probes

| Probe | Path | Output | Verdict |
|---|---|---|---|
| 1. `fatimid_caliphate` 909 | as 6.3 · V14 names only the office [flag] → default `abbasid_caliphate` | as 6.3 | **PASS**; the mode fork on the PROPOSED real-power test remains |
| 2. `cao_wei` ← `eastern_han` 220 | as 6.3; no key, F8′ idle | as 6.3 | **PASS** |
| 3. `republic_of_india` ← `british_raj` 1947 | as 6.3 | as 6.3 | **PASS** |
| 4. A third party asserting `roman_emperor` in 395–476 (hypothetical heir, `Y` = 450) | V6 no → `assertion` · V14 names the eastern or the western court → that row, validated · names only the office → two members alive → last common ancestor = `roman_empire` · V32 `prior`, gap 55 · V36 in contest with both courts' holdings | one source on every branch | **PASS** (was STOP in v1). After 476 the default is `byzantine_empire` alone |
| 5. Sharifian caliphate: `hashimite_kingdom_of_hejaz` (1916–1926), 1924 | V6 no → `assertion` · V10 a caliphal style [flag] · V14 [flag], three answers, each validated: names the Ottoman caliphate → `ottoman_empire`, gap 2; names the office abolished at Ankara → `republic_of_turkey`, whose holding ended in 1924, so no contest with the source; names only the office → default `abbasid_caliphate`, gap 666 · `continuation`/`translatio` · holding 1924–1926 | one claim on each branch | **BLOCKED** on a librarian for the wording of the 1924 act. No hole: v1 forced the third answer, v2 lets the evidence choose |
| 6. `russian_empire` ← `tsardom_russia` 1721 | V5 gate true · V6 yes · V7 no · V8 yes [flag] → `handover` · V21 whole → `continuation` · V23 `transformation` [FITTED] · V34 the tsardom's holding 1547–1721 follows: `russian_empire` holds `roman_emperor` 1721–1917 · contests continue | one claim, no keyed row; a keyed terminus later if a librarian finds the empire dropped the doctrine | **PASS** (was BLOCKED in v1) |

**Result.** Decided: 8 of 8 PASS, no value changed. Proposed: 6 PASS, 2 BLOCKED (12, 14). Probes: 5 PASS, 1 BLOCKED (Sharifian, on evidence). No FAIL.

### 7.5 Revisions to decided items under v2

The list in 6.5 stands, with three changes.

- **Item 5 is withdrawn.** R-C keeps its decided wording; v2 only makes "the last row that held it" mechanical and adds a default for an act that names the office alone. R-C's "never" list still holds for the default, which can return only line members.
- **New item 12.** 2026-11-21: a contest needs "an `affirmed` axis row with the same `title_key`" on both claims. Under F8′ a holding can exist through a followed boundary claim with no keyed row. No approved value changes.
- **Item 10 (card 7, contingent) is unchanged:** once the Muscovite claim exists, the tsardom holds through its boundary claim and warning 16 fires on card 7.

### 7.6 Questions for the owner

1. **Source of a keyed assertion (F1′).** The holder the act names, validated, with the line as the default when the act names only the office? This replaces v1's question 1.
2. **Tie rule.** When several line members are alive, is the source their last common ancestor (395–476: `roman_empire`)?
3. **Follow rule (F8′).** Does a title follow a `handover` with `continuation` with no new attestation, ending only on a recorded terminus or repudiation? Consequence to accept: `russian_empire` holds the Roman claim 1721–1917 until someone cites the act that dropped it.
4. From 6.6, unchanged: `absorption` means "the heir already existed" (3); the one-year collapse window (4); cards 3 and 11 first (5); the provisional `caliph` origin (6); drop `exclusivity` and build the two tables (7).

New librarian item: the wording of the 1924 Sharifian proclamation. No new data defect.

## 8. Independent review by Codex (2026-11-25), recorded by the main session

**Round 1, on bundle v1: not ready.** The four attacks are restated and answered in section 7.

**Round 2, on bundle v2: not ready for owner approval.**

1. **The source question (V14) is not yes/no.** "Which row does the act name" is an open-ended reading. The move-forward rule is unspecified where the named row has no unique child. The validation accepts a holder "from some year ≤ Y", so it admits sources that died long before.
2. **The last-common-ancestor tie rule is determinate but unsound.** For 395–476 it sources a claim on a row extinct since 395 while two successor governments are alive. It also misfires at an ordinary handover in year Y: parent and child are both "alive" in Y, so the ancestor wins. It needs a same-year precedence rule at least.
3. **The follow rule (F8′) keeps dead claims alive by default.** `russian_empire` would hold the Roman claim to 1917 only because nobody recorded an end. That is a presumption from absence of evidence.
4. **The judged questions are not all crisp.** V14 is multi-valued, and V17–18 ask for a date. V6 ("effective power"), V8, V21, V22, V24, V26 and V30 keep unstated judgment. Style admission and key origin are further judgments outside the count.

**Main session's reading (not a decision).** The two rounds pull in opposite directions on the same point. v1 cut a standing claim at a row boundary, which is an artifact of the data. v2 carries it forward, which is a presumption from silence. No rule choice removes both. Two inputs look irreducibly judged:
- What the heir's act names as its source.
- Whether a standing claim persists.

A reachable target: every judged input is a closed-choice question with a stated evidence threshold, and everything downstream of those inputs is computed.
