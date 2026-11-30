# Succession: the judged questions, revision 3 (PROPOSED)

Part 1 is the procedure, for graders: it can be handed over alone, together with a fact sheet. The rest is for authors and reviewers; graders must not see it.

---

# Part 1. Grader's procedure (PROPOSED)

## 1.1 What you have and what you produce

You judge one **case**. Use the fact sheet only, never your own knowledge. A case is:

- `H`, the heir: a polity with a start year and an end year (no end year means ongoing).
- `S`, the nominated source: a polity with a start year and an end year.
- `E`, one event, named or numbered by the sheet. **Give one output per named event, and number the outputs.** If the sheet names none, the events are the pairs (year, acting government) that a qualifying item reports with the government of `H` or of `S` acting. Items with the same year and the same acting government are one event. Run each, in date order. An occurrence without a year is not an event here; list it under "undated".
- **Direction.** If the sheet does not say which polity is the heir, run each event both ways. If one direction ends in CLAIM, HELD or BLOCKED and the other in NO CLAIM, output the first. If both end in NO CLAIM, output NO CLAIM. Otherwise output HELD, "direction undetermined", and print both.
- **Items**: the cited statements in the sheet. Refer to them by number or by quoting them.

A sheet may also give lists: title keys, admitted styles, claims already written, `axis_terminus` rows, recognition rows, fixed sources, dynasty ids, axis ids. It may also give recorded values for Q4, Q25 and Q26. Use a supplied list as given. If a list is missing:

| Missing | Do this |
|---|---|
| Year bounds of `H` or `S` | Output BLOCKED and stop |
| List of admitted styles | Run Q18 on every style or doctrine the sheet quotes, for each title key the sheet names |
| Title keys | Q8 = `U`, and report "no key list". On an assertion, Q9 is still asked first |
| Fixed sources | An assertion that reaches Q24 is HELD there, "no fixed-source list". An empty list that is supplied is a list |
| Claims already written, `axis_terminus` rows, recognition rows, dynasty ids, axis ids | Treat as empty, and say so in the output |
| A recorded value for Q4, Q25 or Q26 | If the sheet names you as the judge, make the record. Otherwise HELD at that question |

**Words used throughout.**

- **Government of X**: the head of X and the organs acting in the head's name. `H` includes the government that became `H`, for one year before `H`'s start year.
- **Control act over a place or organ**: one of four acts. (a) Appointing or dismissing its governor or officials. (b) Levying its taxes. (c) Garrisoning it or commanding its troops. (d) Giving it binding law or judgment. These are **not** control acts: receiving tribute, gifts or homage; being named in prayers or on coins; confirming a ruler already in place; granting a title.
- **The source** `R`: `S` on a transfer; on an assertion, the answer to Q24 (L6).
- **The recorded thing**: what the Q4 record says passed. Later questions read it and never choose it.
- **Title key** `k`: the name of an office that admits one holder by its own terms, with the community `C` whose one office it is. For example, "supreme head of community `C`".
- **Fixed source**: an entry saying that a named government or office is, for a span of years, a given polity. It may also bar polities from being a source, and may mark a bar "unsettled".
- **"Just before `E`"**: the ten years up to the first act of `E`. An act dated in `E`'s own year counts as before `E` only if an item says so or gives an earlier day or month. An undated act or state counts only if an item ties it to `E` ("until", "still", "at the time").
- **`Y`**: the transfer year, set by L3.
- **[FITTED]**: a mark on a rule that was probably shaped by a single known case. Apply it like any other rule, and report it when it decided an answer.

**Answer sheet.** For each question you reach, give the answer code, the item number, and the words relied on. Then apply layer 2 (section 1.7). Output exactly one of:

| Status | Meaning |
|---|---|
| NO CLAIM | There is no claim. State the question that ended it |
| BLOCKED | The case cannot be run. State what is missing |
| HELD | A claim may exist (L12 for re-entry), but a named question is below threshold or a named rule cannot decide. Nothing is written. State the question or rule, and every field fixed before it |
| CLAIM | All fields are fixed |

## 1.2 Evidence rules for every question

**Ranks.** Rank 1: a standard reference chronology (academic atlas or handbook). Rank 2: an encyclopedia or reference database article; a monograph; a quoted contemporary document, coin, seal or inscription. Rank 3: inference from neighbouring facts, maps or dates.

**Qualifying item.** A statement of rank 1 or 2 that says the thing asked. Rank 3 never qualifies alone. A general description by a historian does not show what a government itself said: where a question asks about **own words** or a **style**, the item must quote or name the words, or describe the act in which they were used.

**Threshold.** One qualifying item is enough, unless a question says otherwise.

**Silence is never an answer.** Every answer other than `U` needs a qualifying item, and so do the "no" answers. One answer may rest on silence, and says so: `NO ACT FOUND` in Q21.

**Two kinds of "none".** Keep them apart in every question.

- **Not found:** the sheet, its compiler or a searcher reports that something was not found in the pages read, or nothing in the sheet mentions it. This is silence. It never supports a "no" answer.
- **Stated negative:** a rank 1 or 2 work itself says the thing did not happen, or that none is known, or that the earliest known case is a later one. This is a qualifying item for a "no" answer.

A **complete text** is an item that gives the whole of an act, or the full official titles in a document, and presents them as whole. What is missing from a complete text counts as a stated negative for that text. What is missing from an excerpt, a summary or a single title does not.

**Conflict rule (C).** When qualifying items support different answers, apply in order, and stop at the first step that leaves one answer:

1. The higher rank wins.
2. An item that quotes or names its own source beats one that does not.
3. An item from the work devoted to `E` beats one from the work devoted to `H`. That one beats one from the work devoted to `S`. Any of these beats the rest.
4. Otherwise the answer is `U`, marked "conflict".

**Year rule (D).** For Q2, Q10, Q21 and Q23. The **candidate list** is every year that a qualifying item assigns to the act asked about. A range contributes its first and last year, and "about `n`" contributes `n`. A century or a reign alone contributes nothing. An item saying the date is unknown adds nothing and removes nothing. If the list has one year, that is the answer. Otherwise apply in order: steps 1 to 3 of rule C; then the year given by the most items; then the earliest year left. An empty list is `U`.

**`U`** means unknown, below threshold, or unresolved conflict. Each question states what `U` does.

## 1.3 Is it a claim, and how did it pass?

### Q1. Dated event

**Question.** Does a qualifying item report `E` as something that happened, in which `H`'s government received, took or declared something?

| Answer | When |
|---|---|
| YES | An item reports it as an event |
| NO | An item calls `E` a legend, a later tradition or an invention; or says no record survives from the reign or lifetime in which `E` is placed **[FITTED]**; or says the link was gradual, with no single event; or says that in `E` the government of `H` only gave or lost something |
| U | Neither |

