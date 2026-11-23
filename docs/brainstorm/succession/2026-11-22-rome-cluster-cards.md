# Rome cluster: claim cards for the owner (PROPOSED)

Drafted 2026-11-22 overnight for the owner's morning review. **Nothing here is decided.** Claims 1 and 2 (`hre_from_byzantine`, the Abbasid split) were approved on 2026-11-22, and card 6 on 2026-11-23, and are recorded in `docs/model/inheritance.md`, Migration status step 6. These cards cover the remaining seeds and the claims the public would ask for first. Modes marked "decided" come from the precedent table in `inheritance.md` (The mode).

Each card ends with the questions only the owner can answer. Findings that look like rule breaks are collected at the end.

---

## 3. `byzantine_from_roman` (395)

| field | now | proposed |
|---|---|---|
| transfer_year | — | 395 |
| transfer_mode | organic | `handover` (decided) |
| topology / mechanism | fission / partition | unchanged |
| exclusivity | shared | **open: see break A** |
| title_key | — | `roman_emperor` on the `title` row, if exclusive |

Question: exclusive or shared? See break A. This card cannot be settled alone, because it must agree with card 11 (`western_roman_from_roman`).

## 4. `ottoman_from_byzantine` (1453)

`seizure` (decided), source `later_byzantine_empire` (done), `title_key` `roman_emperor` on `title` (approved). Proposed transfer year 1453; the rest unchanged.
Question: confirm only. The computed contests will be with `russia_from_byzantine` from 1547 and with the Holy Roman claim.

## 5. `latin_from_byzantine` (1204)

| field | now | proposed |
|---|---|---|
| transfer_year | — | 1204 |
| transfer_mode | claimed | `seizure` (decided) |
| exclusivity | shared | **`exclusive`** |
| title_key | — | `roman_emperor` on `title` |

Why exclusive: by the 11-16 rule (restated 11-21), exclusivity is about the heir's own assertion, and the Latin emperor sat on the one imperial throne at Constantinople. The 11-16 log already names the Latin `shared` value as unruled.
Question: the Latins styled themselves *Imperator Romaniae* and deliberately avoided *Imperator Romanorum*, out of deference to the Western emperor. Should one `roman_emperor` key cover both styles, so that Latin and Nicaea are in contest from 1204 to 1261, or should a separate key be used, so that no contest is computed? Recommended: `roman_emperor`. Nicaea and the Latins fought over the same throne, and the different style was aimed at the West.

## 6. `turkey_from_ottoman` (1922)

`seizure` (decided). Proposed transfer year **1922** (the sultanate was abolished on 1 November 1922; the heir row starts in 1923, and one year before the start is tolerated).
**Break:** the claim is `exclusive`, but its `title` and `political_legitimacy` rows are both `repudiated`. Check 8 needs a `title_key` row, and a contest needs an `affirmed` one. The Republic did not assert the Ottoman office; it abolished it.
Proposed: **`shared`**, with no `title_key`. The 1920–22 Ankara and Istanbul rivalry is between the heir and the source itself, and the `seizure` mode already records it.
Question: approve changing it to `shared`?
**Superseded 2026-11-23:** the owner did not approve `shared`. Instead: `exclusive`, `title_key` `caliph`, title `affirmed`, with the 1924 abolition recorded as `axis_terminus` `republic_of_turkey,title,1924`. Recorded in `inheritance.md`, step 6 and the Decision log.

## 7. `russia_from_byzantine` (1547)

`assertion`, source `later_byzantine_empire` (done), `title_key` on `political_legitimacy` only (approved). Proposed transfer year 1547, the heir's first year. Earlier Muscovite assertions belong to the open `grand_duchy_moscow` claim. The gap is computed (94).
Question: confirm only.

## 8. `later_byzantine_from_byzantine` (1204)

`handover` under the collapse case (decided), `title_key` `roman_emperor` (approved). Proposed transfer year 1204. It has one axis row, with empty strength. By the "do not grade new ones" rule, that stays empty.
Question: confirm only. Note that this is the first real case of the collapse rule, and the step 9 pilot is meant to confirm it.

