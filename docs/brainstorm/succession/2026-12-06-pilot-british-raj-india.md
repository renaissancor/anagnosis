# Step 9 pilot: British Raj to India (1947) — India and Pakistan DECIDED

**Decided 2026-12-06.** In a question dialog the owner adopted all three recommendations below and approved `india_from_british_raj` as drafted in section 11. The approved values are: 1947, `handover`, `fission`, `colonial_independence`, `shared`, no `title_key`, and one `name_symbols` `affirmed` row. **Revised the same day** after the audit: the owner ruled in a third question dialog that an `affirmed` row on a non-computable axis also needs a documented act by the heir, and that what the transfer itself set is not the heir's act. The `name_symbols` row was therefore deleted, and `india_from_british_raj` is a `shared` claim with no axis rows. The same dialog ruled which heirs count for the colonial topology: the claims of the same event, with the colonial row as source and a transfer year within ±1 of its `end_year`; Bangladesh 1971 does not count. The audit also found that "a mutually agreed plan" overstated the snapshot, which says only that Mountbatten allowed "less than six months for a mutually agreed plan for independence". The notes now rest on Britain's decision to end British rule and the transfer of power. The conditional axis rows (`diplomatic_personality` and `administrative_apparatus`) were not written; they wait for a librarian's citation. The three rules are now in `docs/model/inheritance.md` (Decision log, 2026-12-06). The Pakistan card at the end of this file was decided the same day.

Drafted 2026-12-06 by `succession-curator` for the owner. Below, as first drafted: **nothing here is decided, and no CSV row is written.** The procedure is "How to judge a claim" in `docs/model/inheritance.md`, run in order. Markers: [S] the local Wikipedia snapshot (`sources/wikipedia/2026-10-31`); [flag] not in the snapshot, so a `source-*` librarian must confirm it before the claim is written.

The snapshot holds only one article for this card: *British Raj*, oldid 1382806725. It has no article on the Republic of India, the Dominion of India, Pakistan, the Partition of India or the Indian Independence Act 1947.

## 0. Rows

| Row | In `polity.csv`? | Values |
|---|---|---|
| `british_raj` | yes | 1858–1947; `english`, `english`, `protestant`, `imperial_monarchy` |
| `republic_of_india` | yes | 1947–; `indo_aryan_cluster`, `hindi_urdu`, `hinduism`, `democratic_republic` |
| `pakistan` | yes | 1947–; `indo_aryan_cluster`, `hindi_urdu`, `sunni`, `democratic_republic` |
| `united_kingdom` | yes | 1801– (the metropole) |
| Dominion of India, 1947–1950 | **no** | `republic_of_india` starts in 1947, so the dataset treats the Dominion and the Republic as one row |
| Company rule in India, before 1858 | **no** | `british_raj`'s 1858 start has no source row |

Whether the 1950 republic is a split (a change of head of state from the Crown to a president) is the split rule's question (`polity.md`, section 4; `graph.md` Q1, state names), not this card's. If a curator later admits `dominion_of_india`, this claim's heir moves to it unchanged, and a separate 1950 question arises. The card is written against the rows as they are.

Candidate evidence (`derived/polity_succession.csv`, which decides nothing): `british_raj → republic_of_india`, `replacement`, shared `deccan|ganges_plain|punjab`, gap 0; `british_raj → pakistan`, `replacement`, shared `indus_valley|punjab`, gap 0.

## 1. Is it a claim at all?

Yes. There is a datable event: on 15 August 1947 "the Dominion of India, (later Republic of India) with Jawaharlal Nehru as the prime minister, and the viceroy, Louis Mountbatten, staying on as its first governor-general came into being" [S]. In 1947 "the British Raj was partitioned into two sovereign dominion states: the Union of India (later the Republic of India) and Dominion of Pakistan" [S].

It is none of the "not a claim" cases:
- It is not a change of dynasty alone.
- It is not a personal union.
- It is not suzerainty. The princely states were under suzerainty, but they are not the heir.
- It is not a drift with no datable event.
- It is not the recovery of one's own territory from a temporary occupier. No Indian polity row held this territory before the Raj and returned, and 89 years of Crown rule (from 1858 [S]) is not temporary. The Kuwait and Ethiopia precedents need a pre-existing heir; India has none.

## 2. `source_type` and `source_id`

The mode (section 3) is `handover`, so the source is the polity the thing passed from. The declared-source rule (R-C) applies only to `assertion` and is not used.