- **Conflict:** an item giving one of the NO reasons beats an item that merely narrates `E`, at equal or lower rank of the narrating item. Otherwise rule C.
- **Next:** YES → Q2. NO → NO CLAIM. `U` → HELD. (L1)

### Q2. Event year

**Question.** In which year did `E` happen?

- **Answers:** one year from the candidate list, or `U`.
- **Evidence, conflict:** year rule D.
- **Next:** `U` → HELD. A year `Y2` → the year test of L3, which may give BLOCKED; then Q3.

### Q3. Excluded kind

**Question.** Is `E`, as the items describe it, wholly one of these?

| Answer | Observable test |
|---|---|
| HOUSE | An item says a new family took the headship, and describes the state as otherwise the same. Any reported change of state name, constitution or seat excludes HOUSE |
| UNION | One person became head of both `H` and `S`, and each kept its own organs |
| SUBORDINATION | `S` still exists after `E` (its end year is later than `Y2`, or empty), **and** an item describes `E` as suzerainty, vassalage, tribute, or investiture granted by `S`, and as nothing else **[FITTED]**. An act that **ends** or refuses such a bond is never SUBORDINATION |
| RECOVERY | An item says `E` is `H` recovering its own territory, and describes `S`'s hold on it as a temporary occupation |
| NONE | An item describes `E`, and at least one element of it fits none of the above. A government that only renames itself or changes its constitution is NONE; Q12 deals with it |
| U | No item describes what `E` consisted of |

- **Order on overlap:** take the first row that fits wholly. Rule C on conflict.
- **Next:** NONE → Q4. HOUSE, UNION, SUBORDINATION, RECOVERY → NO CLAIM. `U` → HELD. (L1)

### Q4. What passed (a recorded judgment)

What passed from `S` to `H` is **judged by a person and recorded with the claim**. No rule here chooses it, ranks one thing above another, or breaks a tie between two judgments.

**Question put to the judge.** Did something that `S` itself held until the transfer (its government, a territory, or an office-holder) pass to `H` in `E`? If so, what?

**The record.** Exactly one per claim. All fields are required.

| Field | Content |
|---|---|
| `result` | PASSED or NOTHING PASSED |
| `kind` | `government`, `territory` or `office_holder`; `none` for NOTHING PASSED |
| `thing` | The thing, named in words precise enough to find it in the cited item; for NOTHING PASSED, a list of every thing the sheet mentions that could have passed |
| `held_by` | Who held it up to the transfer, as the cited item says; for NOTHING PASSED, the holder of each listed thing, or "source had ended", or "nothing passed", as the item says |
| `citation` | The item or items, with the words relied on |
| `judge` | Who judged it: a person or a named role |
| `judged_on` | The date of the judgment |

**Minimum citation.** PASSED: one qualifying item saying that `S` held the named thing until the transfer, and one (it may be the same) saying that `H` had it after. "Until the transfer" includes "`S` ceded it", "`S` lost it to `H`" and "`H` took it from `S`". An item saying only that something "passed" or "was succeeded to" is not enough. NOTHING PASSED: for **every** thing the sheet mentions that could have passed, a qualifying item saying that someone other than `S` (a third party, or `H` on its own account) held it or that it was taken from a third party; or one item saying that nothing passed, or that `S` had ended more than one year before `E`, which covers them all. A record with no such citation is not a record.

| Answer | When | Next |
|---|---|---|
| PASSED | A valid record says so | Q5 |
| NOTHING PASSED | A valid record says so | assertion path, Q8 |
| NOT RECORDED | No record, a field or the citation missing, or a second record that differs in any field. Records identical in every field count as one | HELD |

- A grader who was not named as judge checks only the fields and the citation, never whether another thing should have been chosen.
- **What reads the record:** Q5 (force), Q6, Q22 and Q7 (how it came), Q23 (its year), Q11 and Q12 (what else was left), and L4 (mode). Other things that passed may be listed in the note; nothing reads them.

### Q5. Force by the heir

**Question.** Did the recorded thing come to `H` by armed force used by `H`, or by another power acting for `H`, against `S`'s government?

