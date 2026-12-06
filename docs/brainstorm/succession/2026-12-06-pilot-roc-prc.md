# Step 9 pilot: ROC and PRC — rules DECIDED; C1 and C2 written; C3 parked

**C2 decided 2026-12-06.** The owner approved `prc_from_roc` in a question dialog, and it is written in `csvs/`: source `republic_of_china`, 1949, `secession`/`conquest`, `seizure`, `exclusive`. It has a `title` row `affirmed` with `government_of_china` and a `legal_tradition` row `repudiated`, and no `political_legitimacy` row. The citations are live English Wikipedia, retrieved 2026-12-06, not the snapshot:
- *Proclamation of the People's Republic of China*, revid 1389897698: "the sole legal government representing all the people of the People's Republic of China". This is an English translation, which the librarian saw in a search hit and did not read in full.
- *Legal history of China*, revid 1389692510.
- *Six Codes*, revid 1375893467.

**Audit corrections, 2026-12-06 (owner rulings R1–R3 in a further question dialog).**
- R1: a revolution or coup is `seizure` when revolutionary or rebel forces take the seat or the government by force. An abdication obtained by the source's own office-holder, with the seat not taken, is `handover` even amid a revolution. Tang 618 is the contrast case: Li Yuan occupied Chang'an in winter 617, before the 618 abdication.
- R2: the nested-row rule covers only changes of government that the split rule does not make a new polity. `chinese_empire` 1915–1916 is a split-rule row, so the umbrella is the defect there (`TODO.md` row 77) and any claim stays parked. `wuhan_government` and the Wang regime are rival polities, not successive governments.
- R3: `secession` means the source row continues and the heir is a new row; `polity.md` decides which row continues.

**The continuity premise for C2 is PLAUSIBLE, not settled.** The ROC government moved to Taipei on 7 December 1949 (live *Retreat of the government of the Republic of China to Taiwan*, revid 1383987090, retrieved 2026-12-07; infobox: date 7 December 1949, location Taipei). But the clause-3 test asks whether *the same constituted government* carried on. Li Zongren was acting president under Article 49 of the 1947 constitution, and Chiang Kai-shek resumed the presidency on 1 March 1950, which Li called unconstitutional (live *Li Zongren*, revid 1388714431). Whether that resumption was "succession by the existing procedure" is disputed. The one-row ROC and C2's `secession` rest on clause 3 holding.

**Unresolved: the 1912 sovereignty clause.** C1's optional `political_legitimacy` row (`repudiated`, the Republic's grounding against dynastic rule) still lacks a citation of the heir's own act, such as the Provisional Constitution's article placing sovereignty in the people. No librarian has fetched it, so C1 carries only its `title` row.

**Decided 2026-12-06, second dialog.** Question T: C2's topology is `secession`, read as "a new polity arose while the source continues". C1 `roc_from_qing` was approved exactly as in section 7 and is written in `csvs/`, and `government_of_china` is in the keys in use. C2 `prc_from_roc` waits for the librarian's citation of the heir's own act.

**Decided 2026-12-06.** The auditor found two incomplete premises, and the four questions at the end were re-asked with those premises corrected. In a question dialog the owner then adopted all four recommendations:

1. Only the outer state row carries claims.
2. `polity.md` question 14 is answered for rebels: a seat lost to domestic rebels in a civil war counts as an enemy force under clause 3, so the ROC is one row (Rabbani 1996–2001 fits the same reading).
3. A sole-government key goes on the `title` row.
4. 1912 is `handover`, and "forces already held the seat" means external or hostile forces.

The rules are in `docs/model/inheritance.md` (Decision log, 2026-12-06). The final values for C1 and C2 are in section 7, PROPOSED until the owner approves them. C3 (Wang) is parked for its own card. The text below is kept as first drafted, with the audit corrections applied.

Drafted 2026-12-06 by `succession-curator` for the owner. **Nothing here is decided, and no CSV row is written.** The goal of this pilot is to test `exclusive` claims and contests on real data. The procedure is "How to judge a claim" in `docs/model/inheritance.md`, applied in order, using every rule decided up to 2026-12-06.

