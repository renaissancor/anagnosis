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
> **Superseded 2026-11-24** by R-A/R-B/R-C (`inheritance.md` Decision log) and the redraft section at the end of this file.
It mirrors card 3: `handover`, fission/partition, 395. It cannot be settled apart from card 3 (break A).

### 12. `carolingian_from_byzantine` (800)
Charlemagne's coronation: `assertion`, mechanism `translatio`, `exclusive`, `title_key` `roman_emperor`. Under the declared-source rule the source is `byzantine_empire`, because the `carolingian_empire` row ends in 843 and Byzantium ends in 1204. That gives `contested_with_source`, which is historically right.
Note: the papal argument in 800 was that the throne was vacant, because a woman (Irene) held it. That is the heir's own premise, so it goes in the note; it does not change the source.
**Data issue:** the `carolingian_empire` row starts in 486 and is labelled "Frankish Kingdom / Carolingian Empire". Under the split rule, the imperial coronation of 800 is a candidate ideology split (curator / `polity.md` question, not a claim question).

### 13. `epirus_from_byzantine` (1205, and 1227)
> **Superseded 2026-11-24** by R-A/R-B/R-C (`inheritance.md` Decision log) and the redraft section at the end of this file.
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

Card 12's stated reason should be "`byzantine_empire` is the latest row bearing the Roman identity before 800". The heir's own end year plays no part. *(Superseded 2026-11-24: R-C replaces the latest-row tie-break.)*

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

---

## Card 9, full draft (2026-11-23) — PROPOSED

Drafted by `succession-curator` at the owner's request ("work it out"). **Nothing here is decided.** Each step gives the rule, the fact it needs, and the answer, so it can be judged on the logic alone. The claim today is `csvs/inheritance_claim.csv:8`, with axis rows `csvs/inheritance_axis.csv:20-23`.

**The story in four lines.** Around 1075–81 Suleiman ibn Qutalmish, a Seljuk prince who had once competed for the Seljuk throne, took Nicaea and western Anatolia **from Byzantium**. About 1077 he set up a sultanate there; that is the `seljuk_rum` row. The Great Seljuk sultan Malik-Shah recognised it as his vassal (1084, snapshot), while Rum was also nominally a Byzantine vassal. In 1086 Malik-Shah's brother Tutush fought Suleiman in Syria, and Suleiman died in the battle.

**Evidence used**

| Source | What it says | Used for |
|---|---|---|
| Snapshot *Sultanate of Rum* (oldid 1382953767) | "established over conquered Byzantine territories"; "Between 1075 and 1081, he gained control of the Byzantine cities of Nicaea and briefly also Nicomedia"; the sultanate was "nominally still a Byzantine vassal state"; "officially recognized as a vassal state by the Seljuk ruler Malikshah in 1084", and in 1085 Suleiman acted on Alexios I's commission at Antioch; Suleiman was "a former contender for the throne"; "Kilij Arslan II is the first known Seljuk ruler who is known to have used the title of sultan" | steps 1, 2, 5 |
| Snapshot *Seljuk Empire* (revid 1382180485) | Tutush fought Suleiman, "who had started to carve out an independent state in Anatolia" | step 1 |
| Live *Suleiman ibn Qutalmish* (passed in by the main session) | ruled "as Seljuk Sultan of Rûm from 1077" (Peacock 2013); Malik-Shah recognised him, undated; the caliph al-Qa'im sent a firman and a khalat | steps 2, 5 |
| Snapshot *Abbasid Caliphate*, list of caliphs | al-Qa'im reigned 1031–1075; al-Muqtadi 1075–1094 | step 5 |
| Snapshots *Ghaznavid Empire* (1380963126), *Ancient Carthage* (1379894614), *Aghlabid dynasty* (1381923337), *Ilkhanate* (1380586139) | quoted in step 4 | step 4 |
| `csvs/polity_territory.csv` | `seljuk_empire` has no `anatolia` row; `byzantine_empire` holds `anatolia` 395–1204; `seljuk_rum` holds it from 1077 | step 1, as evidence only |
| `derived/polity_succession.csv` | the candidate `seljuk_empire → seljuk_rum` is `displacement`: no shared territory | evidence only, never a decision |

Correction to the first draft of card 9: "the son of a rebel against Alp Arslan" is in none of the sources opened. The snapshot says "a distant cousin of Alp Arslan and a former contender for the throne". Also, the fact check called the live article in "conflict" with the 1084 date. It does not contradict 1084; it only gives no date.

### 1. Real-power test: did effective power pass from the Great Seljuk state to Rum?

**Recommendation: no.** The Great Seljuks gave legitimacy only, and they also fought him.

The test (PROPOSED in `inheritance.md`) asks whether the source's government, territory or office-holder passed to the heir at a datable event. Here is each of the three:

- **Territory.** It came from Byzantium by force, 1075–81. The Great Seljuk state never held Anatolia: Manzikert (1071) opened the frontier, but it did not hand over a province, and the territory table agrees.
- **Government.** None of the Great Seljuk government moved to Nicaea. Suleiman was a rival from the same house, not a governor appointed by the sultan, as far as the sources show.
- **Office-holder.** Malik-Shah's 1084 act recognised a vassal: nominal suzerainty over a state that already existed. Under the "not a claim" list, suzerainty or investiture by a sovereign that goes on existing transfers nothing. Rum was nominally a Byzantine vassal at the same time, and Tutush fought Suleiman in 1086.

**What would reverse this:** evidence that Suleiman conquered Nicaea under a command held from Malik-Shah. The snapshot's "Seljuk commander" is ambiguous on this point. With that evidence the land would have been won through the source's agent, and step 4 would then allow `secession`. This is the open librarian question from the second reading, and nothing opened answers it.

