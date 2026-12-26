# Step 9 pilot: Russian chain (1547, 1721, 1917/1922, 1991) — PARTLY DECIDED

**Decided 2026-12-12**, in a question dialog on section 9:

1. **New title.** "No, it stays one polity. If the ruler, government and right to rule stay the same, it is one row." The three Russian rows are to merge, but not before the owner has seen the merge plan.
2. **1917–1922.** Two rows are to be added: Russian Republic (1917) and Russian SFSR (1917–1922). The three claims that follow are **not** approved and go to the owner one at a time.
3. **Same event.** "A state counts if it took land the source still controlled when it ended, with no other state in between."
4. **1991.** The claim is approved as drafted and written as `russian_federation_from_soviet_union`.

**Decided later on 2026-12-12**, in a second question dialog. Decision log entries for all three were written in `inheritance.md` on 2026-12-26, with the break-away test, and `roc_from_qing` was changed to `fission` the same day. The merge and the Third Rome change were applied on 2026-12-26 (commits `d61d063` and `761022a`); see the progress note under To apply. The options chosen, as worded:

5. **Merge plan: "Merge as planned".** One row replaces `grand_duchy_moscow`, `tsardom_russia` and `russian_empire`: id `russian_empire`, 1283–1917, name shown "Russia (Moscow, Tsardom, Empire)". "The titles of 1547 and 1721 are kept in the row's note and on the history panels. A table of dated names can come with the Chinese pilot." Links to the two retired ids stop working. The validator check that compares start years, not landholding years, is fixed as part of it; its limit is not raised. The owner was shown Ivan's "new dimension of power" (1547) and the succession decree of 1722 first.
6. **Third Rome: "Keep, disputed, to 1917".** "Peter I set the idea aside, but no act renouncing it was found. The Ottoman claim also runs to its end because it was never formally dropped, so both get the same treatment. No schema change."
7. **A state that broke away shortly before the end: "Yes, within a year".** "Counts if it left during the same collapse, within a year of the end. The 1912 claim, Republic of China from the Qing, changes from continuation to fission. 1991 stays fission."

The transfer year of `russia_from_byzantine` stays 1547 as approved. The owner was told it would not move to 1497 (section 11.5, question 3); that was the supervisor's view and not a decision. It became a decision on 2026-12-26 (decision 12 below).

**Decided 2026-12-26**, as relayed to `succession-curator` by the main session. Recorded in `inheritance.md` (rules under the mode, Topology and Time; Decision log, 2026-12-26):

8. **Mode, March 1917.** Claim A is `seizure`. `handover` applies only when the seat was not already taken by force (rule of 2026-12-06), and the garrison mutiny took it before the abdication. The Republic's short life is not a criterion.
9. **"No other state in between".** The same-event limit also applies to the break-away test. German-held Poland (1916) does not count, so claim A's topology is `continuation`.
10. **Break-away timing.** A state that left before the heir existed left the source, so it counts; one that left after the heir existed left the heir, so it does not. Mongolia 1911 counts (`roc_from_qing` stays `fission`); the Baltics count (1991 stays `fission`); Finland (December 1917), Ukraine and Transcaucasia (1918) left after the Bolshevik government existed, so claim B is `continuation`. Re-check in section 12.5: no written claim changes.
11. **Fusion.** When two or more existing states enter one new heir by the same event, the topology is `fusion`; founders without rows count. It is step 4 of the general rule, before the one-heir `continuation`. Claim C is `fusion`.
12. **Transfer year of an assertion.** The year the heir first formally claimed the title or legitimacy. Symbols, marriages and seals are axis acts. `russia_from_byzantine` stays 1547 by rule and the 1497 seal is a `name_symbols` act; an axis act inside the heir row but before the transfer year is allowed and described in the note.

Also confirmed by the owner on 2026-12-26 (`TODO.md` 149): the merged `russian_empire` keeps ethnicity `russian`, under the "most specific historically relevant level" rule (`docs/model/polity.md:104`, `docs/model/ethnicity.md:32`). This settles the ethnicity value that step 3 below says was not put to the owner.

### To apply

Progress 2026-12-26 (`succession-curator`): steps 1–4 are applied. Step 1 (`build-owner`): commits `d91f7c7` and `784253c`. Step 3 (`curator`): commit `d61d063` merged the rows into `russian_empire` (1283–1917). Step 2 is complete: besides the break-away test, the Decision log entries, the recheck (section 12.4) and `roc_from_qing` as `fission`, `russia_from_byzantine` now takes heir `russian_empire` and keeps 1547, `assertion`, `exclusive` and the key `roman_emperor` on `political_legitimacy`. That row's note marks the dispute and says the claim runs to 1917 (decision 6). The `title`, `political_legitimacy` and `name_symbols` notes now name the acts from section 11. The claim covers no boundary now. It has no recognition rows. Step 4: `make:all` and `validate` were run with the claim change. An audit by someone other than the authors is still owed for both commits.

Remaining:
- ~~Step 5: `curator` rows for the Russian Republic and the Russian SFSR, then claims A–C (section 12), one at a time.~~ Done 2026-12-26; see the progress note below.
- ~~A rule silence: the 1497 seal falls inside the heir row but before the 1547 transfer year.~~ Closed 2026-12-26 (decision 12): allowed, and described in the note.
- ~~Owner question, transfer year: 1497 or 1547?~~ Closed 2026-12-26 (decision 12): 1547 by rule.
- Still open: the 1589 charter's issuer is not stated. Whether a churchman's act speaks for the heir is still open (section 7, item 4).
- (d) `translatio` is weakened: section 11.1 says the doctrine is contrasted with translatio imperii. The mechanism has no rule, so the value is unchanged.
- TODO #60, #74 and #86 and `docs/model/polity.md` :310 are listed in step 3. They are not checked here.

1. **build-owner:** `start_inversions` in `scripts/validate.js` compares whole-row start years, while the generator orders territory pairs by tenure. In a scratch merge it rose from 24 to 36. Compare tenure with tenure, show that a reversed edge is still caught, then reset the baseline. Add `grand_duchy_moscow`, `tsardom_russia` and `principality_of_moscow` → `russian_empire` to the synonym maps in `scripts/dedup_and_link.js` and `scripts/normalize_labels.js` (model: commit `ac64f59`). Do not run those scripts.
2. **succession-curator:** `russia_from_byzantine` takes heir `russian_empire` and notes from section 11, with the dispute in the key row's note. `roc_from_qing` becomes `fission`, citing Outer Mongolia's declaration of 1 December 1911 (*Mongolian Revolution of 1911*, oldid 1366270452, read by a librarian on 2026-12-26; done). Add the break-away test beside the same-event test and one Decision log entry per decision. Recheck the other claims against it (1922, 1947, 395 above all) and return any that would change.
3. **curator:** line numbers as of commit `14d0c08`.
   - `csvs/polity.csv`: drop :226 and :281; :307 starts in 1283, with the new name, a note holding the 1547 and 1721 titles, and one value each for government (`absolute_monarchy` on two of the three rows) and ethnicity (`russian` on two of the three). Neither value was put to the owner.
   - `csvs/polity_territory.csv`: join :183, :184 and :186 (`kievan_rus`) into 1283–1917.
   - `csvs/fact_source.csv` :143, :183, :200: three Wikidata links on one id fail the duplicate check; `source.md` rule 2 keeps the item that shares the row's start, Q170770, and names Q186096 and Q34266 in the note.
   - `panels/europe/russia.json` :225, :262, :272, :282: repoint the ids and keep the labels.
   - `docs/migration/merge_map.md` section 3, `docs/model/polity.md` section 4 and :310; TODO #60, #74 and #86.
   - Unchanged: the 1774 recognition row, the figures, and Romanov 1613–1917, which now fits. Wikidata and the panel say Moscow began in 1263, not 1283.
