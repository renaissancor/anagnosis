# Step 9 pilot: Ottoman chain (1453, 1517, 1922), re-check — DECIDED

**Decided 2026-12-12.** In a question dialog the owner adopted all four recommendations in section 7: (1) an heir's act counts at any time in its life, with its date or reign in the note; (2) the general topology rule, which changes `latin_from_byzantine` to `fission`; as put to the owner it does not cover an existing heir taking from a source that goes on, nor `fusion`; (3) the Safavid row is deleted and Russia 1774 added; (4) the note updates in section 8 apply, with the 1453 `name_symbols` row `affirmed`. The audit changed some of that wording; the final text is in the CSVs. The rules live in `docs/model/inheritance.md`. Below, as drafted:

Drafted 2026-12-12 by `succession-curator`. **This is a re-check. Nothing in it is decided, and no CSV, rule or log entry was changed.** The owner approved all three claims earlier; this card tests them against `docs/model/inheritance.md` as it stands today.

Markers: [S] local Wikipedia snapshot (2026-10-31); [flag] needs a `source-*` librarian. Snapshot revisions: *Roman Empire* 1381821886, *Byzantine Empire* 1382611872, *Abbasid Caliphate* 1382652948, *Mamluk Sultanate* 1382799606, *Ottoman Empire* 1382868502, *Kingdom of Greece* 1380915534, *Albanian Kingdom (1928–1939)* 1375992729.

Second pass, same day, with librarian answers. [V] read in the saved wikitext of a live page: *Ottoman Caliphate* 1389683034, *Custodian of the Two Holy Mosques* 1389862920, *Kuva-yi Inzibatiye* 1372031025, *Abolition of the Ottoman sultanate* 1384987097, *Ottoman claim to Roman succession* 1388882811, *Mehmed II* 1390999572, *Mustafa Kemal Atatürk* 1390905971, *Selim I* 1390533610, *Turkish civil code (1926)* 1387894943, *Turkish alphabet reform* 1388825994. [R] a reader's report, not checked in the wikitext.

Limit: the contract quotes the approved values, so the derivation was not blind.

## Result

| Claim | Match | Mismatch | Silent | Uncited |
|---|---:|---:|---:|---:|
| `ottoman_from_byzantine` | 10 | 1 | 2 | 0 |
| `ottoman_from_mamluk` | 10 | 0 | 2 | 1 |
| `turkey_from_ottoman` | 11 | 0 | 4 | 0 |

- All three remain claims, with the same source, transfer year, mode and exclusivity.
- Of the six values that were uncited in the first pass, four now match, one has the wrong stance (`name_symbols` 1453), and one still has no act (the Safavid row).
- The 1517 `title` row stands as disputed: the articles disagree on whether Selim I claimed the caliphate.

## 1. `ottoman_from_byzantine` (1453)

| Field | Result | Rule and evidence |
|---|---|---|
| Is it a claim | match | Datable event: the city was captured on 29 May 1453 [S] |
| Source | match | Taken by force, so the source is the polity it passed from: `later_byzantine_empire` |
| Transfer year | match | The year it changed hands |
| Mode `seizure` | match | Question 2: conquest |
| Topology `absorption` | silent | No general rule. It agrees with `polity.md` section 4 clause 2 (one side continues, the other ends) |
| Mechanism `conquest` | silent | Check 6 allows it; no rule selects it |
| `exclusive` | match | Mehmed II "claimed to sit on the throne of the Roman Empire" [S] |
| Status and gap | match | `prior`, 0 |
| Contests | match | `hre_from_byzantine` and `russia_from_byzantine`. The Latin and Nicaean claims end in 1261 and 1453, so neither overlaps |
| Boundary | match | Covers the `later_byzantine_empire` end, 1453 |
| `title` `affirmed`, `roman_emperor` | match | Heir's act: Mehmed II "adopted the title of caesar in an attempt to claim a connection to the former Empire" [S] |
| `name_symbols` `transformed` | **mismatch** | The evidence supports `affirmed`. See below |
| Strengths | match | Existing numbers stay |