### 2. Mode and transfer year

**Mode: `assertion`.** Mode question 1 answers no (step 1), so the mode is `assertion`; questions 2 and 3 are not reached.

**Is there a claim at all?** Card 10 set the bar: if nothing passed, a claim exists only when a datable assertion exists. Rum asserted two things.

- **Membership of the Seljuk house.** `polity_dynasty` already records it (`seljuk` on both rows, lines 219-220). A claim resting on the house alone would encode only the dynasty, which is not a claim and would give the fact a second home.
- **The title sultan**, the Great Seljuks' own title, taken up in a new state. This is "a name or symbol taken up", the standard `assertion` case. It is what the claim rests on.

The difference from card 10 is that card 10's assertion (Osman's drum and standard) is a legend. Here, that Rum's rulers were Seljuk sultans is not in doubt; only the date of the first documented use is.

**Transfer year: 1077, with a disputed note.**
- The rule takes the year of the earliest documented assertion.
- The sources disagree. The live article (Peacock 2013) has him ruling "as Seljuk Sultan of Rûm from 1077". The snapshot says Kilij Arslan II (reigned 1156–1192) is the first known Rum ruler to use the title.
- Editorial policy §1 and §4 (conventional date, plus a note, rather than an empty cell) give 1077, which is also the heir row's start year.
- Proposed note text: `disputed — the Sultanate of Rum article (snapshot) names Kilij Arslan II (r. 1156–1192) as the first known Rum ruler to use the title sultan`.
- A librarian should look for the earliest dated coin, inscription or chancery document with the title. If it is Kilij Arslan II's, the year moves to that date.

**Mechanism: `translatio`, provisionally.**
- Check 6 rules out `conquest` for an assertion.
- `revival` needs an extinguished source, and the Great Seljuks lasted until 1194.
- `title_transfer` names a transfer that did not happen.
- `transformation` describes change inside one polity.
- That leaves `translatio`, a title taken up by declaration, which is what every approved assertion uses (`hre_from_byzantine`, `mamluk_from_abbasid`, `russia_from_byzantine`).
- **Caveat:** this would be the first `shared` translatio. If the owner reads `translatio` as "claims the source's single office", the vocabulary has no value for this case, and the mechanism stays open. There is still no rule for choosing a mechanism; `inheritance.md`, Open column questions, says so.

**Computed, for reference:** the source ends in 1194, after 1077, so the status is `ongoing` and the gap is 0. The claim is `shared` (step 3), so no contest is computed, and none with the source.

### 3. `shared` or `exclusive`?

**Recommendation: `shared`, with no `title_key`.** The rule asks whether the asserted title admits one holder by its own terms.
- "Sultan of Rum" carries a territorial qualifier: by its own wording, a sultan of one land beside others.
- No source opened shows Rum claiming the Great Seljuk sultan's supreme office.
- The precedent is `russia_from_byzantine`: "Tsar" alone is not a single-holder office, so its `title` row takes no key.
- That two sultans coexisted does not decide the answer (rule of 2026-11-21: rivals do not change exclusivity); it is only consistent with it.

If a librarian finds that a later Rum sultan, for example after the Great Seljuks ended in 1194, claimed the supreme sultanate, that is a second assertion between the same heir and source. The uniqueness key would block it (break B).

### 4. Topology and mechanism: is `secession` right when the land came from a third party?

**Recommendation: no. Proposed rule (PROPOSED, rule level):**

- **R1.** Topology `secession` and mechanism `secession` require that the source held the heir's founding land up to the transfer, either itself or through forces acting under its command. This mirrors the patron's-forces clause of mode question 2 (2026-11-22): who commanded the force decides whose the land was.
- **R2.** When the heir won its founding land from a third party on its own account, nothing of the source's body split off. Any claim on the source is then an `assertion`, and an assertion takes topology `continuation`: it continues an identity, not a body. All three approved assertions already have this shape.
- **R3.** The land question is judged on the founding event. `polity_territory` is evidence, not the test, because its macro-zones are coarse. For example, `ghaznavid_empire` holds `khorasan` from 977 (`csvs/polity_territory.csv:170`), years before it took Khorasan.

This rule touches two open items, which is why it goes to the owner and is not settled here: `inheritance.md`, Open column questions ("no rule says which value to choose"), and `graph.md` Q4 (which term owns `continuation`).

**Check against structurally identical cases in `polity.csv`.** These cases test the rule only; no claim is proposed for them.

| Case | Where the founding land came from | Won under the source's command? | R1–R2 give | Source text |
|---|---|---|---|---|
| `seljuk_rum` ← `seljuk_empire`, 1077 | Byzantium | No evidence of it; a former contender for the throne | no secession; an assertion of the title, topology `continuation` | quoted above |
| `ghaznavid_empire` ← `samanid_empire`, 962/977 | the Lawik rulers of Ghazna, a third party | No: Alp Tigin's bid for the Samanid throne was rejected and he fled "following a failed coup attempt" | no secession; ruling "as a Samanid authority" is nominal suzerainty, which is not a claim; no Ghaznavid assertion of Samanid inheritance in the sources, so **no claim** at this event | *Ghaznavid Empire*: Alp Tigin "conquered the city from the local Lawik rulers in 962" and "became the ruler of the city as a Samanid authority" |
| `carthage` ← `tyre`, −814 | Libyans, a third party | No: settled "by merchants from Tyre"; in the foundation story Elissa flees her brother the king | no secession; any tribute is not a claim; the foundation story is a legend, as in card 10, so **no claim** unless a datable assertion is found | *Ancient Carthage*, lead and "Foundation legends" |
| Contrast: `aghlabid_dynasty` ← `abbasid_caliphate`, 800 | the source's own province | Yes: "appointed by the Abbasid caliph in 800 to rule this province" | `secession` is allowed | *Aghlabid dynasty* |
| Contrast: `ilkhanate` ← `mongol_empire`, 1256 | won from third parties, but by the source's campaign | Yes: Hulegu was "tasked with conquering the Abbasid Caliphate" by Möngke | the source held it, so `secession` or `fission` is allowed | *Ilkhanate* |