## 9. `seljuk_rum_from_seljuk` (1077)

Mode not decided. Applying the three questions:
1. Did anything pass from the Great Seljuk state at a datable event? Suleiman ibn Qutalmish took Anatolian land from Byzantium, not from the Seljuk state, and he was the son of a rebel against Alp Arslan. Nothing passed → **`assertion`**: the title "Sultan" and membership of the house.

Proposed: transfer year 1077 (the heir row's first year; a `source-*` librarian should date Suleiman's first documented use of the sultan title), `assertion`, `shared`.
**Break:** the topology is `secession` and the mechanism is `secession`, but a secession implies that the land belonged to the source. The land here was taken from a third party. Should the topology be `fission`, or should there be no topology rule for land won from outside?
Question: the mode, and whether `secession` stands.

## 10. `ottoman_from_seljuk_rum` (c. 1299–1308)

Mode not decided, and it is **not certain that this is a claim at all.**
- The investiture tradition (Sultan Alaeddin sending Osman a drum and a standard) is considered legendary. Investiture by a sovereign that goes on existing is not a claim, and a drift with no datable event is not a claim either.
- If it is a claim: Osman was a frontier bey under Rum, and Rum's centre stopped functioning about 1307/08. That fits the **collapse case** (`handover`, `fission`, mechanism `collapse`, `shared`, since many beyliks did the same), with transfer year 1308.

Question: (a) a collapse-case claim in 1308, or (b) no claim, with the boundary recorded by an `axis_terminus` row or left with a check-12 warning? This is a second test of the collapse case, on a decentralised collapse rather than Nicaea's.

---

## Claims the public will ask for first (not yet rows)

### 11. `western_roman_from_roman` (395)
It mirrors card 3: `handover`, fission/partition, 395. It cannot be settled apart from card 3 (break A).

### 12. `carolingian_from_byzantine` (800)
Charlemagne's coronation: `assertion`, mechanism `translatio`, `exclusive`, `title_key` `roman_emperor`. Under the declared-source rule the source is `byzantine_empire`, because the `carolingian_empire` row ends in 843 and Byzantium ends in 1204. That gives `contested_with_source`, which is historically right.
Note: the papal argument in 800 was that the throne was vacant, because a woman (Irene) held it. That is the heir's own premise, so it goes in the note; it does not change the source.
**Data issue:** the `carolingian_empire` row starts in 486 and is labelled "Frankish Kingdom / Carolingian Empire". Under the split rule, the imperial coronation of 800 is a candidate ideology split (curator / `polity.md` question, not a claim question).

### 13. `epirus_from_byzantine` (1205, and 1227)
Michael Komnenos Doukas carried on Byzantine rule in Epirus in 1205 (collapse case, `handover`). Theodore Komnenos Doukas was then crowned Emperor of the Romans at Thessalonica in 1227 (an `assertion` of `roman_emperor`, in contest with Nicaea and the Latins).
**Break B:** these are two events between the same heir and source, and the uniqueness key (heir, source_type, source) allows only one. On 2026-11-21 the owner deferred widening the key "until a real claim needs it". This may be that claim.

### 14. Trebizond (1204)
There is no polity row. The Grand Komnenoi claimed Emperor of the Romans until 1282. The claim needs a curator to add the polity row first.

---

## Rule breaks found while drafting

- **A. Collegial office vs `exclusive`.** From 395 to 476 there were two Augusti of one empire. Under the 11-21 rule, "Emperor of the Romans" admits one holder by its own terms, so both the East and West claims would be `exclusive` on `roman_emperor`, and the contest computation would report a **false contest** between colleagues for 395–476.
  - Options: (a) mark both `shared`, but then Byzantium after 476 loses its exclusive claim, because exclusivity is one value per claim; (b) let mutual `affirmed` recognition rows between co-holders suppress a contest (uses the existing table; a new contest clause); (c) a collegial `title_key` such as `roman_augustus_collegial` for 395–476 — this does not work, because axis rows carry no years.
  - Recommended: **(b)**. Proposed only.