**`name_symbols`.** The written note, "Constantinople kept as capital and imperial stage", records a seat, not a name or symbol. Better evidence exists:
- Byzantine "court ceremonies, were revived and appropriated under Mehmed and his heirs" [V].
- Under Bayezid II, Selim I and Suleiman I, "protocols, court ceremonies, architecture, and symbols were increasingly borrowed from Byzantium" [V].

Taking symbols up is `affirmed`, not `transformed`. The weakness is that this is a practice, with no single symbol or date named. Owner question 4.

**`title`.** Stronger than before: "In the immediate aftermath of the conquest, Mehmed proclaimed himself as kayser-i Rûm" [V]. The Ottomans "never formally dropped their claim" [V], so no terminus is needed and the contests rightly run to 1922.

**The 1299 start** of `ottoman_empire` stays uncovered, as decided on 2026-11-23. The 1453 and 1517 claims do not cover it.

## 2. `ottoman_from_mamluk` (1517)

| Field | Result | Rule and evidence |
|---|---|---|
| Is it a claim | match | Egypt was conquered in 1517 and the last sultan hanged on 13 April 1517 [S] |
| Source | match | `mamluk_sultanate`; the Cairo line is not a polity row |
| Transfer year | match | Syria fell in 1516, but the sultanate ended in 1517 [S] |
| Mode `seizure` | match | Question 2. The territory passed, and the caliph was sent to Constantinople [S] |
| Topology `absorption` | silent | As in 1453 |
| Mechanism `conquest` | silent | As in 1453 |
| `exclusive` | match | Follows from the `title` row. The title claimed was an "explicit claim to a universal caliphate" [V], which admits one holder |
| Status and gap | match | `prior`, 0 |
| Contests | match | None on `caliph`: 1261–1517, 1517–1922 and 1922–1924 only touch |
| Boundary | match | Covers the `mamluk_sultanate` end, 1517 |
| `title` `affirmed`, `caliph` | match, disputed | See below |
| `political_legitimacy` `affirmed` | match | Heir's act: in 1517, after taking Mecca and Medina, Selim I adopted the title Servant of the Two Holy Cities [V]. Mamluk sultans from Baybars to Tuman Bay II had held it [V], so it came from this source. The written note does not name the act |
| Safavid `rejected` | **uncited** | A recognition row records a documented act. None was found on the pages read. Against it: the Ottoman Caliphate "was rarely questioned in the 16th–18th centuries" [V] |

**`title`: is there an act by the heir?** Yes, but its date is disputed.
- For Selim I: sultans "starting with Selim sometimes made use of the new title 'great caliph'" in official documents and asked other rulers to recognise them (*Ottoman Caliphate*) [V].
- Against: "Selim did not make any claim to exercise the sacred authority of the office of caliph" (*Selim I*) [V]. The sultans did not use the title "at all before the mid-16th century" (*Abbasid Caliphate*) [S].
- Undisputed in what was read: Suleiman I (1520–1566) "made frequent use of the title", including "caliph of all the Muslims in the world" [V].

So the row is safe if an act some decades after the transfer counts (owner question 1). If only acts near 1517 count, it rests on the disputed Selim evidence. `editorial-policy.md` section 4 says to keep a conventional value and mark it disputed.

**Does the earlier Ottoman use change what came from the Mamluks?** No value changes, but the note must not say the Ottomans first used the title in 1517.
- The title was used from Murad I, and Selim had the khutbah read in his name as caliph at Tabriz in 1514 and Aleppo in 1516 [V]. He did not get the word from Cairo.
- Those earlier caliphs "were thus only caliphs in their own territories" [V]. That style admits many holders, so it is not the office the `caliph` key names.
- From the Mamluks came the land, the holy cities, the Servant title and the caliph in person, taken to Constantinople as a prisoner [V]. Question 1 of the mode asks only for government, territory or office-holder, so `seizure` and the source stand.
- Limit: the universal title was the heir's own assertion. No contemporary evidence supports a handover [V].

## 3. `turkey_from_ottoman` (1922)