Two tests show that the rule gives the same answer everywhere:

- Ghaznavid and Rum have the same structure: a failed contender for the throne wins land from a third party and is then recognised nominally. R1–R2 give both the same answer, no secession. The difference that remains, the Seljuk house and its title, is the same difference that gives Rum a claim and the Ghaznavids none.
- The Aghlabids were also "nominally vassals" of their source, yet the rule gives them the opposite answer. The one variable that differs is whose land it was, and that is the variable the rule tests.

**Card 9 under R1–R2:** topology `continuation`, mechanism as in step 2. This carries out the second reading's fix C.

### 5. Is Malik-Shah's recognition a recognition row?

**Recommendation: yes, if the claim stands.**
- Proposed row: `seljuk_rum_from_seljuk,seljuk_empire,polity,partial,1084`, with the note `Malik-Shah recognised Rum as a vassal state (Sultanate of Rum snapshot); the live Suleiman article gives the recognition undated`.
- It is a documented act by a historical actor about the heir's standing, and it is not a rival's own claim, so the rule of 2026-11-21 permits it.
- The degree is `partial` because he recognised a vassal, not an independent sultan.
- The year 1084 rests on the snapshot. The live article gives no date, which is an absence, not a contradiction.

Not written:
- **The caliph's firman.** The live article names al-Qa'im, but the snapshot's caliph list ends his reign in 1075, two years before the heir row begins. The act is misattributed, or it predates the sultanate and so does not concern this claim. A librarian question; no row.
- **Tutush's war in 1086.** A battle over Syria is not a documented act about the title. In any case the recognition key allows only one row per observer per claim (open column question).
- **Rum's nominal Byzantine vassalage.** It concerns Rum's standing toward Byzantium, not its Seljuk inheritance.

### 6. The same-id axis rows

**Recommendation: delete both (`csvs/inheritance_axis.csv:20-21`).** Both are computable axes with an `affirmed` stance and the same id on both sides:
- `dynasty`: `seljuk` on lines 219-220 of `csvs/polity_dynasty.csv`.
- `ruling_ethnicity`: `turkic_cluster` on both polity rows.

The axis-row rule writes such a row only when the heir explicitly grounded its claim on that axis, and no source opened shows a Rum document grounding the title on descent or on Turkic identity. The overlap is computed. "Cadet branch of the Seljuk house" is a fact about the house, and it already has its home in `polity_dynasty`. If a librarian shows that Rum explicitly grounded its title on Seljuk descent, the `dynasty` row returns as an explicit grounding, as with Russia and Orthodoxy.

Keep line 23 (`title`, `affirmed`, strength 3, no `title_key`).

Line 22 (`administrative_apparatus`) is outside this brief, but it is flagged: a non-computable axis needs a deliberate act, and "Persianate chancery practice carried into Anatolia" describes a drift. The owner may want it dropped unless a source is found.

### The card in one table (PROPOSED)

| field | now | proposed |
|---|---|---|
| transfer_year | — | 1077, with the disputed note (step 2) |
| transfer_mode | `organic` | `assertion` |
| topology / mechanism | `secession` / `secession` | `continuation` / `translatio` (step 4, R1–R2; caveat in step 2) |
| exclusivity | `shared` | `shared`, no `title_key` |
| axis rows | dynasty, ruling_ethnicity, administrative_apparatus, title | title only; administrative_apparatus flagged |
| recognition | none | `seljuk_empire`, `partial`, 1084 |
| provenance | `wp:Sultanate_of_Rum` | unchanged; the live article is not a registered source, so no `fact_source` row |

**If the owner answers "no claim" instead** (as in card 10): delete the claim and its four axis rows. `seljuk_rum`'s start boundary then carries a check-12 warning, and the 1084 recognition has no claim to attach to. Rule R1–R2 is still needed for future cases.

**Librarian questions (`source-wikipedia` or a monograph librarian):** the earliest dated Rum use of the title sultan; whether Suleiman's Anatolian command was held from Malik-Shah; which caliph sent the firman, and when.

**The owner's question:** a branch of a ruling house wins new land from a third party, and the house's own state recognises it only as a vassal. Is the branch taking up the house's title an inheritance claim on that state (`assertion`, 1077)? Or is the house link only a dynasty tag, so that, as in card 10, there is no claim?

**Not adopted, 2026-11-24.** The owner answered "yes" to the question above, so there is no claim `seljuk_rum_from_seljuk`. No power passed, because the land was Byzantine. No assertion is datable, because Kilij Arslan II is the first known Rum ruler to use the title sultan, so "from 1077" is retrospective. "Sultan of Rum" is a territorial title that does not point at the Great Seljuk polity, and `polity_dynasty` carries the house link. Steps 2, 3, 5 and 6 above are therefore moot, and the 1084 recognition is not recorded. Rule R1–R2 stays PROPOSED. Codex objected that founding-land provenance alone is too absolute for exile or delegated-conquest continuations (Mughal ← Timurid, Córdoba ← Umayyad, Ayyubid ← Zengid), and that it should be one factor alongside political continuity and the source's survival. Recorded in `inheritance.md`, step 6 and the Decision log.

---

## Cards 4, 5, 11–14, drafts (2026-11-24) — PROPOSED

Drafted by `succession-curator` at the main session's request. **Nothing here is decided.**