Markers: [S] the local Wikipedia snapshot (`sources/wikipedia/2026-10-31`); [flag] not in the snapshot, so a `source-*` librarian must confirm it before any row is written.

The snapshot has these articles: *Qing dynasty* (oldid 1378236005), *Beiyang government* (1379595143), *Nationalist government* (1380182185), *Empire of China (1915–1916)* (1379454584), *Wang Jingwei regime* (1381965380), *Manchukuo* (1381256679) and *Wuhan government of the Republic of China* (1381671605). It has **no** article on the Republic of China, the People's Republic of China, Taiwan, UN Resolution 2758 or the Xinhai Revolution.

**The headline finding:** the computed contests come out historically right or wrong depending on **which polity rows carry the claims**, not on any claim field. The rows for Republican China overlap: an umbrella row runs over its own government rows. Exclusive claims on both kinds of row produce false contests between a state and its own government. Claims on the government rows alone lose the ROC–PRC contest after 1949 entirely. See section 3.

## 0. Rows

| Row | Years | What it is |
|---|---|---|
| `qing_dynasty` | 1636–1912 | the Qing, which ended with the abdication of 12 February 1912 [S, *Qing dynasty*] |
| `republic_of_china` | 1912– (ongoing) | **the umbrella**: the state from 1912 to the present, including Taiwan after 1949. Its `polity_territory` rows (`yangtze`, `yellow_river`) end in 1949, and `manchuria` ends in 1932; it has no Taiwan territory row |
| `beiyang_government` | 1912–1928 | "the internationally recognized government of the Republic of China between 1912 and 1928, based in Beijing" [S, *Beiyang government*]; a government period **inside** `republic_of_china` |
| `chinese_empire` | 1915–1916 | Yuan Shikai's monarchy, declared on 12 December 1915; the Republic was restored on 23 March 1916 [S, *Empire of China*]. The *Beiyang government* article dates it differently: Yuan "accepted on December 12, 1915 and declared a new empire on January 1, 1916" [S]. It sits **inside** both `republic_of_china` and `beiyang_government` |
| `wuhan_government` | 1927–1927 | a rival KMT government; inside `republic_of_china` |
| `nationalist_government` | 1928–1949 | "the government of China from 1928 to 1948", established in Guangzhou on 1 July 1925; it dissolved itself on 20 May 1948 and was replaced by a constitutional government [S, *Nationalist government*]. Inside `republic_of_china`. The row's start (1928) and end (1949) differ from both of the article's dates |
| `wang_jingwei_regime` | 1940–1945 | a Japanese puppet regime, which "continued to represent itself as the legitimate government of China" [S, *Wang Jingwei regime*] |
| `manchukuo` | 1932–1945 | a Japanese puppet state in Manchuria, which did not claim China. Out of scope here |
| `peoples_republic_of_china` | 1949– | proclaimed 1 October 1949 [flag] |
| ROC on Taiwan after 1949 | — | **no separate row**; only the umbrella `republic_of_china` carries it |

This granularity is deliberate: `docs/migration/merge_map.md` says "Republican-era China granularity is intentional", and `polity.md`'s "When to merge" says not to merge these rows. `docs/TODO.md` row 75 already flags that `republic_of_china` overlaps `beiyang_government` and `nationalist_government`, and that its 1949 end and a Taipei row depend on split clause 3. The "1949 end" in that row is out of date: `republic_of_china` has an empty `end_year` (ongoing). Only its territory rows end in 1949. This card does not decide polity rows, which are the curator's work. It shows how the claims and contests depend on them.

## 1. The claim set the procedure yields

Each claim is run through the procedure in order. Values that depend on owner questions are marked.

### C1. ROC from Qing, 1912