| Field | Result | Rule and evidence |
|---|---|---|
| Is it a claim | match | The sultanate was abolished on 1 November 1922 [S] |
| Source | match | `ottoman_empire` |
| Transfer year 1922 | match | The year it changed hands. Check 5 allows one year before the heir's 1923 start. TODO #87 and #89 need no change |
| Mode `seizure` | match | See below |
| Topology `continuation` | silent | See below |
| Mechanism `transformation` | silent | No rule selects it; `roc_from_qing` uses it too |
| `exclusive` | match | Through the affirmed `caliph` title |
| Status and gap | match | `prior`, 0 |
| Contests | match | None; the terminus cuts the period at 1924 |
| Boundary | match | Covers the `ottoman_empire` end (1922) and the `republic_of_turkey` start (1923) |
| `title` `affirmed`, `caliph` | match | Heir's act: the Ankara assembly elected Abdülmecid II on 19 November 1922 (cited, live revid 1387207963) |
| `political_legitimacy` `repudiated` | match | The abolition is the heir's act [S]. The owner keeps this row provisional |
| `legal_tradition` `repudiated` | silent | A deliberate act, but dated 1926 |
| `court_language` `transformed` | silent | A deliberate act, so the replaced-rulers rule does not remove it, but dated 1928 |
| `axis_terminus` `title` 1924 | match | Abolished on 3 March 1924 [S]. "No heir" is already TODO #63 |

**Mode: does the force of 1920 satisfy question 2 for a transfer in 1922?** Not by itself.
- There was force against the source's government. The Istanbul government raised the Caliphate Army on 18 April 1920 to fight the nationalists; it was routed at İzmit and disbanded, which "ended the civil war" [V].
- But that was two years before the transfer. The later war was against the occupying powers, Ankara's army did not take the seat from the sultan on the evidence read, and the sultanate ended by a vote. Question 2 does not say how close the force must be to the transfer.
- Read alone, question 3's "otherwise" would then give `handover`.

The decision of 2026-12-03 (no earlier-break clause) settles it. An office-holder who broke with a still-functioning centre gets a claim only by `seizure` or `assertion`.
- Mustafa Kemal was an Ottoman army inspector, resigned on 8 July 1919, and the Istanbul government ordered his arrest and later sentenced him to death [V]. The centre was still functioning.
- So the collapse case and `handover` are closed. Something did pass, so it is not `assertion`. That leaves `seizure`, supported by the force of 1920. No document of capitulation by the sultan exists [V].

**Transfer year, re-tested.** The Assembly backdated the abolition to the Allied occupation of Constantinople in March 1920 [V]. The datable event is still the vote of 1 November 1922, which is also the conventional date. A 1920 year would fail check 5.

**Topology.** The rule that counts heirs covers only colonial units. Applied by analogy it also gives `continuation`: in our data the Arab lands left the Ottoman row in 1918, so `kingdom_of_iraq` (1921) and `hashimite_kingdom_of_hejaz` (1916) are not heirs of the 1922 event.

**Late acts.** Dates: the civil code was enacted on 17 February 1926 [V], the Mecelle "was replaced by" it (*Mustafa Kemal Atatürk*) [V], and alphabet law no. 1353 is of 1 November 1928 [V]. The snapshot supports both reforms without dates: sharia courts abolished and Latin letters adopted (*Ottoman Empire*), and the Swiss code on Turkey's model (*Albanian Kingdom*).

## 4. Computed output

- The built contests match a derivation by hand.
- **TODO #84 (double flag):** this chain never sets `contested_with_source`, since all three sources are `prior`. It gives no evidence either way. Only `hre_from_byzantine` and `prc_from_roc` set it.
- **TODO #80 (same heir):** not exercised. The two Ottoman claims carry different keys.

## 5. Rule silences