Rules applied:
- How to judge a claim, in `inheritance.md`.
- The real-power test. It is still PROPOSED; the owner applied it in cards 6, 9 and 10.
- No datable act, no claim.
- A territorial or generic title is not a claim on the source.
- A title that dies is an `axis_terminus` row, which stops contests on that `title_key`; it is not a claim end.
- The declared-source rule, with `later_byzantine_empire` for anything after 1204.

Each fact is marked:
- **[S]**: in the local snapshot (`sources/wikipedia/2026-10-31/articles.jsonl`).
- **[FC]**: in the fact-check tables above.
- **[flag]**: in neither. A librarian must confirm it before the owner relies on it.

No web fetch was made. Snapshot articles opened: *Byzantine Empire* (revid 1382611872), *Western Roman Empire* (1382787028), *Latin Empire* (1382912684), *Despotate of Epirus* (1376047537), *Ottoman Empire* (1382868502), *Francia* (1380790876). The snapshot has no article on the Empire of Trebizond, Charlemagne or Mehmed II.

| Card | Recommendation |
|---|---|
| 4 `ottoman_from_byzantine` | 1453, `seizure`, `absorption`/`conquest`, `exclusive`, `roman_emperor` on `title`; confirm |
| 5 `latin_from_byzantine` | 1204, `seizure`, `absorption`/`conquest`, **`exclusive`**, `roman_emperor` on `title`; the `title` note rewritten |
| 11 `western_roman_from_roman` | 395, `handover`, `fission`/`partition`, **`shared`**, no `title_key` |
| 12 `carolingian_from_byzantine` | 800, `assertion`, `continuation`/`translatio`, `exclusive`, `roman_emperor` on `title`; one `partial` recognition row (812) |
| 13 `epirus_from_later_byzantine` | 1227 (parked), `assertion`, `continuation`/`translatio`, `exclusive`, `roman_emperor`; `axis_terminus` 1242; **no claim at 1205** |
| 14 Trebizond | blocked: no polity row. If one is built: 1204, `seizure`, `secession`/`secession`, `exclusive`, `roman_emperor`; `axis_terminus` 1282 |

### Card 4. `ottoman_from_byzantine` (1453)

**Recommendation:**
- Transfer year 1453, `seizure`.
- Source `later_byzantine_empire` (done).
- Topology `absorption`, mechanism `conquest`, both unchanged; check 6 passes.
- `exclusive`, with `title_key` `roman_emperor` on the `title` row (approved 2026-11-22).
- The `name_symbols` row stays.
- Computed: the source ends in 1453, so the status is `prior` and the gap is 0.

**Why:**
- **Real-power test.** The source governed Constantinople itself until the city fell on 29 May 1453 [S: *Byzantine Empire*, *Ottoman Empire*]. That fall is the datable event. It was armed force against the source's government, so mode question 2 gives `seizure`.
- **Tribute changes nothing.** If Byzantium paid tribute to the Ottomans before 1453 [flag], that is tribute to a sovereign that goes on existing, which is not a claim, and the source still held its own seat. This is what separates card 4 from card 10: there the vassal (Rum) did not govern the heir's land; here the source governed its own capital.
- **`exclusive`.** Kayser-i Rum ("Caesar of Rome") admits one holder by its own terms.

**Computed consequences, for reference:**
- In contest on `roman_emperor` with `russia_from_byzantine`, from 1547 to the end of `tsardom_russia` in 1721.
- In contest with `hre_from_byzantine` to 1806.
- No `axis_terminus` row is proposed for the Ottoman title. No datable act is known that ended the Kayser-i Rum style, so the claim keeps counting in contests until 1922.

**Owner question:** a source pays tribute to the heir but still governs its own capital, until the heir's army takes the capital. Does power pass when the capital is taken (1453), and not when the tribute began?

**Facts not in the snapshot or the fact checks:**
- [flag] Mehmed II's use of the style Kayser-i Rum, and its date. The `title` row's note rests on it, and the snapshot does not mention it.
- [flag] Byzantium's tributary status before 1453, and since when. This is needed only to put dates on the question above; the recommendation does not depend on it.

### Card 5. `latin_from_byzantine` (1204)

**Correction to card 5 above.** The wording "deliberately avoided *Imperator Romanorum*" is unsupported and is withdrawn. The snapshot attests *Romanorum* in Baldwin's own title [S, FC]:

- "The full title Baldwin actually used was dei gratia fidelissimus in Christo imperator a Deo coronatus Romanorum moderator et semper augustus", "a near perfect replication" of Alexios IV's style.
- Baldwin's letters to Innocent III give *imperator Constantinopolitanus*, "possibly altered by Papal scribes as the Pope recognized the Holy Roman Emperor as the imperator Romanorum".
- On his seals, "Rom." leaves it open whether *Romaniae* or *Romanorum* is meant; "It is probably more likely that he meant Romanorum".
- Under Henry, *Romaniae*, *Romanorum* and *Constantinopolitani* are all attested, "possibly intended for different recipients".
- No motive for the *Romania* style is given [FC].

So the old question, whether one key should cover two styles, falls away: the heir used the single-holder style itself.

**Recommendation:**
- Transfer year 1204, `seizure` (decided).
- Source `byzantine_empire`, which ends in 1204, so the status is `prior` and the gap is 0.
- `absorption`/`conquest` unchanged; check 6 passes.
- **`exclusive`**, changed from `shared`.
- `title_key` `roman_emperor` on the `title` row only. The `political_legitimacy` row is `transformed`, and a contest needs an `affirmed` row, so it takes no key.
- Existing strengths stay.
- The `title` note, now "Emperor of Romania claimed by Baldwin of Flanders", becomes: `Baldwin I crowned 16 May 1204 in Hagia Sophia; styled imperator a Deo coronatus Romanorum moderator et semper augustus; Romaniae and Constantinopolitanus also attested (wp:Latin_Empire snapshot oldid 1382912684)`.