- **B. One heir, one source, two events** (Epirus 1205 and 1227). This tests the deferred decision on widening the uniqueness key.
- **C. `secession` on land won from a third party** (card 9).
- **D. `exclusive` with only repudiated title rows** (card 6). Check 8 passes in form when a `title_key` sits on a repudiated row, but no contest can follow. Should check 8 require the `title_key` row to be `affirmed`?

---

## Second reading by `succession-curator` (provisional, not decided)

Added the same night. A second author's provisional recommendations, from the rules in `inheritance.md` and `polity.md`. Where they disagree with the cards above, both readings stand for the owner.

| Card | Provisional recommendation | Disagrees with the first draft? |
|---|---|---|
| 3 | `shared`, no `title_key`: Augustus was collegial by the empire's own arrangement, so the existing rule already answers. For a sole-emperor claim from 476, add a separate `byzantine_empire` ← `western_roman_empire` claim (476/477, `handover`: regalia sent to Zeno; `exclusive`; `roman_emperor`) — a different source, so no key clash | yes: it solves break A without a new rule |
| 4 | confirm | no |
| 5 | `exclusive`, `roman_emperor`; the key names the throne, not the style. It also computes a Latin–HRE contest for 1204–1261 — accept that knowingly | no, adds a consequence |
| 6 | do not change it to `shared` yet: Ankara deposed Mehmed VI as caliph and elected Abdulmejid II (1922–24), so the caliph office was `transformed` before 1924. That may be the real renounced claim that the deferred `end_year` waits for | **yes** |
| 7 | confirm | no |
| 8 | confirm as a pilot; check that `polity.md` clause 3 ("destroyed … constituted") and the collapse case ("already a part … carried on") say the same thing | no, adds a check |
| 9 | not settleable yet: was Suleiman's Anatolian command held from Malik-Shah? Also, the `ruling_ethnicity` and `dynasty` rows have the same id on both sides and fail the axis-row rule unless the claim was grounded on them | adds a finding |
| 10 | not the collapse case: Osman's lands were his from 1299, and a frontier bey under nominal suzerainty is not "part of that government". No claim for 1299–1308; maybe a later `assertion` dated to the earliest telling of the investiture legend. Rum's 1307 end still needs a claim or an `axis_terminus` row | **yes** |

**Smallest fixes for breaks A–D (proposed by `succession-curator`):**
- **A:** no rule change. A collegial office is `shared` under the existing test (see card 3). Disagrees with option (b) above.
- **B:** add the transfer year to the uniqueness key. This depends on `graph.md` Q1: if proclaiming a title creates a polity, the 1227 Thessalonica empire is its own row, and B disappears.
- **C:** settle the fact in card 9 first. If it is an `assertion`, rule that `assertion` claims take topology `continuation`, as every approved assertion already does.
- **D:** check 8 requires the `title_key` row to be `affirmed` or `transformed`.

**Facts flagged for a librarian:**
- Latin titulature and the motive for *Romaniae* (card 5).
- Abdulmejid II, 1922–24 (card 6).
- The date of the regalia embassy to Zeno (card 3).
- Suleiman and Malik-Shah (card 9).
- The earliest telling of the Osman investiture (card 10).
- The Thessalonica coronation, 1225–27 (card 13).

Card 12's stated reason should be "`byzantine_empire` is the latest row bearing the Roman identity before 800". The heir's own end year plays no part.

**Data defects noticed (not fixed):**
- ~~`csvs/axis_terminus.csv:2`: `ottoman_empire,title,1924` postdates the end of `ottoman_empire` (1922).~~ Resolved 2026-11-23: the row moved to `republic_of_turkey`.
- The same-id `ruling_ethnicity` and `dynasty` axis rows on the two Seljuk claims.

---

