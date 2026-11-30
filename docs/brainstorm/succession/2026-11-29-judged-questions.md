# Succession: the judged questions as closed choices (PROPOSED)

Part 1 is the procedure, for graders: it can be handed over alone, together with a fact sheet. Part 2 is regression, rationale and the answers to earlier attacks; graders must not see it.

---

# Part 1. Grader's procedure (PROPOSED)

## 1.1 What you have and what you produce

You judge one **case**. Use the fact sheet only, never your own knowledge. A case is:

- `H`, the heir: a polity with a start year and an end year (no end year means ongoing).
- `S`, the nominated source: a polity with a start year and an end year.
- `E`, one event, named or numbered by the sheet. **Give one output per named event, and number the outputs.** If the sheet names none, the events are the pairs (year, acting government) that a qualifying item reports with the government of `H` or of `S` acting. Items with the same year and the same acting government are one event. Run each, in date order. An occurrence without a year is not an event here; list it under "undated".
- **Direction.** If the sheet does not say which polity is the heir, run each event both ways. If one direction ends in CLAIM, HELD or BLOCKED and the other in NO CLAIM, output the first. If both end in NO CLAIM, output NO CLAIM. Otherwise output HELD, "direction undetermined", and print both.
- **Items**: the cited statements in the sheet. Refer to them by number or by quoting them.

A sheet may also give lists: title keys, admitted styles, holdings, claims already written, dynasty ids, axis ids. Use a supplied list as given. If a list is missing:

| Missing | Do this |
|---|---|
| Year bounds of `H` or `S` | Output BLOCKED and stop |
| List of admitted styles | Run Q18 on every style or doctrine the sheet quotes, for each title key the sheet names |
| List of holdings | Run Q19 on every polity in the sheet that an item says bore an admitted style |
| Title keys | There are none: skip Q8 and Q17–Q21, and report "no key list" |
| Claims already written, dynasty ids, axis ids | Treat as empty, and say so in the output |

**Words used throughout.**

- **Government of X**: the head of X and the organs acting in the head's name. `H` includes the government that became `H`, for one year before `H`'s start year.
- **Control act over a place or organ**: one of four acts. (a) Appointing or dismissing its governor or officials. (b) Levying its taxes. (c) Garrisoning it or commanding its troops. (d) Giving it binding law or judgment. These are **not** control acts: receiving tribute, gifts or homage; being named in prayers or on coins; confirming a ruler already in place; granting a title.
- **The source** `R`: the source that L6 computes. It is `S` on a transfer, and may be another polity on an assertion.
- **Title key** `k`: the name of an office that admits one holder by its own terms, with the community `C` whose one office it is. For example, "supreme head of community `C`".
- **`k` is held** by a polity over a stretch of years (rules in L2).
- **`Y`**: the transfer year, set by L3.

**Answer sheet.** For each question you reach, give the answer code, the item number, and the words relied on. Then apply layer 2 (section 1.7). Output exactly one of:

| Status | Meaning |
|---|---|
| NO CLAIM | There is no claim. State the question that ended it |
| BLOCKED | The case cannot be run. State what is missing |
| HELD | A claim may exist (see L12 for re-entry), but a named question is below threshold or a named rule cannot decide. Nothing is written. State the question or rule, and every field fixed before it |
| CLAIM | All fields are fixed |

## 1.2 Evidence rules for every question

**Ranks.** Rank 1: an academic reference work (handbook, atlas, monograph), or a quoted contemporary document, coin, seal or inscription. Rank 2: an encyclopedia or reference database article. Rank 3: inference from neighbouring facts, maps or dates.

**Qualifying item.** A statement of rank 1 or 2 that says the thing asked. Rank 3 never qualifies alone. A general description by a historian does not show what a government itself said: where a question asks about **own words** or a **style**, the item must quote or name the words, or describe the act in which they were used.

**Threshold.** One qualifying item is enough, unless a question says otherwise.

**Silence is never an answer.** Every answer other than `U` needs a qualifying item, and so do the "no" answers. Only two answers may rest on silence, and both have their own marked outcome: `NOT SHOWN` in Q20 and `NOT FOUND` in Q21.

**Two kinds of "none".** Keep them apart in every question.

- **Not found:** the sheet, its compiler or a searcher reports that something was not found in the pages read, or nothing in the sheet mentions it. This is silence. It never supports a "no" answer.
- **Stated negative:** a rank 1 or 2 work itself says the thing did not happen, or that none is known, or that the earliest known case is a later one. This is a qualifying item for a "no" answer.

A **complete text** is an item that gives the whole of an act, or the full official titles in a document, and presents them as whole. What is missing from a complete text counts as a stated negative for that text. What is missing from an excerpt, a summary or a single title does not.

**Conflict rule (C).** When qualifying items support different answers, apply in order, and stop at the first step that leaves one answer:

1. The higher rank wins.
2. An item that quotes or names its own source beats one that does not.
3. An item from the work devoted to `E` beats one from the work devoted to `H`. That one beats one from the work devoted to `S`. Any of these beats the rest.
4. Otherwise the answer is `U`, marked "conflict".

**Year rule (D).** For Q2 and Q10. The **candidate list** is every year that a qualifying item assigns to the act asked about. A range contributes its first and last year, and "about `n`" contributes `n`. A century or a reign alone contributes nothing. An item saying the date is unknown adds nothing and removes nothing. If the list has one year, that is the answer. Otherwise apply in order: steps 1 to 3 of rule C; then the year given by the most items; then the earliest year left. An empty list is `U`.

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

**Question.** In which year did `E` happen? When `E` ended `S`'s control of something, give the year in which `S`'s last control act over it became impossible: a seat taken, an abolition, a signature, a death with division. Do not give the year a title lapsed later.

- **Answers:** one year from the candidate list, or `U`.
- **Evidence, conflict:** year rule D.
- **Next:** `U` → HELD. A year `Y2` → first the year test of L3, which may give BLOCKED; then Q3.

### Q3. Excluded kind

**Question.** Is `E`, as the items describe it, wholly one of these?

| Answer | Observable test |
|---|---|
| HOUSE | An item says a new family took the headship, and describes the state as otherwise the same. Any reported change of state name, constitution or seat excludes HOUSE |
| UNION | One person became head of both `H` and `S`, and each kept its own organs |
| SUBORDINATION | `S` still exists after `E` (its end year is later than `Y2`, or empty), **and** `E` consists only of tribute, homage, vassalage, investiture or recognition between the two. An act that **ends** or refuses such a bond is never SUBORDINATION |
| RECOVERY | `H` existed and held the place before `S` took it, and `E` is `H` getting it back from `S`'s occupation |
| NONE | An item describes `E`, and at least one element of it fits none of the above. A government that only renames itself or changes its constitution is NONE; Q12 deals with it |
| U | No item describes what `E` consisted of |

- **Order on overlap:** take the first row that fits wholly. Rule C on conflict.
- **Next:** NONE → Q4. HOUSE, UNION, SUBORDINATION, RECOVERY → NO CLAIM. `U` → HELD. (L1)