- **Reading A (recommended):** `source_type` `polity`, `source_id` `british_raj`. The Raj had its own government, the Government of India under the governor-general in Calcutta [S]. It held its own international membership: "As India, it was a founding member of the League of Nations and a founding member of the United Nations in San Francisco in 1945" [S]. It is the row that ends in 1947. Computed: status `prior` (it ends in 1947, on the transfer year), gap 0.
- **Reading B:** `source_id` `united_kingdom`, the metropole. Computed: status `ongoing`, gap 0. The topology then becomes `secession`, since the source goes on. The Raj's 1947 end boundary is left with no claim, so check 12 warns unless an `axis_terminus` row is added.

**How the card depends on `graph.md` Q6** (colonial source entity, open). Under A, the existing `british_raj` row is the colonial source entity, and Q6 is answered for this case without a new table. Under B, every colonial row (`british_raj`, `thirteen_colonies`, `british_caribbean`) stops being a source and becomes only a territory label. That would contradict the Raj's own government and League and UN seats [S]. Owner question 1.

## 3. The mode

- **Question 1: did anything pass from the source at a datable event?** Yes. The government passed: the viceroy stayed on as the first governor-general of the Dominion [S]. The territory passed as well. So the mode is not `assertion`. The organs clause is not reached, because it belongs to question 3's collapse case, and the source did not collapse: Britain "decided to end British rule of India" and announced in early 1947 its intention of transferring power [S].
- **Question 2: did the heir take it by armed force against the source's government?** No. There were mutinies in the armed services in January 1946 [S], but Britain "decided to end British rule of India" and announced in early 1947 its intention of transferring power [S]; Mountbatten then advanced the date for the transfer of power [S]. It was not a war of independence. No cession was signed while the heir's forces held the seat.
- **Question 3: `handover`.** "Negotiated independence" is listed in question 3 by name. The Act of Parliament that carried it out (Indian Independence Act 1947) is [flag]; the recommendation does not depend on it.

Check 7: `handover` with gap 0 passes.

## 4. Transfer year

**1947.** The transfer was on 15 August 1947 [S]. That is inside `republic_of_india`'s lifetime (start 1947), and it equals `british_raj`'s `end_year`. Check 5 passes.

## 5. Topology and mechanism

- **Topology, under reading A: `fission`.** The source ended in 1947 and became two states [S], as in the `byzantine_from_roman` 395 precedent. Under reading B it is `secession`, because the source goes on.
- **Mechanism:** `colonial_independence` or `partition`. The vocabulary has both, and no rule chooses between them (inheritance.md, Open column questions: "no rule says which value to choose"). Check 6 constrains neither, since only `conquest`, `translatio` and `revival` are tied to a mode.
  - Recommended: `colonial_independence`. The mechanism records why the source ended (a colonial unit became independent), and the topology already records the shape (one became two). That keeps the two columns independent, so each can be chosen by a single if-else.
  - `partition` would record the shape twice, and would give India and a single-heir case such as Ceylon 1948 different mechanisms for the same cause. Owner question 2.

## 6. Exclusivity and `title_key`

**`shared`, with no `title_key`.** The test: does the title or legitimacy the heir asserts admit one holder by its own terms?
- India did not assert a single-holder office. The office the Raj carried, Emperor of India [S: "The monarch was officially known as Empress or Emperor of India"], belonged to the British monarch, not to the Indian state, and the heir did not take it up [flag: the style was dropped in 1948].
- India did not claim to be the sole legitimate government of the Raj's territory. It accepted Pakistan.

What India arguably asserted alone is the continuing international personality, the UN seat [flag]. That is not an office, and check 9 forbids a `title_key` on the `diplomatic_personality` axis. See schema break 3.

## 7. Axis rows

**Computable axes:**

| Axis | Values | Row? |
|---|---|---|
| `territory` | shared `deccan`, `ganges_plain`, `punjab` | no; affirmed with the same ids, so it is computed |
| `ruling_ethnicity` | `english` → `indo_aryan_cluster` | **open (owner question 3).** The literal rule writes a row when the stance is `repudiated`. But the heir made no act about the British: the rulers changed because of the transfer itself. Recommended: no row, with the difference left to the build |
| `state_religion` | `protestant` → `hinduism` | no; no act. The `hinduism` label on a secular state looks like label noise (a defect, section 13), and a row must not be written to cancel noise |
| `court_language` | `english` → `hindi_urdu` | a row candidate only if a librarian confirms that English stayed an official language of the Union [flag]. That would be `affirmed` although the ids differ, which the rule allows. Not proposed until cited |
| `dynasty` | the Raj carries `hanover` 1858–1901 in `polity_dynasty`; India carries none | no |