**Why:**
- **Real-power test.** The crusaders took the seat by force in April 1204. Baldwin was elected on 9 May and crowned on 16 May 1204 [S]. All of this falls in one year.
- **`exclusive`.** The style replicates the Byzantine emperor's, so it admits one holder by its own terms. Holding the city was "a key legitimizing factor that set the Latin Emperors apart from Byzantine claimants in Nicaea, Trebizond and Thessalonica" [S]: the same single throne.
- **The territorial-title principle does not decide this card.** That principle decides whether an assertion points at the source, and this claim exists by seizure. It could affect only exclusivity, and the single-holder style is attested.

**Computed consequences:** in contest on `roman_emperor` with:
- `later_byzantine_from_byzantine`, 1204–1261;
- `hre_from_byzantine`, 1204–1261;
- card 13, 1227–1242;
- card 14 if it is built, 1204–1261.

The Latin–HRE contest from the second reading is real and is accepted knowingly. The snapshot says the Latin Empire's founding created "five simultaneously existing polities claiming to be the Roman Empire" [S].

**Not proposed:** a `partial` recognition row from the papacy for letters addressed to *imperator Constantinopolitanus*. The snapshot says only "possibly altered", and the set of observers is deferred. If the owner answers card 12's question yes, this becomes a candidate with the same structure, once a librarian confirms the act.

**Owner question:** the heir's chancery used three styles for different readers. One names a single office ("Emperor of the Romans"), one names a land, and one names a city. If the single-office style appears in the heir's own title at least once, is the claim exclusive even though the other two styles are also used?

**Facts not in the snapshot or the fact checks:** none that the recommendation needs. A flag on the topology: `later_byzantine_from_byzantine` records the same 1204 event as `fission`, while this card keeps the seed's `absorption`. No rule chooses a topology (Open column questions in `inheritance.md`), so the value is left unchanged and flagged, not decided.

### Card 11. `western_roman_from_roman` (395), a new claim

**Recommendation:**
- Heir `western_roman_empire`, source `roman_empire`.
- Transfer year 395, `handover`, `fission`/`partition`.
- **`shared`**, no `title_key`.
- One `title` row, `affirmed`, empty strength, with the note `Augustus of the West; Honorius already co-Augustus from 393; the office was collegial`. A `shared` claim may also have no axis rows; the row is kept to match card 3.
- Computed: the source ends in 395, so the status is `prior` and the gap is 0.
- Provenance `wp:Western_Roman_Empire`.

**Why:**
- **Real-power test.** Effective power over the West passed when Theodosius I died in 395: "the empire was divided between his two infant sons", and Honorius "inherited the throne of the West" [S]. This was the empire's own arrangement, with no army against the source's government. That gives `handover`, as in card 3.
- **`shared`.** Honorius had been "declared Augustus (and as such co-emperor with his father)" in 393. The West was governed from Mediolanum, "as it had been during previous divisions" [S]. By the empire's own arrangement the office admitted more than one holder. This is the second reading's answer to break A, and card 3 must take the same answer.
- **No false contest.** Under `shared`, no contest is computed for 395–476. Byzantium's single-holder claim comes from the separate `byzantine_empire` ← `western_roman_empire` claim of 476 (the parked default of card 3). It has a different source, so no new rule is needed.
- **No `axis_terminus` row.** The western office ended with the heir row in 476. The snapshot puts the abolition of the office at 480, after Nepos [S]; the choice between 476 and 480 was parked with card 3.

**Owner question:** two rulers hold one office jointly, by their own empire's arrangement, and each governs half. Should each one's claim count as a single-holder office (`exclusive`, so the build shows them as rivals)? Or does the office admit more than one holder (`shared`, so no contest is computed)?

**Facts not in the snapshot or the fact checks:** none needed. Minor flag: the date of Theodosius I's death (17 January 395) is not in the snapshot; only the year is used.

### Card 12. `carolingian_from_byzantine` (800), a new claim

**Recommendation:**
- Heir `carolingian_empire`, source `byzantine_empire`.
- Transfer year 800, `assertion`, `continuation`/`translatio`.
- `exclusive`, with a `title` row, `affirmed`, `title_key` `roman_emperor`, empty strength.
- One recognition row: `byzantine_empire`, `polity`, **`partial`**, year 812 [flag], with the note `Michael I recognised Charlemagne as Emperor but not as Roman Emperor; a title he reserved for himself`.
- Computed: the source runs to 1204, so the status is `ongoing`, the gap is 0, and `contested_with_source` is true.
- Provenance `wp:Western_Roman_Empire`.

**Why:**
- **Real-power test.** Nothing passed from Byzantium: no government, territory or office-holder moved, and the pope crowned Charlemagne in Rome. Mode question 1 answers no, so the mode is `assertion` (a coronation by a third party). This has the same structure as the approved `hre_from_byzantine` (962).
- **Datable act.** The papal coronation of 800 [S: *Byzantine Empire*, *Western Roman Empire*, *Francia*].
- **Source, under the declared-source rule.** The assertion names the Roman Empire. Leo III "considered the imperial throne to be vacant", and Charlemagne was crowned "as the successor of Constantine VI and as sole Roman Emperor", not of Romulus Augustulus [S]. The latest row bearing that identity before 800 is `byzantine_empire`; `western_roman_empire` ended in 476. The derived file has no `byzantine_empire` → `carolingian_empire` candidate, and a declared claim needs none (`graph.md` section 4, rule 4). *(Superseded 2026-11-24 by R-C.)*
- **`exclusive`.** "Sole Roman Emperor" [S]. The vacancy is the heir's own premise, so it goes in the note and does not change the source.
- **Recognition.** Michael I's act is a documented act by a historical actor about this claim, and it is not a rival's own claim. He granted part ("an Emperor") and withheld part ("Roman Emperor") [S], hence `partial`. The earlier opposition ("strongly opposed", "refused to recognize") is undated in the snapshot, and the key allows one row per observer per claim. So the opposition is not written; the computed contest with the source carries it.