### Q4. Did the source hold it?

**Not asked** when `S`'s end year is earlier than `Y2 − 1`: the answer is then NOT by computation.

Three things can pass:

- **Organs**: a body, court, army or administration of `S` that worked for `H` after `E`.
- **Place**: `H`'s seat right after `E`, if `H` is new. If `H` already existed, the place that changed hands in `E`.
- **Person**: the living holder of an office of `S`, who came into `H`'s custody or service in `E`.

**"Just before `E`"** is the ten years up to the first act of `E`. An act dated in `E`'s own year counts as before `E` only if an item says so or gives an earlier day or month. An undated act or state counts only if an item ties it to `E` ("until", "still", "at the time").

Test time: just before `E`. If `S` ended in `Y2` or `Y2 − 1` (the **gate**, L4), test just before `S` ended instead.

**Question.** For any of the three, was the latest control act before the test time performed by `S`? (For a person: was `S`'s government the one appointing or keeping that holder?) An act by an official whom `S` appointed counts as `S`'s.

| Answer | When |
|---|---|
| HELD-BY-S | For at least one thing, one of: an item says `S` ceded it or lost it to `H` in `E`, or that `H` took it from `S`; or says `S` governed it up to the test time; or reports a control act by `S` just before `E`, the latest one any item reports over that thing |
| NOT | For every thing the sheet mentions, an item says someone other than `S` (a third party, or `H` on its own account) governed it or took it from a third party; or that nothing of the three passed |
| U | Neither. An item saying only that something "passed", "was inherited" or "was succeeded to", without naming a thing and who governed it, gives `U` |

- A local ruler who passes the post to relatives, with no appointment by `S` reported, acts on their own account.
- **Conflict:** rule C, thing by thing. One thing HELD-BY-S is enough.
- **Next:** HELD-BY-S → Q5. NOT → assertion path, Q8. `U` → HELD. (L4)

### Q5. Force by the heir

**Question.** Did the thing in Q4 come to `H` by armed force used by `H`, or by another power acting for `H`, against `S`'s government?

| Answer | Observable test, any one |
|---|---|
| FORCE | (a) Troops of `H` or of its patron took the thing, or `S`'s seat, by battle, siege or armed entry. (b) `S`'s head or organs were removed by a body that `S`'s own procedure did not empower, and that body commanded armed forces. (c) The instrument of transfer was signed while troops of `H` or its patron held `S`'s seat |
| NO FORCE | An item says by what means the thing came to `H` (an agreement, an accession, a third party's conquest, an unopposed taking), and that means is none of (a) to (c). Naming only the outcome does not give a means. Force by a third party that was not acting for `H` is NO FORCE |
| U | No item describes how it came to `H` |

- A power **acts for `H`** when an item says it installed, commissioned, financed or supplied troops to `H`'s government for this event.
- **Conflict:** rule C.
- **Next:** FORCE → mode `seizure`. NO FORCE with the gate closed → mode `handover`. NO FORCE with the gate open → Q6. `U` → HELD. (L4)

### Q6. Arranged by the source (gate open only)

**Question.** Did `S`'s own government arrange for the thing to pass to `H`?

| Answer | Observable test |
|---|---|
| YES | An item reports an instrument or procedure of `S`: an abdication, will, treaty, statute, agreed division, designation, or lawful accession, through which `H`'s government received it |
| NO | An item says by what means `S` ended or lost it (conquest, flight, break-up, the killing or capture of its head), and that means is not an instrument or procedure of `S` |
| U | Neither |

- An instrument made by an official **after** `S`'s head had been killed, captured or driven out is not `S`'s.
- **Conflict:** rule C.
- **Next:** YES → `handover`, exit ARRANGED. NO → Q7. `U` → HELD. (L4)

### Q7. Office of the founder (reached only after Q6 = NO)

**Question.** Had `H`'s founder (its first head) held any office, anywhere, in `S`'s government before `S` ended?

| Answer | Observable test |
|---|---|
| YES | An item names an office in `S`'s administration, army or court, or a church post to which `S` appoints, and places it before `S` ended. Kinship, nobility, landholding or a court marriage alone is not an office |
| NO | An item states that the founder held none, or that the whole career before `S`'s end lay outside `S` |
| U | Neither |

- **Conflict:** rule C.
- **Next:** YES → `handover`, exit COLLAPSE. NO → assertion path, Q8. `U` → HELD. (L4)

## 1.4 Title, source and assertion year

### Q8. Style or doctrine attested

Ask once for each key `k`. **Transfer modes:** only for keys `S` held at `Y` (L2). **Assertion:** for every key.

**Window:** from `E` to the end of the rule of the head who led `H` at `E`.

**Own usage:** words of `H`'s head or government, or of a person whom `H`'s government itself put into the office **[FITTED]**. What others called them does not count.

**Question.** In the window, is an admitted entry for `k` attested in `H`'s own usage?

| Answer | When |
|---|---|
| STYLE | An item quotes or names an admitted **style** of `k` in own usage |
| DOCTRINE | No STYLE, and an item quotes or names an admitted **doctrine** of `k` in an act, text or ceremony of `H`'s government. A private author's letter or treatise is not enough |
| NEITHER | A stated negative: an item says `H` did not use the title or doctrine in the window, or that its earliest known use is later; or a complete text of `H`'s full titles in the window has no admitted entry for `k`, and no other item attests one |
| U | Anything else: no style quoted, only an excerpt or a single other title, or an attestation disputed under rule C |

- One attestation of an admitted style is enough even if other styles were also used.
- **Next:** see L5. On a transfer, `U` → HELD. On an assertion, first answer Q9: if Q9 = NONE the result is NO CLAIM; otherwise `U` → HELD.

### Q9. What the heir's act names (assertion path only)

**Question.** In `E`, or in the act that declares the inheritance, what does `H` say or show that it continues or succeeds?

**Candidate list.** Build it before reading the act. (1) Each leaf of the line of each key answered STYLE or DOCTRINE (L2, L6). (2) Each other polity that ever held that key by `Y2`. Leaves are taken at `Y2`. (3) `S`. (4) Each further polity, people or religion the act's own words name. Remove `H`.

| Answer | Observable test |
|---|---|
| ROW `r` | Any one: the words name state `r`; the words name a head of `r` as predecessor in the office; the act installs in `r`'s office a member of `r`'s last ruling house, after `r` ended. The words must fit `r` and no other candidate |
| ANCESTOR `a` | The words name a government `a` that is not itself on the list, because its line went on into one or more leaves |
| OFFICE-ONLY | Q8 gave STYLE or DOCTRINE, and either a complete text of the declaration names the office or its community but nothing that singles out one candidate, or an item states that no particular predecessor was named |
| PEOPLE-LIVING `p` | None of the above. The words name a people or religion `p` as what is continued, and an item says it existed as a community in that year |
| PEOPLE-IDEA `p` | The same, but `p` is named as an idea or a past people, with no living community reported |
| NONE | A stated negative: an item says `H` made no such declaration at `E`, or that the earliest known one is later; or a complete text of the declaration or titles points at none of the above. A bare ruler word, a land name, a people `H` rules, or a shared family does not point at a source |
| U | Anything else: no wording and no description of the act, only an excerpt that singles out nothing, or two answers of the same kind left by rule C |

- **Order on overlap:** the first row that fits. Two different rows fitting ROW: rule C, then `U`.
- **An excerpt can never give NONE**, so it can never give NO CLAIM. It shows what was said, not what was left out. The outcome is HELD.
- **Next:** NONE → NO CLAIM. `U` → HELD. Others → Q10, and L6 computes the source.

### Q10. Earliest assertion year (assertion path only)

**Question.** In which year did `H`, as this polity, first make the declaration found in Q8 or Q9?

- **Answers:** one year from the candidate list; OUTSIDE; or `U`.
- **Candidate list:** built by rule D from every dated act that meets Q8 or Q9. Drop years earlier than `H`'s start year minus 1: those acts belong to an earlier polity. If dated acts exist and every one is dropped, the answer is OUTSIDE. If no act is dated, `U`.
- **Conflict:** different acts are not a conflict: take the earliest act. Rule D applies to the date of that act.
- **Next:** OUTSIDE → BLOCKED. `U` → HELD. A year equal to `Y2` → `Y`. A year earlier than `Y2` → `E` was not the first declaration: run the case again from Q1 with that earlier act as `E`, and output that run for this event. Each restart has a strictly earlier year, so restarts end. A year later than `Y2` cannot occur, since `E` is itself on the list.

## 1.5 Shape, axes, recognition

### Q12. What went on after the event (asked before Q11)

**Asked** for every transfer mode other than exit COLLAPSE, when `H` is new (start year ≥ `Y`). If `S`'s end year is earlier than `Y`, the answer is ENDED by computation. Otherwise it is asked, **whatever the years of `S`'s row say**: a row that runs on does not show that a government ran on.

**Question.** After `H`'s first control act over what it took, what did the government of `S` do?

| Answer | Observable test, first that fits |
|---|---|
| STILL-SEAT | An item reports a later control act by a government of `S` distinct from `H`'s, from the seat `S` had just before `E`; or says `S` kept that seat, or lost it only later |
| STILL-REMNANT | An item reports a later control act by a government of `S` distinct from `H`'s, from elsewhere; or says it carried on elsewhere |
| SAME | An item says the head, assembly or organs that governed for `S` just before `E` governed for `H` just after, by renaming, reorganising or a new constitution |
| ENDED | An item places the end of `S`'s government at or before `H`'s first control act, or makes both one act |
| U | None of these |

- **Conflict:** rule C. **Next:** L7. `U` → HELD.

### Q11. Whole or part

**Asked only** when Q12 = SAME or ENDED.

**Question.** Just after `E`, was any place where `S` performed control acts just before `E` governed by someone other than `H`?

| Answer | When |
|---|---|
| NONE LEFT | An item says `H` took over the whole of what `S` still governed, or `S`'s whole government; or lists what `S` still governed, and each part went to `H` |
| SOME LEFT | An item names a place or part that `S` governed just before `E` and that went to, or stayed with, another government |
| U | Neither |

- Places lost before `E`, or held by `S` only in name, do not count. **Conflict:** rule C.
- **Next:** L7. `U` → HELD.

### Q13. Non-computable axes

Ask once for each of: `title`, `political_legitimacy`, `legal_tradition`, `administrative_apparatus`, `name_symbols`, `diplomatic_personality`. Skip an axis that L5 has already written.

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
- **Next:** YES and the observer is a rival (L10), or the source itself → Q16. YES otherwise → Q17. NO → no row. `U` → no row, listed as open.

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
| U | Conflict under rule C (for example, items disagree between SAME and LESSER), or the content is not reported |

- **Order on overlap:** the first row that fits. A document that grants the same office and also a lesser one is SAME.

- **Next:** L9. `U` → no row, listed as open.

## 1.6 Questions asked once per style, per holder or per boundary

### Q18. Style admission (once per style or doctrine, per key)

**Question.** Does this expression, as an item translates or explains it, name the one office of key `k`?

| Answer | Observable test |
|---|---|
| STYLE | It is a title. An item renders its office word as the office of `k`, **and** renders its qualifier as community `C` or `C`'s state as a whole. If the expression has no qualifier, an item must say the bare word denotes the office of `k` |
| DOCTRINE | It is not a title. An item says it asserts that the office, or the state whose one office it is, belongs to or has passed to the speaker |
| NOT | An item renders the office word as a different or a general ruler word, or renders the qualifier as a land, city or people other than `C` |
| U | No item translates or explains it |

- **Order on overlap:** a title is judged as STYLE or NOT, never as DOCTRINE, even when a doctrinal text contains it. Judge the surrounding statement as a separate expression.
- **Conflict:** rule C. An expression used in two senses is admitted only in the sense an item gives for this attestation.
- **Next:** STYLE and DOCTRINE enter the admitted list. NOT enters as rejected. `U` is unlisted: any Q8 answer resting on it alone is `U`.

### Q19. How a polity came to hold a key without a written claim (once per polity and key)

**Asked** for each polity that an item says bore an admitted style of `k`, and that is the heir of no written claim carrying `k`.

**Question.** How did its first bearer come to the office?

| Answer | Observable test |
|---|---|
| CREATED | An item says the office began with it |
| RECEIVED | An item reports accession, appointment, election or agreed division under the office's own procedure, from an earlier bearer |
| TOOK | An item reports force against an earlier bearer, or a declaration with no transfer |
| U | None of these |

- **Order on overlap:** force against an earlier bearer → TOOK; then CREATED (an item says no one bore it before); then RECEIVED; then declaration → TOOK.
- **Conflict:** rule C. **Next:** L2.

### Q20. Persistence across a row boundary

**Asked** for each written claim, or present claim, with mode `handover` and topology `continuation`, whose source held `k` at its transfer year and whose own Q8 for `k` was not STYLE or DOCTRINE. A standing claim is never carried or cut by rule: this answer decides.

For this question only, `heir` is the later polity, and the window is the rule of its first head.

| Answer | When |
|---|---|
| CONTINUED | In the window, an item attests an admitted entry of `k` in the heir's own usage |
| DROPPED | In the window, an item reports an act that gives up the office; or quotes the heir's **full** official titles as newly laid down, with no admitted entry of `k` among them |
| NOT SHOWN | Anything else: silence, a partial title, a later attestation only, or conflict |

- Both CONTINUED and DROPPED attested: the earlier-dated act answers this question, and the later is taken to Q21. Order unknown: NOT SHOWN.
- CONTINUED writes the keyed row in L5, as STYLE or DOCTRINE would. On the present claim, NOT SHOWN gives HELD.
- NOT SHOWN has its own outcome (L2: holding "unknown"). It is neither yes nor no. An attestation after the window opens a new assertion case.
- On the present claim, where Q8 = `U` for a boundary of this kind, answer this question instead of stopping at Q8.

### Q21. End of an office within a polity

**Asked** for each polity and each key it holds.

**Question.** Is there a dated act by which that polity's government abolished, renounced or surrendered the office of `k`, or replaced its style by one that Q18 answers NOT, while the polity went on?

| Answer | When |
|---|---|
| ENDED `n` | An item reports the act; `n` is its year by rule D |
| KEPT | A stated negative: an item says the polity used or claimed the office until its own end, or attests an admitted entry in own usage under its last head |
| NOT FOUND | No item reports such an act, and KEPT does not apply |
| U | An item reports one, but it is in conflict or has no year |

- **NOT FOUND is a presumption from silence.** The holding then runs to the polity's end although nothing shows that it did. Part 1 keeps it and marks it; it does not justify it.
- **Next:** L2.

## 1.7 Layer 2: everything else is computed

Apply in order. **Do not judge anything here.** If a rule needs an answer that is `U` and no rule gives another outcome, the result is HELD at that question.

**L0. Order.** The first exit reached ends the run; nothing later can change its status.

1. *Transfer or assertion:* Q1, Q2, L3 (year test on `Y2`), Q3, Q4, Q5, Q6, Q7 (with L4).
2. *Transfer:* Q12, Q11, L7 topology; then L6 and the gap test of L10; then Q8 (or Q20) and L5.
   *Assertion:* Q8, Q9, Q10, L3 (year test on `Y`), L6, L7 topology, L5.
3. Q13, Q14, L8; then L7 mechanism; then status and gap (L10).
4. When all cases are done: rivals (L10, from holdings), then Q15 to Q17 and L9, then the contest drops and contests (L10).

*Between cases:* in order of `Y2`. Within one year: (a) transfers, each after any transfer of that year whose heir is its source; (b) Q20 answers of that year; (c) assertions. Transfers of one year that depend on each other in a circle are all HELD, "same-year circle". An assertion reads claims of earlier years and transfers of its own year, never another assertion of its own year. If the sheet gives no other case, only the lists count.

*Termination.* Holdings at year `n` read only claims up to `n`. L7 reads no holdings. Rivals read holdings before any drop, and neither recognition rows nor drops feed back into holdings. A Q10 restart moves its case to a strictly earlier year; every case at or after that year is then replayed. Dated acts are finite, so restarts and replays end. `fusion` in L7 reads the other claim's answers to Q4, Q5 and Q12, never its topology. Two cautions: a run's own Q20 needs its topology, which is why topology comes before Q8 on a transfer; and a transfer's mechanism never feeds a holding.

**L1. Exits.** Apply each question's "Next" line, in the order of L0.

**L2. Holdings and the line of `k`.**

- A polity **holds** `k` over an interval:
  - from a claim: heir of a CLAIM with an `affirmed` row carrying `k`, from that claim's `Y`;
  - from Q19 = CREATED, RECEIVED or TOOK: from its start year, or from the year of its first attested use if an item gives a later one. If a claim into it carries `k`, the claim decides line membership from the claim's `Y`, and Q19 decides before that;
  - from Q20 = CONTINUED: from the boundary claim's `Y`.
- The interval ends at the polity's end year, or at `n` if Q21 = ENDED `n`.
- Holding status is **unknown** (not yes, not no): Q19 = `U`; Q20 = NOT SHOWN, from the boundary claim's `Y`; Q21 = `U`, from the earliest year reported for the act, or over the whole interval if no year is reported. A **HELD** case whose key could still be `k` gives its heir an unknown holding from `Y2`, on the line unless its mode is fixed as `seizure` or `assertion`. DROPPED gives no holding. KEPT and NOT FOUND give the same interval, but a NOT FOUND holding is marked "end not found", and the mark follows it into every contest (L10).
- **Line of `k`:** every holder by Q19 = CREATED or RECEIVED; and the heir of every `handover` claim that holds `k` (by claim or by CONTINUED) and whose source is on the line **[FITTED]**. Heirs by `seizure` or `assertion`, and Q19 = TOOK, hold `k` but are off the line.
- **Line child:** the heir of such a `handover` claim, as a child of its source.
- **Leaf at year `n`:** a line member whose holding began by `n` and that has no line child whose holding began by `n`. So at an ordinary handover in year `n`, the child is the leaf and the parent is not.
- **Alive at `n`:** holding start ≤ `n` ≤ holding end. The end year counts as held for sourcing; L10 states the different convention for contests.

**L3. Year.** Two tests, in the order of L0. (a) `Y2`: earlier than `H`'s start year minus 1, or later than `H`'s end year → BLOCKED, "year outside the heir". (b) On an assertion, the same test on `Y`. BLOCKED here comes before any later HELD; a missing year (`U`) is HELD, because there is nothing to test. An event before the heir's row is out of reach **on purpose**: it belongs to the polity that then existed. Output "new case: earlier polity" beside BLOCKED. Transfer modes: `Y` = `Y2`. Assertion: `Y` = the answer to Q10.

**L4. Mode.**

- Gate: open when `S.end ≤ Y2 ≤ S.end + 1`; otherwise closed.
- `S.end < Y2 − 1`: assertion, without Q4.
- Q4 = NOT → `assertion`. Q5 = FORCE → `seizure`. Q5 = NO FORCE and gate closed → `handover`, exit ARRANGED. Gate open: Q6 = YES → `handover`, exit ARRANGED; Q7 = YES → `handover`, exit COLLAPSE; Q7 = NO → `assertion`.

**L5. Title key and exclusivity.** For each key asked in Q8:

- STYLE → a `title` row, `affirmed`, with `k`. DOCTRINE → a `political_legitimacy` row, `affirmed`, with `k`. A claim carries a key on one row only.
- A transfer claim carries only keys that `S` held at `Y`, end year included. If that holding is unknown → HELD. If items attest a style of a key `S` did not hold, output "new assertion case: `k`" beside the result.
- `exclusivity`: `exclusive` if any row carries a key, otherwise `shared`.

**L6. Source.**

- Transfer modes: source = `S`.
- Assertion, Q9 = ROW `r`: source = `r`, at any distance in time. If a key was found, `r` must have held that key at some year ≤ `Y`; otherwise HELD, "named source never held the key". If `r` is on the line but is not a leaf at `Y`, treat as ANCESTOR `r`.
- Q9 = OFFICE-ONLY: let `A` be the leaves at `Y`, other than `H`. One alive → that one. None alive → the one whose holding ended latest; a tie → HELD. Two or more alive → HELD, "several living holders". If `A` is empty → HELD, "no line".
- Q9 = ANCESTOR `a`: the same, restricted to leaves descended from `a` through line children. No such leaf → source = `a` if it is a polity that held `k`, otherwise HELD. Without a key, use `handover` claims of any kind as line children.
- Several keys on one assertion: run L6 for each key; if the sources differ, output one claim per source.
- Unknown holdings: do this step twice, once counting all unknown holdings and once counting none. Different results → HELD, "source depends on an unknown holding".
- Q9 = PEOPLE-LIVING `p` or PEOPLE-IDEA `p`: source = `p`, mode `assertion`, status `ongoing` for PEOPLE-LIVING and `abstract` for PEOPLE-IDEA.
- No polity row or listed people for the source → BLOCKED. A claim already exists for the same heir and source → BLOCKED, "duplicate".

**L7. Topology**, then **mechanism**. First matching row.

| Condition | Topology |
|---|---|
| `assertion` | `continuation` |
| exit COLLAPSE | `fission` |
| `H.start < Y` | `absorption` |
| Q12 = STILL-SEAT | `secession` |
| Q12 = STILL-REMNANT | `fission` |
| Q11 = SOME LEFT | `fission` |
| Q11 = NONE LEFT, and `H` has transfer claims, written or present, from two or more sources with Q12 = ENDED or SAME in the same `Y` | `fusion` |
| Q11 = NONE LEFT | `continuation` |

If Q12 is SAME, ENDED or STILL-REMNANT and `S`'s row runs past `Y`, list "row end to check" under open. It changes no value.

| Mode | Topology | Mechanism |
|---|---|---|
| `assertion` | `continuation` | `revival` if the source is a polity that ended by `Y`, shares a dynasty id with `H`, and L8 writes an `affirmed` `dynasty` row; otherwise `translatio` |
| `seizure` | `absorption`, `fission` | `conquest` |
| `seizure` | `secession` | `secession` |
| `seizure` | `continuation` | `transformation` |
| `seizure` | `fusion` | `unification` |
| `handover` | `fission`, exit COLLAPSE | `collapse` |
| `handover` | `fission`, exit ARRANGED | `partition` |
| `handover` | `secession` | `secession` |
| `handover` | `continuation` | `transformation` |
| `handover` | `fusion`, `absorption` | `unification` |

**L8. Axis rows.**

- Non-computable axes: the stance answered in Q13. NONE and `U` → no row.
- Computable axes: GROUNDED → an `affirmed` row. REPUDIATED and TRANSFORMED → a row with that stance. AFFIRMED → an `affirmed` row only if the two ids differ. NONE and `U` → no row.
- No other axis row is written; the key rows come from L5.

**L9. Recognition rows.** SAME → `recognized`. REFUSED → `rejected`. LESSER → computed as `partial` but **not written**: list it as "awaiting the owner". One row per observer, with the year of the act, or empty.

**L10. Time and contests.**

- All of L10 uses the computed source `R`, not the nominated `S`. `source_temporal_status`, polity source: `prior` if `R` ended by `Y`, otherwise `ongoing`. Gap = `max(0, Y − R.end)`; 0 if `R` has no end. For a transfer mode, a gap above 1 → BLOCKED.
- **Rivals:** two polities whose holdings of the same `k` overlap. Holdings that only touch at one year do not overlap. A row that is not `affirmed` gives no holding.
- Drop the pair if each has a `recognized` row for the other as holder of `k`. The drop starts at the later of the two rows' years; if one year is empty, use the other; if both are empty, it covers the whole overlap. Drop the pair also if both claims have the same source, the same `Y` and mechanism `partition` **[FITTED]**.
- `contested_with`: the claims of the rivals left. If either holding is unknown, list the pair under `possibly_contested_with`, never under `contested_with`. If the overlap rests on a holding marked "end not found", keep the pair under `contested_with` and write the mark beside it.
- `contested_with_source`: true when the claim is `exclusive`, carries `k` on an `affirmed` row, and its polity source is `ongoing`.

**L11. Output.** Status; heir; source; `Y`; mode; topology; mechanism; `exclusivity`; keyed rows; axis rows; recognition rows; status and gap; contests; open items; new cases. One output per event.

**L12. Re-entry.** A HELD output records the question or rule that stopped it. New evidence is a new qualifying item, a new or changed list entry, or a changed row year.

| New evidence bears on | Reopen | Keep | Discard and recompute |
|---|---|---|---|
| A question, answered or not | The earliest question, in L0 order, that the item could change | Every answer before it | That answer, every later answer, and every field computed from them |
| A style (Q18) or holding (Q19, Q21) | Q8 on a transfer; Q8 then Q9 on an assertion | Q1 to Q7; topology on a transfer | Everything from Q8 |
| A year of `H`, `S` or `R` | L3 | Q1, Q2 | Everything after |
| Q20 | L5 of that claim | Its mode, source, year and topology | The keyed rows, exclusivity, holdings and contests |

Every reopened question is asked again on **all** items, not only the new one. Reopening applies equally to NO CLAIM, BLOCKED and CLAIM. A CLAIM being reopened is HELD until its run ends. Afterwards, rerun in L0 order every case whose source, key or contest read a holding of its heir; each is rerun once per pass, and later years never change earlier ones.

---

# Part 2. Rationale, regression and attack answers (not for graders)

Drafted 2026-11-29. **PROPOSED.** The working target is two layers, with judged inputs as closed-choice questions with a stated threshold and everything downstream computed. The target is not a considered owner decision (3.7, item 4). Neither fix bundle is decided, and nothing in Part 1 is, except where section 2.1 says `docs/model/inheritance.md` records it. Predecessor: [`2026-11-25-if-else-procedure.md`](./2026-11-25-if-else-procedure.md). No source was opened and no CSV or model doc was changed.

## 2.1 Mapping and standing

| Part 1 | Old step | Standing of the content |
|---|---|---|
| Q1 | N2 | Decided: a datable event is needed. The NO reasons are proposed |
| Q2, Q10 | N17, N18 | Decided: what the transfer year means. Candidate list and rule D are proposed |
| Q3 | N3 | Decided: the list of kinds. The tests are proposed |
| Q4 | N6 | Decided: mode question 1. The real-power test is still PROPOSED in `inheritance.md`, and the control-act test is this draft's version of it |
| Q5 | N7 | Decided: force, patron's forces, treaty under occupation. The tests are proposed |
| Q6 | N8 | Proposed as a separate question |
| Q7 | N9 | Decided (R-B): any office. What counts as an office is proposed |
| Q8 | N10 | Proposed |
| Q9 | N15 (V14) | Decided (R-C): the government the heir itself declared. The answer set is proposed |
| Q11, Q12 | N21, N22 | Proposed; `inheritance.md` has no topology rule |
| Q13, Q14 | N24, N26 | Decided: when an axis row is written. The tests are proposed |
| Q15–Q17 | N27, N29, N30 | Decided: documented acts only, and no row for a rival's own claim. The tests are proposed |
| Q18, Q19 | the two uncounted (style admission, key origin) | Proposed. Q19 replaces a single origin cell per key |
| Q21 "end not found" mark | none | Proposed: a mark only, it changes no contest |
| Q20 | none (F8′ was a rule) | Proposed: persistence as a judged input |
| Q21 | none (read from `axis_terminus`) | Decided effect (2026-11-23). It was a hidden judged input, and is now counted |

**Count: 21** (the 17, the two uncounted, and two that the bundles had hidden inside rules or data). No two judgments were merged.

**Decided rules carried into layer 2:** the three modes; source by the mode for transfers; year bounds and one-year tolerance; mechanism–mode agreement; computed status and gap; touching periods do not overlap; R-A's mutual `recognized` rows; `contested_with_source`; terminus stops contests.

**Proposed in layer 2:** the gate; computed exclusivity (`inheritance.md` has it authored); one keyed row per claim; the line, leaf and default rules; topology and mechanism tables; R-A timing; the `partition` colleague rule; the unknown status and `possibly_contested_with`.

**Round 1 changes, all proposed:** the event and direction rules, Q12's answer set and its place before Q11, L0, L12, the unknown holding of a HELD case. Q12's seat test follows the decided clause 2 of `polity.md` section 4 (secession when one branch keeps the seat).

**Departures from decided text, for the owner.** (1) Exclusivity is computed. (2) R-C's decided text bars the Holy Roman Empire and parallel claimants such as Trebizond or Epirus (`inheritance.md:381`). Part 1 has no list: the default returns only line members, but an act that names an off-line holder sources on it, against that bar. The bar on the Latin Empire is **unsettled**: `inheritance.md:148` states it, but the owner's list at 381 does not name the Latins. (3) A NO at Q7 gives `assertion`; `inheritance.md` does not say what follows there. (4) `partial` rows stay unwritten because card 12's question is open.

### [FITTED] register

| Where | Shaped by |
|---|---|
| Q1 NO, "no record survives from the reign or lifetime" | Card 10 |
| L7 STILL-REMNANT → `fission` | No card; chosen for a conqueror who takes the seat while a remnant goes on. Coherent with card 5's proposed `fission` |
| Q9 = NONE ends the claim (a land name or shared family points at nothing) | Card 9; not stated as a rule in `inheritance.md` |
| Q7 = NO gives `assertion` | No card reaches it; a proposal to fill a hole |
| Q7 "a church post to which `S` appoints": wording clarified after Theodore I's offices were reported, though his office is a court office under either wording | Seen with card 8's evidence in hand |
| Q8 own usage, "a person whom `H`'s government itself put into the office" | Cards 2 and 6 |
| Q9 ROW, third test (installing a member of the last house) | Card 2, though `inheritance.md` already lists it as an assertion |
| L2 line by `handover` only, which keeps conquerors and declarers off the default | Card 7 |
| L10 `partition` colleagues | Cards 3 and 11 |
| L7 `absorption` as "the heir already existed" and `continuation` for every assertion | Cards 2, 6 and 9 |

## 2.2 Section 8's round-2 attacks

1. **"The source question is not yes/no; move-forward is unspecified; validation admits long-dead sources."** *Answered in structure, conceded in part.* Q9 is a closed choice over a list built before the act is read. Leaves are computed first, so no move-forward rule is left, and a named non-leaf becomes ANCESTOR with every branch defined. **Conceded:** a named source that died long before is admitted on purpose, because R-C's decided text allows it and card 7 has a gap of 94 years. **Also conceded:** matching an act's words to one candidate is still reading.
2. **"Last common ancestor is unsound; and it misfires at a same-year handover."** *Answered.* The ancestor rule is gone. Several living leaves give HELD. The leaf definition settles the same-year case. The cost: an act in 395–476 naming only the office cannot be written.
3. **"The follow rule keeps dead claims alive from silence."** *Answered at row boundaries, conceded inside a row.* Q20 has three answers. Silence gives an "unknown" holding, which yields only `possibly_contested_with`. Neither v1's cut nor v2's carry is presumed. **Conceded:** inside one row, Q21 = NOT FOUND still runs a holding to the row's end, because the decided active period does (2026-11-21). It is now told apart from KEPT and marked, but the presumption remains, and one attestation by a first head then lasts the row. Removing it needs the owner.
4. **"The judged questions are not all crisp; more judgments hide outside the count."** *Answered for form, conceded for part of the substance.* Every question has a closed answer set, a threshold, a `U` outcome and a conflict rule. "Effective power" is the latest of four control acts; "still functioning" is a control act after a date; "whole" asks whether any governed place went elsewhere. Style admission, key origin, persistence and terminus are counted. **Conceded:** the case itself, row dates, dynasty and axis ids, and which items reach the sheet are judged outside this file.

## 2.3 Regression

### The baseline this is compared with

The predecessor's counts are weaker than they read (an independent audit; each line opened again here).

- "Decided: 8 of 8 PASS" (2026-11-25, line 377) is conditional: 962 and 1204 wait for card 3, which is not approved; 1204 also has Theodore I's office as [flag]; 1261 rests on a proposed `caliph` origin.
- "Proposed: 6 PASS" does not meet line 334's definition (output equals the drafted values). Card 5 changes its topology (line 357), so at most five pass. Cards 3 and 11 also drop the drafted `recognized` row (lines 355 and 358), so read strictly three pass: 4, 13a and 13b.
- Steps 8 and 9 (lines 47 and 48) carry no [FITTED] mark. For step 8, R-B decides the yes branch; "No → `assertion`" is not in `inheritance.md`. Step 9's rule is not stated there either (the predecessor's own C10). Here these are Q7 = NO and Q9 = NONE, both **proposed** and [FITTED]: Q9 = NONE to card 9.
- Step 40 (line 126) suppresses the whole overlap. `inheritance.md:390` leaves the timing PROPOSED. L10's timing, with its rule for one empty year, is likewise proposed.
- `inheritance.md:379` says cards 3 and 11 "become `exclusive`". Neither claim is approved; both are treated as proposed.
- No predecessor row exercised the axis-stance steps. Stances are tested separately below, and no claim row here counts them.

### Terms

Evidence is what `inheritance.md` and the cards have on record, plus a librarian report relayed by the main session (secondary only, not opened here): Theodore I was protovestiarites c. 1200–1203 and despot 1203–1205, grantor not named. The same report did **not find** Hussein's 1924 wording, a 1721–1917 act renouncing the Third Rome, the 812 wording, or any predecessor named in 962. Those are silence under section 1.2 and answer nothing. A [flag], or a seed note quoting no attestation, is below threshold.

- **Unconditional:** decided value reached on evidence on record.
- **Conditional on X:** not reached today; layer 2 gives the decided value if X is found.
- **Not answerable:** HELD at the named question.

Every row is graded by the author by hand; it is not an audit. Values compared are status, source, year, mode, topology, mechanism, exclusivity, key and terminus.

| Card | Today | With what is missing |
|---|---|---|
| 1 `hre_from_byzantine` 962 | **Not answerable,** Q8 (style [flag]). Q9 also fails: "no predecessor found" is silence, so OFFICE-ONLY is not available | **Conditional on** (i) a 962 style; (ii) a complete text, or a stated negative, for Q9; (iii) Byzantium holding `roman_emperor` through Q19 = RECEIVED, or through card 3. Then `byzantine_empire`, `translatio`, `exclusive`, `contested_with_source` |
| 2a `mamluk_from_abbasid` 1261 | **Not answerable,** Q8 and Q9 (no item quotes the style or describes the installation) | **Conditional on** (i) both; (ii) Q19 = TOOK for the Abbasids, the proposed origin handling. Then as decided, gap 3 |
| 2b `ottoman_from_mamluk` 1517 | **Not answerable,** Q8: two articles conflict on 1517, and neither quotes a style of Selim I | **Conditional on** an admitted caliphal style in own usage under Selim I, and on 2a. With a stated negative instead, the claim is `shared` with no key: **a decided value changes** |
| 6 `turkey_from_ottoman` 1922 | **Not answerable,** Q5: force rests on the precedent table with no cited item. Next holds: Q11 (nothing says what the Ottoman government still governed) and Q8 (needs 2b, whose HELD gives an unknown holding). Q12 is ENDED on the cited abolition of 1 November 1922 | **Conditional on** 2b's key, a cited item for Q5, and Q11 = NONE LEFT. Then `seizure`, `continuation`/`transformation`, `caliph`, terminus 1924 |
| 7 `russia_from_byzantine` 1547 | **Not answerable,** Q8: no doctrine text of Ivan IV's own government is on record; a cleric's letter does not count | **Conditional on** (i) such a text; (ii) it naming Constantinople's state, or a complete text for OFFICE-ONLY; (iii) Byzantium and Nicaea (card 8) on the line. Then `later_byzantine_empire`, gap 94, key on `political_legitimacy`. With a stated negative, the key is lost: **a decided value changes** |
| 8 `later_byzantine_from_byzantine` 1204 | **Not answerable,** Q8: the style rests on a seed note. Q7, formerly [flag], is YES if the librarian report stands: a court office before 1204, and Q7 does not ask who granted it | **Conditional on** (i) the report; (ii) a style in Theodore I's own usage; (iii) Byzantium holding the key (Q19 or card 3). Then `handover`, `fission`/`collapse` |
| 9 no claim | **Unconditional for 1084:** Q3 SUBORDINATION → NO CLAIM. **Contestable for 1077:** Q4 NOT (Byzantine land). Q8 = `U` for every key, which does not matter if Q9 = NONE. Q9 = NONE needs a stated negative about a *declaration*; the item says only who was the first ruler known to use the *title*. If that is not enough, HELD. **Not answerable** for Kilij Arslan II's use as `E` (no year) | Conditional on reading the title statement as covering declarations, or on a complete text |
| 10 no claim | **Unconditional for the investiture:** Q1 NO ("not a single written source survives from Osman's reign"). Q1's reason is [FITTED] to this card, so this is not independent support. **Not answerable** for a 1307/08 collapse taken as `E`: Q4 has no cited item on who governed Osman's land | Conditional on such an item, then Q4 NOT and Q9 NONE |

**Result.** Unconditional: 10, for its decided event, through a [FITTED] test; and 9 only for 1084. Contestable: 9 at 1077, weaker than the previous draft said. Conditional: 1, 2a, 2b, 6, 7, 8. Not answerable today: the same six. Two decided keys (2b, 7) could change on evidence not yet seen; neither change is shown.

### Axis stances, tested separately

| Seed row | Answer today | Result |
|---|---|---|
| `turkey` `legal_tradition` repudiated | Q13 REPUDIATED if the dated 1926 replacement in the seed note is cited | Conditional on a citation for the act |
| `turkey` `court_language` transformed | Q14 TRANSFORMED: 1928 script reform, same condition | Conditional on a citation |
| `turkey` `political_legitimacy` repudiated (provisional) | The note names no dated act | Not answerable |
| `turkey` `title`, `later_byzantine` `title`, `mamluk` `title` affirmed | Written by L5, so they follow Q8 above | As the claim |
| `mamluk` and `ottoman_from_mamluk` `political_legitimacy` affirmed | No act on record | Not answerable |
| `russia` `title`, `name_symbols`, `state_religion` affirmed | No act dated at or after 1547 on record; the eagle and the marriage precede the row | Not answerable |

**No stance value is reproduced unconditionally.**

### Round 1 rerun

L0, L3, L6, L10 and L12 change no decided value. Q12 is reached only by card 6 (cards 1, 2a and 7 are assertions, 2b's heir already existed, 8 is the collapse exit), so its other answers have **no regression support** among the decided cards. L10's use of `R` changes no card, because in each decided assertion the nominated source and the computed one are the same when the line is supplied.

## 2.4 Round 1 defects

| # | Verdict |
|---|---|
| 1 Computed source in L10 | Fixed |
| 2 Order and termination | Fixed. Agreed: rivals read holdings only and L7 reads none, so neither reported circle exists. The check found three real ordering faults: a transfer's Q20 needed topology before Q8; Q9 built its list at `Y2` while L6 read `Y`; and a later claim cancelled a Q19 holding backwards in time. All three are fixed |
| 3 Re-entry | Fixed (L12) |
| 4 "S goes on" | Fixed by Q12 for topology. **Conceded:** the gate in L4 and `source_temporal_status` still read row years; status is decided so. A new outside conqueror taking only a province, while the seat goes on, still gives `secession`: the five topology values have no better one |
| 5 Event selection | Fixed for output (one per event). **Conceded as judged:** which events a sheet names, and the fallback grouping, depend on the compiler |
| 6 Undirected pair | Fixed |
| 7 Window before the row | Defended: intended, following the decided year rule. Returns BLOCKED with a new case |
| 8 HELD or BLOCKED for a year | Fixed (L3, Q10 OUTSIDE) |
| Q4 "passed", "just before" | Fixed for both phrases. **Conceded:** picking the things is still reading |
| Q3 HOUSE or NONE | Fixed. Whether a name alone makes a polity row is an open owner question (`inheritance.md`), outside this file |
| Q3 ending a bond | Fixed |
| Q15 connection, rebellion, withdrawal | Fixed. A statement of allegiance withdrawn *in a document about the title* is still YES |
| Q13, Q17, Q18, Q19 overlaps | Fixed by order on overlap |
| Q9 never NO CLAIM from an excerpt | Rejected as a defect: an excerpt cannot show absence. Cost conceded: more HELD |
| PEOPLE typing | Fixed |
| Q21 NOT FOUND | **Conceded** and now said in Part 1. Removing it contradicts the decided active period |

## 2.5 What could not be made fully closed

- **Q9, the words-to-candidate match.** The list is closed, but nothing mechanical matches a phrase in one language to a state. No threshold fixes this.
- **Q4, choosing the things.** The three kinds are closed, but which places and organs an event moved is read from the account.
- **Q13 and Q14.** Whether an act is "about" an axis is reading; the stance is tested by what was in force afterwards.
- **The `U` volume.** "No" answers need an item, so thin records produce many HELD results. That is the price of no silent defaults, and it favours well-documented polities.
- **Numbers without a precedent:** ten years in Q4; the first head in Q20; the head's rule in Q8. Each is a parameter for the owner. The one-year gate is bundle F5's proposed number.
- **Values never produced:** `dissolution`, `title_transfer`, `colonial_independence` and `personal_union` have no rule and come out of no path.

---

# Part 3. Review record (2026-11-29, written by the main session; only 3.7 reports owner answers)

Parts 1 and 2 above are revision 2 as frozen for review, except one sentence at the head of Part 2 corrected later (3.7, item 4) (Part 1 sha256 starts `e68ae07be505`; the Part 1 excerpt includes the file header). Revision 1 was reviewed once, revised once, and reviewed again. Work then stopped on purpose: a rule set tuned until it passes its own tests has not been tested.

**Verdict: not ready for owner approval.** Codex said NOT READY on both revisions. An independent auditor and three blind graders (Opus, Sonnet, Codex) are summarised below. Agreement between the two Claude graders is weak evidence, because they share a lineage.

## 3.1 Blind grading

**Round 1** (revision 1, 12 sheets from Wikipedia text held locally). The sheets named no single event, and gave no key list, so Q8 and Q17 to Q21 were barely exercised. All three graders gave the same mode, topology and mechanism on 2 sheets and the same NO CLAIM on 1. One of the two agreed claims was `secession` for a government that renamed itself, which looks wrong. That finding led to the Q12 change.

**Round 2** (revision 2, 10 new sheets). A first run was discarded: the sheet author had been given no definition of `H` and `S`, and 9 sheets had them reversed. The labels were corrected mechanically and fresh graders ran. Three sheets (R2, R6, R10) lack a polity row on one side and are BLOCKED by rule; they test nothing else.

| Sheet | Opus | Sonnet | Codex |
|---|---|---|---|
| R1 kingdom_of_sardinia → kingdom_of_italy 1861 | CLAIM: handover, continuation, transformation | same claim; more axis rows | HELD, Q4 |
| R3 ming → qing 1644 | HELD, Q7 | HELD, Q9 | HELD, Q4 |
| R4 neo_babylonian → achaemenid −539 | CLAIM: seizure, absorption, conquest | same claim; more axis rows | HELD, Q1 |
| R5 mexico → texas 1836 | HELD, Q5 | HELD, Q5 | HELD, Q4 |
| R7 wu_zhou → tang 705 | NO CLAIM, Q3 (RECOVERY) | NO CLAIM, Q3 (RECOVERY) | HELD, Q4 |
| R8 joseon / qing 1895 | HELD, Q9 | HELD, Q9 | HELD, Q1 |
| R9 parthian → sassanid 224 | HELD, Q4 | CLAIM: seizure, fission, conquest | HELD, Q4 |

On the seven usable sheets no determinate result was unanimous. On 4 of the 7 (R1, R4, R7, R9) the graders differ on whether there is a result at all; on the other three all say HELD, at different questions in every one. Reasons recorded by the graders, not checked by me beyond reading them: what counts as the "thing" in Q4 (Codex answered U on five sheets), and how to read Q1 (R4) and Q3 (R7).

HELD covered all seven usable sheets for Codex, four for Opus and three for Sonnet. An answer of HELD is a non-answer, so counting it as agreement would overstate the rule set.

## 3.2 Findings confirmed by the main session against the text

1. **Output contract contradicts itself.** L6 can emit one claim per source for several keys; L11 says one output per event.
2. **Contest rule replaced.** L10 takes rivals from overlapping holdings, including Q19 holders who have no claim. `inheritance.md` decides contests between two `exclusive` claims whose active periods overlap. The departure is not listed in 2.1. The auditor and Codex found it independently.
3. **L12 is inconsistent.** Its first row reopens any question; its second, for Q18, Q19 and Q21, reopens Q8 rather than the changed question.
4. **Holdings from silence.** Q21 NOT FOUND runs the holding to the row's end, marked. The draft concedes this.

## 3.3 Findings reported by the auditor, not re-checked by the main session

- 2.1 also omits: topology and mechanism computed although `inheritance.md` has them authored; the `partition` colleague drop; terminus by key rather than by the same axis; `absorption` meaning the heir already existed; the one-year collapse gate; RECOVERY without "temporary"; SUBORDINATION with "recognition".
- Regression statements in 2.3 are wrong in several places: 1, 2a and 7 also need the other key answered, as does the Ottoman `roman_emperor` key for 6; 6, 1 and 2b stop at earlier questions than stated by the document's own standard; "unconditional" for card 10 rests on a [FITTED] test. The approved Safavid recognition row is not in the regression.
- Seven rules look fitted to a single case and are not in the [FITTED] register (PLAUSIBLE).
- "The owner approved the two-layer target on 2026-11-25" (523) has no decision-log entry. The main session took it from its own notes of a conversation. It needs an entry or a correction. (Corrected: 3.7, item 4.)

## 3.4 Claims of Codex that the main session read as overstated

- Recognition and contests, and topology and Q20, do not form a cycle: rivals read holdings only, and L7 reads no holdings. Same-year `fusion` reads answers to Q4, Q5 and Q12, so order does not change it, though the draft should say so as a barrier.
- `axis_terminus` is not missing: Q21 ENDED ends the holding that L10 reads. Its scope differs from the decided rule.
- The decision log on R-C (`inheritance.md:381`) does not name the Latin Empire. The body text (`:148`) does.

## 3.5 Evidence gathered today (secondary; not imported)

Wikipedia via a local 285-article dump and live pages. Not found in the pages read, which is not evidence of absence: the wording of the 1924 Sharifian proclamation; any act of 1721–1917 dropping or asserting the Third Rome; the wording of the 812 Byzantine acknowledgement; any predecessor named in 962. Theodore I Laskaris: protovestiarites c. 1200–1203, despot 1203–1205, grantor not named. 1721: the Senate address, quoted on one page, cites the custom of the Roman Senate; pages differ on 20 or 22 October.

## 3.6 For the owner

1. **Is "every judged input is a closed question" still the target?** The main split this time is what "the thing passed" is (Q4). It may be a judged input that has to be recorded with each claim instead of a rule.
2. **The Codex grader held everything.** Either the threshold is right and most cases are honestly undecidable from encyclopedia evidence, or it is too strict. Which do you want?
3. **Contests from holdings or from claims?** (3.2, item 2.)
4. **Rename within one government.** Q12 = SAME was added to stop `secession` there; it was tried on two new sheets and is not established. R1 agrees for two graders and R2 is blocked.

## 3.7 Owner's answers (summarised from chat after the summary; Part 1 not yet changed to match)

1. **Q4**: what passed is a judged input recorded with each claim, not closed by a rule.
2. **Evidence threshold**: the strict reading is right. The answer may have been incomplete. No change to the threshold is made.
3. **Contests**: from claims, as `inheritance.md` already decides. L10's holdings-based rivals are to be withdrawn.
4. **The 2026-11-25 target**: deferred; neither confirmed nor withdrawn. Do not cite it as a decision.