**Non-computable axes** (a row only for a deliberate act by the heir):

| Axis | Proposed | Evidence |
|---|---|---|
| `name_symbols` | `affirmed`, empty strength | The Raj was "commonly called India in contemporaneous usage" and joined the League and the UN "as India" [S]; the heir is the "Dominion of India" [S]. Keeping the name is the heir's act; Pakistan took a new name |
| `diplomatic_personality` | `affirmed`, empty strength, **conditional** | The Raj, "as India", was a founding UN member in 1945 [S]. That India kept that seat after 1947 while Pakistan was admitted as a new member is [flag]. The axis is provisional |
| `administrative_apparatus` | `affirmed`, **conditional** | The viceroy stayed on as governor-general [S], and the railways were amalgamated after 1947 [S]. That the Indian Civil Service and the Government of India Act 1935 carried on is [flag] |
| `legal_tradition` | none until cited | common-law continuity is [flag] |
| `political_legitimacy` | none | no cited act; popular sovereignty under the 1950 constitution is [flag] and belongs to the open 1950 question |
| `title` | none | Emperor of India was the British monarch's style; dropping it was a United Kingdom act, not the heir's [flag] |

Strength stays empty on every new row, under the rule not to grade new rows.

## 8. Recognition rows

None proposed. Two candidates, both [flag]: the United Nations treating India as the continuing member (`observer_type` `institution`), and Pakistan's position on that. The British act that granted independence is the source's own handover. Whether the source can also be an observer of the claim it handed over is not covered by the rules (break 5).

## 9. Boundary coverage (check 12, ±1 year)

| Boundary | Covered by | Status |
|---|---|---|
| `republic_of_india` start, 1947 | this claim (transfer year 1947) | covered |
| `british_raj` end, 1947 | this claim (source, 1947) | covered under reading A; uncovered under reading B |
| `pakistan` start, 1947 | only a separate claim `pakistan_from_british_raj` | uncovered until that card |
| `british_raj` start, 1858 | needs a Company-rule row or a claim from `mughal_empire` (ended 1857) | uncovered, out of scope |

## 10. Pakistan, the second heir

A second claim, `pakistan_from_british_raj`, is needed, on its own card (claims are decided one at a time). Its expected shape is the same: 1947, `handover`, `fission`, the mechanism chosen in question 2, `shared`. Its `name_symbols` row would be absent or `repudiated`, since Pakistan took a new name.

The schema handles two heirs:
- The uniqueness key (`heir_polity_id`, `source_type`, `source_id`) differs by heir.
- `fission` on both claims is the symmetric case, as in 395.
- Two `shared` claims with no `title_key` compute no contest.

What the schema does not express is the asymmetry in international law: India as the continuing state, Pakistan as a new one [flag]. Under reading A both are `fission`, and the asymmetry lives only in the provisional `diplomatic_personality` axis. The alternative, India `continuation` and Pakistan `secession`, would describe the Raj's end as something other than a split while the Raj row still ends in 1947. Not recommended; recorded as break 3.

## 11. The claim in one table (PROPOSED)

| Field | Value |
|---|---|
| `id` | `india_from_british_raj` (the id format is open, `graph.md` Q6) |
| `heir_polity_id` / `source_id` / `source_type` | `republic_of_india` / `british_raj` / `polity` |
| `source_temporal_status` | empty (computed `prior`) |
| `transfer_year` | 1947 |
| `topology` / `mechanism` | `fission` / `colonial_independence` (owner question 2) |
| `transfer_mode` | `handover` |
| `exclusivity` | `shared` |
| `provenance` | `wp:British_Raj` |
| axis rows | `name_symbols` `affirmed`; `diplomatic_personality` and `administrative_apparatus` `affirmed` once a librarian cites them |
| recognition | none |

## 12. Where the schema or the rules break or are silent