- **Is it a claim?** Yes. The datable event is the abdication edict of 12 February 1912 [S].
- **Heir row:** `republic_of_china` (the umbrella) or `beiyang_government`; this is owner question 1. Both rows start in 1912.
- **Source:** `qing_dynasty`, taken from the mode. The computed status is `prior` (the Qing ends in 1912, the transfer year) and the gap is 0.
- **Mode, mode question 1:** something passed. "An imperial edict authorized Yuan to form a provisional republican government and work with the rebels to unify the country" [S, *Beiyang government*]. The next day, 13 February, the Republic's National Council elected Yuan provisional president [S].
- **Mode, mode question 2:** this is the hard case (owner question 4).
  - For `seizure`: the Xinhai Revolution of October 1911 "led to the abdication" [S], and "a revolution is `seizure` even when the ministries carry on" (`inheritance.md`, consequences of the mode). The Nanjing provisional government was proclaimed by revolutionaries on 1 January 1912, before the abdication [S].
  - For `handover`: no revolutionary army took Beijing. The force that extracted the abdication was the Qing's own Beiyang Army, under the Qing's own premier: "the Qing court brought Yuan Shikai back to power" [S]; "At the end of January 1912, the Beiyang Army pressured the Qing to replace the empire with a republic" [S]. That is the structure of the **Cao Wei 220** precedent (`handover`: "abdication; no army took the seat"). Yuan held office in the source's government: the Qing national assembly "elected Yuan as Premier on November 8; the Qing confirmed the appointment on November 11" [S, *Beiyang government*].
  - Counter-evidence, from the same snapshot: "Yuan Shikai decided to cooperate with Sun Yat-sen's revolutionaries to overthrow the Qing dynasty", and the abdication came "under the pressure of Yuan Shikai's Beiyang army despite objections from conservatives and royalist reformers" [S, *Qing dynasty*]. The owner weighed this against the Cao Wei structure and chose `handover`, reading "forces already held the seat" as external or hostile forces (2026-12-06).
  - Recommended: `handover`, as in Cao Wei. The organs clause is not needed, because the Qing centre did not collapse; it abdicated.
- **Transfer year:** 1912.
- **Topology / mechanism:** `continuation` (one heir; the source ended) / `transformation` (monarchy to republic, split clause 1). No mechanism rule covers this case; the colonial rule does not apply.
- **Exclusivity:** `exclusive`. "Sole legitimate government of a country" is the doc's own example of an exclusive claim.
- **Axis rows:**
  - `title` `affirmed`, `title_key` `government_of_china`. The documented act: the Republic took the government of China by the edict and by Yuan's election [S]. Whether the key belongs on `title` or on `political_legitimacy` is owner question 3.
  - `political_legitimacy` `repudiated`, no key: a republic replacing dynastic rule [flag: the Provisional Constitution of 1912 as the act]. This follows the `turkey_from_ottoman` precedent.
  - No computable-axis rows: Manchu → Han rulers, `manchu` → Chinese court language and the religion labels all changed because the transfer itself replaced the rulers (rule of 2026-12-06).
  - No `name_symbols` row: Zhonghua Minguo is a new name (new-name rule, 2026-12-06).

### C2. PRC from ROC, 1949

- **Is it a claim?** Yes. The datable event is the proclamation of 1 October 1949 [flag] and the taking of the seat in 1949 [flag]. The Nationalist "retreat to Taiwan in 1949" is [S, *Manchukuo*; *Nationalist government*].
- **Source (decided):** `republic_of_china`, the outer state row (question 1), which continues under clause 3 (question 2), so the computed status is `ongoing`. As first drafted, `nationalist_government` (ending 1949, `prior`) was the alternative.
- **Mode:** question 1, yes: the seat and territory passed. Question 2, yes: armed force in a civil war. So `seizure`. Check 7 passes, since the gap is 0 either way.
- **Topology:** this is where the schema is silent. The source government survived elsewhere (clause 3: "the same constituted government carried on elsewhere" means suspended, one row; `polity.md` question 14 was answered on 2026-12-06 so that domestic rebels in a civil war count as an enemy force, with Rabbani 1996–2001 as the parallel case). But under clause 2 the division was contested, which would make it `fission`, with the parent ending. The two clauses give different answers (owner question 2). Decided: `secession` (question T, with the meaning fixed by R3: the source row continues and the heir is a new row). The taking of the core is recorded by `seizure` and mechanism `conquest`. Check 6 passes.
- **Exclusivity:** `exclusive`, key `government_of_china`.
- **Axis rows:**
  - `title` `affirmed` with the key, written: it cites the proclamation's "sole legal government" statement (live, revid 1389897698).
  - No `political_legitimacy` row (as approved).
  - `legal_tradition` `repudiated`, written: it cites the 1949 abolition of the Kuomintang laws and the Six Codes (live, revids 1389692510 and 1375893467).
  - No `name_symbols` row (new name).