| Answer | Observable test, any one |
|---|---|
| FORCE | (a) Troops of `H` or of its patron took the recorded thing, or `S`'s seat, by battle, siege or armed entry. (b) `S`'s head or organs were removed by a body that `S`'s own procedure did not empower, and that body commanded armed forces **[FITTED]**. (c) The instrument of transfer was signed while troops of `H` or its patron held `S`'s seat |
| NO FORCE | An item says by what means the thing came to `H` (an agreement, an accession, a third party's conquest, an unopposed taking), and that means is none of (a) to (c). Naming only the outcome does not give a means. Force by a third party that was not acting for `H` is NO FORCE |
| U | No item describes how it came to `H` |

- A power **acts for `H`** when an item says it installed, commissioned or supplied troops to `H`'s government for this event.
- **Conflict:** rule C.
- **Next:** FORCE → mode `seizure`, then Q23. NO FORCE → Q6. `U` → HELD. (L4)

### Q6. Arranged by the source

**Question.** Did `S`'s own government arrange for the recorded thing to pass to `H`?

| Answer | Observable test |
|---|---|
| YES | An item reports an instrument or procedure of `S`: an abdication, will, treaty, statute, agreed division, designation, or lawful accession, through which `H`'s government received it |
| NO | An item says by what means `S` ended or lost it (conquest, flight, break-up, the killing or capture of its head), and that means is not an instrument or procedure of `S` |
| U | Neither |

- An instrument made by an official **after** `S`'s head had been killed, captured or driven out is not `S`'s.
- **Conflict:** rule C.
- **Next:** YES → `handover`, exit ARRANGED, then Q23. NO → Q22. `U` → HELD. (L4)

### Q22. Whether the centre had ceased

**Question.** When `H` came to have the recorded thing, had `S`'s centre ceased to function?

| Answer | Observable test |
|---|---|
| CEASED | An item says `S`'s seat had been taken by a power not acting for `H`, or that `S`'s head had been killed, captured or had fled with no successor governing from the seat, or that `S`'s government had broken up |
| FUNCTIONING | An item reports `S`'s government acting from its seat when or after `H` came to have the thing |
| U | Neither |

- **Conflict:** rule C. **Next:** CEASED → Q7. FUNCTIONING → `handover`, exit OTHERWISE, then Q23. `U` → HELD. (L4)

### Q7. Office of the founder (reached only after Q22 = CEASED)

**Question.** Had `H`'s founder (its first head) held any office, anywhere, in `S`'s government before `S` ended?

| Answer | Observable test |
|---|---|
| YES | An item names an office in `S`'s administration, army or court, or a church post to which `S` appoints **[FITTED]**, and places it before `S` ended. Kinship, nobility, landholding or a court marriage alone is not an office |
| NO | An item states that the founder held none, or that the whole career before `S`'s end lay outside `S` |
| U | Neither |

- **Conflict:** rule C.
- **Next:** YES → `handover`, exit COLLAPSE, then Q23. NO → HELD, "no rule for a collapse heir without office". `U` → HELD. (L4)

### Q23. Year of transfer (transfer modes only)

**Question.** In which year did the recorded thing change hands, from `S` to `H`?

- **Answers:** one year from the candidate list (years a qualifying item gives for that thing changing hands), or `U`.
- **Evidence, conflict:** year rule D. **Next:** a year → `Y`, with the year test of L3. `U` → HELD.

## 1.4 Title, source and assertion year

### Q8. Key on an axis

Ask for every key `k`, once for the `title` axis and once for the `political_legitimacy` axis.

**Window:** from `E` to the end of the rule of the head who led `H` at `E`.

**Own usage:** words of `H`'s head or government, or of a person whom `H`'s government itself put into the office **[FITTED]**. What others called them does not count.

**Question.** In the window, is an admitted entry for `k` attested in `H`'s own usage?

| Answer | When |
|---|---|
| KEY | On `title`: an item quotes or names an admitted **style** of `k` in own usage. On `political_legitimacy`: an item quotes or names an admitted **doctrine** of `k` in an act, text or ceremony of `H`'s government; a private author's letter or treatise is not enough **[FITTED]** |
| NO KEY | A stated negative: an item says `H` did not use it in the window, or that its earliest known use is later; or a complete text of `H`'s full titles in the window (for `title`), or of its declared doctrine (for `political_legitimacy`), has no admitted entry for `k`, and no other item attests one |
| U | Anything else: nothing quoted, only an excerpt or a single other title, or an attestation disputed under rule C |

- One attestation of an admitted style is enough even if other styles were also used **[FITTED]**.
- **Combining, per key:** KEY on either axis → `U` on the other axis only leaves that row open. No KEY on either axis and `U` on either → HELD. Do this for every key.
- **Next:** on a transfer, as above. On an assertion, first answer Q9: if Q9 = NONE the result is NO CLAIM; otherwise as above.

### Q27. Exclusivity

**Question.** Does the title or legitimacy that `H` asserts admit one holder by its own terms?

| Answer | When |
|---|---|
| EXCLUSIVE | An item renders the title or doctrine as an office that only one can hold, or it is an office on the key list by Q8 = KEY |
| SHARED | An item renders it as a general or territorial ruler word; or a stated negative says `H` asserted no title or legitimacy |
| U | Neither |

- Whether rivals existed does not change the answer. **Conflict:** rule C.
- **Next:** L5. `U` → HELD.

### Q9. What the heir's act names (assertion path only)

**Question.** In `E`, or in the act that declares the inheritance, what government does `H` say or show that it continues or succeeds?

| Answer | Observable test |
|---|---|
| GOVERNMENT `g` | Any one: the words name state `g`; the words name a head of `g` as predecessor in the office; the act installs in `g`'s office a member of `g`'s last ruling house, after `g` ended **[FITTED]**. The words or act must fit `g` and no other candidate. The candidates are `S`, every polity a fixed source names for a key answered KEY, every polity the sheet says held that office, and every government the act's own words name |
| OFFICE `k` | Q8 gave KEY for `k`, and either a complete text of the declaration names the office or its community but no particular government, or an item states that no particular predecessor was named |
| PEOPLE-LIVING `p` | None of the above. The words name a people or religion `p` as what is continued, and an item says it existed as a community in that year |
| PEOPLE-IDEA `p` | The same, but `p` is named as an idea or a past people, with no living community reported |
| NONE | A stated negative: an item says `H` made no such declaration at `E`, or that the earliest known one is later; or a complete text of the declaration or titles points at none of the above. A bare ruler word, a land name, a people `H` rules, or a shared family does not point at a source **[FITTED]** |
| U | Anything else: no wording and no description of the act; only an excerpt that names nothing; or two governments named, with rule C leaving both |

- **Order on overlap:** the first row that fits. An excerpt can never give NONE. The outcome is HELD.
- **Next:** NONE → NO CLAIM. `U` → HELD. Others → Q10.

### Q10. Earliest assertion year (assertion path only)

**Question.** In which year did `H`, as this polity, first make the declaration found in Q8 or Q9?

- **Answers:** one year from the candidate list; OUTSIDE; or `U`.
- **Candidate list:** built by rule D from every dated act that meets Q8 or Q9. Drop years earlier than `H`'s start year minus 1: those acts belong to an earlier polity. If dated acts exist and every one is dropped, the answer is OUTSIDE. If no act is dated, `U`.
- **Conflict:** different acts are not a conflict: take the earliest act. Rule D applies to the date of that act.
- **Next:** OUTSIDE → BLOCKED. `U` → HELD. A year equal to `Y2` → `Y`, then Q24. A year earlier than `Y2` → `E` was not the first declaration: run the case again from Q1 with that earlier act as `E`, and output that run for this event. Each restart has a strictly earlier year, so restarts end. A year later than `Y2` means that `E` is not the declaration: HELD, "event is not the declaration", and list that act as a new case.

### Q24. Which polity held the named government (assertion path only)

**Not asked** for PEOPLE-LIVING or PEOPLE-IDEA.

**Question.** Which polity held the named government at `Y`, or, if it had ended, held it last?

| Answer | When |
|---|---|
| ROW `r`, fixed | A fixed source names this government or office for `Y`. It decides, and nothing else is read |
| ROW `r` | GOVERNMENT `g`, with a list supplied that does not name `g` for `Y`: an item says polity `r` was the state of `g` at `Y`, or was its last state |
| NO ROW | An item says who held it, and that holder is not a polity on the sheet |
| U | Neither, rule C leaves two, or Q9 = OFFICE and no fixed source names that office |

- If the answer is a polity that a fixed source bars → HELD, "barred source". If the bar is marked unsettled → HELD, "unsettled bar".
- **Next:** ROW → L6. NO ROW → BLOCKED. `U` → HELD.

## 1.5 Shape, axes, recognition

### Q12. What went on after the event (asked before Q11)

**Asked** for every transfer mode other than exit COLLAPSE, when `H` is new (start year ≥ `Y`). If `S`'s end year is earlier than `Y`, the answer is ENDED by computation. Otherwise it is asked, **whatever the years of `S`'s row say**: a row that runs on does not show that a government ran on.

**Question.** After `H`'s first control act over the recorded thing (if it is a person, after they came into `H`'s custody or service), what did the government of `S` do?