1. **The colonial source** (`graph.md` Q6): no rule says whether a colonial unit with its own government is the source, or its metropole. The choice also flips the topology (`fission` or `secession`) and check 12 coverage.
2. **Mechanism versus topology:** `partition` and `colonial_independence` both fit. No rule separates cause from shape.
3. **A continuing state with no office:** sole succession to a state's international personality (the UN seat) is single-holder, but it is not an office. `title_key` is allowed only on `title` and `political_legitimacy` (check 9). So "India continues, Pakistan is new" cannot be keyed or contested, and topology cannot hold it either while both heirs are `fission`.
4. **Replaced versus repudiated:** the computable-axis rule writes a row for `repudiated`, but it does not say whether a ruling people replaced by the transfer itself counts as a repudiation by the heir. This affects every decolonisation and every conquest.
5. **The source as observer:** no rule says whether the source's own act of granting independence is a recognition row, or is already the `handover`.
6. **Missing rows:** `dominion_of_india` (1947–1950) and Company rule (before 1858). Admitting them is a curator decision; the first would move this claim's heir.
7. **Evidence base:** the snapshot has only *British Raj* for this card. Every [flag] above needs the `source-wikipedia` librarian (live articles: *Indian Independence Act 1947*, *Dominion of India*, *Partition of India*, *India and the United Nations*, *Constitution of India*).

## 13. Defects noticed, not touched

These rows belong to the curator, and the labels are not this card's to fix.

- `polity.csv`, `republic_of_india`: religion `hinduism` on a constitutionally secular state looks like label noise [flag].
- `polity.csv`, `republic_of_india`: government `democratic_republic` from 1947, although 1947–1950 was a dominion under the Crown [flag].
- `polity.csv`, `british_raj`: religion `protestant` is the metropole's church, not the Raj's own.
- No Company-rule row exists, so `british_raj`'s 1858 start has no source.

## Owner questions

1. **Colonial source (structural; `graph.md` Q6).** When a colonial unit has its own polity row and government, which row is the source of its independence claim? (a) the colonial row (`british_raj`), so the topology is `fission` and the Raj's 1947 boundary is covered; (b) the metropole (`united_kingdom`), so the topology is `secession` and the colonial row needs an `axis_terminus` row or stays uncovered. **Recommended: (a).** The Raj had its own government and its own League and UN seats [S], and it is the row that ended in 1947.
2. **Mechanism rule (structural).** When a colonial unit ends in independence, is the mechanism (a) always `colonial_independence`, with the topology alone recording a split into several heirs; or (b) `partition` when there are two or more heirs, and `colonial_independence` when there is one? **Recommended: (a).** The mechanism records the cause and the topology the shape, so each is one if-else, and India 1947 and Ceylon 1948 take the same mechanism.
3. **Replaced versus repudiated (rule-changing).** When a computable axis differs only because the transfer itself replaced the rulers (`english` → `indo_aryan_cluster`), is it (a) no axis row, with the difference left computed and `repudiated` kept for a deliberate act by the heir; or (b) a `repudiated` row, under the literal rule? **Recommended: (a).** The heir did nothing about the British as a people, and under (b) every decolonisation and conquest would need a row that records the transfer twice.

---

## Card 2: `pakistan_from_british_raj` (1947) — DECIDED

**Decided 2026-12-06.** In a second question dialog the owner adopted both recommendations below and a third rule: (1) a new name gets no `name_symbols` row; (2) the claim is written now with no axis rows, as drafted in section 10; (3) a colonial unit ending in independence takes `continuation` with one heir and `fission` with two or more. The row is in `csvs/inheritance_claim.csv`, and the rules are in `docs/model/inheritance.md` (Decision log, 2026-12-06). As first drafted below:

Drafted 2026-12-06 under the three rules decided above. **Not decided; no CSV row is written.** Markers as above.

### 1. Is it a claim at all?

Yes. "On 15 August 1947, the new Dominion of Pakistan (later Islamic Republic of Pakistan), with Muhammad Ali Jinnah as the governor-general … came into being", "with official ceremonies [that] took place in Karachi on 14" August [S, *British Raj*, oldid 1382806725]. The Raj "was partitioned into two sovereign dominion states" [S]. None of the "not a claim" cases applies: no Pakistani polity row existed before the Raj, so this is not a recovery from a temporary occupier.

### 2. Source

`british_raj`, `polity`, by the colonial-source rule (decided 2026-12-06). The computed status is `prior` (the Raj ends in 1947) and the gap is 0.

### 3. Mode

1. **Did anything pass from the source at a datable event?** Yes, the territory passed by the source's own arrangement (shared `indus_valley` and `punjab` in `polity_territory`). Pakistan's government was newly constituted at Karachi, not carried over from Delhi, but question 1 asks about government, territory **or** an office-holder, so one is enough. A share of the Raj's civil service, army and assets passed as well [flag].
2. **Armed force against the source's government?** No: Britain "decided to end British rule of India" and transferred power [S].
3. **`handover`.** "Partition by compact" is listed in question 3 by name. The organs clause does not apply, since the source did not collapse.