### C3. Wang Jingwei regime from ROC, 1940 (already a decided precedent for mode)

- `seizure`: decided 2026-11-22. The regime is the doc's example of a patron's forces counting as the heir's.
- The regime "continued to represent itself as the legitimate government of China" [S], so `exclusive` with `title` `affirmed` `government_of_china`.
- Source: `nationalist_government` or `republic_of_china`, both ongoing in 1940.
- It is listed here because it is a contest test; it needs its own card to be written.

### Not claims, or not in this card

- **Beiyang → Nationalist, 1928.** The Beiyang government "was later overthrown by Chiang Kai-shek, who defeated the Beiyang warlords during the Northern Expedition", and the Nationalist government "succeeded as the internationally recognized government of China" [S].
  - If the government rows carry claims (question 1 (b)), this is a `seizure` claim, `nationalist_from_beiyang`, 1928.
  - If the umbrella carries them (question 1 (a)), it is a change of government inside one polity row, so no claim, by the same logic as a change of dynasty alone.
- **`chinese_empire`, 1915–1916.** Parked (R2). The split rule's clause 1 makes it a row of its own, so the umbrella row spanning it is the defect (`TODO.md` row 77), and no claim is written until the rows are fixed. As first drafted it was treated as a nested government. Under 1 (b) it would need two claims, `chinese_empire` ← `beiyang_government` (1915, `handover` by the assembly's election [S]) and back in 1916, and it computes a self-contest (section 3).
- **`wuhan_government` (1927), `manchukuo`:** out of scope. Wuhan is a rival government, a separate polity that may carry a claim on its own card (R2), not a successive government. Manchukuo claimed no Chinese government key.
- **1945, the ROC regaining Nanjing from the Wang regime:** recovering one's own territory from a temporary occupier, so not a claim (decided 2026-11-22). The Wang row's 1945 end therefore stays uncovered under check 12.

## 2. `title_key`: `government_of_china`

- **Proposed key:** `government_of_china`, meaning the sole legitimate government of China. This would be a new entry in "`title_key` values in use".
- **Which row carries it** (owner question 3): recommended on the `title` row, `affirmed`, with `political_legitimacy` `repudiated` and no key.
  - This is the `turkey_from_ottoman` precedent: there the heir took the office (`caliph`) while rejecting the old regime's grounds of rule.
  - If the key went on `political_legitimacy`, that row would have to be `affirmed` for a contest to compute. That is false for both 1912 (a republic against a monarchy) and 1949 (a revolution against the KMT).
  - The three-step title test (still PROPOSED) does not fit well. Its step 1 asks for an office word, and a government has none; step 3, the doctrine route, would put the key on `political_legitimacy`. Recorded as break 3.

## 3. Contests computed by hand

Rules: a claim is active from its transfer year to its heir's `end_year`. Two claims are in contest when both are `exclusive`, both have an `affirmed` row with the same key, and their active periods overlap; periods that only touch do not overlap. `contested_with_source` is true when the source's computed status is `ongoing`.

**Model U, the umbrella carries the claims** (question 1 (a)). C1 is `republic_of_china` ← `qing_dynasty`, active 1912–. C2 is PRC ← `republic_of_china`, active 1949–. C3 is Wang ← `republic_of_china`, active 1940–1945.

| Pair or claim | Computed | Historically right? |
|---|---|---|
| C1 – C2 | contest, 1949 to the present | **yes** from 1949. Whether it should stop (for example when the ROC dropped its claim to rule the mainland, 1991 [flag]) needs an `axis_terminus` row on `republic_of_china` `title` [flag] |
| C1 – C3 | contest, 1940–1945 | **yes**: Wang claimed to be the legitimate government of China [S] |
| C2 – C3 | none (1949 vs 1945) | yes |
| C1 `contested_with_source` | false (the Qing ends in 1912, `prior`) | yes |
| C2 `contested_with_source` | **true** (the ROC is ongoing) | **yes**, though it duplicates C1 – C2 |
| C3 `contested_with_source` | true | yes |