**Not asked here:** whether the coronation of 800 splits `carolingian_empire` (486–843, "Frankish Kingdom / Carolingian Empire"). That is open `graph.md` Q1 (a new title alone) and a `polity.md` question. A claim may be acquired in mid-life, so it can sit on the current row and move if the owner later splits the row.

**Owner question:** the source later grants the heir a lesser form of the title the heir asserted: emperor, but not of the Romans. Is that a `partial` recognition row on the claim? Or should only full recognitions and outright rejections be written?

**Facts not in the snapshot or the fact checks:**
- [flag] The year 812 for Michael I's recognition. The snapshot says only "after a series of small wars in the 810s".
- [flag] Charlemagne's own chancery style. The style often cited is *imperator Romanum gubernans imperium*, which may avoid *Imperator Romanorum*. If so, check it against the territorial-or-generic-title principle. "Governing the Roman empire" still names the one Roman empire, so the recommendation would hold, but a librarian should confirm the style first.

### Card 13. `epirus_from_later_byzantine` (1227), a new claim; no claim at 1205
> **Superseded 2026-11-24** by R-A/R-B/R-C (`inheritance.md` Decision log) and the redraft section at the end of this file.

**Recommendation:**
- **One claim.**
  - Heir `despotate_of_epirus`, source **`later_byzantine_empire`**.
  - Transfer year 1227 (a default, parked), `assertion`, `continuation`/`translatio`.
  - `exclusive`, with a `title` row, `affirmed`, `title_key` `roman_emperor`, empty strength.
  - Note: `Theodore Komnenos Doukas crowned Emperor of the Romans at Thessalonica by Demetrios Chomatianos archbishop of Ohrid; disputed — coronation date unknown (1225 to April 1228); the snapshot gives 1224 and c. 1225 and 1227 and says he crowned himself`.
  - Computed: the source runs to 1453, so the status is `ongoing` and `contested_with_source` is true.
- **One `axis_terminus` row:** `despotate_of_epirus,title,1242`, with the note "the Thessalonica line gave up the imperial title". The snapshot dates the imperial period "1227–1242" [S]; the act of 1242 itself is [flag].
- **No claim at 1205.** The start boundary of `despotate_of_epirus` keeps a check-12 warning, like `ottoman_empire` and `seljuk_rum`.

**Why:**
- **1205, real-power test.** By 1205 the source's government had already fallen, in April 1204. The collapse case needs an heir "already a part of that government" that "carried on ruling its part". The snapshot says Michael first "allied with Boniface of Montferrat", then went to Epirus, "where he considered himself the Byzantine governor of the old province of Nicopolis and revolted against Boniface" [S]. That reads as a self-appointment after the fall, not an office he held when it fell. Michael never used a title of his own ("Despot" is anachronistic for him [S]), so no assertion is datable either. No datable act, no claim.
- **1227, the source.** The coronation asserts the Roman emperorship. Two rows bear that identity before 1227: `latin_empire` (1204–1261) and `later_byzantine_empire` (1204–1453). The later `end_year` gives `later_byzantine_empire`, which also matches the rule for anything after 1204. As a result, **break B disappears**: there is no second event against `byzantine_empire`, and a 1205 claim, if one were ever added, would have a different source.
- **Mode.** A third party performed the coronation (Chomatianos [FC]), and nothing passed from Nicaea, so the mode is `assertion`.
- **`exclusive`.** Emperor of the Romans. The claim is in contest with:
  - Nicaea, which is the source itself;
  - the Latins, 1227–1242;
  - the HRE;
  - Trebizond if it is built, 1227–1242.
- **A terminus, not a claim end.** The imperial title died in 1242 while the polity went on. This is the same structure as the caliphate of `republic_of_turkey` in 1924. The terminus stops contests on `roman_emperor` from 1242.
- **The date.** The act is datable to 1225–1228, and the owner treats date-only choices as unimportant. The default is 1227: the snapshot's lead date, and inside the live range. It is parked, like card 3.

**Owner question:** the old government collapses. A nobleman who held no office in a province takes it over a year later and calls himself its governor. Is he "already part of that government, carrying on ruling its part"? If yes, it is the collapse case: `handover`, with a claim at 1205. If no, there is no claim at 1205, only the later coronation.

**Facts not in the snapshot or the fact checks:**
- [flag] Whether Michael held any Byzantine office at Nicopolis or in Epirus before 1204, and from whom he took Arta. If he held one, the answer for 1205 may change.
- [flag] The act of 1242: John Komnenos Doukas giving up the imperial title for the rank of despot under John III Vatatzes. The snapshot has only the range 1227–1242.

**A dependency, not a fact question.** After Klokotnitsa (1230) the imperial title stayed with the Thessalonica branch, while Epirus "broke away" under Michael II [S], and `despotate_of_epirus` is one row for both. Whether the Empire of Thessalonica is a row of its own is `graph.md` Q1 (a title alone) together with the split rule, not this card. If it is split, the claim and the terminus move to that row.

### Card 14. Trebizond (1204): blocked, no polity row

No claim can be written until a polity row exists. This is the shape the claim would take, so the curator knows what to build.