### 4. Transfer year

**1947**, equal to `pakistan`'s `start_year` and to `british_raj`'s `end_year`. The Karachi ceremony on 14 August versus 15 August does not change the year.

### 5. Topology and mechanism

**`fission` / `colonial_independence`**, by the rules decided on 2026-12-06. This mirrors India.

### 6. Exclusivity and `title_key`

**`shared`, with no `title_key`.** Pakistan asserted no single-holder office and did not claim the whole of the Raj. Its admission to the UN as a new member, not as the continuing state, is [flag].

### 7. Axis rows

| Axis | Values | Row? |
|---|---|---|
| `territory` | shared `indus_valley`, `punjab` | no; computed |
| `ruling_ethnicity` | `english` → `indo_aryan_cluster` | no; the rulers were replaced by the transfer itself (rule 3) |
| `state_religion` | `protestant` → `sunni` | no; replaced by the transfer, not a deliberate act toward the source's religion (rule 3). Pakistan's founding as a Muslim homeland is a fact about the heir, not about the inheritance. The Raj's `protestant` label is noise in any case |
| `court_language` | `english` → `hindi_urdu` | only if a librarian cites English kept as an official language [flag]; not proposed |
| `dynasty` | `hanover` on the Raj 1858–1901; none on Pakistan | no |
| `name_symbols` | Pakistan took a new name rather than "India" [S] | **owner question 1**. Recommended: no row |
| `administrative_apparatus` | a share of the civil service and the army [flag] | `affirmed` only once cited; not proposed now |
| `diplomatic_personality` | new UN member [flag] | no; the absence of continuity is not an act |
| `title`, `political_legitimacy`, `legal_tradition` | — | no cited act |

A `shared` claim may have no axis rows, so the claim can be written with none.

### 8. Recognition

None. India's acceptance of Pakistan and Pakistan's UN admission are [flag], and the set of valid observers is deferred.

### 9. Boundary coverage (check 12)

`pakistan` start 1947: covered by this claim. `british_raj` end 1947: already covered by `india_from_british_raj`. Bangladesh (1971) has no polity row; the snapshot names it only as a later successor of the Dominion of Pakistan [S]. It is out of scope.

### 10. The claim in one table (PROPOSED)

| Field | Value |
|---|---|
| `id` | `pakistan_from_british_raj` |
| `heir_polity_id` / `source_id` / `source_type` | `pakistan` / `british_raj` / `polity` |
| `source_temporal_status` | empty (computed `prior`) |
| `transfer_year` | 1947 |
| `topology` / `mechanism` | `fission` / `colonial_independence` |
| `transfer_mode` | `handover` |
| `exclusivity` | `shared` |
| `provenance` | `wp:British_Raj` |
| `note` | `The Dominion of Pakistan came into being on 15 Aug 1947 with Jinnah as governor-general after ceremonies in Karachi on 14 Aug; the Raj was partitioned into the Union of India and the Dominion of Pakistan after Britain decided to end British rule of India and announced the transfer of power (wp:British_Raj snapshot oldid 1382806725)` |
| axis rows | none (owner questions 1 and 2) |
| recognition | none |

### Rule silences found

1. **A new name:** under the non-computable rule a row needs "something deliberate". It is not said whether founding under a new name counts as a deliberate act about the source's name (question 1).
2. **A claim with no cited axis row:** the rules allow it for `shared`, but no rule says whether to write it now or hold it for evidence (question 2).
3. **Partial uptake of an apparatus:** a share of the army and civil service is neither `affirmed` nor `transformed` in the usual sense. This is not asked now, because nothing is cited.

### Owner questions

1. **A new name (rule-changing).** When an heir founds itself under a new name instead of the source's (Pakistan, not "India"), is it (a) no `name_symbols` row, with `repudiated` kept for a documented act rejecting the inherited name; or (b) a `repudiated` `name_symbols` row? **Recommended: (a).** It matches rule 3: not taking something up is not a deliberate rejection, and under (b) every new state with a new name would need a row.
2. **An axis-less claim.** Is `pakistan_from_british_raj` (a) written now with no axis rows, adding rows when a librarian cites them; or (b) held until at least one axis row is cited? **Recommended: (a).** The claim is the transfer itself, which is cited [S]. The rules allow a `shared` claim with no axis rows, and writing it closes Pakistan's check-12 boundary.