4. **Then** `make:all`, `validate`, a fresh audit and a commit.
5. **curator:** rows for the Russian Republic (1917) and the Russian SFSR (1917–1922), then **succession-curator** writes the three claims under decisions 8–11. The Bolshevik question is settled by timing (decision 10), not by the "state in between" clause.

Progress 2026-12-26 (`succession-curator`), step 5: claims A–C are written in `csvs/inheritance_claim.csv` as the decided drafts of section 12 say, on the `curator`'s rows `russian_republic` (1917–1917) and `russian_sfsr` (1917–1922): `russian_republic_from_russian_empire` (1917, `seizure`, `continuation`, `transformation`, `shared`, one `political_legitimacy` `repudiated` row for the proclamation of 14 September 1917), `russian_sfsr_from_russian_republic` (1917, `seizure`, `continuation`, `transformation`, `shared`, no axis rows) and `soviet_union_from_russian_sfsr` (1922, `handover`, `fusion`, `unification`, `shared`, no axis rows). Check 12 fell from 957 to 951: the six boundaries are the Empire's end, the Republic's start and end, the Russian SFSR's start and end, and the Soviet Union's start. No new source was opened. An audit by someone other than the author is owed.

Remaining after step 5:
- E5 (librarian): the early Soviet decrees on courts, church and state, and debts, and whether the Russian SFSR declared itself the only lawful government of Russia. Until they are cited, claim B has no axis rows and stays `shared`.
- The Baltic month (librarian): the Baltic exit is put at September 1991 without a citation; the timing branch needs it against the Russian Federation's start in December 1991.
- The Republic's religion (librarian, then `curator`): `russian_republic` has no religion, so claim B's draft `state_religion` `repudiated` row cannot be judged.

Owner questions, open and not decided (rule gaps found in the audit of commit `efa2d41`):
- (a) Mechanism has no rule. Claims A and B take `transformation` by following `roc_from_qing` and `turkey_from_ottoman`; claim C's `unification` has no precedent among the written claims.
- (b) When no sole-government act by the heir is cited, does the claim default to `shared`? Claims A–C are `shared` on that basis. The exclusivity question asks what the heir asserts, and says nothing about an assertion that is not yet cited.

**Other pairs that may be the same case** (to check; none decided): `silla`/`unified_silla` 668 and `croatian_principality`/`croatian_kingdom` 925 look strongest; `dominion_of_canada`/`canada` 1982, `norman_county_of_apulia`/`norman_kingdom_of_sicily` 1130 and `hungarian_grand_principality`/`kingdom_of_hungary` 1000 are medium; Yuan 1368 and Zhou -770 involve a lost or moved seat; Sardinia–Italy 1861, Great Britain–United Kingdom 1801 and Austria–Hungary 1867 look weaker.

**Still open:** the librarian items for claims B and C listed in the progress note of 2026-12-26 below; the three claims of 1917–1922 are written. Sections 1–10 are the first pass as drafted; section 11 holds the live evidence and corrects them. The rules live in `docs/model/inheritance.md`.

Drafted 2026-12-12 by `succession-curator`, first pass. Rules are those of `docs/model/inheritance.md` and `docs/model/polity.md` after commit `df99689`.

Who says what:

- **Decided**: in a decision log or contract, with its date or place.
- **Derived**: my application of a decided rule. Not an owner decision.
- **View**: my opinion.

Evidence:

- [S] local Wikipedia snapshot (2026-10-31): *Grand Principality of Moscow* 1381864278, *Tsardom of Russia* 1382762635, *Russian Empire* 1381936808, *Soviet Union* 1382296969, *Transcaucasian Democratic Federative Republic* 1372379518, *Turkestan Autonomous Soviet Socialist Republic* 1342799457, *Second Polish Republic* 1381563273, *Golden Horde* 1382950081.
- [R] live pages read by a librarian on 2026-12-03 and already stored in `docs/brainstorm/succession/2026-12-03-collapse-ab-experiment.md` (case 7).
- [flag] not supported by the snapshot; from my general knowledge or unknown. Needs a librarian.

The snapshot has no article on the Russian Federation, the Russian SFSR, the Provisional Government, Ivan IV or the Third Rome.

## Result

| Link | Claim? | Key values, if it is one |
|---|---|---|
| `tsardom_russia` ← `later_byzantine_empire`, 1547 (exists) | yes, stands | 12 fields match, 1 mismatch (`name_symbols`), 1 uncited (`political_legitimacy`, which holds the key), 1 silent (mechanism) |
| Moscow → Tsardom, 1547 | **not decided by the rules**; depends on owner question 1 | if the rows stay: `handover`, `continuation`, `shared` |
| Tsardom → Empire, 1721 | **same question**, and weaker than 1547 | if the rows stay: `handover`, `continuation`, `shared` |
| Empire → Soviet Union, 1917/1922 | **not as one claim**: no year passes both checks 5 and 7 | needs two missing rows, giving three claims: `seizure` 1917, `seizure` 1917, `handover` 1922 |
| Soviet Union → Federation, 1991 | yes | `handover`, `fission`, `dissolution`, `shared`; one `diplomatic_personality` row once its act is cited |

This table is the first pass. Only the 1991 claim has been approved and written.

## 1. `russia_from_byzantine` (1547), re-check

Limit: the contract quotes the approved values, so the derivation was not blind.

| Field | Result | Rule and evidence |
|---|---|---|
| Is it a claim | match | Datable event: Ivan IV was crowned tsar on 16 January 1547 [S] |
| Source | match | Declared source, decided 2026-11-24 |
| Transfer year 1547 | match | Earlier assertions belong to the Moscow row (decided 2026-11-21) |
| Mode `assertion` | match | Question 1: Byzantium ended in 1453, so nothing passed |
| Topology `continuation` | match | General rule, step 1 |
| Mechanism `translatio` | silent | Check 6 allows it; no rule selects it |
| `exclusive` | match | The doctrine makes the tsar "the only legitimate Orthodox ruler" [S]. It depends on the uncited row below |
| Status and gap | match | `prior`, 94 |
| Contests | match | Ottoman and Holy Roman claims, both to 1721 |
| Boundary | match | Covers the `tsardom_russia` start |
| `title` `affirmed`, no key | match | Act: the coronation, "modeled after those of the Byzantine emperors" [S]. The written note gives an etymology, not the act |
| `political_legitimacy` `affirmed`, `roman_emperor` | **uncited** | See below |
| `state_religion` `affirmed` | match | The contract's own example of an explicitly grounded axis |
| `name_symbols` `affirmed` | **mismatch** | See below |
| Strengths | match | Existing numbers stay |