| Answer | Observable test, first that fits |
|---|---|
| STILL-SEAT | An item reports a later control act by a government of `S` distinct from `H`'s, from the seat `S` had just before `E`; or says `S` kept that seat, or lost it only later |
| STILL-REMNANT | An item reports a later control act by a government of `S` distinct from `H`'s, from elsewhere; or says it carried on elsewhere |
| SAME **[FITTED]** | An item says the head, assembly or organs that governed for `S` just before `E` governed for `H` just after, by renaming, reorganising or a new constitution |
| ENDED | An item places the end of `S`'s government at or before `H`'s first control act, or makes both one act |
| U | None of these |

- **Conflict:** rule C. **Next:** L7. `U` → HELD.

### Q11. Whole or part

**Asked only** when Q12 = SAME or ENDED.

**Question.** Just after `E`, apart from the recorded thing, was any place where `S` performed control acts just before `E` governed by someone other than `H`?

| Answer | When |
|---|---|
| NONE LEFT | An item says `H` took over the whole of what `S` still governed, or `S`'s whole government; or lists what `S` still governed, and each part went to `H` |
| SOME LEFT | An item names a place or part that `S` governed just before `E` and that went to, or stayed with, another government |
| U | Neither |

- Places lost before `E`, or held by `S` only in name, do not count. **Conflict:** rule C.
- **Next:** L7. `U` → HELD.

### Q25. Topology (a recorded value)

**Question.** Which value does the claim record: `continuation`, `fission`, `fusion`, `secession` or `absorption`?

The judge of the claim chooses and records it, with one qualifying item describing how `H` and `S` stood to each other after `E`, and the judge's name. One value recorded with both → that value. Otherwise NOT RECORDED → HELD. L7 prints a value to compare with; a difference is listed under open and changes nothing.

### Q26. Mechanism (a recorded value)

**Question.** Which value does the claim record: `transformation`, `conquest`, `partition`, `collapse`, `unification`, `personal_union`, `secession`, `dissolution`, `revival`, `translatio`, `title_transfer` or `colonial_independence`?

Recorded as in Q25, with one qualifying item describing the means. NOT RECORDED → HELD. L7 checks it against the mode and prints a value to compare with.

### Q13. Non-computable axes

Ask once for each of: `title`, `political_legitimacy`, `legal_tradition`, `administrative_apparatus`, `name_symbols`, `diplomatic_personality`. Skip an axis for which Q8 = KEY.

**Question.** What is the first dated act, at or after `E`, by which `H`'s government did something about what it had from the source on this axis?

| Answer | Observable test |
|---|---|
| REPUDIATED | The act abolishes or denies it, and after the act it is no longer in force |
| TRANSFORMED | It stays in force, and the act itself changes its holder, basis, content or form |
| AFFIRMED | The act adopts, declares or enacts it, and changes none of those |
| NONE | An item states that there was no act, or that the similarity came by habit or drift |
| U | No item, or conflict under rule C |

- One act that keeps part and abolishes part of the axis is TRANSFORMED. Otherwise the first row that fits.
- Two acts in one year: the one recorded as earlier; if the order is unknown, `U`.
- **Next:** L8. NONE and `U` write no row; `U` is also listed under "open".

### Q14. Computable axes

Ask once for each of: `territory`, `ruling_ethnicity`, `state_religion`, `court_language`, `dynasty`.

**Question.** What is the first dated act, at or after `E`, by which `H`'s government spoke or legislated about this axis in relation to the source?

| Answer | Observable test |
|---|---|
| GROUNDED | The act gives this axis as a reason for the inheritance |
| REPUDIATED, TRANSFORMED, AFFIRMED | As in Q13 |
| NONE | As in Q13 |
| U | As in Q13 |

- **Order on overlap:** GROUNDED first. **Next:** L8. NONE and `U` write no row; `U` is listed as open.

### Q15. A recognition act

Ask once for each **observer**: a polity or institution, other than `H`, whose government or head an item reports as acting towards `H`, with `H`'s title, office or heirship mentioned in the report of that act. Others are not observers and no answer is recorded.

**Question.** Does an item report an act of the observer's government about `H`'s title or standing as heir: a treaty, letter, address, declaration, reception, or refusal?

| Answer | When |
|---|---|
| YES | The item reports the act. The wording need not be quoted |
| NO | The item reports only an attitude, a later judgment, or that no such act is known; or only a deed with no statement about the title: war, rebellion, alliance, or withdrawal of support or obedience |
| U | Conflict under rule C, or an act that a qualifying item calls doubtful |

- Several acts by one observer: use the latest dated one; if none is dated, rule C.
- **Next:** YES and the observer is the heir of a claim in contest with this one before any exception (L10), or is `R` itself with `contested_with_source` true → Q16. YES otherwise → Q17. NO → no row. `U` → no row, listed as open.

### Q16. Act or rival claim

**Question.** Is the act about `H`'s title, or only the observer's own side of the rivalry?

| Answer | When |
|---|---|
| ABOUT-HEIR | The act names or addresses `H` or `H`'s head in a document, message or ceremony |
| OWN-SIDE | The act consists only of the observer's own titles, coronation, war, conquest or reconquest |
| U | Neither is clear from any item |

- **Next:** ABOUT-HEIR → Q17. OWN-SIDE → no row. `U` → no row, listed as open.

### Q17. What was accepted

**Question.** What does the act grant `H`?

| Answer | Observable test |
|---|---|
| SAME | The act uses an admitted style of the claimed key for `H`, or an item says it accepts `H` as holder or co-holder of that very office. For a claim without a key: it accepts the claim |
| LESSER | It grants a title or standing, and an item says this is other or less than the office claimed |
| REFUSED | It denies the claim and grants nothing |
| U | Conflict under rule C (for example, items disagree between SAME and LESSER **[FITTED]**), or the content is not reported |

- **Order on overlap:** the first row that fits. A document that grants the same office and also a lesser one is SAME.

- **Next:** L9. `U` → no row, listed as open.

## 1.6 Questions asked once per style or per keyed axis

### Q18. Style admission (once per style or doctrine, per key)

**Question.** Does this expression, as an item translates or explains it, name the one office of key `k`?

| Answer | Observable test |
|---|---|
| STYLE | It is a title. An item renders its office word as the office of `k`, **and** renders its qualifier as community `C` or `C`'s state as a whole. If the expression has no qualifier, an item must say the bare word denotes the office of `k` |
| DOCTRINE | It is not a title. An item says it asserts that the office, or the state whose one office it is, belongs to or has passed to the speaker |
| NOT **[FITTED]** | An item renders the office word as a different or a general ruler word, or renders the qualifier as a land, city or people other than `C` |
| U | No item translates or explains it |

- **Order on overlap:** a title is judged as STYLE or NOT, never as DOCTRINE, even when a doctrinal text contains it. Judge the surrounding statement as a separate expression.
- **Conflict:** rule C. An expression used in two senses is admitted only in the sense an item gives for this attestation **[FITTED]**.
- **Next:** STYLE and DOCTRINE enter the admitted list. NOT enters as rejected. `U` is unlisted: any Q8 answer resting on it alone is `U`.