## Fact check, 2026-11-23 (source-wikipedia, local snapshot 2026-10-31)

The snapshot has no separate article for Abdulmejid II, Osman I or the Empire of Thessalonica. Oldids are cited because `FETCHED.json` is missing.

| Card | Finding | Verdict on the card |
|---|---|---|
| 3 | *Western Roman Empire* (oldid 1382787028): the regalia were in Constantinople "since the deposition of Romulus Augustulus in 476" and returned to Ravenna in 497. No date is given for an embassy. Odoacer first recognised Nepos, and Zeno insisted on it. The divided office ended in 480, after Nepos died. | Partly supported. **The single-emperor claim may date to 480, not 476.** |
| 5 | *Latin Empire* (oldid 1382912684): Baldwin's title includes "Romanorum moderator". Under Henry, Romaniae, Romanorum and Constantinopolitani are all attested. No motive is given for using *Romania*. | Contradicted: the "deliberately avoided Romanorum" wording is unsupported. |
| 6 | *Ottoman Empire* (oldid 1382868502): only the abolition of 3 March 1924 is stated. Who elected Abdulmejid II, and whether he was caliph without being sultan, is not covered. | Unsettled. |
| 9 | *Sultanate of Rum* (oldid 1382953767): it seceded in 1077. Suleiman was a former contender for the throne. Malikshah recognised it as a vassal in 1084. No date is given for his first use of "sultan". | Unsettled. The 1084 recognition is a candidate datable act. |
| 10 | *Ottoman Empire*: the drum-and-standard investiture is not mentioned. The article says only "lack of sources". | Unsettled. |
| 13 | *Despotate of Epirus* (oldid 1376047537): he crowned himself; the article gives 1224, c. 1225 and 1227 in different places. Chomatenos is not named. | Contradicted or unsettled. |

### Second check, 2026-11-23 (live English Wikipedia articles, read through web-fetch)

| Card | Finding | Verdict |
|---|---|---|
| 6 | *Abdülmecid II*, "Tenure as caliph": "on 19 November 1922, Abdülmecid was elected caliph by the Grand National Assembly at Ankara" (cites Britannica). The sultanate was abolished on 1 November 1922. He took the title "Halîfe-i Müslimîn" rather than "Emîrü'l-Mü'minîn" (cites TDV). | Supports **transformed** (a caliphate with no sultan, created by Ankara) over rejection. |
| 9 | *Suleiman ibn Qutalmish*: he ruled "as Seljuk Sultan of Rûm from 1077" (Peacock 2013). Malik-Shah recognised him (undated), and the caliph al-Qa'im sent a firman and a khalat. No date is given for his first use of "sultan". No 1084 recognition is mentioned. "No single record of him minting coins and delivering a khutbah" is uncited. | Unsettled. It conflicts with the *Sultanate of Rum* article on 1084. |
| 10 | *Osman I*, "Conquest of Karacahisar": the article lists the gifts (banner, mehter drum, tuğ) as if they were fact. The lead says "Not a single written source survives from Osman's reign" and that the history was recorded only from the 15th century. | Supports treating the investiture as an unverified tradition. |
| 13 | *Theodore Komnenos Doukas*: "the date of his actual coronation is unknown". Proposals range from 1225 to April 1228. Chomatianos, the archbishop of Ohrid, performed the coronation (Fine 1994; Varzos 1984), after Mesopotamites refused. | Supports Chomatianos, against the snapshot's "crowned himself". The date stays open, 1225–1228. |

**Card 3, owner, 2026-11-23:** the 476/480 choice was judged unimportant. Parked; the working default is 476 (`handover`, the regalia sent to Zeno), with Nepos in the note. This default belongs to the separate `byzantine_empire` ← `western_roman_empire` claim from the second-reading row 3, not to `byzantine_from_roman` (395). Whether `western_roman_empire` should end in 480 is left as a curator question. Not a decision.

(The snapshot has *Kingdom of Odoacer*, revid 1371192077, but it does not mention the regalia.)