**Provisional shape:**
- Claim `trebizond_from_byzantine`. The heir is the new row; the source is `byzantine_empire`.
- Transfer year 1204, `seizure`, `secession`/`secession`.
- `exclusive`, with a `title` row, `affirmed`, `title_key` `roman_emperor`.
- An `axis_terminus` row: `<trebizond row>,title,1282`.

**Why.** Each point rests on a [flag] fact, apart from the last.
- **The founding.** [flag] Alexios and David Komnenos took Trebizond in April 1204 with troops of Queen Tamar of Georgia, weeks before Constantinople fell.
  - If so, that was armed force against the source's government; a patron's forces count as the heir's (2026-11-22). The mode is `seizure`. The source held the land, so `secession` passes even the PROPOSED rule R1.
  - **If the city was taken after the fall,** the source no longer existed and the Komnenoi held no office there. Card 13's logic then gives no founding claim, only a later assertion against `later_byzantine_empire`.
  - This is a structural fork, not a date-only choice.
- **The title.** [flag] The Grand Komnenoi used "Emperor of the Romans" from the founding. If the style came later, it is a separate assertion against `later_byzantine_empire`, as in card 13, because axis rows carry no year.
- **The terminus.** [flag] In 1282 John II, by agreement with Michael VIII, dropped "of the Romans" for "Emperor of all the East, the Iberians and Perateia". The title died while the polity went on, so this is an `axis_terminus` row, not a claim end. The land taken in 1204 was not given back.
- **What the snapshot supports.** [S] Only that Trebizond existed:
  - one of three Byzantine successor states, ruled by the Komnenos family and among the polities "claiming to be the Roman Empire" (*Latin Empire*);
  - a vassal of Rum from 1214 (*Sultanate of Rum*), and of the Mongols after 1243 (*Ilkhanate*);
  - taken by the Ottomans in 1461 (*Byzantine Empire*).

**What the curator (`curator`, `polity.csv`) would need:**
1. **A librarian answer with a source that can be cited.** The snapshot has no Empire of Trebizond article, so `source-wikipedia` must fetch one, or another registered source must be used. The answer needs: the start and end years; the founders; whether the founding came before or after 13 April 1204; the ruling people, language, religion and government; and the Wikidata QID.
2. **A `polity.csv` row.** Proposed id `empire_of_trebizond`, 1204–1461. Likely values, matching `later_byzantine_empire`: `hellenic_cluster`, `byzantine_greek`, `eastern_orthodox`, `imperial_monarchy`. The curator confirms them against the source. The inbound foreign key from this claim earns the row (`city.md`, Scope Discipline).
3. **Its `fact_source` rows**, and optionally `polity_territory` and `polity_dynasty` rows. `anatolia` is the only nearby zone in `territory.csv`. `dynasty.csv` has no Komnenos row, so a dynasty tag needs a new dynasty row first.
4. **A boundary at 1461.** The Ottoman conquest needs a claim, an `axis_terminus` row, or a check-12 warning. That is a separate card.

**Owner question:** a ruler gives up a single-holder title by agreement with a rival and takes a different title, but keeps the land and the state that the original claim brought. Is that the title axis dying, as with Turkey's caliphate in 1924: an `axis_terminus` row, so contests stop and the claim stays? Or is it the claim itself ending, which would need the deferred claim `end_year`?

### Consistency across these cards

- **Cards 13 and 14 have the same structure.** A founding event against `byzantine_empire` is a claim only if power passed from it: the land was taken from its government, or someone already in that government carried on. A later title assertion is a separate claim against `later_byzantine_empire`. This way break B does not arise in either case.
- **Cards 5 and 12 have the same structure.** The heir uses the single-holder Roman style in its own title, and an outside power answers with a lesser style. Card 12's question decides both.
- **Cards 13 and 14 use the same terminus pattern as `turkey_from_ottoman`.** When the heir itself stops using a title, that is an `axis_terminus` row, and the claim stays.

### Fact check for cards 4, 12, 13, 14 (2026-11-24, live English Wikipedia through web-fetch)

| Card | Finding (article, oldid) | Effect on the draft |
|---|---|---|
| 14 | *Empire of Trebizond* (1384533786): the brothers "began their march on Trebizond before news of the Sack of Constantinople on 13 April 1204" reached it, and "occupied Trebizond in April 1204". The rulers "initially claimed supremacy as 'Emperor and Autocrat of the Romans'". In 1282, "as a result of a treaty with Michael", John II gave up the imperial regalia and accepted the title of despot. | The fork is answered **before**: the land was taken while `byzantine_empire` still stood, so the draft's `seizure` branch applies. The 1282 renunciation is an `axis_terminus`. The card is still blocked on a polity row. |
| 13 | *Michael I Komnenos Doukas* (1376380628): before 1204 he was governor of Mylasa and Melanoudion, in Asia Minor, with no post in Epirus. He established himself "apparently through marriage with the daughter or widow of a local magnate". *Empire of Thessalonica* (1374589209): in 1242 John was forced into "renouncing his imperial title and recognizing Nicaean authority", keeping Thessalonica as Despot. | Supports **no claim at 1205**: Michael was not part of the government there. The 1242 terminus belongs to the Thessalonica ruler, so check which polity row carries it. |
| 12 | *Charlemagne* (1386337766): the year Michael I recognised Charlemagne, and the form of that recognition, were **not verified verbatim**. A model summary only said "peace with Michael in 811". | The recognition year 812 is still unsourced. |
| 4 | *Mehmed II* (1387092044): "After the conquest of Constantinople, Mehmed claimed the title of caesar of the Roman Empire (Qayser-i Rûm)". Byzantine tribute before 1453 is not stated; only tribute from the Morea after 1446 is mentioned. | 1453 stands. The tribute premise in the owner's question is unsourced, so rephrase the question. |

---