### Q21. End of a keyed axis (asked once per heir and axis that carries a key)

**Asked** when a claim's `title` or `political_legitimacy` row carries a key, and the sheet gives no `axis_terminus` row for that heir and axis.

**Question.** Is there a dated act by which `H`'s government abolished, renounced or surrendered that office, or replaced its style by one that Q18 answers NOT **[FITTED]**, while `H` went on?

| Answer | When |
|---|---|
| ENDED `n` | An item reports the act; `n` is its year by rule D |
| NO ACT FOUND | No item reports such an act |
| U | An item reports one, but it is in conflict or has no year |

- **Next:** ENDED → an `axis_terminus` row (`H`, axis, `n`). NO ACT FOUND → no row. `U` → no row, listed as open.
- **NO ACT FOUND is a presumption from silence.** The active period then runs to the heir's end year. That is how an active period is defined; nothing here shows that the claim was kept.

## 1.7 Layer 2: computed from the answers

**Do not judge anything here.** If a rule needs an answer that is `U` and no rule gives another outcome, the result is HELD at that question.

**L0. Order.** The first exit reached ends the run.

1. Q1, Q2, L3 on `Y2`, Q3, Q4.
2. *Transfer:* Q5, Q6, Q22, Q7 (L4), Q23, L3 on `Y`, L6 (source and duplicate check), gap test (L10), Q12, Q11.
   *Assertion:* Q8, Q9, Q10, L3 on `Y`, Q24, L6. An assertion's Q8 is not asked again in step 3.
3. Q8, Q27, L5, Q13, Q14, L8. Then Q25, Q26, L7; then status and gap (L10). Q18 is answered before the first Q8 that needs it.
4. Contests before any exception (L10), then Q15 to Q17 and L9, then Q21, then contests with exceptions (L10).

**Barriers.** (a) *Fusion:* no run with heir `H` and year `Y` enters L7 until every other run with the same `H` and `Y` has finished step 2 or ended; L7 then reads their answers to Q4, Q12 and their mode, never their topology, so the order among them has no effect. (b) *Contests:* step 4 starts for every run only when all runs have finished step 3 or ended. The other steps of one run read nothing from another run, except claims listed as written.

*Termination.* A Q10 restart happens only for an earlier year; it moves to a strictly earlier dated act, and dated acts are finite. Steps 1 to 3 are a fixed sequence. In step 4 the first contest list reads claims and termini only, recognition rows read that list, and the final list reads both; nothing feeds back.

**L1. Exits.** Apply each question's "Next" line, in the order of L0.

**L3. Year.** (a) `Y2` earlier than `H`'s start year minus 1, or later than `H`'s end year → BLOCKED, "year outside the heir". (b) The same test on `Y`. A missing year (`U`) is HELD. An event before the heir's row is out of reach on purpose: it belongs to the polity that then existed. List "new case: earlier polity". Transfer modes: `Y` = Q23. Assertion: `Y` = Q10.

**L4. Mode**, from the record and what follows it.

| Q4 record | Then | Mode | Exit |
|---|---|---|---|
| NOTHING PASSED | — | `assertion` | — |
| PASSED | Q5 = FORCE | `seizure` | — |
| PASSED | Q5 = NO FORCE, Q6 = YES | `handover` | ARRANGED |
| PASSED | Q5 = NO FORCE, Q6 = NO, Q22 = FUNCTIONING | `handover` | OTHERWISE |
| PASSED | Q5 = NO FORCE, Q6 = NO, Q22 = CEASED, Q7 = YES | `handover` | COLLAPSE |
| any other combination | — | HELD | — |

A people or religion as source is always `assertion`.

**L5. Keys and exclusivity.** Q8 = KEY on an axis writes that axis row, `affirmed`, with `k`. Both axes may carry it. A row carries one key; two keys on one axis → HELD, "two keys on one row". `exclusivity` = Q27. EXCLUSIVE with no keyed row → HELD. SHARED with a keyed row → HELD, "exclusivity and key disagree".

**L6. Source.** Transfer modes: `R` = `S`. Assertion: `R` = Q24; for PEOPLE-LIVING or PEOPLE-IDEA, `R` = `p`, with status `ongoing` or `abstract` respectively. A claim already written for the same heir and source → BLOCKED, "duplicate".

**L7. Comparison values for Q25 and Q26, and the one check.** *Check:* `conquest` requires `seizure`; `translatio` and `revival` require `assertion`; a recorded mechanism that fails → HELD, "mechanism and mode disagree". The tables below only print a value to compare with **[FITTED]**.

| Condition, first that fits | Topology to compare |
|---|---|
| `assertion` | `continuation` |
| exit COLLAPSE | `fission` |
| `H` started before `Y` | `absorption` |
| Q12 = STILL-SEAT | `secession` |
| Q12 = STILL-REMNANT | `fission` |
| Q11 = SOME LEFT | `fission` |
| Q11 = NONE LEFT, and runs or written claims with the same `H` and `Y` have transfer modes from two or more sources with Q12 = ENDED or SAME | `fusion` |
| Q11 = NONE LEFT | `continuation` |

| Mode | Mechanism to compare |
|---|---|
| `assertion` | `revival` if `R` is a polity that ended by `Y`, shares a dynasty id with `H`, and L8 writes an `affirmed` `dynasty` row; otherwise `translatio` |
| `seizure` | `secession` if the topology is `secession`; `transformation` if `continuation`; `unification` if `fusion`; otherwise `conquest` |
| `handover` | `collapse` for exit COLLAPSE; otherwise `partition` if `fission`, `secession` if `secession`, `transformation` if `continuation`, `unification` if `fusion` or `absorption` |

**L8. Axis rows.** Non-computable axes: the stance from Q13. Computable axes: GROUNDED → `affirmed`; REPUDIATED or TRANSFORMED → that stance; AFFIRMED → `affirmed` only if the two ids differ. NONE and `U` → no row. No other axis row is written, apart from L5's.

**L9. Recognition rows.** SAME → `recognized`. REFUSED → `rejected`. LESSER → **not written**: list as "open: lesser recognition". One row per observer, with the year of the act, or empty.

**L10. Time and contests.** Contests come from claims only: those given as CLAIM by these runs, whether or not they have been written or approved, and those listed as written. Any contest that involves a CLAIM not listed as written is marked `provisional`.