**`political_legitimacy`.** The note names the Third Rome doctrine. The snapshot's only dated statement of it is by Philotheus of Pskov, a hegumen, in 1510 [S]. That is 37 years before this heir begins, outside the one year allowed (decided 2026-12-12), and it is a churchman's text rather than the heir's act. An act inside the row's life is needed (E1). If none exists, the key and `exclusive` have no support.

**`name_symbols`.** The note says the eagle was adopted from the Palaiologoi. The snapshot puts that adoption at the Moscow court after the 1472 marriage [S], so the act belongs to `grand_duchy_moscow`. A later act by the Tsardom could replace it: a tsar's standard of 1693–1700 carried the eagle [S], but that shows use, not a taking-up from Byzantium. If the rows merge (question 1), the row is correct as it stands.

**TODO #86, where the key sits.** The place follows the owner's approvals of 2026-11-22 and 2026-11-24: "Tsar" alone is not a single-holder office. The evidence agrees, since the Mongol khan was also called tsar [S]. Two limits:

- The rule of 2026-12-06 that puts a key on `title` covers sole-government claims only, so it does not move this one.
- No rule says whether the Third Rome claims the same office as `roman_emperor`. The snapshot says the title put Ivan "on a par with the Byzantine emperor" [S], which is equality, not necessarily the same office. The approved key stands.

**TODO #86, the contest ending in 1721.** Correct as computed: a claim is active to the heir's `end_year`. Whether it should end there depends on question 1. One row would carry it to 1917 (Ottoman contest to 1917, Holy Roman to 1806). Nothing in the snapshot shows an emperor after 1721 asserting the Roman claim, or dropping it (E4).

**TODO #74, assertions before 1547.** The snapshot offers four, none yet a dated act by the ruler that names Byzantium:

| Year | Act | Limit |
|---|---|---|
| from 1472 | Byzantine terms, rituals, titles and emblems adopted after the marriage to Sophia Palaiologina [S] | no single dated act |
| 1462–1505 | Ivan III used "tsar" in letters and called himself autocrat [S] | known by reign only; a style, not a stated inheritance |
| 1492 | Metropolitan Zosimus was the first to call Moscow an imperial city [S] | a churchman |
| 1510 | Philotheus: Moscow as the Third Rome [S] | a churchman; TODO #74 dates his letters to about 1523–24, so the sources disagree |

**Derived:** no claim can be written yet. If the rows stay separate, it would be a second claim, `grand_duchy_moscow` ← `later_byzantine_empire`. If they merge, the key (heir, source) allows only one claim, and `russia_from_byzantine` takes the earliest documented year instead of 1547.

## 2. Moscow → Tsardom (1547)

**Is it a claim? The rules do not decide.** It is a claim only if the two rows are two polities.

| Split clause | Test | Evidence |
|---|---|---|
| 1. Who rules and by what right | unclear | For a split: the coronation "formally" established the Tsardom, and "autocrat" came to mean unlimited rule under Ivan IV [S]. Against: the same man had reigned since 1533, kept the style "tsar and grand prince of all Russia", and Ivan III had already ruled "a unified monarchy" and used both "tsar" and "autocrat" [S] |
| 2. Fission, fusion, conquest | no | None in 1547 |
| 3. Seat lost | no | No |

So the case turns on whether a new title alone creates a polity. `graph.md` Q1 lists that as open, for a pilot on the Chinese chain. I return it as question 1.

The `government` ids differ (`principality`, `absolute_monarchy`). That is a label filled in the 2026-12-03 cleanup, not evidence of a clause 1 change. `grand_duchy_moscow` also has no panel cell, figure or dynasty row (`docs/model/polity.md:310`), so it is thin under admission step 4.

**View:** same state, new title. Not two polities.

**If the owner keeps two rows**, the claim derives as:

| Field | Value | Rule |
|---|---|---|
| Source, year | `grand_duchy_moscow`, 1547 | Passed from it, in that year |
| Mode | `handover` | Question 1 yes, question 2 no force, question 3 |
| Topology | `continuation` | Source ended, one new heir |
| Mechanism | `transformation` | No rule; follows `roc_from_qing` |
| Exclusivity, key | `shared`, none | "Tsar" is not a single-holder office (2026-11-22) |
| `title` | `transformed` | Act: coronation, 16 January 1547 [S] |

## 3. Tsardom → Empire (1721)

**Is it a claim? The same open question, with less support for a split.**

- Clause 1: on 2 November 1721 (New Style) the Senate and Synod gave the reigning tsar the title "Imperator of all Russia" [S]. He changed it "to secure Russia's position in the European states system" [S]. The ruler did not change, and no change in the right to rule is described. `polity.md` does list "monarchy" and "empire" as different forms, which could be read as support for a split.
- Clauses 2 and 3: no.
- For a split: the articles treat 1721 as the start of "imperial" Russia and call the Tsardom "the first phase of Tsarist Russia" [S]. A phase is closer to a period than to a polity, and periods are not polities (decided 2026-10-31). The reforms (Senate 1711, colleges 1717) came before the title [S] and are policy.
- Both rows carry the same `government` id.

**View:** one polity. The rows should not be separate.

**If the owner keeps two rows:** source `tsardom_russia`, 1721, `handover`, `continuation`, `transformation`, `shared`, no key, and one `title` row `transformed` citing the 1721 act. The Roman key would still stop in 1721.

## 4. Empire → Soviet Union (1917/1922)

**The split is decided**: `polity.md` clause 1 names "Romanov Empire to USSR". **A single claim is not possible**, for two separate reasons.

1. **Years.** Check 5 needs 1921 or later (the heir starts in 1922). Check 7 needs 1918 or earlier for a `seizure` or `handover` (the source ended in 1917). No year passes both.
2. **Source.** What is taken by force comes from the polity it passed from (decided 2026-11-16). In October the Bolsheviks "seized power from the Provisional Government", and the Russian SFSR and other republics were merged into the Union in 1922 [S]. The Empire held nothing by then.

An `assertion` would pass the checks, but no declaration by the Soviet Union that it inherits the Empire is in the snapshot, and the Bolsheviks are generally said to have rejected it [flag].

**Wider tolerance is the wrong fix.** Check 7 would have to allow a gap of 4 or 5. It is failing because two governments are missing.

**Rows found between 1917 and 1922:** `transcaucasian_democratic_federative_republic` (1918), `turkestan_assr` (1918–1924) and `second_polish_republic` (1918–1939). None is a government of Russia. Two Russian governments are already panel ids without rows:

- `russian_republic`: one cell in `panels/east_asia/manchuria.json`, and a stub. `docs/migration/merge_map.md:117` lists it as a different entity from `russian_empire`, in the list that `polity.md` says not to merge.
- `russian_soviet_federative_socialist_republic`: one cell in `panels/europe/russia.json`.