1. **How late an heir's act may be.** Axis rows have no year and no rule bounds the delay. This affects 1453 (`name_symbols`), 1517 (`title`), 1926 and 1928, and also `byzantine_from_roman` (Justinian, Heraclius).
2. **Topology and mechanism** outside the decided cases (TODO #76 G0).
3. **`transformed`.** The documented-act rule names `affirmed` and `repudiated` only.
4. **What `name_symbols` covers.** Whether a capital counts is not stated.
5. **Recognition by a body under the heir's rule.** A synodal register of 1474 gives Mehmed II the title basileus [V], but the Patriarchate was then under his rule. Owner question 3.
6. **The sole-government key.** On 1 November 1922 the Assembly declared the Constantinople government "no longer the legal representative" [V], and *Ottoman Caliphate* names a "sole legal government" from that point [V]. The rule of 2026-12-06 would put such a key on the `title` row, which already holds `caliph`.
7. **How close the force must be to the transfer** in mode question 2. It did not decide this claim.

**Schema limits:**
- **One key per axis row, now with a real case.** `inheritance_axis` allows one row per claim and axis, so `turkey_from_ottoman` cannot hold `caliph` and a sole-government key together (silence 6). Nothing computed is wrong today, because no rival claim exists. Recommended: log it, change nothing now.
- **Latent:** `axis_terminus` names an axis, not a `title_key`. `ottoman_empire` holds `roman_emperor` and `caliph` on the same axis, so one terminus row would end both.

## 6. Librarian questions

| Question | Status |
|---|---|
| L1 caliph style | Answered, disputed for Selim I; secure for Suleiman I. A separate grounding act was found (Servant of the Two Holy Cities, 1517) |
| L2 force, 1920–1922 | Answered for 1920. Not found: whether force was used in Istanbul in November 1922. [R]: the last grand vizier resigned on 4 November 1922 |
| L3 Mehmed II | Title answered. Symbols: a practice was found, no single dated act |
| L4 Safavid act | Not found, either way. Several pages were only partly read |
| L5 reforms | Answered; dates checked in the wikitext [V] |

**New question, L6: Bayezid I and Rum.** *Ottoman claim to Roman succession* says Bayezid I (1389–1402) styled himself "sultan of Rome" as "an attempt to claim the legacy of the Sultanate of Rum (1077–1308)" [V]. The decision of 2026-11-23 against `ottoman_from_seljuk_rum` rested partly on there being no datable assertion around 1299. This is a later one, known only by reign. Can a librarian date it? If so, the owner should see it; the 1299 boundary would stay uncovered either way.

**An open item this may close.** `inheritance.md` step 6 asks whether Küçük Kaynarca (1774) is a claim of its own. The sultans used the title long before, so 1774 is recognition by Russia, not a new assertion.

## 7. Owner questions

Settled by the evidence and dropped: the mode of a rival government that ends the source by vote, and the fate of the 1517 `title` and `political_legitimacy` rows.

1. **How late may the heir's act be (changes a rule)?**
   - (a) Any time in the heir's life, if the act concerns what came from this source and the note gives its date or reign.
   - (b) Only within one year of the transfer. This removes the 1926 and 1928 rows and the 1453 `name_symbols` row, and leaves the 1517 `title` row on disputed evidence.
   - (c) As (a), plus a `year` column, with contests counted from that year.
   - **Recommended: (a).** It keeps real acts of the heir. No computed contest today depends on the date, so the column can wait.
2. **A general topology rule (changes a rule).**
   - (a) Adopt this order. A declared claim is `continuation`. Otherwise, if the source goes on, `secession`; if the heir already existed, `absorption`; if the source ended with one new heir, `continuation`; with two or more, `fission`.
   - (b) Keep deciding case by case.
   - **Recommended: (a).** It gives the written value for 12 of the 13 claims, counting the Western Empire as a second heir in 395 although it has no claim row yet. The exception is `latin_from_byzantine`, which would change from `absorption` to `fission`. This restates fix F7 of the 2026-11-25 procedure, which was deferred with the rest of it.
3. **Recognition rows (changes two claims).**
   - (a) Delete the Safavid row and add two dated acts: Russia 1774 (caliph) and the Patriarchate 1474 (basileus).
   - (b) Delete the Safavid row and add Russia only.
   - (c) Leave the table as it is.
   - **Recommended: (b).** The Safavid row has no act behind it. Russia was an outside power acting by treaty. The Patriarchate was under the heir's rule, and who may be an observer is still deferred.
4. **`name_symbols` on 1453 (changes a claim).**
   - (a) Change it to `affirmed` with the new note.
   - (b) Delete it until a named symbol and date are found.
   - **Recommended: (a), if question 1 is (a).** The borrowing is documented as the heir's own policy. Otherwise (b).

## 8. PROPOSED CSV changes

None is decided or written. Each needs the owner's approval. "Live" means the live page, not the snapshot; add the retrieval date when writing.

**`inheritance_claim.csv`**
- `ottoman_from_mamluk`: `provenance` → `wp:Ottoman_Caliphate`. `note` → `Selim I conquered Egypt 1517 and ended the Mamluk Sultanate; the last Cairo caliph al-Mutawakkil III was taken to Constantinople as a prisoner; the story that he handed the caliphate to Selim I is a later legend without contemporary evidence (wp:Ottoman_Caliphate live oldid 1389683034; wp:Abbasid_Caliphate snapshot oldid 1382652948); disputed — wp:Ottoman_Empire (snapshot oldid 1382868502) says the caliphate was officially transferred from the Mamluks in 1517`
- `turkey_from_ottoman`: `provenance` → `wp:Abolition_of_the_Ottoman_sultanate`. `note` → `The Ankara assembly abolished the sultanate on 1 Nov 1922 and no document of capitulation by the sultan exists (wp:Abolition_of_the_Ottoman_sultanate live oldid 1384987097); its forces had routed the Istanbul government's Caliphate Army in 1920 (wp:Kuva-yi_Inzibatiye live oldid 1372031025); republic proclaimed 29 Oct 1923; caliphate abolished 3 Mar 1924`

**`inheritance_axis.csv`** (strengths and keys unchanged)
- `ottoman_from_byzantine,title`: `note` → `Mehmed II proclaimed himself kayser-i Rûm in the immediate aftermath of the conquest (wp:Ottoman_claim_to_Roman_succession live oldid 1388882811)`
- `ottoman_from_byzantine,name_symbols` (question 4a): `stance` → `affirmed`. `note` → `Byzantine court ceremonies were revived and appropriated under Mehmed II and his heirs; symbols were increasingly borrowed under Bayezid II; Selim I and Suleiman I (wp:Ottoman_claim_to_Roman_succession live oldid 1388882811)`
- `ottoman_from_mamluk,title`: `note` → `Sultans starting with Selim I sometimes used the new title great caliph (Halife-i Uzma) in official documents and asked other Muslim rulers to recognize them; Suleiman I used the title often; earlier Ottoman use covered only their own territories (wp:Ottoman_Caliphate live oldid 1389683034); disputed — wp:Selim_I (live oldid 1390533610) says Selim made no claim to the authority of the office and wp:Abbasid_Caliphate (snapshot oldid 1382652948) finds no use before the mid-16th century`
- `ottoman_from_mamluk,political_legitimacy`: `note` → `Selim I took the title Servant of the Two Holy Cities (Hadimü'l-Haremeyn) in 1517 after gaining Mecca and Medina; Mamluk sultans had held it (wp:Custodian_of_the_Two_Holy_Mosques live oldid 1389862920)`
- `turkey_from_ottoman,political_legitimacy`: `note` → `The Ankara assembly abolished the sultanate on 1 Nov 1922 and proclaimed the republic on 29 Oct 1923 (wp:Abolition_of_the_Ottoman_sultanate live oldid 1384987097)`
- `turkey_from_ottoman,legal_tradition` and `court_language` (question 1a): add the dates and revisions from L5 (checked).

**`inheritance_recognition.csv`** (question 3)
- Delete `ottoman_from_mamluk,safavid_empire`.
- Add `ottoman_from_mamluk,russian_empire,polity,recognized,1774,Treaty of Küçük Kaynarca 21 Jul 1774 recognized the sultan as Supreme Muhammedan Caliph (wp:Ottoman_Caliphate live oldid 1389683034)`
- Only under (a), add `ottoman_from_byzantine,ecumenical_patriarchate,institution,recognized,1474,A synodal register of 1474 gives Mehmed II the title basileus; the Patriarchate was under Ottoman rule (wp:Ottoman_claim_to_Roman_succession live oldid 1388882811)`

**`inheritance.md`, if approved:** replace the Safavid example under "Recognition rows"; add the 2026-12-03 no-earlier-break rule to "The mode", since today it is only in the Decision log; add the force of 1920 to the Turkey precedent.