**Model G, the government rows carry the claims** (question 1 (b)). G1 is `beiyang_government` ← Qing, 1912–1928. G2 is `nationalist_government` ← `beiyang_government`, 1928–1949. G3 is PRC ← `nationalist_government`, 1949–. G4 is Wang ← `nationalist_government`, 1940–1945. G5 is `chinese_empire` ← `beiyang_government`, 1915–1916, keyed.

| Pair or claim | Computed | Historically right? |
|---|---|---|
| G1 – G2 | none (they touch at 1928) | **incomplete**: the Nationalist government existed from 1925 [S] and fought Beiyang as a rival, but its row starts in 1928 |
| **G2 – G3** | **none** (they touch at 1949) | **WRONG.** No ROC–PRC contest is computed after 1949, because `nationalist_government` ends in 1949 and no row carries the ROC on Taiwan |
| G3 `contested_with_source` | **false** (the source ends in 1949) | **WRONG**, for the same reason |
| G2 – G4 | contest, 1940–1945 | yes |
| G1 – G5 | contest, 1915–1916 | **WRONG**: a contest between a government and itself under another name; the ROC continued to be its official English name [S] |
| G5 `contested_with_source` | true | **WRONG**, same reason |

**Model M, the rows as they stand, with claims on both kinds** (what a curator would write without a ruling). Both `roc_from_qing` and `beiyang_from_qing` are 1912 and keyed. They compute a **contest 1912–1928 between the Republic and its own government**, and likewise the umbrella against `nationalist_government` for 1928–1949. Both are **WRONG**.

**Conclusion:** only model U gives historically right contests, and it gives them only because the umbrella row ignores the government rows. Model G is wrong at exactly the point the pilot was meant to test (1949). The cause is the polity rows, not the claim schema: a government row that ends when its state goes on.

## 4. Recognition

- **UN General Assembly Resolution 2758, 1971** [flag] is a documented act by an institution. Recommended: one `recognized` row on C2 (PRC), with `observer_type` `institution`, `observer_id` `united_nations` and year 1971. Its subject is which government holds China's seat, and that is the claim C2 carries.
- **What the schema cannot record:** the key (`claim_id`, `observer_id`) allows one row per observer per claim.
  - The UN seated the ROC as "China" in 1945 [S, *Nationalist government*] and unseated it in 1971 [flag]. On C1 only one of those two acts fits.
  - The US recognised the ROC (from 1913 [flag]) and switched to the PRC on 1 January 1979 [flag]. On C2 one `recognized` 1979 row fits. On C1 a `recognized` row and a later withdrawal cannot both be written.
  - The UN's years of not seating the PRC before 1971 are not a single act.
- This is the open column question "Recognition key" in `inheritance.md`, met on real data. Recommendation: write only the later act on each claim, and leave the earlier acts unwritten until the key is widened. No new owner question: the key is already listed as open.

## 5. Boundary coverage (check 12, ±1 year)

| Boundary | Model U | Model G |
|---|---|---|
| `qing_dynasty` end 1912 | C1 | G1 |
| `republic_of_china` start 1912 | C1 | **uncovered** |
| `beiyang_government` start 1912 / end 1928 | uncovered | G1 / G2 |
| `nationalist_government` start 1928 / end 1949 | uncovered | G2 / G3 |
| `chinese_empire` 1915 / 1916 | uncovered | G5 and its reverse claim |
| `peoples_republic_of_china` start 1949 | C2 | G3 |
| `wang_jingwei_regime` start 1940 / end 1945 | C3 / uncovered (recovery is not a claim) | G4 / uncovered |

Under model U, the government rows' boundaries warn under check 12. A rule that exempts a row nested inside another row of the same state would need a validator change (`build-owner`).

## 6. Schema breaks and silences