**Derived:** both can be tested for admission under `polity.md` 2.2. Each had a named government, recorded dates, land and a panel reference. A `curator` would write them.

**The three claims, if both rows are added:**

| Field | Empire → Republic | Republic → Russian SFSR | Russian SFSR → Soviet Union |
|---|---|---|---|
| Year | 1917 (March) | 1917 (November) | 1922 |
| Mode | `seizure`, contested | `seizure` | `handover` |
| Topology | `continuation`, under question 3 (a) | `fission`, under question 3 (a) | `fusion`; case by case |
| Mechanism (no rule) | `transformation` | `transformation` | `unification` |
| Exclusivity | `shared` until a sole-government act is cited | same | `shared` |
| Checks 5 and 7 | pass, gap 0 | pass, gap 0 | pass, gap 0 |

**Mode of March 1917.**

- For `seizure`: mutinous troops held Petrograd, the Duma committee ordered the ministers' arrest, and commissars took over the ministries before the abdication [R 7.8, 7.10, 7.16]. The contract also gives "Russia 1917" as its `seizure` example (decided 2026-12-06), without saying which revolution.
- For `handover`: Nicholas abdicated on the advice of generals and politicians, and named Michael, who asked citizens to obey the Provisional Government [S; R 7.12, 7.13]. But the contract keeps `handover` for an abdication where the seat was not taken.
- All six graders in the 2026-12-03 trial answered `seizure`. The trial's designer had expected `handover`.

**Axis rows.** These show why the Russian SFSR row matters: the acts are its own, and they fall too early for the Soviet Union, whose window opens in 1921.

| Claim | Row | Act |
|---|---|---|
| Republic | `political_legitimacy` `repudiated` | Republic proclaimed 14 September 1917 [S] |
| Russian SFSR | `political_legitimacy` `repudiated` | Power seized in the name of the soviets [S] |
| Russian SFSR | `state_religion` `repudiated` | 1918 decree establishing a secular state [S]; depends on the religion given to the Republic's row |
| Russian SFSR | `legal_tradition`, `diplomatic_personality` `repudiated` | Decrees on courts and debts [flag] (E5) |
| Soviet Union | none yet | No act found |

**1922 could be read another way.** Clause 2 has an absorption branch: if one side of a fusion clearly keeps its seat, legitimacy and continuity claim, that side continues as one row. On that reading the Russian SFSR and the Soviet Union are one row from 1917.

- For: Moscow stayed the capital, and the snapshot speaks of "the Russian SFSR and its subordinate republics" [S].
- Against: four founding republics signed the treaty, and the Russian SFSR lived on as a member of the Union [S].

This would be a split-rule decision, not a stretched date, but it moves a conventional start year. See question 2.

## 5. Soviet Union → Russian Federation (1991)

**Is it a claim? Yes (derived).** The Union formally dissolved on 26 December 1991 and the Russian SFSR was reconstituted as the Russian Federation, its "successor state" [S]. The rows differ under clause 1: party-state to republic. (That change had begun inside the Union, which got a president independent of the party in 1990 [S].)

Limit: TODO #76 D3 is open. If clause 2's secession branch came first and Russia were held to keep the seat and the continuity claim, the two rows would be one polity. The snapshot leans against that: Russia, Ukraine and Belarus all "secede", and "all fifteen republics became independent states" [S].

| Field | Value | Rule and evidence |
|---|---|---|
| Source, year | `soviet_union`, 1991 | Passed from it, in that year [S] |
| Mode | `handover` | No armed force against the Union's government is described; the August coup was by hardliners and failed [S]. Gorbachev recognised the dissolution [S] |
| Topology | `fission` | Source ended with fifteen new states [S]. The rule counts heirs whose claims are not written |
| Mechanism | `dissolution` | No rule selects it |
| Exclusivity, key | `shared`, none | See the UN seat below |
| Boundaries | covers the Soviet end and the Federation start | Check 12 |
| Recognition | none yet | Acts by the UN or other states [flag] (E8) |

**Other new states.** None of the other fourteen has a row in `polity.csv`. Many are panel ids (`ukraine`, `republic_of_kazakhstan`, `republic_of_estonia` and others), so rows could be tested later. The topology does not wait for them.

**The mode and the rule of 2026-12-03.** That rule says an office-holder who breaks with a still-functioning centre gets a claim only by `seizure` or `assertion`. Read literally, the December 1991 agreement between three republics' leaders [flag] could fall under it, yet there was no force, and something did pass. **Derived:** question 3 names "agreement" and "negotiated independence", and the Union's own president accepted the outcome, so `handover`. This is the weakest step here (E9).

**The UN seat.** The snapshot says only that the Soviet Union was a permanent member of the Security Council. That Russia took over the seat by a letter of December 1991, backed by the other republics, is [flag] (E8). If cited:

- It is a `diplomatic_personality` row, `affirmed`: an act by the heir about something from this source.
- The exclusivity test asks about "the title or legitimacy the heir asserts". A UN membership is neither, so `shared` follows from the wording. But the seat has one holder, and the rule does not mention that case (TODO #76 D4; question 4).

**Other axis rows:** none for ethnicity, language or religion, whose ids are the same. A new name alone gives no `name_symbols` row (decided 2026-12-06). `political_legitimacy` `repudiated` needs an act, such as the ban on the Communist Party [flag].

## 6. Check 12

The check only warns. Today the five rows have nine boundaries, and one is covered (Tsardom start, by `russia_from_byzantine`).

| Outcome | Effect |
|---|---|
| Rows stay as they are, "no claim" at 1547 and 1721 | Three warnings stay for good: Moscow end, Tsardom end, Empire start |
| Moscow, Tsardom and Empire become one row | Those boundaries disappear. `russia_from_byzantine` becomes a mid-life claim and covers nothing. The 1283 start stays uncovered |
| Rows stay and both claims are written | All of them are covered |
| Two rows added for 1917–1922, three claims | 1917 and 1922 covered, with no change of tolerance |
| 1991 claim written | Soviet end and Federation start covered |

An `axis_terminus` for the imperial `title` in 1917 would cover the Empire's end and records a real ending [S]. It would not cover the Soviet start, so it does not replace the missing rows.

## 7. Rule silences

1. **A new title or state name alone** (`graph.md` Q1). Question 1.
2. **"The same event"** for counting heirs (TODO #113). Question 3.
3. **A UN seat or other external standing** with one holder (TODO #76 D4). Question 4.
4. **Who speaks for the heir.** The rules say "the heir declared" and "a documented act by the heir", but not whether a churchman counts. This affects the key row of `russia_from_byzantine` and TODO #74. View: no, unless the ruler took it up. E1 may make the question unnecessary.
5. **Precedence of clauses 1 and 2** in 1991 (TODO #76 D3). Approving the 1991 claim would settle this case, not the rule.
6. **The no-earlier-break rule against "agreement"** in mode question 3 (1991).
7. **`fusion`** has no topology rule, and three of the four founders of 1922 have no rows.
8. **Sole government.** The test would make every government's claim `exclusive` (TODO #76 A1). I wrote `shared` where no act claiming sole government is cited.
9. **`transformed`** has no stated act requirement (noted in the Ottoman pilot).
10. **Mechanism** has no general rule. No value names a revolution.

**Schema limit.** If Moscow, Tsardom and Empire become one row and the Roman claim lapsed after 1721, nothing can record it precisely: `axis_terminus` would end the whole `political_legitimacy` axis, not the key (TODO #109).

## 8. Evidence questions for the librarians

| # | Question | Likely articles |
|---|---|---|
| E1 | Is there a dated act by a tsar or his government, 1546–1721, that claims succession to Rome or Byzantium? Check the 1547 coronation text, the patriarch of Constantinople's confirmation of about 1561, and the 1589 charter founding the Moscow patriarchate. Who issued each, and in what words? | *Moscow, third Rome*; *Ivan the Terrible*; *Coronation of the Russian monarch*; *Tsar*; *Job of Moscow*; *Jeremias II of Constantinople* |
| E2 | What is the earliest dated act by a Moscow ruler that takes up a Byzantine title or symbol? The first seal with the double-headed eagle; the first dated use of "tsar" by Ivan III; the 1498 coronation of his grandson. Is Philotheus's letter of 1510 or of 1523–24? | *Ivan III of Russia*; *Sophia Palaiologina*; *Coat of arms of Russia*; *Philotheus of Pskov*; *Dmitry Ivanovich* |
| E3 | Did anything besides the title change in 1547, or in 1721: the government, the law of succession, the stated ground of rule? Did the 1721 proclamation refer to Rome or Byzantium? | *Emperor of all the Russias*; *Peter the Great*; *Government reform of Peter the Great*; *Treaty of Nystad*; Peter's succession law of 1722 |
| E4 | After 1721, did any emperor assert the Roman or Third Rome claim, or drop it? Include Catherine II's Greek Plan | *Moscow, third Rome*; *Greek Plan*; *Catherine the Great* |
| E5 | Date and wording of the early Soviet decrees on courts, church and state, and debts. Did the Russian SFSR declare itself the only lawful government of Russia? Was the Winter Palace taken by armed force? | *October Revolution*; *Russian Soviet Federative Socialist Republic*; *Decree on Separation of Church from State and School from Church*; *Soviet Constitution of 1918*; *Russian Republic* |
| E6 | In December 1922, did the Russian SFSR's government become the Union's government, or was a new one formed beside it? Who signed? | *Treaty on the Creation of the Union of Soviet Socialist Republics*; *Council of People's Commissars*; *Government of the Soviet Union* |
| E7 | For Finland, Ukraine, Transcaucasia and Poland, 1917–1918: which government did each declare independence from, on what date, and who controlled its land that day? | *Finnish Declaration of Independence*; *Ukrainian People's Republic*; *Regency Kingdom of Poland*; *Transcaucasian Commissariat* |
| E8 | Text and date of Russia's December 1991 letter to the UN, the statement by the other republics, and any dated acceptance or objection by the UN or a state. "Continuing" or "successor"? | *Russia and the United Nations*; *Succession, continuity and legacy of the Soviet Union*; *Alma-Ata Protocol* |
| E9 | How did the Union's own organs end: what did its president and Supreme Soviet do on 25–26 December 1991, and was force used against them? When was the Communist Party banned in Russia? | *Dissolution of the Soviet Union*; *Belovezha Accords*; *Declaration No. 142-N*; *Communist Party of the Soviet Union* |

## 9. Owner questions (all four answered 2026-12-12; see the top)

1. **Does a new title or state name alone make a new polity? (changes a rule)**
   - (a) No. If the ruler, the government and the ground of rule stay the same, it stays one row. Moscow, Tsardom and Empire would become one row, with no claim at 1547 or 1721.
   - (b) Yes, when the new title is formally proclaimed. The rows stay and both claims are written.
   - (c) Decide Russia only, and keep the general rule for the Chinese pilot.
   - **Recommended: (a), with the merge waiting on E3.** The split rule already says a change of ruler, dynasty or policy never splits a polity, and a title is less than any of those. It reaches beyond Russia: it would settle `graph.md` Q1, and at least three other pairs look alike in the data and would need checking (`croatian_principality` 925, `hungarian_grand_principality` 1000, `norman_county_of_apulia` 1130). The cost is that textbooks name the three Russian periods separately.

2. **How should 1917–1922 be filled? (changes three claims)**
   - (a) Add two rows, the Russian Republic (1917) and the Russian SFSR (1917–1922), and draft three claims.
   - (b) Add only the Russian SFSR. Its source would then be the Empire, although power was taken from the Provisional Government.
   - (c) Treat 1922 as absorption: one row, `soviet_union`, from 1917, plus the Republic's row.
   - (d) Add nothing and leave the gap as a warning.
   - **Recommended: (a).** It needs no new tolerance, each claim names the government that really lost power, and the decrees of 1917–1918 get the right heir. (c) is the closest rival; E6 could change my view.

3. **Which new states come from "the same event"? (changes a rule; TODO #113)**
   - (a) A state counts if it took land that the source itself controlled when it ended, and took it directly, with no other state in between. It need not have a row.
   - (b) Every new state on the source's former land within a year counts.
   - (c) Keep asking case by case.
   - **Recommended: (a).** It matches the answers you have already given: the Western Empire counts in 395, and Iraq does not in 1921, because the Ottomans had already lost it. For 1917, Transcaucasia broke away after the October Revolution, so it counts against the Republic and not the Empire. Poland does not count, since Germany and Austria held it [S], and neither does the Turkestan ASSR, which was part of the Russian SFSR [S]. Under (b) March 1917 would become `fission` too.

4. **How is a continued UN seat recorded? (changes a rule; TODO #76 D4)**
   - (a) As a `diplomatic_personality` row without a key. The claim stays `shared`.
   - (b) Allow a `title_key` on `diplomatic_personality`, so the claim can be `exclusive` and contests on a seat are computed. This changes check 9.
   - **Recommended: (a) for now.** No other claimant to the Soviet seat has a row, so no contest would be computed either way. China's seat in 1971 is the case that would justify (b).

## 10. Defects noticed, not touched

- `csvs/polity.csv:307`: `russian_empire` has ruling ethnicity `east_slavic`, while the rows before and after it have `russian`. The candidate file therefore marks 1721 as `replacement`.
- `csvs/polity_dynasty.csv:206`: `romanov` is on `russian_empire` from 1613, before that row begins in 1721. `tsardom_russia` and `grand_duchy_moscow` have no dynasty row. (Already noted in the 2026-11-25 procedure document, not in `TODO.md`.)
- `panels/europe/russia.json`: the Moscow cell uses `principality_of_moscow`, which has no row, so `grand_duchy_moscow` has no panel reference.
- `csvs/polity_territory.csv`: no row holds `kievan_rus`, the Russian heartland zone, between 1917 and 1922. Same cause as question 2.
- `csvs/inheritance_axis.csv:23-24,26`: the `title` note names no act, the `political_legitimacy` note no dated act, and the `name_symbols` note an act of the Moscow row.

## 11. Second pass: live evidence (2026-12-12)

[L] marks live English Wikipedia pages retrieved 2026-12-12: *Moscow, Third Rome* 1388683761, *Ivan the Terrible* 1389842166, *Ivan III of Russia* 1365168901, *Coat of arms of Russia* 1390485303, *Emperor of Russia* 1390731017, *Peter the Great* 1385516640, *Greek Project* 1386477697, *Patriarch Job of Moscow* 1383772814, *Tsar* 1380051736, *October Revolution* 1390077302, *Russian Republic* 1389870027, *Russian Soviet Federative Socialist Republic* 1390670548, *Treaty on the Creation of the Union of Soviet Socialist Republics* 1388785617, *Finnish Declaration of Independence* 1386015609, *Dissolution of the Soviet Union* 1391081961, *Belovezha Accords* 1390322038, *Russia and the United Nations* 1382411184, *Succession, continuity, and legacy of the Soviet Union* 1371059683.

Everything in this section is derived or my view. None of it is an owner decision.

### 11.1 `russia_from_byzantine`, once the rows merge

| Field | First pass | With the evidence and one merged row |
|---|---|---|
| `name_symbols` | mismatch | **match.** Ivan III's act falls inside the merged row's life. His seal of 1497 is "the oldest known example of Muscovite state usage" of the eagle. Another page says his seal is documented from 1472, in a passage tagged as needing a citation [L] |
| `political_legitimacy`, the stance | uncited | **match.** The 1589 charter founding the Moscow patriarchate "officially incorporated the phrase, describing the Tsardom of Russia as the Third Rome" [L]. An act may come any time after the transfer. Limit: the pages do not say who issued the charter |
| `political_legitimacy`, the key `roman_emperor` | not decided by rule | **in doubt**; see below |
| Transfer year 1547 | match | **reopened.** The heir's earliest assertion is now earlier than 1547; see below |
| `title` | match | match; the 1547 coronation used Byzantine rites and anointing [L] |
| Boundary | covers 1547 | covers nothing; a mid-life claim |

**Until the merge**, the eagle row stays a mismatch, and the 1589 charter already supports the legitimacy row.

**The key.** Was the claim to the office "Emperor of the Romans", or only to be the last Orthodox ruler?

- Against the key: the doctrine was "primarily ecclesiological rather than political", "an eschatological warning rather than an imperial claim", and official court language preferred "New Jerusalem" [L]. This also weakens mechanism `translatio`: the same page contrasts the doctrine with translatio imperii.
- For the key: Ivan III was called "imperator" in a 1493 treaty with Denmark and presented himself as the Orthodox emperor. The coronation rite was designed to link Russia's rulers to the "Second Rome". The eagle is said to mark a "direct claim to the Roman imperial heritage", in the passage tagged for citation [L].
- In between: in 1547 the title claimed powers "equivalent and parallel" to those of the Byzantine emperor and the khan [L].

`exclusive` and every Russian contest depend on this key.

**TODO #86: where the contest ends.** The merged row would carry it to 1917 by default. The evidence points to 1721:

- Peter "sidelined" the Third Rome idea. He took the Latin title, based his right to it on a letter of 1514 from Maximilian I, and **refused the title "Emperor of the East"** [L].
- "In the manner of the Roman Senate" describes how the Senate and Synod granted the title. It does not name Byzantium as a source.
- The Greek Plan of the 1780s would have restored a separate Byzantine state under Catherine's grandson. It is not a claim that Russia held the title.
- Against 1721: the pages report no act renouncing the claim, and say the coronation rite, last used in 1896, rested on it [L].

The tools for an end in 1721 are poor. `axis_terminus` would end the whole legitimacy axis (TODO #109). Claim `end_year` was deferred until "a real abandoned or renounced claim" needs it, and this may be that case.

**TODO #74: merged into this claim.** With one row there can be one claim on this source, dated to the earliest documented assertion:

| Year | Act | Whose |
|---|---|---|
| about 1480, or from 1484 | "imperator" in Latin letters; "tsar" to lesser European powers [L] | Ivan III; a style that does not name Byzantium |
| 1492 | "the new Tsar Constantine of the new city of Constantine, Moscow" [L] | Metropolitan Zosimus |
| **1497** | double-headed eagle on the state seal [L] | Ivan III; the first dated act that takes up something Byzantine |
| 1510, or about 1523–24 | Philotheus's letters; [S] and [L] disagree | a monk |
| 1547 | crowned tsar with Byzantine rites [L] | Ivan IV |
| 1589 | charter naming Russia the Third Rome [L] | official; issuer not stated |

View: 1497, because it is the ruler's own dated act. 1547 is the conservative choice, the first formal claim to the title.

**Recognition, possible rows.** In 1514 Maximilian I's letter called the Moscow ruler "Kayser", and a synodal decree of Constantinople recognised the title in 1561 [L]. Neither says it recognises a succession to Rome, so I propose no row.

### 11.2 For the merge plan

The decided rule merges rows only if "the ruler, government and right to rule stay the same". Two facts must be shown to the owner with the plan:

- **1547:** the new title gave Ivan "a new dimension of power", as a ruler appointed by God [L].
- **1722:** a decree of 16 February let the monarch name any heir, ending the old custom of descent [L]. It came after the title, and changed who succeeds, not the ground of the monarchy.

View: neither blocks the merge.

### 11.3 1917–1922, for the claims still to come

- **October 1917 is `seizure`**: the Winter Palace, the government's seat, was captured by armed force [L].
- **Row dates, for the curator.** The *Russian Republic* page covers 14 September 1917 to January 1918 and calls the name erroneous for March to September 1917. The decided row is 1917 only. If it is meant to hold the Provisional Government from March, the note should say so.
- **1922.** "Most of the governing positions of the RSFSR's supreme organs were automatically transferred to those of the USSR" [L]. That supports the rival reading, absorption. The owner has chosen two rows; the third claim's card should show this.
- **The same-event test for October 1917 is not settled.** Finland declared independence on 6 December 1917 and Transcaucasia in April 1918, after the Bolshevik government existed. Whether that government counts as a "state in between" decides `fission` or `continuation`. My answer in section 9 question 3 assumed it does not.

### 11.4 1991

- `handover` is better supported: Gorbachev transferred his powers to Yeltsin, and the upper chamber of the Union's own Supreme Soviet dissolved the Union [L]. Some Russian deputies disputed the legality of the Belovezha ratification.
- **Correction to section 5:** under the decided same-event test the three Baltic states probably do not count, since they had left before the Union ended. `fission` holds without them.
- **Successor or continuator.** The letter says the membership "is being continued". The *Dissolution* page calls Russia the successor state. The *Succession* page calls it the continuator, and quotes a jurist and the Russian justice ministry saying the Union never ended as a subject of international law. Taken literally, that view would make the two rows one polity (TODO #76 D3). The approved claim follows the other view, that the Union ended, and its note records the dispute.

### 11.5 Left for the owner on `russia_from_byzantine`

To be asked with the merge plan, in this order:

1. **Does the key `roman_emperor` stay?** (a) Keep it and mark the note disputed. (b) Drop the key; the claim becomes `shared` and leaves all contests. (c) A new key for the sole Orthodox emperor. **Recommended: (a).** The owner approved it, the 1589 charter is an official act, and the policy for disputed values is to keep and mark them.
2. **If it stays, does the contest end in 1721 or 1917?** **Recommended: 1721**, by adding the deferred claim `end_year`. The limit is that no act of renunciation is cited.
3. **Transfer year: 1497 or 1547?** **Recommended: 1497**, under the rule on the earliest documented assertion.

## 12. Drafts for 1917–1922 (2026-12-26) — rule questions decided 2026-12-26, claims written 2026-12-26

Update 2026-12-26: the owner answered open questions A, B and C (decisions 8–11 at the top). The decided fields are marked below. The claims are written only after the `curator` adds the two heir rows.

Drafted 2026-12-26 by `succession-curator`, one claim at a time, for the owner to decide each. Written to the CSVs on 2026-12-26 under the final ids `russian_republic_from_russian_empire`, `russian_sfsr_from_russian_republic` and `soviet_union_from_russian_sfsr`; the drafts below keep the long panel id. The `curator` wrote the two heir rows as `russian_republic` (1917–1917) and `russian_sfsr` (1917–1922); the drafts below were written before that and use the panel ids of section 4 (`russian_republic`, `russian_soviet_federative_socialist_republic`). The merged `russian_empire` (1283–1917, decision 5) is assumed as the source of claim A; its end year 1917 is the same before and after the merge.

No new source was opened. Evidence tags as above: [S] snapshot, [L] live pages of section 11, [R] the 2026-12-03 sheet (case 7). [flag] needs a librarian.

### 12.1 Claim A: `russian_republic_from_russian_empire`, 1917 — mode and topology decided

| Field | Draft | Rule and evidence |
|---|---|---|
| Is it a claim | yes | The split is decided: `polity.md` clause 1 names "Romanov Empire to USSR", and the owner ordered the Republic row (decision 2) |
| Heir, source | `russian_republic` ← `russian_empire` | The Provisional Government "replaced the Council of Ministers of Russia" [R 7.20] |
| Transfer year | 1917 | Abdication 15 March 1917 N.S. [R 7.12]; Provisional Government formed 12 or 15 March, sources disagree [R 7.17]. Checks 5 and 7: gap 0 |
| Mode | `seizure` (**decided 2026-12-26**, decision 8) | Question 1 yes. Question 2 yes: the garrison mutinied [R 7.8], the Duma committee seized the railway telegraph [R 7.15], ordered the ministers' arrest [R 7.10] and sent commissars to take over the ministries [R 7.16], all before the abdication [R 7.12]. The rule of 2026-12-06 cites "Russia 1917" as `seizure`. All six graders of the 2026-12-03 trial answered `seizure` |
| Against the mode | `handover` | Nicholas abdicated and Michael asked citizens "to submit to the Provisional Government, established and invested with full authority by the Duma" [R 7.12, 7.13]. The Duma was an imperial organ [R 7.1], so its committee could be read as the source's own office-holder (the Qing 1912 precedent). Against that reading: the seat was already held by the mutiny, and the rule gives `handover` only when it was not |
| Topology | `continuation` (**decided 2026-12-26**, decision 9) | General rule step 5 (step 4 before the fusion rule): the source ended with one new heir. The same-event limit now applies to the break-away test, so German-held Poland does not count. The first draft's reasoning follows. The break-away test (`inheritance.md`, section "`topology` and `mechanism`", "A state that broke away shortly before the end") had no "state in between" clause; only the same-event test did. Whether that clause also limits the break-away test is part of **open question A**: if it does, the Regency Kingdom of Poland (November 1916) does not count, since Germany and Austria held the land [S *Second Polish Republic*], and the topology is `continuation`; if it does not, Poland left within a year of the end and the topology could be `fission`. Finland, Ukraine and Transcaucasia left after the Republic existed, so they bear on claim B, not A |
| Mechanism | `transformation` | No rule; follows `roc_from_qing` and `turkey_from_ottoman` |
| Exclusivity, key | `shared`, none | No act by the Provisional Government claiming to be the sole government of Russia is cited. Michael's "full authority" is his act, not the heir's |
| Axis rows | `political_legitimacy` `repudiated`, no key | The heir's act: the Republic proclaimed on 14 September 1917 [L *Russian Republic* 1389870027]. A late act counts (2026-12-12) |
| Recognition | none | None cited |
| Check 12 | covers the Empire end and the Republic start | |
| Provenance | `wp:February_Revolution` | live 1387367478, via the 2026-12-03 sheet |

Row note for the curator, not a claim matter: the *Russian Republic* page covers 14 September 1917 to January 1918 and calls the name erroneous for March to September [L]. A row for 1917 that starts in March holds the Provisional Government under the later name, and its note should say so.

**Open question A (answered 2026-12-26: `seizure`, and the limit applies, so `continuation`; decisions 8 and 9):** in March 1917, was the Duma committee a revolutionary force that took the seat (`seizure`), or the source's own organ obtaining an abdication (`handover`, as Qing 1912)? And does the break-away test carry the same-event test's "no other state in between" limit, so that German-held Poland (1916) does not make 1917 `fission`?

### 12.2 Claim B: `russian_soviet_federative_socialist_republic_from_russian_republic`, 1917 — topology decided

| Field | Draft | Rule and evidence |
|---|---|---|
| Is it a claim | yes | Separate rows ordered by the owner (decision 2); power passed at a datable event |
| Heir, source | `russian_soviet_federative_socialist_republic` ← `russian_republic` | The Bolsheviks "seized power from the Provisional Government" [S *Soviet Union* 1382296969] |
| Transfer year | 1917 | October Revolution, 7 November 1917 N.S. [L *October Revolution* 1390077302]. Checks 5 and 7: gap 0 |
| Mode | `seizure` | Question 2: the Winter Palace, the government's seat, was captured by armed force [L *October Revolution*] |
| Topology | `continuation` (**decided 2026-12-26**, decision 10) | By the timing branch: Finland, Ukraine and Transcaucasia left after the Bolshevik government existed, so they left the heir, not the source. The first draft's reasoning follows. The source ended. Finland declared independence on 6 December 1917 [L *Finnish Declaration of Independence* 1386015609] and Transcaucasia in April 1918 [S *Transcaucasian Democratic Federative Republic* 1372379518], both within a year, both after the Bolshevik government existed. If that government is a "state in between", only the Russian SFSR counts: `continuation`. If not, Finland and Transcaucasia count as well: `fission`. Ukraine is the same case, with dates not yet cited (E7) |
| Mechanism | `transformation` | No rule; no value names a revolution |
| Exclusivity, key | `shared`, none | Whether the Russian SFSR declared itself the only lawful government of Russia is E5; if a librarian cites such an act, the claim becomes `exclusive` with a `title` row keyed as a sole government, as `prc_from_roc` |
| Axis rows | none until cited | Candidates, all waiting on E5: `political_legitimacy` `repudiated` (power taken in the name of the soviets); `state_religion` `repudiated` (the 1918 decree separating church and state; depends on the Republic row's religion); `legal_tradition` and `diplomatic_personality` `repudiated` (the decrees on courts and on debts) [flag]. Section 4 gives the first two as [S] without naming the article, so they need a citation before they are drafted as rows |
| Recognition | none | None cited |
| Check 12 | covers the Republic end and the Russian SFSR start | |
| Provenance | `wp:October_Revolution` | live 1390077302 |

**Open question B (answered 2026-12-26 by timing, not by the "state in between" clause: `continuation`; decision 10):** is the Bolshevik government a "state in between" for Finland, Ukraine and Transcaucasia, so that October 1917 is `continuation` and not `fission`?

### 12.3 Claim C: `soviet_union_from_russian_soviet_federative_socialist_republic`, 1922 — topology decided

| Field | Draft | Rule and evidence |
|---|---|---|
| Is it a claim | yes, on the owner's two-row decision | Section 4 and decision 2 |
| Heir, source | `soviet_union` ← `russian_soviet_federative_socialist_republic` | The Russian SFSR and other republics were merged into the Union in 1922 [S *Soviet Union*] |
| Transfer year | 1922 | Treaty on the Creation of the USSR, December 1922 [L *Treaty on the Creation of the Union of Soviet Socialist Republics* 1388785617]. Checks 5 and 7: gap 0 |
| Mode | `handover` | Question 2 no: no armed force against the source's government is described. Question 3: a compact between the republics |
| Topology | `fusion` (**decided 2026-12-26**, decision 11) | Step 4 of the general rule since 2026-12-26: the source ended, and it and other existing states entered one new heir by the same event; founders without rows count. Four founding republics signed the treaty [S *Soviet Union*]; three of them have no rows. Before the fusion rule, the one-heir step would have given `continuation`; the fusion step now comes first |
| Mechanism | `unification` | No rule |
| Exclusivity, key | `shared`, none | No act of the Union claiming a single-holder title from this source is cited |
| Axis rows | none | No act by the Union found. The early decrees belong to claim B |
| Recognition | none | None cited |
| Check 12 | covers the Russian SFSR end and the Soviet start | |
| Provenance | `wp:Treaty_on_the_Creation_of_the_Union_of_Soviet_Socialist_Republics` | live 1388785617 |

The rival reading, which the owner set aside in decision 2 but should see with this card: "Most of the governing positions of the RSFSR's supreme organs were automatically transferred to those of the USSR" [L *Russian Soviet Federative Socialist Republic* 1390670548], and Moscow stayed the capital. Under the absorption branch of split clause 2 that would make the Russian SFSR and the Union one row from 1917, and this claim would not exist. Against: the Russian SFSR lived on as a member republic [S]. E6 (whether the Russian SFSR's government became the Union's) is unanswered.

**Open question C (answered 2026-12-26: `fusion`; decision 11):** is 1922 a `fusion` of four founders, or, since the Russian SFSR's organs passed to the Union, a `continuation` from the Russian SFSR alone?

### 12.4 Break-away test: recheck of the written claims

Derived, not decided. Only `roc_from_qing` changes (decision 7).

| Claim | Topology now | With the test | Why |
|---|---|---|---|
| `turkey_from_ottoman` 1922 | `continuation` | unchanged | Iraq (August 1921) is more than a year before 1 November 1922, and Britain held it. Egypt's independence of February 1922 was from British protection, not from the Ottomans [flag] |
| `india_from_british_raj`, `pakistan_from_british_raj` 1947 | `fission` | unchanged | Already two heirs; the test can only add heirs |
| `byzantine_from_roman` 395 | `fission` | unchanged | Already `fission` |
| `latin_from_byzantine`, `later_byzantine_from_byzantine` 1204 | `fission` | unchanged | Already `fission` |
| `russian_federation_from_soviet_union` 1991 | `fission` | unchanged | Decision 7 says so. Correction to section 11.4: the Baltic states, which left in September 1991 [flag], now count, within a year of the end |
| `roc_from_qing` 1912 | `continuation` | `fission`, written 2026-12-26 | The Provisional Government of Khalkha proclaimed the end of Qing rule on 1 December 1911 [live *Mongolian Revolution of 1911*, oldid 1366270452]. The lead says Outer Mongolia "declared its independence from the Manchu-led Qing China during the Xinhai Revolution". Limit: the article does not mention the abdication of 12 February 1912, only the "impending collapse" of the Qing |
| `ottoman_from_byzantine`, `ottoman_from_mamluk` | `absorption` | unchanged | The heir already existed; step 3 comes before counting |
| `prc_from_roc` 1949 | `secession` | unchanged | The source went on |
| `mamluk_from_abbasid`, `hre_from_byzantine`, `russia_from_byzantine` | `continuation` | unchanged | Assertions; step 1 |

### 12.5 Break-away timing and fusion: recheck of the written claims (2026-12-26)

Derived, not decided. Decisions 9–11 applied to every claim in `csvs/inheritance_claim.csv`. **None changes.**

| Claim | Topology | Same-event limit (9) | Timing (10) | Fusion step (11) | Result |
|---|---|---|---|---|---|
| `roc_from_qing` 1912 | `fission` | Mongolia took land the Qing still held | Mongolia left on 1 December 1911, before the Republic existed (1912): counts | no union | unchanged |
| `russian_federation_from_soviet_union` 1991 | `fission` | the Union held the Baltic land | the Baltic states left in 1991 [flag: September, uncited], before the Russian Federation existed: count. The years tie (1991), so the dated events decide, and the month needs a citation. The other republics count in any case | no union | unchanged |
| `turkey_from_ottoman` 1922 | `continuation` | Iraq (1921) was British-held, so it does not count | Iraq is also more than a year before the end | no union | unchanged |
| `byzantine_from_roman` 395 | `fission` | no state broke away | — | no union | unchanged |
| `latin_from_byzantine`, `later_byzantine_from_byzantine` 1204 | `fission` | already two heirs | Trebizond (April 1204) [flag] would only add an heir | no union | unchanged |
| `india_from_british_raj`, `pakistan_from_british_raj` 1947 | `fission` | already two heirs | — | not fusion: princely states acceded to India, but the Raj itself split between India and Pakistan, and step 4 needs every founder, the source included, to enter the one heir whole; a split source goes to `fission` | unchanged |
| `ottoman_from_byzantine`, `ottoman_from_mamluk` | `absorption` | — | — | the heir already existed; step 3 fires first | unchanged |
| `prc_from_roc` 1949 | `secession` | — | — | the source went on; step 2 | unchanged |
| `mamluk_from_abbasid`, `hre_from_byzantine`, `russia_from_byzantine` | `continuation` | — | — | assertions; step 1 | unchanged |

Audit round, 2026-12-26 (`succession-curator`, not owner decisions): step 4 needs every founder, the source included, to enter the heir whole, which keeps 1947 out of `fusion`; and when whole years tie under the timing branch, the dated events decide. Claim B's tie (1917) is settled by cited dates: the Bolshevik government from 7 November, Finland on 6 December. The Baltic month (1991) is still uncited.

`russia_from_byzantine` under decision 12: transfer year 1547 unchanged. The claim's note was reworded so it no longer calls 1497 an open question.