- *Status and gap* use `R`. A polity source is `prior` if it ended by `Y`, otherwise `ongoing`. Gap = `max(0, Y − R.end)`; 0 if `R` has no end. A transfer mode with a gap above 1 → BLOCKED.
- A claim is **active** from its transfer year to its heir's end year. When an `axis_terminus` row exists for the same heir and the same axis as a row of the claim that carries `k`, the claim stops counting on `k` from the terminus year. The claim itself does not end.
- Two claims are **in contest** when both are `exclusive`, both have an `affirmed` row with the same key, and their active periods overlap. Periods that only touch at one year do not overlap.
- **Colleague exception.** They are not in contest when claim A has a `recognized` row whose observer is B's heir, and claim B has one whose observer is A's heir. Both are required. Where the suppression would start is open: if either row has a year later than the start of the overlap, put the pair in `contest_open`, and not in `contested_with`.
- `contested_with`: the claims still in contest. `contest_open`: the pairs whose suppression start is open. A pair is in one of the two, or, if the exception applies, in neither.
- `contested_with_source`: true when the claim is `exclusive`, has an `affirmed` row with a key, and `R` is a polity with status `ongoing`. Its value never depends on recognition rows. If `recognized` rows exist in both directions between `H` and `R`, list "scope of the colleague exception" under open items.

**L11. Output.** Exactly one output per event: status; heir; source; `Y`; mode; the Q4 record; topology; mechanism; `exclusivity`; keyed rows; axis rows; recognition rows; `axis_terminus` rows; status and gap; `contested_with`; `contest_open`; `contested_with_source`; provenance (the tag of the item behind Q1; if several, the one rule C puts first; if still several, the one listed first in the sheet); open items; new cases.

**L12. Re-entry.** A HELD output names the question or rule that stopped it. A change is a new or corrected item, list entry, row year, or record.

1. Reopen the **earliest question, in L0 order, whose evidence, list or record the change bears on**. A changed style reopens its Q18, and then every Q8 that read it. A changed Q4, Q25 or Q26 record reopens that question. A changed `axis_terminus` row or act reopens Q21 and contests only. A changed row year reopens L3 and everything after. A changed fixed source reopens Q24.
2. Every answer before it stands. That answer and every later answer and field are discarded and answered again on **all** items. A Q4 record is never discarded by a later change: it is kept, and the judge is told.
3. This applies to NO CLAIM, BLOCKED and CLAIM as well. A CLAIM being reopened is HELD until its run ends.
4. When a run ends differently, step 4 of L0 is redone for every claim that shares a key with it, and L7 for every run with the same `H` and `Y`.

---

# Part 2. Rationale, regression and departures (not for graders)

Written 2026-11-29 as revision 3. **PROPOSED.** Revision 2, in [`2026-11-29-judged-questions.md`](./2026-11-29-judged-questions.md), is the reviewed record and is unchanged. No source was opened and no CSV or model doc was changed. The two-layer arrangement is a working form only; the owner deferred it, and it is not an owner decision.

**Contamination.** The author has now read Part 3 of the reviewed file, including its test cases and the graders' results. Those sheets, from both rounds, can no longer serve as held-out tests of this author's work. Nothing in Part 1 was worded to fit them, but that cannot be proved from inside. Q12 = SAME is an exception already on record: it came from a round 1 sheet.

## 2.1 What the owner answered, and how it is applied

| Owner's answer | Applied |
|---|---|
| Q4: what passed is a judged input recorded with each claim, not closed by a rule | Q4 record. The control-act test, the ten-year test on it, "one thing is enough", the local-ruler rule and the computed NOT are gone from Q4. No record → HELD; two differing records → HELD, with no tie rule. The kinds are mode question 1's own three words. NOTHING PASSED needs an item for every thing, as in revision 2. Differences from revision 2: PASSED now also needs an item that `H` had the thing after, and no longer accepts a control act alone; a source that ended earlier is shown by an item and no longer computed |
| The strict threshold is right | The threshold is strict. It is **not** identical to revision 2: the Q4 citation changed (row above); Q8 is asked per axis and for every key; Q11 leaves the recorded thing aside; rank 1 is narrower; Q22, Q24 and Q27 are new. The dated-act, tie and conflict rules are the author's proposals, and the answer is not cited for them |
| Contests come from claims | L10 restates `inheritance.md`. Holdings removed |
| The 2026-11-25 target is deferred | Not cited as a decision |

The format of the record, its fields and its minimum citation are the author's, and PROPOSED. Nor has the owner said who may be a judge.

## 2.2 What was deleted, and what each deletion loses

After L10 stopped reading holdings, each mechanism was checked for a consumer.

| Deleted | Consumer left? | Loss |
|---|---|---|
| Holdings (L2), unknown holdings, `possibly_contested_with`, "end not found" | None | No record that a polity bore an office without a claim. A bearer with no claim is in no contest. HELD claims leave no trace in contests |
| Q19 (how a polity came to hold a key) | None | A line's root is not stated anywhere |
| The line, leaves, ANCESTOR, the office-only default | Only the assertion source, where the default was never decided. R-C's own text replaces it: Q9 (the government named) and Q24 (who held it), with R-C's decided assignments supplied as a fixed-source list | An act naming only an office, where no fixed source covers the office, is HELD. Nothing is computed for an office whose assignments the owner has not decided |
| Q20 (persistence across a row boundary) | None | **A standing claim stops at its heir's row end.** The next row has no contest unless it gets its own claim. The attack that v1 "cuts a standing claim at an editorial boundary" is open again |
| Rule that a transfer carries only keys the source held | None (not decided) | Nothing checks that the source had the office. Q8 is asked for every key, which adds HELD |
| The one-year gate | None: Q22 asks the fact instead | A judged question more |
| The `partition` colleague drop | Not decided | Cards 3 and 11, if approved, are in contest 395–476 until mutual `recognized` rows exist, as `inheritance.md:379` says |
| Source split by key; same-year circles and transfer order | None | Nothing |

**Kept:** Q21, because `axis_terminus` is read by contests; Q18, read by Q8; Q11 and Q12, whose only consumer is now the comparison in L7. If the comparison is not wanted, delete all three together. Q11 and Q12 can still hold a claim, so they cost HELD results for an advisory value: the weakest keep.

**Count: 25** (Q1–Q18, Q21–Q27). Deleted Q19 and Q20. New: Q22 (centre ceased), Q23 (transfer year of the recorded thing), Q24 (who held the named government), Q25 and Q26 (topology and mechanism, authored by decided text), Q27 (exclusivity, authored by decided text). The count rose because withdrawing a computed value returns a judgment that had been hidden.

## 2.3 Departures from decided text

**Withdrawn, and the decided text followed:** holdings as rivals; the `partition` drop; the one-year gate; terminus by key (now same heir and axis); the author's own timing for R-A; RECOVERY without "temporary"; topology and mechanism computed (recorded; L7 only compares).

**Withdrawn only in part or on a condition:** exclusivity (Q27 is asked, but KEY alone answers EXCLUSIVE); one key per claim (now one per row, row 8); SUBORDINATION with "recognition" and "homage" (gone, but "as nothing else" is added); R-C's bars (applied only through the sheet's fixed-source list, and HELD without one); Q7 = NO giving `assertion` (now HELD, row 11); "financed" in Q5 (gone; "installed" and "commissioned" remain readings of "acting for the heir").