1. **Nested rows.** No rule says which of two overlapping rows for the same state carries the claims. Exclusive claims on both compute a state in contest with its own government (model M). This is the most consequential finding.
2. **Clause 2 against clause 3 in 1949.** A rival takes the seat and most of the territory while the old government carries on elsewhere. Clause 3 says the old row continues (suspended); clause 2 says a contested division is `fission` and the parent ends. The answer decides whether the ROC–PRC contest computes.
3. **Where a sole-government key goes.** The three-step title test assumes an office word. A government has none, and `political_legitimacy` is `repudiated` in both revolutions here.
4. **No topology for "the rival took the core and the source survives elsewhere".** `secession` says the source continues, but describes a periphery breaking away.
5. **The recognition key**: one row per observer per claim (UN 1945 and 1971; US 1913 and 1979).
6. **`axis_terminus` has no `title_key`.** A 1991 terminus on `republic_of_china` `title` would end the whole axis. That is harmless here, since `government_of_china` is its only key, but it is the same gap as C7 in `2026-11-25-if-else-procedure.md`.
7. **Row dates against the sources.** The `nationalist_government` row is 1928–1949, but the article gives 1925 to 1948, the year it was replaced by the constitutional government [S]. The row dates decide the contests.
8. **The `republic_of_china` territory** ends in 1949 and has no Taiwan row, so after 1949 the umbrella holds no land in `polity_territory` (curator).

## Owner questions

1. **Nested rows (structural).** When one row for a state spans rows for its own successive governments (`republic_of_china` 1912– over `beiyang_government`, `chinese_empire`, `wuhan_government` and `nationalist_government`), which rows carry inheritance claims? (a) only the outer state row: the nested rows carry none, and a change of government inside it is not a claim; (b) only the nested government rows; (c) hold the cluster until the curator resolves `TODO.md` row 75. **Recommended: (a).** It is the only model whose computed contests are historically right (section 3). It leaves the rows themselves alone, as `merge_map.md` asks, and it treats a change of government inside one state like a change of dynasty alone.
2. **1949, clause 3 against clause 2 (structural).** When a rival takes the seat and most of the territory in a civil war and the same constituted government carries on elsewhere (the ROC on Taiwan), (a) clause 3 governs: the old row continues, the PRC claim is `seizure` from an `ongoing` source with topology `secession` (read as "the source continues"), and the contest is computed; or (b) clause 2 governs: a contested division is `fission`, the old row ends in 1949, and a new Taiwan row is needed? **Recommended: (a).** Clause 3 is the specific rule for a seat lost to an enemy force, Haile Selassie and the Polish government in exile are already decided under it, and (a) needs no new row.
3. **Where a sole-government key goes (structural).** For a claim to be the sole legitimate government of a country, does `government_of_china` sit on (a) the `title` row, `affirmed`, with `political_legitimacy` `repudiated` and no key, as in `turkey_from_ottoman`; or (b) the `political_legitimacy` row, which must then be `affirmed`? **Recommended: (a).** Both transfers here were revolutions against the old grounds of rule, so (b) would force an `affirmed` stance that the heirs denied, and (a) has a precedent.
4. **1912 mode (precedent).** When the source's own premier, commanding the source's own army, extracts an abdication while a revolutionary government holds other provinces but not the seat, is the mode (a) `handover`, as in Cao Wei 220; or (b) `seizure`, because the Xinhai Revolution is a revolution? **Recommended: (a).** No hostile army took Beijing, and the edict itself authorised Yuan to form the republican government [S].

## 7. Final values for C1 and C2 (PROPOSED, 2026-12-06)

Drafted under the four decisions above, for the owner's approval of each claim. No CSV row is written yet.

### C1 `roc_from_qing` — DECIDED and written 2026-12-06