## Cards 4, 5, 11–14, redraft under R-A/R-B/R-C (2026-11-24) — PROPOSED

Redrafted by `succession-curator` after the owner approved rules R-A, R-B and R-C ("추천대로"), now in `inheritance.md` (the mode question 3, `source_type` and `source_id`, `exclusivity`, Contests, and the Decision log). **No card here is approved.** Markers as above: [S] snapshot, [FC] fact-check tables, [flag] neither.

| Card | Claim | Year, mode | Topology / mechanism | Exclusivity, `title_key` | Recognition, terminus | What changed |
|---|---|---|---|---|---|---|
| 3 | `byzantine_from_roman` | 395, `handover` | `fission`/`partition` | `exclusive`, `roman_emperor` on `title` | `western_roman_empire` `recognized` 395 [flag: the act] | R-A: was `shared`/open. The separate 476 claim is no longer needed for a sole-emperor claim; whether it is a claim in its own right stays parked |
| 4 | `ottoman_from_byzantine` | 1453, `seizure` | `absorption`/`conquest` | `exclusive`, `roman_emperor` on `title` | none | Question dropped: tribute to a sovereign that goes on existing is not a claim (`inheritance.md`, "Is it a claim at all?"), and the source held its seat until 1453. Kayser-i Rum is now sourced [FC: *Mehmed II*, 1387092044]. Source by the mode rule, not R-C |
| 5 | `latin_from_byzantine` | 1204, `seizure` | `absorption`/`conquest` | **`exclusive`**, `roman_emperor` on `title` | none | R-A answers the old question: exclusivity is a property of the title, and Baldwin's own style names the office ("Romanorum moderator" [S]); the other styles do not undo it. No mutual recognition with Nicaea or the HRE is known, so those contests stand. Topology flag unchanged |
| 11 | `western_roman_from_roman` | 395, `handover` | `fission`/`partition` | **`exclusive`**, `roman_emperor` on `title` | `byzantine_empire` `recognized` 395 [flag: the act] | R-A: was `shared`. With the card-3 row, no contest 395–476 |
| 12 | `carolingian_from_byzantine` | 800, `assertion` | `continuation`/`translatio` | `exclusive`, `roman_emperor` on `title` | `byzantine_empire` `partial` 812 [S: *Francia*, 1380790876] | 812 now sourced. Contest with card 3 from 800, and `contested_with_source`, both stand (see below) |
| 13a | `epirus_from_byzantine` | 1205, `handover` (collapse case) | `fission`/`collapse` | `shared`, no axis rows | none | **New under R-B.** Michael I held office in the imperial government (Mylasa and Melanoudion [FC]). Gap 1, tolerated by check 7 |
| 13b | `epirus_from_later_byzantine` | 1227 (parked), `assertion` | `continuation`/`translatio` | `exclusive`, `roman_emperor` on `title` | `axis_terminus` `title` 1242 [FC: *Empire of Thessalonica*, 1374589209] | Source unchanged under R-C. Different source from 13a, so break B does not arise |
| 14 | `trebizond_from_byzantine` | 1204, `seizure` | `secession`/`secession` | `exclusive`, `roman_emperor` on `title` | `axis_terminus` `title` 1282 [FC] | **Still blocked on its polity row.** Source by the mode rule; under R-C Trebizond is never the source of another claimant |

**Card 8 under R-B.** Consistent: the test asks for any office in the collapsed government, and the Laskarid court was part of it (the patriarch John X Kamateros joined Theodore I at Nicaea [S: *Despotate of Epirus*]). [flag] Theodore I Laskaris's own office before 1204 is not in the snapshot.

**Card 12 under R-A: no suppression from 812.** (1) R-A needs recognition as co-holder of the *same* office. *Francia* gives two readings, "co-emperor, according to some" and, "according to others", "basileus (emperor) but not … emperor of the Romans" [S]; *Western Roman Empire* gives only the second, twice ("Emperor of the Franks" rather than "Roman Emperor", "a title he reserved for himself") [S]. The row is therefore `partial`, with the note `disputed — some say co-emperor`. (2) R-A needs both directions, and no Carolingian act recognising the Byzantine emperor as co-holder is in the snapshot. Either point alone leaves the contest.

**The title test behind card 4** (proposed; the owner's rulings so far fit it). Read the heir's own attested style, not etymology.
1. Does the office word name the single-holder office the key stands for (Caesar or emperor *of the Romans*; caliph)? If no, there is no key on the `title` row: Sultan of Rum.
2. If yes, does the qualifier name the polity whose one office it is (the Roman Empire), or a land or people the heir rules? A land gives no key: Tsar *of all Rus'*.
3. Separately, the `political_legitimacy` row takes the key when the heir's documented doctrine claims the office itself (Russia, Third Rome).

Kayser-i Rum, "caesar of the Roman Empire" [FC], passes 1 and 2, so the `title` row takes `roman_emperor`.

**Still open**
1. R-A timing: does a mutual-recognition pair suppress the contest over the whole overlap, or from the later of the two rows' years? (PROPOSED in `inheritance.md`.)
2. R-A scope: do the same rows also clear `contested_with_source`? (PROPOSED in `inheritance.md`.)
3. Adopt the three-step title test above as a rule?
4. Card 12, carried over: is Michael I's 812 act written as a `partial` row, or are only full recognitions and rejections written?
5. Librarian: a citable act of mutual recognition between Arcadius and Honorius in 395 (cards 3 and 11). Without one, no `recognized` rows can be written, and R-A computes a contest. The recognition key holds one row per observer per claim, so later lapses (Eastern refusals of some Western emperors, [flag]) cannot be recorded.
6. Card 13b: which row carries the 1242 terminus if the Empire of Thessalonica is split off (`graph.md` Q1). Unchanged.