**Remaining, all for the owner:**

| # | Departure (line here) | Decided text (file:line) | Standing |
|---|---|---|---|
| 1 | Q13 and Q14 need a **dated** act **at or after `E`** (line 332) | `inheritance.md:213`: something deliberate, with no date | PROPOSED; for the owner |
| 2 | Q8 = KEY writes the row as `affirmed` and skips Q13 (line 468) | `inheritance.md:214`: every row has a stance | PROPOSED. Weak reason: asking both could give one row two answers |
| 3 | Inference never qualifies alone; monographs and quoted documents are placed at rank 2 (line 53) | `editorial-policy.md:22-24`: three ranks, inference allowed if tagged, neither of those named | PROPOSED |
| 4 | Rule C steps 2 and 3, and `U` on a conflict left over (line 71) | `editorial-policy.md:20-27` ranks only; `:47-49` a conventional value plus a note | PROPOSED |
| 5 | Rule D picks a year by count, then the earliest (line 75) | `editorial-policy.md:9-11`: the textbook date | PROPOSED; date only |
| 6 | Q1 = NO where no record survives from the period (line 88) | `inheritance.md:131` (a datable event); `:375` is one case | PROPOSED, [FITTED] |
| 7 | Q9 admits only named governments, heads, or an installed member of the last house, and NONE ends the claim for a land name or shared family (line 252) | `inheritance.md:155`: descent, marriage, a coronation, a name or symbol taken up, hosting; `:377` is one case | Not withdrawn: admitting those would change who passes. For the owner |
| 8 | A row carries one key (line 468) | `inheritance.md:84`: one `title_key` cell, silent on two offices | Returns HELD |
| 9 | Q15: deeds are not acts; the latest act is used (line 370) | `inheritance.md:220`: a documented act | PROPOSED |
| 10 | HELD where the text would let the claim stand: `U` in Q11 or Q12, whose values only compare (line 285), and `U` in Q8 for any key (line 226) | `inheritance.md:51-52`, `:84`, `:203-204`: no such answer is required | For the owner. The costliest |
| 11 | Q22 and Q7: a collapse heir with no office, or a `U`, is HELD (line 175) | `inheritance.md:157`: "Otherwise `handover`", with the office test only for the collapse case | Not withdrawn: handing every such case to `handover` would leave R-B's test with no effect. For the owner |
| 12 | Q22's tests for a centre that "ceased to function", and Q6's list (line 161) | `inheritance.md:157` defines neither | PROPOSED |
| 13 | Q5 (b) and the meaning of "acts for `H`" (line 147) | `inheritance.md:156`: revolution, coup, patron's forces | PROPOSED, [FITTED] in part |
| 14 | R-C reaches Q24 only through a list on the sheet; with no list, HELD (line 267) | `inheritance.md:148`, `:381` | Case names cannot be in Part 1. The owner may prefer it built in |
| 15 | Q27 takes EXCLUSIVE from KEY (line 229) | `inheritance.md:200`: asked of the asserted title | PROPOSED |
| 16 | A missing key list is `U` (line 25) | `inheritance.md:203`: use a listed key when one fits, and add one when none does | HELD, so that no claim is written without its key. A judge cannot add a key here |

A change at an axis stops every key on that axis of that heir's claims (`inheritance.md:229`, followed literally). C7 of the 2026-11-25 file is not repaired.