| Field | Value |
|---|---|
| `id` | `roc_from_qing` |
| `heir_polity_id` / `source_id` / `source_type` | `republic_of_china` / `qing_dynasty` / `polity` |
| `source_temporal_status` | empty (computed `prior`: the Qing ends in 1912) |
| `transfer_year` | 1912 |
| `topology` / `mechanism` | `continuation` (one heir; the source ended) / `transformation` (monarchy to republic) |
| `transfer_mode` | `handover` (decided 2026-12-06) |
| `exclusivity` | `exclusive` |
| `provenance` | `wp:Beiyang_government` |
| `note` | `Abdication edict of 12 Feb 1912 authorized Yuan Shikai to form a provisional republican government; the Republic's National Council elected him provisional president on 13 Feb (wp:Beiyang_government snapshot oldid 1379595143; wp:Qing_dynasty snapshot oldid 1378236005); disputed — the abdication came under the pressure of Yuan's Beiyang army and Yuan cooperated with the revolutionaries` |
| axis: `title` | `affirmed`, empty strength, `title_key` `government_of_china`, note `The Republic's National Council elected Yuan provisional president on 13 Feb 1912 and the provisional senate drew up the Provisional Constitution in Feb 1912 (wp:Beiyang_government snapshot oldid 1379595143)` |
| axis: `political_legitimacy` | none until a librarian cites the heir's act against dynastic rule (for example the Provisional Constitution's grounding of sovereignty) [flag] |
| no other rows | computable axes: replaced by the transfer itself; `name_symbols`: a new name |

**The heir's own act** (ruling A requires one for an `affirmed` row). The edict is the transfer itself, so it is not the heir's act. The act cited instead is the heir's own: the Republic's National Council electing Yuan on 13 February 1912 [S], and the provisional senate's Provisional Constitution of February 1912 [S]. The snapshot calls the body "the Republic of China's National Council", not the "Nanjing provisional senate"; the *Structure* section of the same article names "the provisional senate" as the body that drew up the Provisional Constitution. Both are the heir's organs and both are [S], so the row holds.

`government_of_china` is added to "`title_key` values in use" when this row is written.

### C2 `prc_from_roc` — DECIDED and written 2026-12-06 (final values in the header above)

| Field | Value |
|---|---|
| `id` | `prc_from_roc` |
| `heir_polity_id` / `source_id` / `source_type` | `peoples_republic_of_china` / `republic_of_china` / `polity` |
| `source_temporal_status` | empty (computed `ongoing`: the ROC continues, under clause 3 and question 14) |
| `transfer_year` | 1949 |
| `topology` / `mechanism` | `secession` (decided 2026-12-06, question T) / `conquest` (armed seizure of the seat in a civil war; check 6 passes) |
| `transfer_mode` | `seizure` |
| `exclusivity` | `exclusive` |
| `provenance` | `wp:Proclamation_of_the_People's_Republic_of_China` |
| axis: `title` | `affirmed`, `title_key` `government_of_china`; cites the proclamation (live, revid 1389897698; an English translation that the librarian saw in a search hit and did not read in full) |
| axis: `political_legitimacy` | none |
| axis: `legal_tradition` | `repudiated`; cites *Legal history of China* (live, revid 1389692510) and *Six Codes* (live, revid 1375893467) |

**C2 is written** (2026-12-06), with the librarian's live citations. The claim note cites the Taipei move (live, revid 1383987090) and the snapshot *Nationalist government* for the army's retreat to Taiwan in 1949.

**Computed (confirmed by the build):** C1 and C2 are in contest on `government_of_china` from 1949 to the present, and C2's `contested_with_source` is true. The C1 claim on the 1912 boundary covers `republic_of_china`'s start and `qing_dynasty`'s end, and C2 covers `peoples_republic_of_china`'s start. The nested government rows keep their check-12 warnings.

### Owner question T: C2's topology — DECIDED 2026-12-06: (a) `secession`

The source continues as one row (clause 3), and the heir took the seat and the core, not a periphery. Which topology? (a) `secession`, read as "a new polity arose from a source that continues"; (b) `continuation`, read as "the heir carries on the source's government"; (c) `fission`, read as "a contested division". **Recommended: (a).**
- It is the only value whose computed counterpart agrees: the source status is `ongoing`.
- (b) would describe the PRC as carrying on the ROC government, which it repudiated.
- (c) contradicts the decided one-row ROC: split clause 2 makes `fission` end the parent.
- That the heir took the seat rather than a periphery is already recorded by `seizure` and `conquest`.
