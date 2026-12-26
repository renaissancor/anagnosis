# Inheritance — the curated succession layer

> **Status: live, served by `/api/claim` and `/api/polity/:id/claims`.** This file is the table contract for the four inheritance tables and the rules for judging a claim. [`graph.md`](./graph.md) owns the boundary between claims and computed candidates, and the ranked open questions. Design rationale is archived in [`docs/brainstorm/succession/`](../brainstorm/succession/README.md).
>
> **The contract and the files do not match yet.** On 2026-11-16 and 2026-11-21 the owner approved a new rule set, and on 2026-11-22, 2026-11-23, 2026-11-24, 2026-12-03, 2026-12-06 and 2026-12-12 further rules and individual claims (including R-A, R-B and R-C on 2026-11-24, the organs clause on 2026-12-03, and on 2026-12-06 the step 9 pilot's rules: the colonial source, mechanism and topology rules, the axis-row rules for replaced rulers, new names and `affirmed` acts, the nested-row rule, rebels as an enemy force, the sole-government key, external or hostile forces in mode question 2, revolution versus abdication, and the meaning of `secession`; and the claims `india_from_british_raj`, `pakistan_from_british_raj`, `roc_from_qing` and `prc_from_roc`; and on 2026-12-12, after the Ottoman chain re-check, the late-act rule, the general topology rule and the changes to the Ottoman, Turkish and Latin claims, and, from the Russian chain pilot, the title rule, the same-event test, the claim `russian_federation_from_soviet_union`, the merge plan, the Third Rome claim and the break-away test; the merge and the Third Rome change were carried out in the CSVs on 2026-12-26); see the [Decision log](#decision-log). What is left is marked **PROPOSED**: a design choice awaiting the owner's confirmation, listed under [Proposed, awaiting the owner](#proposed-awaiting-the-owner). A curator must not treat a PROPOSED item as decided. The CSVs, `scripts/validate.js`, `code/makejson/inheritance.js`, the DDL, the load SQL, `api.md` and the pages carry the target shape (step 7, done 2026-12-06). The `legitimacy_mode` alias was emitted for one commit and then dropped. See [Migration status](#migration-status).

## The one-sentence model

Inheritance is a set of **curated, per-axis claims**: each
`(heir ← source, topology, mechanism, mode)` edge carries the identity axes that
flowed through it, with **recognition as a separate perspectival relation** —
not one blended similarity edge per polity-pair.

**Succession** is the colloquial name for the subset where the computed
`source_temporal_status` is `prior` (the source had ended by the transfer). The general relation is
*"an heir claims inheritance from a source"* — which may also be `ongoing`
(a living source or trans-temporal community) or `abstract` (an idea).

## Why multi-parent — the Ottoman example

One successor inherits different things from *different* sources. The mode is classified by the [approved questions](#the-mode). A `?` is left for the regrade.

| claim | transfer year | mode | what the heir took up |
|---|---:|---|---|
| ottoman_empire ← later_byzantine_empire | 1453 | seizure | the Roman imperial title (Kayser-i Rum) and Byzantine court ceremonies and symbols |
| mamluk_sultanate ← abbasid_caliphate | 1261 | assertion | the caliphate; Baybars installed an Abbasid in Cairo three years after Baghdad fell |
| ottoman_empire ← mamluk_sultanate | 1517 | seizure | the caliphate; the Cairo caliph was taken with the conquest |
| ~~ottoman_empire ← seljuk_rum~~ | — | — | **no claim** (decided 2026-11-23): no power passed and no datable assertion exists; the seed row was removed on 2026-12-06 |
| republic_of_turkey ← ottoman_empire | 1922 | seizure | the caliph's title, **affirmed** (Ankara elected Abdülmecid II in 1922; the title axis died in 1924); legal tradition **repudiated**; political legitimacy **repudiated**, provisionally (2026-11-23) |

The Ottoman caliphate runs through the Mamluks because the Cairo Abbasid line is not a polity row ([Source](#source_type-and-source_id)). The 1453 row takes `later_byzantine_empire` (1204–1453), the row that held Constantinople until the conquest ([`polity.md`](./polity.md) open question 13, answered 2026-11-21); the claim was re-sourced on 2026-11-22, after the 1204 split was executed. The last row is why stance exists: an heir can deliberately *reject* an
axis, and that repudiation is itself historical data.

## The four tables

Each column is marked **authored** (a curator writes it), **computed** (the build derives it; never in the CSV) or **removed**. The target headers below are decided (2026-11-21).

### `csvs/inheritance_claim.csv` — one row per (heir, source)

Target header: `id,heir_polity_id,source_id,source_type,source_temporal_status,transfer_year,topology,mechanism,transfer_mode,exclusivity,provenance,note`

| column | kind | values |
|---|---|---|
| `id` | authored | snake_case, stable |
| `heir_polity_id` | authored | FK → `polity.id` |
| `source_id` | authored | FK → table named by `source_type`; see [Source](#source_type-and-source_id) |
| `source_type` | authored | `polity` \| `ethnicity` \| `religion` \| `civilization` \| `stateless_people` |
| `source_temporal_status` | computed for a polity source; authored for any other source | polity source: empty in the CSV ([Time](#time)). Other source: `ongoing` \| `abstract`; `prior` is not allowed |
| `transfer_year` | authored, **new**, required | integer; see [Time](#time). Required on every claim; column name and requirement decided 2026-11-21 |
| `end_year` | **deferred**, not in the target header | the year the heir renounced or dropped the claim; added when a real abandoned or renounced claim needs it (Decision log, 2026-11-21) |
| `topology` | authored | `continuation` \| `fission` \| `fusion` \| `secession` \| `absorption` |
| `mechanism` | authored | `transformation` \| `conquest` \| `partition` \| `collapse` \| `unification` \| `personal_union` \| `secession` \| `dissolution` \| `revival` \| `translatio` \| `title_transfer` \| `colonial_independence` |
| `transfer_mode` | authored; replaces `legitimacy_mode` (decided 2026-11-21) | `handover` \| `seizure` \| `assertion`; see [The mode](#the-mode) |
| `exclusivity` | authored | `exclusive` \| `shared`; see [Exclusivity](#exclusivity-and-title_key) |
| `provenance` | authored | **required** — curated claims always carry a receipt (editorial-policy §3) |
| `note` | authored | free text (no commas — semicolons) |
| `legitimacy_mode` | **removed** | `organic`, `claimed`, `fictive` are gone; replaced by the three-way mode |
| `temporal_gap_years` | **removed** from the CSV | computed ([Time](#time)) |

**Uniqueness:** (`heir_polity_id`, `source_type`, `source_id`). `source_type` is in the key because ethnicity and religion share some ids. Adding the transfer year to the key, so that two events between the same pair could both be recorded (the three partitions of Poland), is deferred until a real claim needs it (Decision log, 2026-11-21).

**`dynastic_change` is not a mechanism.** A pure change of ruling house is a
`polity_dynasty` row, never an inheritance claim.

**Computed per claim** (built into `data/inheritance/claims.json`, never authored):

| field | rule |
|---|---|
| `source_temporal_status` | polity source: `prior` when the source's `end_year` is on or before the transfer year, otherwise `ongoing`; an empty `end_year` is `ongoing`. Non-polity source: the authored value |
| `temporal_gap_years` | polity source: `max(0, transfer year - source end_year)`; 0 when the source's `end_year` is empty |
| `contested_with` | array of claim ids in contest with this claim ([Contests](#contests-computed)) |
| `contested_with_source` | boolean ([Contests](#contests-computed)) |

### `csvs/inheritance_axis.csv` — per-identity-axis payload

Target header: `claim_id,axis,stance,strength,title_key,note`

| column | kind | values |
|---|---|---|
| `claim_id` | authored | FK → `inheritance_claim.id` |
| `axis` | authored | see axis list below |
| `stance` | authored, **required** | `affirmed` \| `repudiated` \| `transformed`; `neutral` is **removed** |
| `strength` | authored, optional | 1–5; the scale is deferred, so existing numbers stay and nothing may chart them |
| `title_key` | authored, **new**, optional | snake_case name of a single-holder office; see [Exclusivity](#exclusivity-and-title_key) and [values in use](#title_key-values-in-use) |
| `note` | authored | free text |

**Axes**, in two groups that decide [when a row is written](#axis-rows):

- **Computable** (the build can see overlap from other tables): `territory` ← `polity_territory`, `ruling_ethnicity`, `state_religion` and `court_language` ← `polity.id_ruling_*`, `dynasty` ← `polity_dynasty`.
- **Non-computable:** `title`, `political_legitimacy`, `legal_tradition`, `administrative_apparatus`, `name_symbols`, `diplomatic_personality` (provisional).

Material overlap is derived, not stored here: the evidence columns in `derived/polity_succession.csv` and the tables above already hold it.

### `csvs/inheritance_recognition.csv` — perspectival legitimacy

Target header: `claim_id,observer_id,observer_type,degree,year,note`

| column | kind | values |
|---|---|---|
| `claim_id` | authored | FK → `inheritance_claim.id` |
| `observer_id` | authored | a **real historical entity** — FK → `polity.id` when `observer_type=polity` |
| `observer_type` | authored | `polity` \| `institution` (papacy, UN, …) |
| `degree` | authored | `recognized` \| `partial` \| `rejected` |
| `year` | authored, **new**, optional | empty or an integer; the year of the documented act |
| `note` | authored | free text |

"Is this succession legitimate?" has no single answer; it is indexed by
observer. *Don't collapse the perspectives, index them.* What may be written is in [Recognition rows](#recognition-rows).

### `csvs/axis_terminus.csv` — positive extinction

Unchanged.

| column | values |
|---|---|
| `polity_id` | FK → `polity.id` |
| `axis` | axis list above |
| `year` | when the axis died |
| `note` | free text |

In a sparse dataset, absence means "uncurated." Extinction must be recorded
**positively**: the caliphate did not fade away — it was abolished in 1924,
and that fact is a row.

## How to judge a claim

The owner's requirement: the logic used to judge one succession gives the same answer for every structurally identical case anywhere in the world. Each authored field below has a question; the answer maps to one value. Judge one claim at a time, and write it only after the owner approves it. Where a step rests on a PROPOSED item, return the claim to the owner rather than settling it.

### Is it a claim at all?

Write a claim when a **datable event** links an heir to a source: a transfer, or the heir's earliest documented assertion.

A claim may be acquired in mid-life, so not every claim sits on a polity boundary. Every polity boundary should end up with a claim or an `axis_terminus` row; the validator warns, not fails, when one does not (check 12).

Not an inheritance claim:

- A change of dynasty alone. It is a `polity_dynasty` row. (Decided before 2026-11-16.)
- A new title or state name alone. If the ruler, government and right to rule stay the same, it is one polity and one row, so there is no boundary to claim (decided 2026-12-12). The rule belongs in [`polity.md`](./polity.md) section 4. Moscow, the Tsardom and the Empire (1547, 1721) are the case: the owner approved the merge plan, and the three rows were merged into `russian_empire` (1283–1917) on 2026-12-26, with no claim at 1547 or 1721.
- A personal union by itself. A later fusion is a claim at the fusion.
- Suzerainty, vassalage, tribute, or investiture granted by a sovereign that goes on existing.
- A gradual drift with no datable event. Record a claim when a datable event exists.
- Recovering one's own territory from a temporary occupier: Kuwait from Iraq 1991, Ethiopia 1941 (decided 2026-11-22).
- A change of government inside one regime that the split rule does not make a new polity, where a row for the state spans nested rows for its successive governments. Only the outer state row carries inheritance claims; the nested rows carry none, and the change is treated like a change of dynasty alone (decided 2026-12-06; scope narrowed the same day). `republic_of_china` (1912–) carries the claims; `beiyang_government` and `nationalist_government` carry none, and Beiyang to Nationalist in 1928 is not a claim. The split rule wins: where it demands a new row (Yuan Shikai's `chinese_empire` 1915–1916 under `polity.md` clause 1; Song 1127), the umbrella row is the defect (`TODO.md` row 77), and any claim there stays parked until the rows are fixed. Rival governments (`wuhan_government` 1927, `wang_jingwei_regime`) are not successive governments: they are separate polities and may carry claims.

Whether a transition ends a polity is not decided here; that is the split rule in [`polity.md`](./polity.md) section 4, "When to split" (archived rationale: [`07-polity-split.md`](../brainstorm/succession/07-polity-split.md)). Clause 3 there, for a polity that loses its seat to conquest, was amended on 2026-11-16 and recast on 2026-11-22 as a continuity-of-government test: the polity is suspended if the same constituted government carried on elsewhere, and extinguished if that government was destroyed and a new one constituted. Byzantium 1204 is unchanged. Rebels in a civil war as an enemy force (`polity.md` open question 14, answered 2026-12-06) are recorded there. The clause belongs in `polity.md`; this is only a pointer.

### `source_type` and `source_id`

- When the thing was handed over or taken by force, the source is the polity it passed from. That follows from the mode, so no separate "holder" rule exists.
- When the heir declared the inheritance, the source is the government the heir itself declared it continues: the polity row that held that government at the transfer year, or the last row that held it if it had ended (decided 2026-11-24). For Byzantine-world claimants that is the government the heir names as the continuing Roman state: `byzantine_empire` up to 1204 and `later_byzantine_empire` (Nicaea, then Constantinople again from 1261) from 1204, although the Latins held the city from 1204 to 1261. It is never the Holy Roman Empire, and never a parallel claimant such as Trebizond or Epirus; nor, since the owner named `later_byzantine_empire` from 1204, the Latin Empire. The Holy Roman Empire's Roman claim of 962 takes `byzantine_empire`; Charlemagne's of 800 would too; Russia's of 1547 and Thessalonica's of 1227 take `later_byzantine_empire`.
- A line that is not a polity row cannot be a source. The Cairo Abbasid line is not a polity row, so the Ottoman caliphate is two claims: `mamluk_sultanate` ← `abbasid_caliphate` (1261, declared) and `ottoman_empire` ← `mamluk_sultanate` (1517, taken by force).
- A colonial unit that has its own polity row and its own government is the source of its independence claim, not its metropole (decided 2026-12-06). `india_from_british_raj` takes `british_raj`, not `united_kingdom`. Whether the metropole can be an observer in `inheritance_recognition` is open, with the rest of the observer set.

### The mode

The mode records a fact about how the thing passed, not a verdict on legitimacy; disputes about legitimacy live in `inheritance_recognition`. The three modes are **handed over**, **taken by force** and **declared**. The column is `transfer_mode` and the values are `handover`, `seizure` and `assertion` (decided 2026-11-21). Ask in order; the first answer that applies decides.

1. **Did anything pass from the source to the heir at a datable event?** That is: did the source itself hold the government, territory, or office-holder until the transfer? If no, the mode is `assertion`: the heir declares the inheritance on its own (doctrine, descent, marriage, a coronation by a third party, a name or symbol taken up, installing or hosting a member of the source's house after the source ended, by a different polity). Exception: when the source's own organs carried on and installed the ruler, go on to question 3, the collapse case (decided 2026-12-03).
2. **Did the heir obtain it by armed force against the source's government?** Conquest, a war of independence, or a revolution or coup in which revolutionary or rebel forces take the seat or the government by force. A cession, abdication or treaty signed while the heir's forces already held the source's seat also counts. "Forces already held the seat" means external or hostile forces, not the source's own army under its own office-holder (decided 2026-12-06). When the source's own office-holder obtains an abdication and the seat was not taken, the answer is no, even amid a revolution (decided 2026-12-06): the Qing abdication of 1912, obtained by the Qing premier Yuan Shikai with the Beiyang Army, is `handover`, as Cao Wei 220 is. Tang 618 is the contrast: Li Yuan had taken Chang'an in 617, before the abdication, so it is `seizure`. The heir's forces include a patron's forces acting for the heir: the Italian Social Republic 1943, Wang Jingwei's government 1940 and Manchukuo are `seizure`, not `handover` (decided 2026-11-22). If yes, `seizure`.
3. **Otherwise `handover`:** abdication, agreement, partition by compact, lawful constitutional procedure, negotiated independence. The collapse case (decided 2026-11-21; to be confirmed on real cases in the step 9 pilot, where `later_byzantine_from_byzantine`, 1204, is the first real case): also when the source's centre ceased to function and the heir, already a part of that government, carried on ruling its part. "Already a part of that government" means the heir's founder held **any office in the collapsed government** before the collapse; it does not require an office in the part the heir went on to rule (decided 2026-11-24). Michael I Komnenos Doukas, governor of Mylasa and Melanoudion before 1204 and with no post in Epirus, qualifies for Epirus in 1205. The collapse case also applies when organs of the source's own government, holding office before the collapse, carried on and installed the heir's ruler, even a member of the source's house. This takes precedence over question 1's "installing or hosting" example, which covers a different polity installing or hosting the house (Mamluk 1261 stays `assertion`). A rank in the source's ruling house alone is not an office (decided 2026-12-03).

**No earlier-break clause** (decided 2026-12-03). An office-holder who broke with a still-functioning centre gets a claim only through the ordinary questions: something passed by force at a datable event (question 2, `seizure`), or the heir declared the inheritance (`assertion`). Otherwise there is no claim.

Consequences:

- Standing on the land or in the old capital of a long-dead source is not a transfer. Italy holding Rome, Mexico holding Tenochtitlan and Otto I holding Rome are all `assertion` toward the ancient source.
- A restoration by the same house after the source was extinguished is `assertion`. It is told apart from a translatio by `mechanism = revival` and an `affirmed` `dynasty` axis row.
- A revolution or coup is `seizure` when revolutionary or rebel forces take the seat or the government by force, even when the ministries carry on (Russia 1917). An abdication obtained by the source's own office-holder, with the seat not taken, is `handover` even amid a revolution (Qing 1912).
- A non-polity source holds no government, territory or office-holder, so question 1 answers no and the mode is `assertion`.
- `handover` and `seizure` both mean the source held the thing until the transfer; check 7 in [Checks the validator enforces](#checks-the-validator-enforces) tests it.
- Mechanism and mode must agree (check 6).

Precedents, classified by the questions above. A new claim with the same structure takes the same mode.

| Claim | Mode | Why |
|---|---|---|
| Byzantine from Roman, 395 | handover | division by the empire's own arrangement |
| Ottoman from Byzantine, 1453 | seizure | conquest; the source is `later_byzantine_empire`, which held the seat until 1453 (re-sourced 2026-11-22) |
| Latin Empire from Byzantine, 1204 | seizure | conquest |
| Republic of Turkey from Ottoman | seizure | the Ankara assembly abolished the sultanate against the sultan |
| Holy Roman Empire's Roman claim, 962 | assertion | nothing passed from a Roman government |
| Russia's Byzantine claim | assertion | doctrine, marriage and a title. The source is `later_byzantine_empire`, the last row of the continuing Roman state, under the declared-source rule (re-sourced 2026-11-22; rule restated 2026-11-24) |
| Republic of China from Qing, 1912 | handover | abdication obtained by the source's own premier with the source's own army amid a revolution; no revolutionary, external or hostile force had taken Beijing (decided 2026-12-06) |
| Cao Wei from Eastern Han, 220 | handover | abdication; no army took the seat |
| Tang from Sui, 618 | seizure | the contrast case to Qing 1912: "In winter 617 Li Yuan occupied Chang'an" (snapshot *Tang dynasty*, oldid 1379356857), so the seat had been taken by force before Yang You's abdication in 618 (live *Emperor Gaozu of Tang*, revid 1389302928) (restated 2026-12-06) |
| Japan's annexation of Korea, 1910 | seizure | treaty signed under occupation. Cannot be encoded yet: `joseon` ends in 1897 and no Korean Empire row exists (`TODO.md` 61), so the gap check would fail |
| Czech Republic and Slovakia, 1993 | handover | negotiated. Cannot be encoded yet: `polity.csv` has only `czechoslovakia` (1918–1993) and no Czech Republic or Slovakia row |
| Eastern Han's claim on Western Han, 25 | assertion, mechanism revival | the source was extinguished in 9 |
| Mamluk from Abbasid, 1261 | assertion | Baybars installed an Abbasid in Cairo three years after Baghdad fell |
| Ottoman from Mamluk, 1517 | seizure | conquest; the Cairo caliph was taken with it |
| Republic of India from British Raj, 1947 | handover | negotiated independence: Britain decided to end British rule of India and announced the transfer of power, and the viceroy stayed on as the Dominion's governor-general; no war against the source's government (decided 2026-12-06) |
| Russian Federation from Soviet Union, 1991 | handover | no armed force against the Union's government; its president transferred his powers to Yeltsin and its own upper chamber dissolved it (decided 2026-12-12) |
| Southern Ming from Ming, 1644 (the decided case; no claim row yet) | handover | the collapse case with the organs clause (2026-12-03): Ming officials at Nanjing, part of the Ming government before Beijing fell, installed a Ming prince |
| Nicaea (`later_byzantine_empire`) from Byzantine, 1204 | handover | the collapse case: the Crusaders, not the heir, took the seat, and the Laskarid court, already part of the imperial government, re-constituted at Nicaea by members of the old government. The first real case of the rule. Consistent with the any-office reading of 2026-11-24; Theodore I Laskaris's own office before 1204 is still to be confirmed by a librarian |
| **PROPOSED:** Epirus (`despotate_of_epirus`) from Byzantine, 1205 (card 13; follows from the rule but is not approved as a claim) | handover | the collapse case under the any-office reading (2026-11-24): Michael I had held office in the imperial government (Mylasa and Melanoudion), though not in Epirus |

### `topology` and `mechanism`

**Topology, general rule** (decided 2026-12-12). The first answer that applies decides:

1. A declared claim (`assertion`) is `continuation`.
2. The source goes on and the heir is a new row: `secession`.
3. The source ended and the heir already existed: `absorption`. The Ottomans in 1453 and 1517.
4. The source ended with one new heir: `continuation`. Turkey in 1922.
5. The source ended with two or more new heirs: `fission`. The Latin Empire and Nicaea in 1204.

**Which new heirs count in steps 4 and 5** (decided 2026-12-12): every new state from the same event, within a year of the source's end, even if its claim isn't written yet. The Western Empire counts in 395, so `byzantine_from_roman` is `fission`. `kingdom_of_iraq` (1921) does not count for the Ottoman end in 1922, so Turkey is `continuation`.

**The same event** (decided 2026-12-12): a state counts if it took land the source still controlled when it ended, with no other state in between. The Western Empire counts in 395; `kingdom_of_iraq` (1921) does not. The limit of a year above is unchanged.

**A state that broke away shortly before the end** (decided 2026-12-12): it counts if it left during the same collapse, within a year of the source's end. Outer Mongolia, which declared independence in December 1911, counts for the Qing end in 1912, so `roc_from_qing` is `fission`. 1991 stays `fission`.

Not covered, and still decided case by case: an existing heir that takes from a source that goes on, and `fusion`. Mechanism has no general rule ([Open column questions](#open-column-questions)).

The general rule sits beside these earlier decisions and does not replace them:

- A colonial unit that ends in independence takes mechanism `colonial_independence`, always. For this case the mechanism records the cause and the topology the shape: a split into several heirs is recorded by the topology alone, never by mechanism `partition` (decided 2026-12-06).
- The topology of a colonial unit that ends in independence is decided by the number of heirs: one heir gives `continuation`, two or more give `fission` (decided 2026-12-06). The heirs counted are the claims of the same event: claims whose source is the colonial row and whose transfer year is within ±1 of that row's `end_year`. A later split of an heir (Bangladesh from Pakistan, 1971) does not count (decided 2026-12-06). `india_from_british_raj` and `pakistan_from_british_raj` are both `fission`/`colonial_independence`.
- Topology `secession` on a claim means: the source row continues, and the heir is a new row (decided 2026-12-06). Which row continues is decided by the split rule in [`polity.md`](./polity.md) section 4, where clause 2's seat test applies only when clause 3 does not. So a seat taken from a source that goes on existing gets `secession`; the taking of the core is recorded by `seizure` and `conquest`, not by the topology (decided 2026-12-06). The PRC in 1949, from the Republic of China, which continued at Taipei, is the case.

### Time

- **Transfer year** (authored). When the thing was handed over or taken by force, the year it changed hands. When the heir declared it, the year of the heir's earliest documented assertion.
  - It must fall inside the heir's lifetime; one year before the heir's `start_year` is tolerated.
  - An assertion made before the heir row began belongs to whichever polity row made it.
  - It is required on every claim (decided 2026-11-21).
- **`end_year`** is deferred: no claim carries one. It is added when a real abandoned or renounced claim appears (Decision log, 2026-11-21).
- **`source_temporal_status`.** For a polity source, leave it empty; the build computes it ([computed fields](#csvsinheritance_claimcsv--one-row-per-heir-source)). For a non-polity source, write `ongoing` if the source still existed as a living community at the transfer year, `abstract` if it is an idea; never `prior`.
- **The gap** is never authored.

### `exclusivity` and `title_key`

- **`exclusivity`** is a fact about the heir's own assertion. Ask: does the title or legitimacy the heir asserts admit one holder by its own terms (Emperor of the Romans, caliph, sole legitimate government of a country)? If yes, `exclusive`; otherwise `shared`. Whether rivals actually existed does not change the answer.
- `exclusivity` is a property of the **title**, not of the period. "Emperor of the Romans" is always `exclusive`, including the collegial period 395–476 (decided 2026-11-24). Colleagues are told apart from rivals by the mutual-recognition exception in [Contests](#contests-computed), never by marking a claim `shared`.
- Contests are keyed on the **title asserted**, not on the source ([Contests](#contests-computed)).
- **`title_key`** names the single-holder office in snake_case. Fill it on `title` and `political_legitimacy` axis rows that concern such an office, and on no other axis. Use a key from [the list in use](#title_key-values-in-use) when one fits, and add a new key to that list in the same change.
- A claim to be the sole legitimate government of a country carries its key on the `title` row, `affirmed`; its `political_legitimacy` row, if any, takes no key (decided 2026-12-06, following `turkey_from_ottoman`). The heir took the seat of government while rejecting the old regime's grounds of rule, so a key on `political_legitimacy` would force an `affirmed` stance the heir denied.
- An `exclusive` claim must carry at least one axis row with a `title_key`; otherwise its contests cannot be computed.

### Axis rows

- **Computable axes** (`territory`, `ruling_ethnicity`, `state_religion`, `court_language`, `dynasty`) get a row only when:
  - the stance is `repudiated` or `transformed`; or
  - the stance is `affirmed` although the ids differ; or
  - the heir explicitly grounded its claim on that axis (Russia and Orthodoxy).
- When a computable axis differs only because the transfer itself replaced the rulers, write no row; the difference stays computed. `repudiated` is kept for a deliberate act by the heir (decided 2026-12-06). `india_from_british_raj` has no `ruling_ethnicity` row for `english` → `indo_aryan_cluster`.
- Never write an axis row to cancel labelling noise in `polity.csv`; fix the label.
- **Non-computable axes** (`title`, `political_legitimacy`, `legal_tradition`, `administrative_apparatus`, `name_symbols`, `diplomatic_personality`) get a row when the heir did something deliberate about them.
- An heir that founds itself under a new name, instead of the source's, gets no `name_symbols` row. A `repudiated` row needs a documented act that rejects the inherited name (decided 2026-12-06; the same principle as the replaced-rulers rule above). `pakistan_from_british_raj` has no `name_symbols` row.
- An `affirmed` row on a non-computable axis also needs a documented act by the heir, as `repudiated` does. What the transfer itself set is not the heir's act (decided 2026-12-06). `india_from_british_raj` has no `name_symbols` row: the Dominion's name came with the transfer, and no act by the heir taking up the name is cited.
- The heir's act counts at any time after the transfer, if it concerns what came from this source and the note gives its date or reign (decided 2026-12-12). `turkey_from_ottoman` keeps its rows for the civil code of 1926 and the alphabet law of 1928. There is no year column, and contests still run from the transfer year.
  - An act may also come just before the heir begins: one year is allowed, as for the transfer year (decided 2026-12-12). Turkey's acts of November 1922 count, although `republic_of_turkey` starts in 1923.
- Every axis row has a stance: `affirmed`, `repudiated` or `transformed`.
- A claim with no axis rows is allowed only when it is `shared`; an `exclusive` claim needs a `title_key` row.
- `strength`: keep existing numbers; do not grade new ones against any scale until the scale is decided.

### Recognition rows

- A row records a **documented act by a historical actor** about this claim (did Russia recognize the Ottoman sultan as caliph? yes, by the Treaty of Küçük Kaynarca in 1774) — never a modern judgment, never an AI's opinion. Fill `year` when the act is dated.
- A rival's own competing claim is not an act of rejection. Implied rejection of rivals is computed from [contests](#contests-computed) and is never written as a recognition row.
- A documented act by which one heir accepts another as co-holder of the same office (co-emperors) is written as a `recognized` row; `recognized` is full recognition. Such rows in both directions suppress the contest between the two claims ([Contests](#contests-computed)). Recognising only a lesser or different office (Emperor of the Franks rather than of the Romans) is not full recognition and suppresses nothing; whether such an act is written as a `partial` row is still the owner's question on card 12.

### Contests (computed)

Contests are computed, never authored, and are keyed on the **title asserted**, not on the source. The mechanics below are decided (2026-11-21). They were built in step 7 on 2026-12-06, earlier than first planned, and are subject to revision by the step 9 pilot.

- A claim is **active** from the transfer year to the heir's `end_year` (claim `end_year` is deferred).
- When an `axis_terminus` row ends the heir's axis that carries a `title_key` (same heir, same axis), the claim stops counting in contests on that `title_key` from the terminus year. The claim itself does not end, and claim `end_year` stays deferred (decided 2026-11-23).
- Two claims are **in contest** when both are `exclusive`, both have an `affirmed` axis row with the same `title_key`, and their active periods overlap. Periods that only touch (one ends in year Y, the other begins in year Y) do not overlap, so an ordinary succession is not a contest.
- **Colleague exception** (decided 2026-11-24): two claims are **not** in contest when each heir fully recognises the other as a co-holder of the same office. Read from `inheritance_recognition`: claim A has a row with `observer_id` = B's heir and `degree` `recognized`, and claim B has a row with `observer_id` = A's heir and `degree` `recognized`. Both directions are required; `partial` or a missing row leaves the contest. No new column. Example: `byzantine_from_roman` and `western_roman_from_roman` (395) are both `exclusive` on `roman_emperor` and are colleagues, not rivals. Whether the suppression covers the whole overlap or starts at the later of the two rows' `year` is PROPOSED ([below](#proposed-awaiting-the-owner)).
- An `exclusive` claim with an `affirmed` `title_key` row on a polity source whose computed status is `ongoing` is also **in contest with the source itself** (`contested_with_source`).

## `title_key` values in use

The validator checks only the format (check 9). A vocabulary table is deferred until the keys in use show what it needs; until then this list is the reference. Add a key here when a claim first uses it.

| `title_key` | Office |
|---|---|
| `roman_emperor` | Emperor of the Romans |
| `caliph` | the caliphate |
| `government_of_china` | the sole legitimate government of China (first used by `roc_from_qing`, 2026-12-06) |

## Pipeline

```
csvs/inheritance_*.csv + csvs/axis_terminus.csv
  → code/makejson/inheritance.js            (part of make:all)
  → data/inheritance/{claims,terminus}.json (claims nest axes + recognition)
  → scripts/validate.js                     (FKs + full enum vocabulary)
```

Target build (decided 2026-11-21): each claim in `claims.json` carries `transfer_year`, `transfer_mode`, the [computed fields](#csvsinheritance_claimcsv--one-row-per-heir-source) under their existing names, `title_key` on axis entries and `year` on recognition entries. The rename of `legitimacy_mode` to `transfer_mode` is decided (2026-11-21) and is a breaking change under [`api.md`](./api.md) section 5: the old field name was emitted alongside the new one for one commit with the same value, and the pages moved in the same change. The alias was dropped on 2026-12-06.

`code/generate-successions.js` is a **candidate suggester**: it writes
proposed edges + evidence to `derived/polity_succession.csv`; the
`succession-curator` drafts the real ones as claims here.

## Curation discipline

- Every claim: `provenance` required (validator-enforced); every field judged by [How to judge a claim](#how-to-judge-a-claim); split questions go to the [split rule](#is-it-a-claim-at-all).
- Deferred, deliberately: the strength scale and the valid-observer set
  ([`05-open-questions.md`](../brainstorm/succession/05-open-questions.md) §4–5).

## Migration status

1. ✅ Canonical doc + curated tables + generator + validation, in the 2026-11-01 shape
2. ✅ `generate-successions.js` demoted to candidate suggester
3. ⬜ Owner answers the blocking questions in `graph.md` section 6. Q2, Q5 and Q10 were answered on 2026-11-16, and Q1, Q4, Q7 and Q9 in part. On 2026-11-21 Q7 was answered in full; every proposed part of Q1, Q2, Q4, Q5 and Q10 was decided; under Q6 the non-polity status was decided and the uniqueness widening deferred; claim `end_year` was deferred; and `polity.md` question 13 was answered under Q9 (see the [Decision log](#decision-log)). Still open: Q1's de jure part; Q3; Q4's ownership of `fission`, `fusion` and `continuation`; Q6's source tables, the colonial source entity for a unit with no polity row of its own (the case with its own row was answered on 2026-12-06), and the claim id format; Q8; Q9's table design, with the period-label table still PROPOSED; and Q11, Q12, Q14 and Q15
4. ✅ Owner confirms or rejects each item under [Proposed, awaiting the owner](#proposed-awaiting-the-owner) (2026-11-21), except the two items still on that list: the period-label table, which stays PROPOSED until a real case needs it, and the frontend claim-view shape
5. ✅ Approved rules and the target shape written in this file (2026-11-16; the shape was decided 2026-11-21)
6. ✅ Regrade the 9 seeded claims under [How to judge a claim](#how-to-judge-a-claim), one claim at a time with the owner's approval; `ottoman_from_abbasid` becomes the Mamluk and Ottoman pair. `hre_from_western_roman` (`exclusive`) is re-sourced: under the declared-source rule the 962 claim takes `byzantine_empire`, not `western_roman_empire`. All five `exclusive` seeds (`ottoman_from_byzantine`, `ottoman_from_abbasid`, `turkey_from_ottoman`, `hre_from_western_roman`, `russia_from_byzantine`) would have failed check 8 until the `title_key` column existed and the regrade filled it (both done 2026-12-06). Done 2026-11-22: `ottoman_from_byzantine` and `russia_from_byzantine` re-sourced to `later_byzantine_empire`; their recognition rows from `tsardom_russia` and `ottoman_empire` deleted, because each recorded the observer's own rival claim rather than an act of rejection (the computed contest on `roman_emperor` carries it). Added 2026-11-22: `later_byzantine_from_byzantine` (1204; `handover` under the collapse case, `fission`, `collapse`, one `title` axis row), and the `latin_from_byzantine` recognition row from `byzantine_empire` deleted, because it recorded Nicaea's own rival claim and reconquest rather than an act of rejection. Approved `title_key` values, to fill when the column is built in step 7: `ottoman_from_byzantine` `title` row → `roman_emperor`; `later_byzantine_from_byzantine` `title` row → `roman_emperor`; `russia_from_byzantine` `political_legitimacy` row only → `roman_emperor` (its `title` row takes none, since "Tsar" alone is not a single-holder office). Approved 2026-11-22, to execute in step 7 (Decision log, 2026-11-22): `hre_from_western_roman` is retired and replaced by `hre_from_byzantine`, with source `byzantine_empire`, transfer year 962, `assertion`, mechanism `translatio`, `exclusive`, and `title_key` `roman_emperor` on the `title` row only. Its `byzantine_empire` recognition row is deleted as an implied rejection, now computed as `contested_with_source`, unless a datable act of rejection is cited later. The axis note "revived after a 486-year vacancy" and the claim note "the paradigm translatio case" are rewritten: Byzantium held the title throughout, and Charlemagne's coronation in 800 is the earlier case. Approved 2026-11-22, to execute in step 7 (Decision log, 2026-11-22): `ottoman_from_abbasid` is retired and replaced by two claims. `mamluk_from_abbasid`: 1261, `assertion`, `continuation`, mechanism `translatio` (a different polity hosted the Abbasid house; the house did not revive its own state), `exclusive`, `title_key` `caliph`, with `title` and `political_legitimacy` rows `affirmed` and strength left empty. `ottoman_from_mamluk`: 1517, `seizure`, `absorption`, `conquest`, `exclusive`, `title_key` `caliph`; the old `title` (strength 5) and `political_legitimacy` (strength 4) rows move here. The Safavid recognition row moves to `ottoman_from_mamluk` and stays, since the Safavids did not claim the caliphate themselves. The Mamluk recognition row is deleted: the Mamluks are now the source, and the row recorded their own claim. The note on `ottoman_from_mamluk` must call the story of al-Mutawakkil handing the title to Selim I a later tradition. Checked 2026-11-22 against the local Wikipedia snapshot (2026-10-31): the Abbasid Caliphate article calls it "a legend that was elaborated in the 19th century" (not the 18th), while the Ottoman Empire article states an official transfer in 1517; the note cites the first and flags the conflict. Approved 2026-11-23, to execute in step 7 (Decision log, 2026-11-23): `turkey_from_ottoman` keeps `seizure` and `exclusive`, with transfer year 1922 (the sultanate was abolished on 1 November 1922; the heir row starts in 1923, inside the one-year tolerance) and `title_key` `caliph` on the `title` row. This replaces the `shared` proposal in card 6 of the Rome-cluster cards. Applied 2026-11-23: the `title` row's stance is `affirmed` (was `repudiated`), strength unchanged, because on 19 November 1922 the Grand National Assembly at Ankara elected Abdülmecid II caliph (live English Wikipedia, *Abdülmecid II*, revid 1387207963, retrieved 2026-11-23 and not the 2026-10-31 snapshot, "Tenure as caliph", citing Britannica; not a registered source, so no `fact_source` row); and the `axis_terminus` row for 1924 moved from `ottoman_empire` to `republic_of_turkey`, which also removes a row that postdated its polity's end in 1922. The claim's `end_year` stays deferred: the 1924 abolition is the title axis dying, not the claim ending. The `political_legitimacy` row stays `repudiated` with no `title_key`: a provisional choice that can be revisited (the owner, 2026-11-23: "거부로 일단 둬도 별 문제 없을 거 같은데", "leaving it as repudiated for now seems fine"). The caliph's style changed from Emîrü'l-Mü'minîn to Halîfe-i Müslimîn (same article, citing TDV); this was considered and not treated as a stance change, so the `title` row stays `affirmed`, not `transformed` (the owner: "굳이 기는 한데", "not worth changing"). Decided 2026-11-23 (Decision log, 2026-11-23): no claim `ottoman_from_seljuk_rum` (card 10). Rum had been an Ilkhanid vassal since 1243 and held no effective power over Osman's land around 1299, so nothing passed; the drum-and-standard investiture is an unverified tradition (live English Wikipedia, *Osman I*: "Not a single written source survives from Osman's reign", and the history was recorded only from the 15th century), so no assertion is datable either. The start boundary of `ottoman_empire` is left with a check-12 warning, with no claim and no `axis_terminus` row. The seed claim `ottoman_from_seljuk_rum` and its two axis rows were removed on 2026-12-06. Decided 2026-11-24 (Decision log, 2026-11-24): no claim `seljuk_rum_from_seljuk` (card 9). No effective power passed: Suleiman ibn Qutalmish took the land from Byzantium, and the Great Seljuk state never held it. No assertion is datable: the snapshot *Sultanate of Rum* (oldid 1382953767) says Kilij Arslan II (r. 1156–1192) was the first known Rum ruler to use the title sultan, so "Sultan of Rûm from 1077" is a retrospective description. "Sultan of Rum" is a territorial title that does not point at the Great Seljuk polity, and the house link is carried by the `seljuk` tag in `polity_dynasty`. The claim is retired, and its claim row and four axis rows are deleted in step 7, like the HRE and Abbasid retirements. `seljuk_rum`'s start boundary keeps a check-12 warning. Malik-Shah's 1084 recognition is not recorded, because it has no claim to attach to. Approved 2026-11-24, to execute in step 7 (Decision log, 2026-11-24): card 7, `russia_from_byzantine`, takes transfer year 1547 (the heir's first year; earlier Muscovite assertions belong to the open `grand_duchy_moscow` claim), `assertion`, source `later_byzantine_empire`, and `title_key` `roman_emperor` on the `political_legitimacy` row only. Card 8, `later_byzantine_from_byzantine`, takes transfer year 1204, `handover` under the collapse case, and keeps its one `title` axis row with empty strength, under the rule not to grade new rows. Its `title_key` `roman_emperor` was approved on 2026-11-22. Both were recorded first and applied on 2026-12-06, when the transfer year, mode and `title_key` columns arrived. Open: whether the 1774 Küçük Kaynarca assertion is a claim of its own. The snapshot does not tie the caliphate to 1774, so a librarian must fetch the Ottoman Caliphate and Küçük Kaynarca articles before the question goes to the owner. (The curator's view in the 2026-12-12 card is that 1774 is recognition by Russia, not a new assertion; the owner has not decided it.) Open: the Muscovite assertions before 1547 (the 1472 marriage, the double-headed eagle, the Third Rome letters); dating the earliest documented assertion waits for a `source-*` librarian. Since the merge (2026-12-26) the uniqueness key allows only one claim from `russian_empire` on this source, so they can no longer be a separate `grand_duchy_moscow` claim; the question is now the transfer year of `russia_from_byzantine`. It stays 1547 under the merge-plan entry of the Decision log (2026-12-12), but the [Time](#time) rule (earliest documented assertion) points to 1497 (Ivan III's eagle seal), and 1497 against 1547 has not been put to the owner. Done 2026-12-06: cards 3, 4 and 5 approved (Decision log, 2026-12-06), so every seed is regraded. The CSVs now carry the target headers and every approved value above: `ottoman_from_abbasid` replaced by `mamluk_from_abbasid` and `ottoman_from_mamluk`, `hre_from_western_roman` by `hre_from_byzantine`, and `ottoman_from_seljuk_rum` and `seljuk_rum_from_seljuk` deleted with their axis rows. The two open items above stay open. On 2026-12-12 the Safavid recognition row was deleted and `latin_from_byzantine` took topology `fission` (Decision log)
7. ✅ (2026-12-06; the `legitimacy_mode` alias was dropped in its own commit the same day) Build the target shape once confirmed: CSV headers, the [validator checks](#checks-the-validator-enforces), the computed fields in `inheritance.js` (contest periods on a `title_key` must stop at the heir's `axis_terminus` year for that axis; see [Contests](#contests-computed)), DDL and load SQL, `api.md` with the `legitimacy_mode` alias for one commit, and the pages moved
8. ✅ (2026-12-06) Clean the generator (`graph.md` Q8): ~~fix or remove `related_ethnicity`~~ (removed 2026-12-03), delete the redundant loop, drop `type` from both DDL files, and review the `derived/` diff (byte-identical, 3,839 rows). Renaming the candidate file stays open under Q8
9. ⬜ Pilot by hand. Done: British Raj to India and Pakistan, and ROC and PRC (2026-12-06); the Ottoman chain and `ottoman_empire → republic_of_turkey`, re-checked under the current rules (2026-12-12; [`2026-12-12-pilot-ottoman-chain.md`](../brainstorm/succession/2026-12-12-pilot-ottoman-chain.md)); `russian_federation` from `soviet_union`, 1991 (2026-12-12). In progress, Russian chain: 1547 and 1721 are not claims, the three rows are merged into `russian_empire` and `russia_from_byzantine` is re-judged on it (2026-12-26); 1917–1922 needs two new rows from a `curator`, the Russian Republic (1917) and the Russian SFSR (1917–1922), and then three claims, none approved, which go to the owner one at a time. Left: Mexico, Gran Colombia, Carthage, three caliphs, Han revival; the collapse case, first met in `later_byzantine_from_byzantine` (1204). Revise the schema if the pilot breaks it, before any bulk work
10. ✅ Add the claim route as an addition, updating `api.md` in the same commit
11. ✅ Frontend view over claims, with candidates as labelled evidence
12. ⬜ Curate further by query need, walking references first
13. ⬜ Stop serving candidates as `successors` / `predecessors` **last**, following the `api.md` breaking-change rule (candidates stay in `derived/` as evidence)

## How to validate

Done means the validator passes and the project owner has approved the claim.

**Enforced** (target shape, built in step 7 on 2026-12-06): checks 1–12 below, plus foreign keys and the `provenance` format (`wp:`, `wd:`, `panel:` or `ref:`).

### Checks the validator enforces

Each check fails the run, except check 12, which warns.

1. Headers match the target headers above.
2. Enums: `transfer_mode` is `handover`, `seizure` or `assertion`; `stance` is present and is `affirmed`, `repudiated` or `transformed`.
3. `source_temporal_status` is empty for a polity source, and `ongoing` or `abstract` for any other source; `prior` is not allowed.
4. Uniqueness on (`heir_polity_id`, `source_type`, `source_id`), as enforced today. Adding the transfer year is deferred (Decision log, 2026-11-21).
5. The transfer year is present and an integer on every claim, from the heir's `start_year` minus 1 to the heir's `end_year` (no upper bound when that is empty). Claim `end_year` is deferred, so no clause checks it.
6. **Mechanism and mode agree** — `conquest` requires `seizure`; `translatio` and `revival` require `assertion`.
7. **Gap rule:** a claim handed over or taken by force from a polity source has a computed gap of 0. A gap of 1 is tolerated, because years are whole numbers and two events can fall in consecutive years.
8. An `exclusive` claim has at least one axis row with a non-empty `title_key`.
9. `title_key` is snake_case and appears only on `title` and `political_legitimacy` rows.
10. Recognition `year` is empty or an integer.
11. `dynastic_change` is never a mechanism.
12. Warning, not error, at first: every polity boundary has a claim or an `axis_terminus` row. A start boundary is covered only by a claim with that polity as heir whose transfer year is within the polity's `start_year` ±1. An end boundary is covered by a claim with that polity as source whose transfer year is within its `end_year` ±1, or by an `axis_terminus` row on that polity. A claim acquired in mid-life covers no boundary (decided 2026-12-06).

## Current state (measured 2026-12-12)

| Table | Rows |
|---|---:|
| `inheritance_claim.csv` | 14 |
| `inheritance_axis.csv` | 30 |
| `inheritance_recognition.csv` | 1 |
| `axis_terminus.csv` | 1 |

## Open column questions

Moved here from `graph.md`. `graph.md` section 6 holds the ranked questions.

- `id`: format.
- `source_type`: `civilization` and `stateless_people` have no table. Whether to add a `dynasty` source type for descent claims (Fatimid, Solomonic, "the Han"). Whether a colonial unit with no polity row of its own needs a source entity distinct from its metropole (the case with its own row and government was decided 2026-12-06).
- `topology`: which term owns `fission`, `fusion` and `continuation`; `07-polity-split.md` also uses them as mechanisms.
- `topology`: the general rule of 2026-12-12 ([`topology` and `mechanism`](#topology-and-mechanism)) leaves open an existing heir that takes from a source that goes on, and `fusion`.
- `mechanism`: no general rule says which value to choose. Decided case (2026-12-06): a colonial unit that ends in independence takes `colonial_independence`.
- `mechanism`: whether `personal_union` stays in the list.
- `strength`: the scale.
- `title_key`: a vocabulary table, deferred until the keys in use show what it needs.
- `diplomatic_personality`: provisional.
- `observer_type`: values, and which observers fill the set.
- Recognition key: the key (`claim_id`, `observer_id`) allows one row per observer per claim, so an observer who first recognized and later rejected a claim cannot have both acts recorded.
- Sources that kept a title and lost the government: `mughal_empire` runs to 1857 through the pensioner emperors, while `abbasid_caliphate` ends in 1258 although the caliphs continued in Cairo. One convention is needed; the end year decides the computed status and gap of every claim on these rows.

## Decision log

- 2026-11-01: this file owns the table definitions; `graph.md` keeps the candidate and claim boundary.
- 2026-11-01: each succession is decided one claim at a time; computed candidates are evidence only.
- 2026-11-16: the mode is redefined three ways (handed over, taken by force, declared) and judged by three ordered questions. It replaces `legitimacy_mode` (`organic`, `claimed`, `fictive`), which had values but no rule for choosing them.
- 2026-11-16: no separate holder rule; when the thing was handed over or taken by force, the source is the polity it passed from. Replaces no rule.
- 2026-11-16: the transfer year is authored; for a polity source, `source_temporal_status` and the gap are computed from it. Replaces an authored status (`latin_from_byzantine` was `prior` while its source ran to 1453) and an authored `temporal_gap_years` with no rule for what it measured from (the seeded values are 0, 486 and 94, and `ottoman_from_abbasid` carries 0 although its source ended in 1258).
- 2026-11-16: `exclusivity` stays authored, as a fact about the heir's own assertion; contests are computed and keyed on the title asserted, not on the source. Replaces an unruled column under which the three claims on the Byzantine title were split without a rule (Ottoman and Russian `exclusive`, Latin `shared`), and the open choice in `graph.md` Q7.
- 2026-11-16: axis rows on computable axes only for a non-affirmed stance, an affirmed stance across differing ids, or an explicit grounding; on non-computable axes for a deliberate act; stance required and `neutral` removed. Replaces "store an axis row only where there is a stance or a claim" and a nullable four-value stance.
- 2026-11-16: the Cairo Abbasid line is not a polity row; `ottoman_from_abbasid` is replaced by Mamluk from Abbasid (1261) and Ottoman from Mamluk (1517).
- 2026-11-16: the owner amended the split rule for a polity that loses its seat to conquest; recorded in `polity.md`.
- 2026-11-16: whether proclaiming a new state name or title alone creates a polity stays open, for a pilot on the Chinese dynastic chain.
- 2026-11-21: the owner confirmed the split-rule amendment (`byzantine_empire` ends at 1204; Nicaea is a separate row). It follows that the Byzantine 1204–1261 case needs no interruption marker (`graph.md` Q9); this was not confirmed separately. The data split is not executed; whether the post-1261 empire is a new row stays open (`polity.md` open question 13; answered below, 2026-11-21).
- 2026-11-21: the mode column is `transfer_mode`, with values `handover` (handed over), `seizure` (taken by force) and `assertion` (declared). Replaces the column name `legitimacy_mode`. This is a breaking API rename, so `legitimacy_mode` is emitted alongside `transfer_mode` with the same value for one commit ([Pipeline](#pipeline)).
- 2026-11-21: a transfer year is required on every claim. Replaces silence. The column name `transfer_year` was decided separately below (2026-11-21).
- 2026-11-21: deferred, not adopted: widening uniqueness to (`heir_polity_id`, `source_type`, `source_id`, transfer year). The key stays (`heir_polity_id`, `source_type`, `source_id`) until a real claim needs a second transfer year for the same heir and source. Reason: none of the 9 current claims needs it.
- 2026-11-21: `polity.md` open question 13 is answered (recorded in `polity.md`): the empire restored in 1261 is not a new row, and the Nicaea row continues to 1453, because recapturing the seat is not a split event. Consequence: once the 1204 split is executed, the 1453 Ottoman `seizure` claim and the 1547 Russian assertion take the Nicaea row as their source. The split is not yet executed in the data.
- 2026-11-21: the collapse case under `handover` (question 3): when the source's centre ceased to function and the heir, already a part of that government, carried on ruling its part. Replaces having no rule for that case. It is to be confirmed on real cases in the step 9 pilot.
- 2026-11-21: a non-polity source is always `assertion`, since it holds no government, territory or office-holder. Replaces silence.
- 2026-11-21: mechanism and mode must agree (check 6): `conquest` requires `seizure`; `translatio` and `revival` require `assertion`. Replaces independent columns.
- 2026-11-21: check 7 tolerates a gap of 1, because years are whole numbers and two events can fall in consecutive years. Replaces a strict gap of 0.
- 2026-11-21: the transfer year falls inside the heir's lifetime, from the heir's `start_year` minus 1 to its `end_year`, with no upper bound when that is empty (check 5). An assertion made before the heir row began belongs to the row that made it. Replaces silence.
- 2026-11-21: deferred, not adopted: claim `end_year`. It is added when a real abandoned or renounced claim appears. Reason: none of the 9 current claims needs it.
- 2026-11-21: recognition `year`, empty or an integer (check 10). Replaces undated recognition. This unblocks `TODO.md` 36.
- 2026-11-21: a polity source with an empty `end_year` has status `ongoing` and gap 0. Replaces silence.
- 2026-11-21: for a non-polity source, `source_temporal_status` is authored as `ongoing` (a living community at the transfer year) or `abstract` (an idea); `prior` is not allowed (check 3). Replaces an authored status with `prior` allowed.
- 2026-11-21: a `title_key` axis column, only on `title` and `political_legitimacy` rows. It is format-checked only (snake_case, check 9), and the [in-use list](#title_key-values-in-use) is a reference, not a vocabulary table. Replaces having no field to key contests on.
- 2026-11-21: an `exclusive` claim must carry at least one axis row with a non-empty `title_key` (check 8), so zero-axis claims are allowed only when `shared`. Replaces allowing every zero-axis claim.
- 2026-11-21: the contest mechanics as written in [Contests](#contests-computed): active periods, overlap, a contest with an ongoing source, and the fields `contested_with` and `contested_with_source`. They are implemented after the step 9 pilot. Replaces having no contest computation. (Built in step 7 on 2026-12-06 instead; see that day's entry.)
- 2026-11-21: active periods that only touch (one ends in year Y, the other begins in year Y) do not overlap, so an ordinary succession is not a contest. Closes the open column question on touching periods.
- 2026-11-21: implied rejection is computed from contests and never written as recognition. Replaces recognition rows that record a rival's own claim as a rejection.
- 2026-11-21: whether rivals existed does not change `exclusivity`. Replaces silence.
- 2026-11-21: not claims on their own: a personal union alone; suzerainty, vassalage, tribute or investiture by a sovereign that goes on existing; a drift with no datable event. Extends the dynastic-change rule.
- 2026-11-21: a claim may be acquired in mid-life, and every polity boundary should end with a claim or an `axis_terminus` row; the validator enforces this as a warning first, not an error (check 12). Replaces the assumption that claims sit only on polity boundaries.
- 2026-11-21: for a declared inheritance, the source is the entity the assertion names, the latest row that bore it before the transfer year; when rows overlap, the latest is the one with the later `end_year`. The Holy Roman Empire in 962 takes `byzantine_empire`. Replaces silence and closes the open column question on overlapping rows. Superseded on 2026-11-24 by R-C (the declared source), below.
- 2026-11-21: "Mandate transfer" alone does not admit an edge (`graph.md` Q1); dynastic boundaries are tested against the split clauses. Narrows the `02-type-system.md` exception to the dynastic rule.
- 2026-11-21: `topology` and `mechanism` stay on the claim (`graph.md` Q4). Closes the open column question whether topology belongs there; which term owns `fission`, `fusion` and `continuation` stays open.
- 2026-11-21: the column name `transfer_year`.
- 2026-11-21: the target table headers and the `claims.json` fields, with `legitimacy_mode` emitted alongside `transfer_mode` for one commit. Replaces the 2026-11-01 shape.
- 2026-11-22: mode question 2's "armed force against the source's government" includes a patron's forces acting for the heir; the Italian Social Republic 1943, Wang Jingwei 1940 and Manchukuo are `seizure`, not `handover`. Replaces silence on proxy force.
- 2026-11-22: recovering one's own territory from a temporary occupier is not a claim (Kuwait from Iraq 1991, Ethiopia 1941). Extends the "not claims" list.
- 2026-11-22: split clause 3 in `polity.md` section 4 is recast as a continuity-of-government test (suspended if the same constituted government carried on elsewhere; extinguished if it was destroyed and a new one constituted); recorded in `polity.md`. Byzantium 1204 is unchanged. It answers `graph.md` Q1's item on a government in exile: one that holds no territory carries on if it is the same constituted government.
- 2026-11-22: `hre_from_byzantine` replaces `hre_from_western_roman` (the owner answered "continue" to the card listing these values, then "ok 다 승인"): source `byzantine_empire`, transfer year 962, `assertion`, mechanism `translatio`, `exclusive`, `title_key` `roman_emperor` on the `title` row only; the `byzantine_empire` recognition row is deleted as an implied rejection, now computed as `contested_with_source`, unless a datable act of rejection is cited; the claim note and the `title` axis note are rewritten. To execute in step 7. Replaces the seed sourced to `western_roman_empire` with an authored gap of 486.
- 2026-11-22: the Abbasid split exactly as recorded in [Migration status](#migration-status) step 6 (the owner answered "ok 다 승인" to the card listing every value): `mamluk_from_abbasid` (1261, `assertion`, `continuation`, `translatio`, `exclusive`, `title_key` `caliph`; `title` and `political_legitimacy` rows `affirmed` with empty strength) and `ottoman_from_mamluk` (1517, `seizure`, `absorption`, `conquest`, `exclusive`, `title_key` `caliph`; the old `title` 5 and `political_legitimacy` 4 rows move here). The Safavid recognition row moves to `ottoman_from_mamluk` and stays (deleted 2026-12-12, below); the Mamluk recognition row is deleted; the `ottoman_from_mamluk` note calls the al-Mutawakkil handover a legend elaborated in the 19th century and flags the conflicting Ottoman Empire article. To execute in step 7. Replaces `ottoman_from_abbasid` and fills the values the 2026-11-16 entry left open.
- 2026-11-22: the step 6 approval records were first written by the main session outside its write set; re-authored by succession-curator the same night.
- 2026-11-23: `turkey_from_ottoman` exactly as recorded in [Migration status](#migration-status) step 6 (the owner answered "ok" to card 6 in this form): transfer year 1922, `seizure`, `exclusive`, `title_key` `caliph` on the `title` row, which is `affirmed`; the 1924 `axis_terminus` row moves to `republic_of_turkey`; claim `end_year` stays deferred. Reason: a transfer year follows when real power was fully lost (the sultanate, 1 November 1922), and the title is a separate axis that can die later (the caliphate, 3 March 1924). The Grand National Assembly at Ankara took the caliph's title together with power, electing Abdülmecid II on 19 November 1922, rather than rejecting it. The stance and terminus are applied; the step-7 columns are to execute in step 7. Replaces the card-6 proposal to make the claim `shared` with no `title_key`, and the seed's `repudiated` title row.
- 2026-11-23: an `axis_terminus` row on the heir for an axis that carries a `title_key` stops the claim counting in contests on that key from the terminus year; the claim does not end, and claim `end_year` stays deferred (the owner answered "1 ok"). Computed in step 7. Reason: `turkey_from_ottoman` affirms `caliph` from 1922 and the caliphate died in 1924, so an open active period would put it in contest with every later caliph claim. Replaces active periods that run to the heir's `end_year` regardless of an axis terminus.
- 2026-11-23: no claim `ottoman_from_seljuk_rum` (the owner answered "yes" to card 10): no effective power passed from Rum, an Ilkhanid vassal since 1243, to Osman around 1299, and the investiture tradition is unverified, so there is no datable assertion. The `ottoman_empire` start boundary keeps its check-12 warning. Replaces the seeded claim (`continuation`, `transformation`, `organic`, `shared`), which is to be removed.
- 2026-11-23, provisional and open to revisit: `turkey_from_ottoman` `political_legitimacy` stays `repudiated` (the owner: "거부로 일단 둬도 별 문제 없을 거 같은데", "leaving it as repudiated for now seems fine"); its `title` row stays `affirmed` despite the style change from Emîrü'l-Mü'minîn to Halîfe-i Müslimîn (the owner: "굳이 기는 한데", "not worth changing"). Replaces the "pending the owner" flag of the same day.
- 2026-11-24: no claim `seljuk_rum_from_seljuk` (the owner answered "yes" to the card-9 question, whether the house link is only a dynasty tag, so that there is no claim): no effective power passed, since the land was Byzantine; no assertion is datable, since the snapshot names Kilij Arslan II (r. 1156–1192) as the first known Rum ruler to use the title sultan; and "Sultan of Rum" is a territorial title that does not point at the Great Seljuk polity, while `polity_dynasty` carries the house link. The claim row and its four axis rows are deleted in step 7. The `seljuk_rum` start boundary keeps its check-12 warning, and the 1084 recognition is not recorded. Same principle as card 10. Replaces the seeded claim (`secession`, `secession`, `organic`, `shared`).
- 2026-11-24: cards 7 and 8 confirmed as drafted (the owner answered "7 8 ok"). `russia_from_byzantine`: 1547, `assertion`, source `later_byzantine_empire`, `title_key` `roman_emperor` on `political_legitimacy` only. `later_byzantine_from_byzantine`: 1204, `handover` under the collapse case, with one `title` row and empty strength. This is the first real case of the collapse case, still to be confirmed in the step 9 pilot. To execute in step 7. Replaces the seeds' `fictive` and `organic` modes and their missing transfer years.
- 2026-11-24, R-A, colleague versus rival (the owner answered "추천대로", "as recommended", to the three rules drafted from the adversarial review of cards 4, 5 and 11–14, restating the goal "전부 다 if else 로 만드는 게 목표다 succession은", "the goal is to make all of succession if-else"): `exclusivity` stays a property of the title, and "Emperor of the Romans" is always `exclusive`, including 395–476. Two claims are not in contest when each heir fully recognises the other as a co-holder of the same office, read from `recognized` rows in both directions; no new column. Consequence: card 11 (`western_roman_from_roman`, 395) and card 3 (`byzantine_from_roman`) become `exclusive` with `roman_emperor`, plus mutual `recognized` rows **pending a cited act**: no act of mutual recognition in 395 is cited yet, and until one is, R-A computes a contest between them for 395–476. Replaces the second reading's `shared` answer to break A and the open choice among options (a)–(c) in the Rome-cluster cards.
- 2026-11-24, R-B, the collapse-case test (same answer, "추천대로"): "already a part of that government" means any office in the collapsed government, not office in that province. Consequence, PROPOSED and not approved as a claim (claims are approved one at a time): card 13 would take a 1205 claim `epirus_from_byzantine`, `handover`, collapse case, besides the 1227 `assertion` (live English Wikipedia, *Michael I Komnenos Doukas*, oldid 1376380628: governor of Mylasa and Melanoudion before 1204). Nicaea (card 8) is consistent under the same test. Replaces the card-13 draft's "no claim at 1205", which read the test as office in Epirus.
- 2026-11-24, R-C, the declared source (same answer, "추천대로"): the source of a declared inheritance is the government the heir itself declared it continues; for Byzantine-world claimants the Constantinople government, `byzantine_empire` up to 1204 and `later_byzantine_empire` from 1204; never the Holy Roman Empire and never a parallel claimant such as Trebizond or Epirus. Replaces the 2026-11-21 tie-break "the latest row that bore it before the transfer year; when rows overlap, the one with the later `end_year`". No approved claim changes source (`hre_from_byzantine`, `russia_from_byzantine`), and the drafted card-13 1227 assertion gets the same row under both rules.
- 2026-12-03, the organs clause (the owner: "남명은 명확히 이어졌다고 봐야", "Southern Ming clearly continued"): under the collapse case, organs of the source's own government that carried on and installed the heir's ruler make the transfer a `handover`, even when the ruler is a member of the source's house. It takes precedence over question 1's installing example, which stays for a different polity installing or hosting the house (Mamluk 1261, `assertion`). Southern Ming 1644 is the case. Evidence: `docs/brainstorm/succession/2026-12-03-collapse-ab-experiment.md` (arm B). Replaces the unresolved conflict between rule A and the installing example.
- 2026-12-03, no earlier-break clause (the owner: "계승은 주장도 있고 나머지는 if else 유사성검사", "succession is claims; the rest is the if-else similarity check"): an office-holder who broke with a still-functioning centre gets a claim only through the ordinary questions: something passed by force at a datable event (question 2, `seizure`), or the heir declared the inheritance (`assertion`). Otherwise there is no claim, and continuity is left to the computed candidates, which never decide. Soissons (Aegidius, 461) is judged on its own card. Replaces arm B's proposed clause (ii).
- 2026-12-06: cards 3, 4 and 5 confirmed as redrafted on 2026-11-24 under R-A, R-B and R-C (the owner approved all three as redrafted; [`2026-11-22-rome-cluster-cards.md`](../brainstorm/succession/2026-11-22-rome-cluster-cards.md)). `byzantine_from_roman`: 395, `handover`, `fission`/`partition`, `exclusive`, `title_key` `roman_emperor` on the `title` row. `ottoman_from_byzantine`: 1453, `seizure`, `absorption`/`conquest`, `exclusive`, `roman_emperor` on the `title` row. `latin_from_byzantine`: 1204, `seizure`, `absorption`/`conquest` (topology changed to `fission` 2026-12-12, below), `exclusive`, `roman_emperor` on the `title` row. The card-3 `recognized` row from `western_roman_empire` is not written, because no act is cited. With no `western_roman_from_roman` claim yet, the colleague exception cannot apply, so `byzantine_from_roman` is computed in contest on `roman_emperor` with every overlapping `exclusive` claim on that key. Replaces the seeds' `organic` and `claimed` modes, the `shared` value on `byzantine_from_roman` and `latin_from_byzantine`, and their missing transfer years.
- 2026-12-06: `title_key` `caliph` sits on the `title` row only, for both `mamluk_from_abbasid` and `ottoman_from_mamluk`; their `political_legitimacy` rows take no key (the owner answered in a question dialog). Replaces the 2026-11-22 approval's silence on which row carries the key.
- 2026-12-06: the `latin_from_byzantine` `title` note is rewritten to Baldwin I's attested style, *imperator a Deo coronatus Romanorum moderator et semper augustus*, citing the snapshot *Latin Empire* (oldid 1382912684), as card 5 recommended (the owner answered in a question dialog). Replaces "Emperor of Romania claimed by Baldwin of Flanders".
- 2026-12-06, a factual note and not a rule change: the contest mechanics of 2026-11-21 were built in step 7, not after the step 9 pilot, and stay subject to revision by that pilot. For the two PROPOSED details of the colleague exception, `build-owner` implemented the simplest readings: the suppression covers the whole overlap, and it does not clear `contested_with_source`. Both stay PROPOSED ([below](#proposed-awaiting-the-owner)).
- 2026-12-06: check 12 coverage is defined (the owner answered in a question dialog). A start boundary is covered only by a claim on that heir with a transfer year within `start_year` ±1. An end boundary is covered by a claim on that source with a transfer year within `end_year` ±1, or by an `axis_terminus` row. A claim acquired in mid-life covers no boundary. So the 2026-11-23 and 2026-11-24 notes that the `ottoman_empire` and `seljuk_rum` starts keep their check-12 warnings still hold, although `ottoman_empire` now heirs claims from 1453 and 1517. Replaces an undefined "has a claim".
- 2026-12-06: step 7 done: the CSVs, validator, `inheritance.js`, DDL, load SQL, `api.md` and the pages carry the target shape. The `legitimacy_mode` alias was dropped in its own commit the same day.
- 2026-12-06, the colonial source (the owner adopted the recommendation in a question dialog; step 9 pilot card [`2026-12-06-pilot-british-raj-india.md`](../brainstorm/succession/2026-12-06-pilot-british-raj-india.md), question 1): a colonial unit with its own polity row and its own government is the source of its independence claim, not the metropole; for the Raj the topology is `fission`. Answers the colonial-source part of `graph.md` Q6 for units with their own row. Replaces silence; the alternative, `united_kingdom` as source with `secession`, would have left the Raj's 1947 end uncovered.
- 2026-12-06, the colonial mechanism (same dialog, question 2): a colonial unit that ends in independence is always `colonial_independence`; a split into several heirs is recorded by the topology alone. Replaces the free choice between `partition` and `colonial_independence`.
- 2026-12-06, replaced versus repudiated (same dialog, question 3): a computable axis that differs only because the transfer itself replaced the rulers gets no row; `repudiated` is kept for a deliberate act by the heir. Replaces silence in the computable-axis rule, which read literally would have written a `repudiated` row for every decolonisation and conquest.
- 2026-12-06: `india_from_british_raj` approved as drafted (same dialog): 1947, `handover`, `fission`, `colonial_independence`, `shared`, no `title_key`, one `name_symbols` `affirmed` row cited to the snapshot *British Raj* (oldid 1382806725). The first step 9 pilot claim. `pakistan_from_british_raj` is drafted on the same card, PROPOSED.
- 2026-12-06, a new name (the owner adopted the recommendation in a second question dialog; Pakistan card, question 1): an heir that founds itself under a new name instead of the source's gets no `name_symbols` row; `repudiated` needs a documented act that rejects the inherited name. The same principle as the replaced-rulers rule. Replaces silence on whether a new name is a deliberate act.
- 2026-12-06, colonial topology by heir count (same dialog): a colonial unit that ends in independence takes `continuation` with one heir and `fission` with two or more. Replaces having no rule.
- 2026-12-06: `pakistan_from_british_raj` approved as drafted (same dialog, question 2): 1947, `handover`, `fission`, `colonial_independence`, `shared`, no `title_key`, no axis rows; rows are added when a librarian cites them. Closes Pakistan's 1947 start boundary under check 12.
- 2026-12-06, `affirmed` needs an act (the owner, in a third question dialog, after the audit of the pilot): an `affirmed` row on a non-computable axis needs a documented act by the heir, as `repudiated` does; what the transfer itself set is not the heir's act. Consequence: the `india_from_british_raj` `name_symbols` row approved earlier the same day is deleted, and the claim is `shared` with no axis rows. Replaces "a deliberate act" read as covering what the transfer set.
- 2026-12-06, which heirs count for the colonial topology (same dialog): the heirs are the claims of the same event, those whose source is the colonial row and whose transfer year is within ±1 of that row's `end_year`; a later split of an heir (Bangladesh, 1971) does not count. Replaces having no rule for which heirs are counted.
- 2026-12-06, nested rows (the owner adopted the recommendation in a question dialog, re-asked after the audit with corrected premises; step 9 pilot card [`2026-12-06-pilot-roc-prc.md`](../brainstorm/succession/2026-12-06-pilot-roc-prc.md), question 1): when a row for a state spans nested rows for its own successive governments, only the outer state row carries inheritance claims; a change of government inside it is not a claim, like a change of dynasty alone. Reason: claims on the nested rows computed contests between the Republic of China and its own governments, and lost the ROC–PRC contest after 1949. Replaces having no rule for overlapping rows of one state.
- 2026-12-06, rebels as an enemy force (same dialog, question 2): `polity.md` open question 14 is answered for rebels: a seat lost to domestic rebels in a civil war counts as an enemy force under split clause 3, so the Republic of China continues as one row after 1949; Rabbani 1996–2001 fits. Coups by the polity's own army are not covered by this answer. Recorded here for the claims it decides; the clause text belongs in `polity.md`.
- 2026-12-06, the sole-government key (same dialog, question 3): a claim to be the sole legitimate government of a country carries its key on the `title` row, `affirmed`; `political_legitimacy` takes no key, as in `turkey_from_ottoman`. Replaces silence on where such a key goes.
- 2026-12-06, external or hostile forces (same dialog, question 4): in mode question 2, "forces already held the seat" means external or hostile forces, not the source's own army under its own office-holder; the Qing abdication of 1912 is `handover`, as Cao Wei 220 is. This resolves defect D1 of `TODO.md` row 76 for 1912 (its 907 and 1736 cases are not judged here). Replaces an ambiguity between question 2 and the Cao Wei precedent.
- 2026-12-06, a seat taken from an ongoing source (the owner adopted the recommendation in a question dialog; ROC and PRC card, question T): topology `secession`, read as "a new polity arose while the source continues"; `seizure` and `conquest` record the taking of the core. Applies to `prc_from_roc`, written later the same day. Replaces silence on a topology for a rival that takes the core while the source survives elsewhere.
- 2026-12-06: `roc_from_qing` approved exactly as in section 7 of the ROC and PRC card (same dialog): 1912, `handover`, `continuation`/`transformation`, `exclusive`, one `title` row `affirmed` with `title_key` `government_of_china`, citing the Republic's National Council electing Yuan on 13 February 1912 and the Provisional Constitution, as the heir's own acts (snapshot *Beiyang government*, oldid 1379595143). `government_of_china` is added to the keys in use.
- 2026-12-06: `prc_from_roc` approved (the owner, in a question dialog): source `republic_of_china`, 1949, `secession`/`conquest`, `seizure`, `exclusive`. One `title` row `affirmed` with `government_of_china`, citing the proclamation's statement that the new government is "the sole legal government" (live English Wikipedia *Proclamation of the People's Republic of China*, revid 1389897698, retrieved 2026-12-06, not the snapshot; an English translation that the librarian saw in a search hit and did not read in full). One `legal_tradition` row `repudiated`, citing the 1949 abolition of the Kuomintang laws and the Six Codes (live *Legal history of China*, revid 1389692510; *Six Codes*, revid 1375893467). No `political_legitimacy` row. With `roc_from_qing`, the build computes the ROC–PRC contest on `government_of_china` from 1949.
- 2026-12-06, revolution versus abdication (the owner, in a question dialog after the audit of the ROC and PRC diff): a revolution or coup is `seizure` when revolutionary or rebel forces take the seat or the government by force (Russia 1917); when the source's own office-holder obtains an abdication and the seat was not taken, it is `handover` even amid a revolution (Qing 1912). Tang 618 stays `seizure` as the contrast case: Li Yuan occupied Chang'an in winter 617, before the abdication of 618. Replaces the conflict between mode question 2 and the consequence "a revolution is `seizure` even when the ministries carry on".
- 2026-12-06, the scope of the nested-row rule (same dialog): the split rule wins. The nested-row rule covers only a change of government inside one regime that the split rule does not make a new polity (Beiyang to Nationalist). Where the split rule demands a new row (`chinese_empire` 1915–1916; Song 1127), the umbrella row is the defect (`TODO.md` row 77) and claims there stay parked. Rival governments (`wuhan_government`, `wang_jingwei_regime`) are separate polities and may carry claims. Replaces the first wording, which listed `chinese_empire` and `wuhan_government` among the nested rows.
- 2026-12-06, the meaning of `secession` (same dialog): claim topology `secession` means the source row continues and the heir is a new row; which row continues is decided by `polity.md`, where clause 2's seat test applies only when clause 3 does not. Replaces the reading "a new polity arose while the source continues" without a pointer to the split rule.
- 2026-12-12, late acts (the owner, in a question dialog on the Ottoman chain re-check, [`2026-12-12-pilot-ottoman-chain.md`](../brainstorm/succession/2026-12-12-pilot-ottoman-chain.md), question 1): the heir's act behind an axis row counts at any time after the transfer, if it concerns what came from this source and the note gives its date or reign. No year column is added. Acts dated before the heir row begins (Turkey, November 1922) are not settled by this (decided later the same day, below). Replaces silence on how long after the transfer an act may fall.
- 2026-12-12, the general topology rule (same dialog, question 2): an `assertion` is `continuation`; otherwise, a source that goes on with a new heir gives `secession`; a source that ended gives `absorption` when the heir already existed, `continuation` with one new heir and `fission` with two or more. An existing heir taking from a source that goes on, `fusion`, and every mechanism stay case by case. Which new heirs count (year window, land, heirs with no claim row) is not settled by this (decided later the same day, below). The colonial, `secession` and nested-row rules of 2026-12-06 stand beside it. Consequence: `latin_from_byzantine` changes from `absorption` to `fission`, since 1204 ended the source and left the Latin Empire and Nicaea as new heirs. Replaces having no general rule for topology, and the `absorption` approved for that claim on 2026-12-06.
- 2026-12-12, recognition of the Ottoman caliphate (same dialog, question 3): the `safavid_empire` row on `ottoman_from_mamluk` is deleted, because no documented act was found; it may return if a dated act is found. A `russian_empire` row, `recognized`, 1774, is added for the Treaty of Küçük Kaynarca. No row is written for the Patriarchate of Constantinople. Replaces the 2026-11-22 decision that the Safavid row stays. Whether 1774 is also a claim of its own stays open ([Migration status](#migration-status) step 6).
- 2026-12-12, the Ottoman and Turkish rows (same dialog, question 4): `ottoman_from_byzantine` `name_symbols` changes from `transformed` to `affirmed`, citing the Byzantine ceremonies and symbols taken up under Mehmed II and his heirs. The notes on the Ottoman and Turkish axis rows now name and cite the heir's act, and `ottoman_from_mamluk` and `turkey_from_ottoman` take new notes and provenance. The `ottoman_from_mamluk` `title` note records that the sources disagree about Selim I. Modes, transfer years, keys and strengths are unchanged. Replaces notes that named no act, and the `transformed` stance resting on Constantinople as capital.
- 2026-12-12, an act just before the heir begins (the owner answered "ok" to the recommendation in chat; `TODO.md` 111): an heir's act may come up to one year before the heir begins, as already allowed for transfer years. Turkey's acts of November 1922 count. Replaces the open point in the late-acts entry above.
- 2026-12-12, which new heirs count (same answer; `TODO.md` 112): every new state from the same event, within a year of the source's end, even if its claim isn't written yet. Turkey (1922) stays `continuation`, 395 stays `fission`, and Iraq (1921) does not count. Replaces the open point in the general topology entry above.
- 2026-12-12, a new title or state name (the owner, in a question dialog on the Russian chain pilot, question 1). The option chosen: “No, it stays one polity. If the ruler, government and right to rule stay the same, it is one row.” It went on: the three Russian rows would merge into one, with no succession at 1547 or 1721; at least three other pairs need checking; the Chinese state names follow the same rule; and the owner sees the merge plan first. So the rule is decided and the Russian merge is agreed in principle but not carried out. Answers the state-name part of `graph.md` Q1. Replaces the 2026-11-16 entry that left it to a pilot on the Chinese chain.
- 2026-12-12, Russia 1917–1922 (same dialog, question 2): two rows are to be added by a `curator`, the Russian Republic (1917) and the Russian SFSR (1917–1922). The three claims that follow are not approved and go to the owner one at a time. Replaces a gap of five years with no row for a government of Russia. The card's reason for proposing it: one claim from `russian_empire` to `soviet_union` cannot pass checks 5 and 7 together.
- 2026-12-12, the same event (same dialog, question 3): “A state counts if it took land the source still controlled when it ended, with no other state in between.” The Western Empire counts in 395; Iraq in 1921 does not. Completes the entry above on which new heirs count. Replaces having no test. The other two points of `TODO.md` 113 stay open.
- 2026-12-12: `russian_federation_from_soviet_union` approved as drafted (same dialog, question 4): 1991, `handover`, `fission`, `dissolution`, `shared`, no `title_key`, and one `diplomatic_personality` row, `affirmed`, citing Yeltsin's letter to the UN of 24 December 1991. It is the first use of that axis. Sources call Russia both the successor and the continuator of the Soviet Union, and the note records both. It covers the end of `soviet_union` and the start of `russian_federation` under check 12. No general rule follows for a seat with one holder (`TODO.md` 76, D4), nor for the order of split clauses 1 and 2 (D3).
- 2026-12-12, the Russian merge plan (the owner, in a second question dialog on the Russian chain pilot, [`2026-12-12-pilot-russian-chain.md`](../brainstorm/succession/2026-12-12-pilot-russian-chain.md), decision 5). The option chosen: “Merge as planned”. One row replaces `grand_duchy_moscow`, `tsardom_russia` and `russian_empire`: id `russian_empire`, 1283–1917, shown as “Russia (Moscow, Tsardom, Empire)”. “The titles of 1547 and 1721 are kept in the row's note and on the history panels. A table of dated names can come with the Chinese pilot.” Links to the two retired ids stop working. The validator's start-year comparison is to compare tenure years, with its limit not raised. The owner was shown Ivan IV's “new dimension of power” (1547) and the succession decree of 1722 first. Consequence for this table: `russia_from_byzantine` takes heir `russian_empire`, and its transfer year stays 1547. Recorded 2026-12-26; the merge and the change to `russia_from_byzantine` were applied the same day (the heir is `russian_empire`; the claim is now acquired in mid-life and covers no boundary). Replaces the agreement in principle of the title-rule entry above.
- 2026-12-12, the Third Rome claim (same dialog, decision 6). The option chosen: “Keep, disputed, to 1917”. “Peter I set the idea aside, but no act renouncing it was found. The Ottoman claim also runs to its end because it was never formally dropped, so both get the same treatment. No schema change.” So `russia_from_byzantine` keeps `exclusive` and the `political_legitimacy` key `roman_emperor`, the key row's note marks the dispute, and the claim runs to the heir's end in 1917; no claim `end_year` is added. Recorded 2026-12-26; written the same day, after the merge. Replaces the open point of `TODO.md` 86 on where the contest ends.
- 2026-12-12, a state that broke away shortly before the end (same dialog, decision 7). The option chosen: “Yes, within a year”. “Counts if it left during the same collapse, within a year of the end. The 1912 claim, Republic of China from the Qing, changes from continuation to fission. 1991 stays fission.” Added beside the same-event test under [`topology` and `mechanism`](#topology-and-mechanism). Consequence: `roc_from_qing` topology `continuation` becomes `fission`, citing the Provisional Government of Khalkha's proclamation of 1 December 1911 “announcing the end of Qing rule” (live *Mongolian Revolution of 1911*, oldid 1366270452, retrieved 2026-12-26, not the snapshot); written 2026-12-26. The same article's lead says Outer Mongolia “declared its independence from the Manchu-led Qing China during the Xinhai Revolution”. The row's note records one limit: the article does not mention the abdication of 12 February 1912. Replaces the `continuation` approved for `roc_from_qing` on 2026-12-06, and completes the same-event test for states that left before the end.

### Proposed, awaiting the owner

Design choices drafted where the owner's decisions were silent. None is decided.

- The interruption marker is a fact about a polity row, carried by a table of period labels that will also hold conventional period names (`graph.md` Q9); would replace having no home for it. It stays PROPOSED because no real case needs it yet.
- A real-power test under [Is it a claim at all?](#is-it-a-claim-at-all): a transfer year and a claim follow when effective power passed, not nominal suzerainty or a title. The owner applied it on 2026-11-23 to `turkey_from_ottoman` (1922, not 1924) and to card 10 (no claim from a vassal Rum), but did not state it as a general rule; would replace mode question 1's narrower "did the source itself hold the government, territory, or office-holder".
- A founding-land test for topology (card 9 draft, R1–R2, in [`2026-11-22-rome-cluster-cards.md`](../brainstorm/succession/2026-11-22-rome-cluster-cards.md)): `secession` only when the source held the heir's founding land, itself or through forces under its command; land won from a third party on the heir's own account gives an `assertion` with topology `continuation`. Not applied, since card 9 became no claim. Codex objected that founding-land provenance alone is too absolute for exile or delegated-conquest continuations (Mughal ← Timurid, Córdoba ← Umayyad, Ayyubid ← Zengid), and should be one factor alongside political continuity and the source's survival. Since 2026-12-12 the general topology rule ([`topology` and `mechanism`](#topology-and-mechanism)) decides these cases without asking about founding land. Adopting this test would amend that rule, and it must not contradict the meaning of `secession` decided on 2026-12-06.
- Two details of the colleague exception (R-A, 2026-11-24) that the owner's rule leaves silent. (1) Timing: the suppression starts at the later of the two `recognized` rows' `year`, and covers the whole overlap only when both years are empty; would make a recognition granted years after the rivalry began (Michael I, 812) suppress only from then on. (2) Scope: whether the same mutual rows also clear `contested_with_source`, which compares a claim with its source rather than with another claim. Would replace silence. Built meanwhile (2026-12-06) on the simplest readings, which are not decided: the whole overlap is suppressed, and `contested_with_source` is not cleared.
- The frontend claim-view shape in `graph.md` section 4, "Frontend JSON": the `kind`, `citations` and `evidence` fields, per-axis `overlap`, `recognition` and `citations`, and the "Required" bullets there; would replace serving claims without them.