The Latin bar is **unsettled** (`inheritance.md:148` states it; the owner's list at 381 does not name the Latins): the fixed-source list marks it so, and Q24 returns HELD. Lesser recognition stays unwritten because card 12's question is open.

## 2.4 [FITTED] register

The auditor's seven suspected rules are not named in 3.3 of the reviewed file. This list holds the rules the author recognises as possibly shaped by one case. It may be incomplete.

| Rule | Shaped by | Standing |
|---|---|---|
| Q1 NO, no record from the period | Card 10 | Registered |
| Q3 SUBORDINATION "and as nothing else" | Cards 9 and 10 | Registered. Suzerainty, vassalage, tribute and investiture are decided; "nothing else" is the author's |
| Q5 (b), head or organs removed by an unempowered body with armed force | Card 6 | Justified in part: revolution and coup are decided; the observable form is fitted |
| Q7, a church post to which `S` appoints | Seen with card 8's evidence in hand | Registered |
| Q8 own usage by a person the government installed | Cards 2 and 6 | Registered |
| Q8, one attested style is enough | Card 5 | Registered |
| Q8, a private author's letter is not doctrine | Card 7, and it works **against** the decided value | Registered; not loosened |
| Q9 GOVERNMENT, third test | Card 2 | Justified: `inheritance.md` lists it under `assertion` |
| Q9 NONE, "land name, shared family" | Card 9 | Registered |
| Q12 = SAME | A round 1 sheet | Registered; not established |
| Q12 = STILL-REMNANT → `fission`; L7 `absorption`; L7 `assertion` → `continuation` | Cards 2, 5, 6 and 9 | Registered; comparison only |
| Q16 OWN-SIDE | Card 1's and Nicaea's deleted rows | Justified: the rule is decided |
| Q18 NOT, qualifier is a land or people | Cards 7 and 9 | Registered |
| Q17 `U`, items disagree between SAME and LESSER | Card 12 (812) | Registered |
| Q18, an expression used in two senses | Card 4 and C14 ("Rum") | Registered |
| Q21, style replaced by one that Q18 answers NOT | Card 14 (1282) and card 13 | Registered |
| Q2's old clause on a title lapsing later | Card 6 | **Deleted**; Q23 reads the record |
| Q4's local-ruler rule | Cards 10 and 13 | **Deleted** with the test |
| L2's `handover`-only line; L10's `partition` drop | Cards 7; 3 and 11 | **Deleted** |

## 2.5 Regression

Graded by hand by the author. It is not an audit. Evidence is what `inheritance.md` and the cards have on record, quoted or cited; a seed note or a [flag] is below threshold. A claim row counts as **reproduced** only if every value is reached on record and no exit rests on a [FITTED] rule. "Conditional" means the decided value follows if the missing things are supplied. Topology, mechanism and the Q4 record are authored inputs, so agreement on them is not evidence for the procedure.

**No Q4 record exists for any claim.** Every case that gets past Q3 is therefore HELD at Q4 today.

"Needs" lists what is missing for the approved values. **Every claim row also needs** Q25 and Q26 records, and Q18 for each style or doctrine it relies on. Q27 is settled by KEY in each keyed claim.

| Card | Stops today at | Needs |
|---|---|---|
| 1 `hre_from_byzantine` 962 | **Q1** HELD: no item on record quotes or cites the coronation | Q2; NOTHING PASSED record; Q8 STYLE in 962 and NO KEY for `caliph`; Q9 (with "no other candidate"; "no predecessor found" is silence); Q10; Q24 by R-C's fixed source. Then `contested_with_source` follows from L10 |
| 2a `mamluk_from_abbasid` 1261 | **Q1** HELD: no item on record quotes or cites the installation | Q2; NOTHING PASSED record; Q8 for `caliph`, and NO KEY for `roman_emperor`; Q9; Q10; Q24 (no fixed source covers the caliphate) |
| 2b `ottoman_from_mamluk` 1517, conquest as `E` | **Q1** HELD: no item quoted | Q2; PASSED record; Q5; Q23; Q8 for `caliph` in Selim I's rule, and `roman_emperor` NO KEY. The second is in doubt, since the heir used Kayser-i Rum from 1453: KEY on both gives HELD, "two keys on one row". A stated negative on `caliph` **changes the approved key**. Q12 and Q11 are not asked: the heir already existed |
| 2b, the caliph's handover as `E` | **Q1** NO (one article calls it a legend) → **NO CLAIM**, where a claim is approved | — |
| Safavid row on 2b (approved) | Not reached; the seed note is below threshold | An item reporting a Safavid act about the title. If items report only an attitude, Q15 = NO and the approved row is **lost** |
| 6 `turkey_from_ottoman` 1922 | **Q4** HELD (Q1 to Q3 pass on cited items) | PASSED record; Q5; Q23; Q12 (ENDED on the cited abolition); Q11; Q8 NO KEY for `roman_emperor`. The terminus of 1924 is on record |
| 7 `russia_from_byzantine` 1547 | **Q1** HELD: no item on record quotes or cites the coronation | Q2; NOTHING PASSED record; Q8 doctrine text of Ivan IV's own government, and NO KEY for `caliph`; Q9; Q10; Q24 by R-C's fixed source. A stated negative on the doctrine **changes the approved key** |
| 8 `later_byzantine_from_byzantine` 1204 | **Q4** HELD at the latest | PASSED record; Q5; Q6; Q22; Q7 (the relayed librarian report names court offices before 1204); Q23; Q8 style, and NO KEY for `caliph`. Q12 and Q11 are not asked: exit COLLAPSE |
| `byzantine_from_roman` 395, mode `handover` decided (`inheritance.md:172`) | **Q4** HELD: Q1 to Q3 pass on the division of 395 [S] | PASSED record; then Q5 NO FORCE and Q6 YES give `handover`. **Mode conditional on the record.** The rest of the claim is proposed; it also needs Q23, Q12, Q11 and Q8 for both keys |
| `ottoman_from_byzantine` 1453, mode `seizure` decided (`:173`) | **Q4** HELD: Q1 to Q3 pass on the fall of 29 May 1453 [S] | PASSED record; then Q5 FORCE (a) gives `seizure`. **Mode conditional on the record.** Also Q23, and Q8 with `caliph` NO KEY; the approved key has a cited style [FC], subject to Q18 |
| `latin_from_byzantine` 1204, mode `seizure` decided (`:174`) | **Q4** HELD: Q1 to Q3 pass on April and May 1204 [S] | PASSED record; then Q5 FORCE (a) gives `seizure`. **Mode conditional on the record.** Also Q23, Q12, Q11, and Q8 with `caliph` NO KEY |
| 9, 1077 as `E` | **Q4** HELD, where the decision is no claim | NOTHING PASSED record with an item for **every** thing the sheet mentions; Q9 = NONE, [FITTED], on an item about a declaration and not only the title |
| 9, 1084 as `E` | Q3 SUBORDINATION → NO CLAIM, on "vassal state" in the cited item; "as nothing else" is [FITTED] | — |
| 9, Kilij Arslan II's use as `E` | **Q2** HELD: no year | A year, then as 1077 |
| 10, investiture as `E` | Q1 NO → NO CLAIM, a [FITTED] exit. Without it, Q2 HELD | — |
| 10, the collapse of 1307/08 as `E` | **Q1** HELD, or **Q4** at the latest: no item on record says what Osman received, or who held his land | NOTHING PASSED record for every thing; Q8 NO KEY for both keys; Q9 = NONE |

**Result.** Claims reproduced: **0 of 6**, all HELD when run on the transfer or declaration (1, 2a, 2b and 7 at Q1; 6 and 8 at Q4); 2b run on the caliph's handover gives NO CLAIM. The three claims with a decided mode are HELD at Q4, with the mode conditional on a record that does not exist. No-claims: 9 on the 1084 event and 10 on the investiture reach no claim, through fitted rules; 9 on 1077 and on Kilij Arslan II's use, and 10 on 1307/08, are HELD. The approved Safavid row is not reproduced. **Nothing is unconditional.** Two approved keys (2b, 7) and one approved row (Safavid) could be lost, and 2b could also be HELD for two keys. Stances: none reached on record.

L7's comparison values: the decision log approves topology and mechanism for 2a and 2b (`inheritance.md:371`) and the mechanism for 1 (`:370`), and L7 agrees with them. The topology of 1, and both values of 6 and 7, are **seed values**. For 8, `fission` and `collapse` are recorded at Migration status step 6. The tables were fitted to these cards, so agreement is no support.

## 2.6 The four earlier attacks, restated

1. *Source question.* Answered in form by Q9 and Q24. Conceded: matching words to a government is reading, and dead sources stay allowed by R-C.
2. *Common ancestor.* Moot: the line is deleted.
3. *Persistence.* Conceded twice: a claim stops at its heir's row end (no Q20), and inside the row it runs to the end from silence (Q21). Both follow the decided contest text.
4. *Crispness.* Form answered. Conceded: Q4, Q25 and Q26 are records and not closed tests; the choice of event, row years and which items reach the sheet are judged outside.

## 2.7 Review items applied or rejected

| Item | Verdict |
|---|---|
| L6 and L11 output count | Fixed: one source per run, one output per event |
| L12 reopening the wrong question | Fixed: one rule, with the question named per kind of change |
| Fusion across same-year runs | Fixed: barrier (a) in L0 |
| 2.1 omits departures | Applied: 2.3 |
| Regression statements wrong | Applied: 2.5 |
| Seven suspected fitted rules | Those recognised are registered; the auditor's own list is not on record |
| Q11 and Q12 reading the record | Applied |
| `title_key` on a non-affirmed row | **Rejected for now:** see row 2 |
| Dated act in Q13 and Q14 | **Not withdrawn:** a PROPOSED departure (row 1) |
| Conventional value plus note on conflict | **Not withdrawn:** a PROPOSED departure (row 4) |
| `inheritance.md` C7, terminus on an axis with two keys | **Not repaired:** the decided text is followed literally |
