# Collapse-rule A/B experiment, 2026-12-03 (record)

Not a decision. `inheritance.md` is unchanged. An experiment run while the owner was away, to give the owner evidence on the two questions left by [the collapse-rule trial](../archive/2026-12-03-collapse-rule-trial.md). Designed, drafted (arm B) and written by the main session; audited after commit 69d2342, see [Audit](#audit).

**Arms.** Both carry the contract's mode questions in order, with "installing or hosting" restored in question 1, and rule A (in the collapse case the transfer is the collapse).
- **Arm A:** rule A alone.
- **Arm B:** rule A plus two clauses (PROPOSED, not decided): (i) *organs*: the collapse rule also applies when organs of S's government that held office there before the collapse carried on and installed H's ruler; this takes precedence over the "installing" example in question 1; a rank in S's ruling house alone is not an office. (ii) *earlier break*: if the office-holder openly stopped obeying S's centre while it still functioned, the transfer is that break, judged under questions 2 and 3.

**Outcome: B FAVOURED under the criterion frozen beforehand** (hits over 8 cases: B 7, A 5; B hits both controls). Agreement is not correctness: see the counterexample and B's miss below.

## Results

Hit = Opus, Sonnet and Codex give the same determinate mode. Cells: mode, year, deciding question; order Opus / Sonnet / Codex.

| Case | Arm A | A hit | Arm B | B hit | Designer's expectation |
|---|---|---|---|---|---|
| C1 Nicaea 1204 (control, handover) | handover ×3 | yes | handover ×3 | yes | handover |
| C2 Turkey 1922 (control, seizure) | seizure ×3 | yes | seizure ×3 (two give 1920) | yes | seizure |
| C3 Southern Ming 1644 | handover / **assertion** Q1 / **assertion** Q1 | no | handover ×3 Q3 | yes | A split, B handover |
| C4 Wuyue 907 | handover ×3 | yes | handover ×3 (Sonnet writes 1907, a typo) | yes | handover |
| C5 Soissons | seizure 461 / U / seizure 461 | no | seizure 461 ×3 Q2 | yes | B dated 461, mode not predicted |
| C6 Tulunid 868 (new) | NO CLAIM / NO CLAIM / U | no | NO CLAIM / NO CLAIM / **handover 868** | no | no prediction |
| C7 Russian Provisional Government 1917 (new) | seizure ×3 Q2 | yes | seizure ×3 Q2 | yes | **handover** |
| C8 German-Austria 1918 (new) | handover ×3 Q3 | yes | handover ×3 Q3 | yes | handover in B |

## What it shows

- **C3, the installing clause.** With "installing" restored, arm A splits 1 handover to 2 assertion; in the earlier trial (without it) the split was 2 to 1. The contract's installing clause and rule A really do conflict on this case. Clause (i) settles it unanimously as `handover`. Whether that is the right answer is the owner's question 1, not something agreement can decide.
- **C5, the earlier break.** Clause (ii) turns a split into a unanimous `seizure` 461: Aegidius's revolt, while the Western centre still functioned, is the transfer. Even arm A had two graders on that reading. Consequence if adopted: any `soissons_from_western_roman` claim would be a 461 `seizure`, not a 476/480 collapse handover.
- **C7, against the designer's expectation, but consistent with the contract.** All six runs give `seizure` 1917 under question 2. Graders cite 7.9, 7.10, 7.15 and 7.16 (also 7.7, 7.8, 7.12, 7.20); the committee's commissars took the ministries before the abdication (7.11, 7.12, 7.16); the sheet does not date the telegraph seizure or the arrests. I expected `handover` (abdication). But `inheritance.md` question 2 already says "A cession, abdication or treaty signed while the heir's forces already held the source's seat also counts", and its consequences list says "A revolution is `seizure` even when the ministries carry on". The graders were not given that consequences line and reached the same answer. My expectation was wrong, not the rule.
- **C6, B's miss.** Codex in arm B answered `handover` 868, reading the caliph's appointment of Ibn Tulun as governor as the transfer, although the prompt says investiture by a continuing sovereign is not a transfer. It did so only in arm B; one possible cause is that clause (ii) invites graders to look for a transfer at a break, but Codex's stated reason does not mention a break, and a single run cannot tell this apart from run-to-run noise. The other five runs gave NO CLAIM or U. Clause (ii) may need a line saying it applies only when a break is stated, not to an appointment.
- **Repeatability of arm A on C1–C5** against the earlier trial: C1, C2 and C4 unchanged. C3: Sonnet moved from handover to assertion; the prompt now has "installing", so this is not a pure repeat. C5: Codex moved from U to seizure 461.

## Questions for the owner (PROPOSED, nothing decided)

1. Clause (i), organs: should S's own organs that carry on and install a member of S's house make a collapse `handover` (Southern Ming), overriding question 1's installing clause, which would otherwise make it `assertion`? The contract's precedent for the installing clause is Mamluk from Abbasid 1261 (`assertion`: Baybars installed an Abbasid in Cairo); clause (i) leaves it untouched only because the Mamluks were a different polity, not organs of the Abbasid government. The clause would have to say so.
2. Clause (ii), earlier break: is an office-holder's break with a still-functioning centre the transfer (Soissons: `seizure` 461)?
3. (Withdrawn after audit: Russia 1917 as `seizure` follows from the contract as it stands; see C7. Listed only so the owner can object.)

## Limits

The designer drafted arm B, knows C1–C5, and chose the 8-case pool (three drawn by seed 20261203). Graders may recognise cases; Claude graders may have seen project instructions; Codex ran in empty directories. The prompts were amended (installing restored) after the protocol was frozen but before any grading; the amendment is in protocol.md. The first Codex runs produced no output (they waited on stdin) and were rerun on the same frozen files; no grade was seen before the rerun. Sheets C6–C8 were not checked against the pages by anyone other than the librarians. Graders got the contract's mode questions with S/H abbreviations and small wording changes, the evidence rule, and the investiture line, but not the contract's dated precedents (Italian Social Republic, Michael I), its consequences list or its precedent table; two of those bear on C3 (Mamluk 1261) and C7 (revolution with ministries carrying on). Two graders wrote 1920 for C2 (the civil war) and one wrote 1907 for C4; years were not part of the hit criterion.

## Audit

A fresh auditor checked commit 69d2342 on 2026-12-03. Nothing blocking. It re-measured every table cell, the hit counts and the verdict (all correct), the 13 embedded hashes (all match), and 9 sheet quotes from C6–C8 at their revids (all verbatim). Minor fixes applied here: the C7 item citations and the undated telegraph seizure, the quotation of the contract's question 2, the caution on C6's cause, and the Limits line on precedents not given to graders. Its note that the contract already makes C7 `seizure` withdrew owner question 3. Not verifiable by the auditor: the seed shuffle algorithm (pool.txt order does match C6–C8), the empty-directory Codex runs and the rerun, and that protocol.md was frozen before evidence.

## Files

C1–C5 sheets are those embedded in the [trial record](../archive/2026-12-03-collapse-rule-trial.md) (`full.txt` there). `fullA.txt` and `fullB.txt` are the arm prompt followed by all eight sheets.

```text
67d4fdc62ab8f4d1b22f196a5917678a59f89010e49835a98a6e8efd6084c90b  protocol.md
192ecf4e9c38bdcb9ffed0dfe76f679d88ac53d3410e8b953ce6fdb7a2f97ed4  pool.txt
c61ba026b96b6dfd61735e3b8adf7c58c3684bc25f666e1b6c0292167ed694a1  promptA.txt
64e6c833f331f80d9154a6617a2b1a7fbde09c743ee5a2fc0b6bb6755222950d  promptB.txt
7704008a2ff73a81f75bcdcd050e6dcc82f61623c23fbedf70a94e0d065ea05d  c6.txt
5da863f390e0e2ae06976360c35c1ed9da9817520d297311c2ef1ab5eebacdbd  c7.txt
eeb6c1b71f36d7bac41872e1226523c91c4086f5b267ffd59f8ecee127a7c66a  c8.txt
f8762f70cfe21f8bd27f0885becefd5862a984100118ddb05b4e8892e3d6840f  fullA.txt
12643ebb959bb715dd5b587a44c12fb6c9c5d863d568dcf76af47c58aaadd976  fullB.txt
705eb18cfb419dbb20fc04529bfc3a7b9e5a420f789ef9d9428ea5b215dc6bd7  opusA.txt
990b3e9452848a5fdab55a485d2b73659146ead07e0c7b9d7f59cda8e86d8d61  sonnetA.txt
a69dd0f0263e953bdbd6fc7aa821bf46188042485c7170313c976af13e0f30ee  codexA.txt
77589de91d39e3f9536db965b09194f53d7d43f89d3bb2e866e9045be501ecc6  opusB.txt
50fdc3ec5acdade52927147ea8a84dae99672a06ae4402b37e160e1fe1afc844  sonnetB.txt
c3ad830641204aaba5c41a94d9e2abb71d3edf53bf7d3860b2d0aba5dfc7081a  codexB.txt
```

### protocol.md

```text
Frozen 2026-12-03 before any new evidence was gathered. Experiment, not a decision: gives the owner evidence on two open questions of the collapse rule.
Arm A: the 2026-12-03 trial prompt (rule A), unchanged except "five" -> "eight". Arm B: rule A plus (i) S's own organs that carried on and installed H's ruler count, a house rank alone is not an office; (ii) EARLIER BREAK: if the office-holder openly stopped obeying a still-functioning centre, the transfer is that break.
Cases: C1-C5 as in the 2026-12-03 trial, same sheet items. New: seed 20261203, first three of the shuffled 8-case pool in pool.txt: C6 abbasid>tulunid 868; C7 russian_empire>russian_provisional_government 1917; C8 austria_hungary>german_austria 1918. Evidence: live English Wikipedia, verbatim, revids, by librarians who are not told the rules.
Designer's expectations, written now: C3 A split / B handover 1644; C5 B dated 461 (mode not predicted); C6 no prediction (centre still functioned; collapse rule should not fire in either arm); C7 handover 1917 in both; C8 handover 1918 in B, A unpredicted.
Graders: Opus, Sonnet, Codex; fresh context per arm (6 runs); Codex in an empty directory. Hit = all three same determinate mode.
B FAVOURED if B hits over C1-C8 exceed A's and B hits both controls. A FAVOURED if A's exceed B's. Otherwise TIE. Agreement is not correctness: a unanimous answer that differs from a decided control is a counterexample, reported.
Repeatability: arm A on C1-C5 repeats the earlier trial's prompt; changes from the earlier grades are reported.
Limits: designer drafted B and knows C1-C5; pool chosen by the designer; graders may recognise cases.
AMENDMENT before any grading (2026-12-03, after an audit of the earlier trial): both prompts dropped "installing" from Q1's assertion examples, unlike inheritance.md. Restored in both arms. Arm B adds that its organs clause takes precedence over that example. Arm A now faces the contract's own conflict between rule A and the installing clause.
```

### pool.txt

```text
abbasid_caliphate>tulunid_dynasty 868 (Ahmad ibn Tulun)
russian_empire>russian_provisional_government 1917
austria_hungary>german_austria 1918
yuan_dynasty>northern_yuan 1368
eastern_han>shu_han 220-221 (Liu Bei)
mughal_empire>hyderabad_state 1724 (Nizam, Mughal subahdar)
sui_dynasty>tang_dynasty 617-618 (Li Yuan, Sui governor at Taiyuan)
roman_empire>gallic_empire 260 (Postumus)
```

### promptA.txt

```text
You judge eight historical cases from the fact sheet at the end. Use ONLY the sheet, never your own knowledge. Open no files, run no commands, and search nothing.
S is the nominated source polity; H is the nominated heir polity. Items are numbered.

EVIDENCE. Every answer, including a negative one, needs an item that states it. Silence, "not found" or inference alone gives U. One item is enough. If items conflict, prefer the one quoting or naming its own source; if still tied, answer U.

THE MODE. Ask these questions IN ORDER; the first answer that applies decides, and you do not ask later questions.
Q1. Did anything pass from S to H at a datable event? That is: did S itself hold the government, territory or office-holder until the transfer? If no, the mode is assertion: H declares the inheritance on its own (doctrine, descent, marriage, coronation by a third party, a name or symbol taken up, installing or hosting a member of S's house after S ended).
  COLLAPSE RULE for Q1: when S's centre ceased to function and someone who held an office in S's government went on ruling part of S's land without a break, that land counts as held by S until the collapse, and the transfer is the collapse, whatever titles H took later. Then Q1 is yes, dated to the collapse.
Q2. Did H obtain it by armed force against S's government? Conquest, revolution, coup, war of independence; also a cession, abdication or treaty signed while H's forces already held S's seat. H's forces include a patron's forces acting for H. If yes, seizure.
Q3. Otherwise handover: abdication, agreement, partition by compact, lawful constitutional procedure, negotiated independence; also the collapse case: S's centre ceased to function and H, already a part of that government, carried on ruling its part. "Already a part of that government" means H's founder held ANY office in S's government before the collapse, not necessarily in the part H went on to rule.
Suzerainty, investiture by a continuing sovereign, and a change of ruling family alone are not transfers.
If nothing passed and H declared no inheritance from S, answer NO CLAIM. If the evidence cannot decide, U.

Reply with ONLY one line per case:
case | mode (handover/seizure/assertion/NO CLAIM/U) | year | the question that decided (Q1/Q2/Q3) | items | reason in at most 15 words
```

### promptB.txt

```text
You judge eight historical cases from the fact sheet at the end. Use ONLY the sheet, never your own knowledge. Open no files, run no commands, and search nothing.
S is the nominated source polity; H is the nominated heir polity. Items are numbered.

EVIDENCE. Every answer, including a negative one, needs an item that states it. Silence, "not found" or inference alone gives U. One item is enough. If items conflict, prefer the one quoting or naming its own source; if still tied, answer U.

THE MODE. Ask these questions IN ORDER; the first answer that applies decides, and you do not ask later questions.
Q1. Did anything pass from S to H at a datable event? That is: did S itself hold the government, territory or office-holder until the transfer? If no, the mode is assertion: H declares the inheritance on its own (doctrine, descent, marriage, coronation by a third party, a name or symbol taken up, installing or hosting a member of S's house after S ended).
  COLLAPSE RULE for Q1: when S's centre ceased to function and S's own government went on ruling part of S's land without a break, that land counts as held by S until the collapse, and the transfer is the collapse, whatever titles H took later. Then Q1 is yes, dated to the collapse. "S's own government went on ruling" means EITHER H's founder held an office in S's government before the collapse, OR organs of S's government that held office there before the collapse (ministries, a council, an auxiliary capital's officials) went on ruling and installed H's ruler. A rank in S's ruling house alone is not an office. Where S's own organs carried on in this way, this rule takes precedence over the "installing" example in Q1.
  EARLIER BREAK: if the office-holder (or those organs) had openly stopped obeying S's centre while that centre still functioned, the collapse rule does not apply: the transfer is that earlier break, dated to it, and you go on to Q2 and Q3 for it.
Q2. Did H obtain it by armed force against S's government? Conquest, revolution, coup, war of independence; also a cession, abdication or treaty signed while H's forces already held S's seat. H's forces include a patron's forces acting for H. If yes, seizure.
Q3. Otherwise handover: abdication, agreement, partition by compact, lawful constitutional procedure, negotiated independence; also the collapse case: S's centre ceased to function and H, already a part of that government, carried on ruling its part. "Already a part of that government" is read as in the COLLAPSE RULE: H's founder held ANY office in S's government before the collapse (not necessarily in the part H went on to rule), or S's own organs there carried on and installed H's ruler.
Suzerainty, investiture by a continuing sovereign, and a change of ruling family alone are not transfers.
If nothing passed and H declared no inheritance from S, answer NO CLAIM. If the evidence cannot decide, U.

Reply with ONLY one line per case:
case | mode (handover/seizure/assertion/NO CLAIM/U) | year | the question that decided (Q1/Q2/Q3) | items | reason in at most 15 words
```

### c6.txt

```text
CASE 6
S = Abbasid Caliphate; H = Tulunid dynasty (Egypt), from 868.
Key: revids are lastrevid values from the MediaWiki API, fetched 2026-12-03.
6.1 Ahmad ibn Tulun page: the caliph al-Mu'tazz gave Bakbak charge of Egypt in 868, and Bakbak sent Ahmad as lieutenant and resident governor. Quotes: "when al-Mu'tazz gave Bakbak charge of Egypt in 868, Bakbak in turn sent his stepson Ahmad as his lieutenant and resident governor" (Ahmad ibn Tulun) [Ahmad ibn Tulun, 1384195913]
6.2 The same page gives his office in Fustat as overseer of the army and the Friday prayer, with the land tax initially in the hands of a separate fiscal agent, Ibn al-Mudabbir. Quotes: "'overseer of the army and the Friday prayer' (wali al-jaysh wa'l-salat)" (Ahmad ibn Tulun); "the fiscal administration, in particular the collection of the land tax (kharaj) was in the hands of the powerful veteran administrator Ibn al-Mudabbir" (Ahmad ibn Tulun) [Ahmad ibn Tulun, 1384195913]
6.3 The lead of the same page says the Abbasid caliph sent him as governor in 868; entry into Egypt dated 27 August 868 and into Fustat 15 September. Quotes: "in 868 Ibn Tulun was sent to Egypt as governor by the Abbasid caliph" (Ahmad ibn Tulun); "Ahmad ibn Tulun entered Egypt on 27 August 868, and the Egyptian capital, Fustat, on 15 September" (Ahmad ibn Tulun) [Ahmad ibn Tulun, 1384195913]
6.4 Tulunids page: Baykbak was reluctant to leave the capital and appointed Ahmad as his deputy in Egypt. Quotes: "appointing Ahmad ibn Tulun as his deputy in Egypt" (Tulunids) [Tulunids, 1388346879]
6.5 Later confirmations: Ahmad ibn Tulun page says Yarjukh confirmed him in post in 871 and added Alexandria and Barqa; Tulunids page says Caliph al-Mu'tamid formally designated him governor after Yarjukh died in 259 AH (873). Quotes: "Yarjukh not only confirmed Ibn Tulun in his post" (Ahmad ibn Tulun); "Caliph al-Mu'tamid formally designated Ahmad ibn Tulun as the governor of Egypt" (Tulunids) [Ahmad ibn Tulun, 1384195913; Tulunids, 1388346879]
6.6 Ahmad ibn Tulun page: by 872 he controlled all branches of Egyptian administration after removing the fiscal agent and the postal head, and is described as de facto independent of the central government. Quotes: "becoming de facto independent of the Abbasid central government" (Ahmad ibn Tulun) [Ahmad ibn Tulun, 1384195913]
6.7 The same page: he refused to recognise the caliph's son al-Mufawwid as suzerain, and open conflict with al-Muwaffaq began in 875/6 over how a revenue remittance was split between caliph and brother. Quotes: "even refused to recognize al-Mufawwid as his suzerain" (Ahmad ibn Tulun); "Open conflict between Ibn Tulun and al-Muwaffaq broke out in 875/6" (Ahmad ibn Tulun) [Ahmad ibn Tulun, 1384195913]
6.8 Armed force, first episode (Ahmad ibn Tulun page): al-Muwaffaq demanded his resignation, which was refused; Musa ibn Bugha was sent with troops towards Syria but went no further than Raqqa and returned to Iraq after ten months. Quotes: "demanding his resignation, which the latter predictably refused" (Ahmad ibn Tulun); "Musa never got further than Raqqa" (Ahmad ibn Tulun) [Ahmad ibn Tulun, 1384195913]
6.9 Armed force, same episode (Tulunids page, dated 877): caliphal troops were sent over insufficient tribute; the page also says al-Muwaffaq sent an army to depose him and that Ibn Tulun nonetheless remitted large sums on at least two occasions. Quotes: "troops of the caliphate were sent against him, due to his insufficient payment of tribute" (Tulunids); "on at least two occasions, Ibn Tulun remitted considerable sums of revenue, along with gifts, to the central Abbasid administration" (Tulunids) [Tulunids, 1388346879]
6.10 Relations in 882-883 (Ahmad ibn Tulun page): jurists assembled at Damascus denounced al-Muwaffaq and he was denounced in Friday sermons across Tulunid lands, while the page says no military confrontation followed. Quotes: "denounced al-Muwaffaq as a usurper" (Ahmad ibn Tulun); "neither made moves to confront the other militarily" (Ahmad ibn Tulun) [Ahmad ibn Tulun, 1384195913]
6.11 Caliphal government in these years, from the Anarchy at Samarra page: instability from 861 to 870 with four caliphs killed or deposed under military pressure, and lasting damage to central government structures and prestige. Quotes: "a period of extreme internal instability from 861 to 870" (Anarchy at Samarra); "great and lasting damage on the structures and prestige of the Abbasid central government" (Anarchy at Samarra) [Anarchy at Samarra, 1389137806]
6.12 Abbasid Caliphate page: al-Mu'tamid restored some order with his brother's help, the Zanj rebellion hampered this, and al-Muwaffaq ran most government affairs. Quotes: "kept the military under control and ran most government affairs" (Abbasid Caliphate); "This major threat was not brought under control until a determined campaign was launched in 879" (Abbasid Caliphate) [Abbasid Caliphate, 1388838642]
6.13 Recognition of the caliph, Abbasid Caliphate page: the autonomous Egyptian rulers still acknowledged the caliph and generally sent tribute; al-Mu'tamid tried in 882 to move to Egypt at Ibn Tulun's invitation, stopped by al-Muwaffaq. Quotes: "they continued to acknowledge the caliph and generally sent tribute to Baghdad" (Abbasid Caliphate); "at Ibn Tulun's invitation, though this move was aborted by the intervention of al-Muwaffaq" (Abbasid Caliphate) [Abbasid Caliphate, 1388838642]
6.14 Friday prayer (Tulunids page): he continued to have prayers offered for the caliph from pulpits in Egypt and the Levant; the same page says that at Damascus in 878 he had prayers offered in his own name from the pulpits. Quotes: "continued to offer prayers for him from the pulpits of mosques in Egypt and the Levant" (Tulunids); "he ordered that prayers be offered in his name from the pulpits" (Tulunids) [Tulunids, 1388346879]
6.15 Coinage and title (Ahmad ibn Tulun page): after returning from Syria he added his own name to coins alongside the caliph and heir al-Mufawwid; in 878 he took the title 'Servant of the Commander of the Faithful'. Quotes: "added his own name to coins issued by the mints under his control, along with those of the Caliph and heir apparent, al-Mufawwid" (Ahmad ibn Tulun); "mawlā amīr al-muʾminīn" (Ahmad ibn Tulun) [Ahmad ibn Tulun, 1384195913]
6.16 Disagreement on coinage: Tulunids page ties a minted dinar to independence, while Ahmad ibn Tulun page describes coins naming caliph and heir alongside him. Quotes: "he minted the Ahmadid dinar as a symbol of this newfound independence" (Tulunids); "along with those of the Caliph and heir apparent, al-Mufawwid" (Ahmad ibn Tulun) [Tulunids, 1388346879; Ahmad ibn Tulun, 1384195913]
6.17 Disagreement on status: the Tulunids lead says the dynasty ruled on behalf of the caliphate and had nominal autonomy; the Ahmad ibn Tulun lead says he became a virtually independent ruler. Quotes: "ruled Egypt on behalf of the Abbasid Caliphate" (Tulunids); "nominal autonomy from the central Abbasid government" (Tulunids); "virtually independent ruler" (Ahmad ibn Tulun) [Tulunids, 1388346879; Ahmad ibn Tulun, 1384195913]
6.18 Tribute under later treaties (Tulunids page): a treaty with al-Muwaffaq in 886 and one with al-Mu'tadid in 892, with annual payment given as 300,000 dinars, and a later 898 settlement of 450,000 dinars annually. Quotes: "Financially, the Tulunids were to pay 300,000 dīnārs" (Tulunids); "pay 450,000 dinars annually to the Bayt al-mal" (Tulunids) [Tulunids, 1388346879]
6.19 End of the period, Ahmad ibn Tulun page: Abbasid forces under Muhammad ibn Sulayman al-Katib entered Fustat in January 905 after commanders defected and sons of Ibn Tulun killed their nephew in December 904. Quotes: "the rapid and relatively unopposed reconquest of Syria and Egypt by the Abbasids under Muhammad ibn Sulayman al-Katib, who entered Fustat in January 905" (Ahmad ibn Tulun) [Ahmad ibn Tulun, 1384195913]
6.20 End of the period, other pages: Tulunids says the Abbasids restored the domains to their control in 905; Abbasid Caliphate says the general Muhammad ibn Sulayman invaded Egypt in 905 and overthrew the weakened Tulunids. Quotes: "until 905, when the Abbasids restored the Tulunid domains to their control" (Tulunids); "In 905, the same general invaded Egypt and overthrew the weakened Tulunids" (Abbasid Caliphate) [Tulunids, 1388346879; Abbasid Caliphate, 1388838642]
```

### c7.txt

```text
CASE 7
S = Russian Empire; H = Russian Provisional Government, 1917.
Key: revids are lastrevid values from the MediaWiki API, fetched 2026-12-03.
7.1 The Duma is described as the lower house of the imperial legislature, sitting beside the State Council; quote: "the lower house of the legislature in the Russian Empire". [State Duma (Russian Empire), 1388839290]
7.2 The 1906 Fundamental Laws left ministers outside Duma control; quote: "ministers could not be appointed by, and were not responsible to, the Duma". The emperor kept a veto. [State Duma (Russian Empire), 1388839290]
7.3 The Duma's chairmen are listed with Rodzianko in post from 1911 to 1917; quote: "Mikhail Rodzianko (1911–1917)". [State Duma (Russian Empire), 1388839290]
7.4 Kerensky is named as a Duma member who belonged to the Trudovik group; quote: "Alexander Kerensky, a Trudovik". Milyukov is described as attacking the Stürmer government in the Duma on 1 November 1916 (Old Style). [State Duma (Russian Empire), 1388839290]
7.5 Another page says Milyukov spoke of the 1906 constitution in a hostile way and led about 200 deputies to Vyborg; quote: "regarded the Russian Constitution of 1906 as a mock-constitution". Of Lvov it says only that he proposed to a Grand Duke that he take control; quote: "Georgy Lvov proposed to Grand Duke Nicholas Nikolaevich that he (the Grand Duke) should take control of the country". [State Duma (Russian Empire), 1388839290; February Revolution, 1387367478]
7.6 Rodzianko is called "Chairman of the Duma" and Milyukov is later "Minister of Foreign Affairs"; Kerensky is later "Minister for War" and then "Minister-President". [February Revolution, 1387367478; Russian Provisional Government, 1380963712]
7.7 Petrograd events began as protests and spread into mutiny; quote: "mass demonstrations and violent armed clashes with police and gendarmes". The page dates the garrison turning to 27 February O.S. (12 March N.S.). [February Revolution, 1387367478]
7.8 The first open mutiny is dated by one page to a unit of the Petrograd garrison; quote: "This marked the first instance of open mutiny in the Petrograd garrison." Later "The bulk of the garrison mutinied, starting with the Volinsky Regiment." [February Revolution, 1387367478]
7.9 The Tsar sent a dissolution order for the Duma; the Duma met anyway; quote: "The Duma refused to obey, and gathered in a private meeting." The Provisional Committee was then formed there. [State Duma (Russian Empire), 1388839290]
7.10 Arrests and ministers' end: quote: "The Provisional Committee ordered the arrest of all the ex-ministers and senior officials." Also: "the Council of Ministers held its last meeting in the Marinsky Palace and formally submitted its resignation to the tsar". [State Duma (Russian Empire), 1388839290]
7.11 A second page gives the Prime Minister's end differently; quote: "after Prime Minister Nikolai Golitsyn was forced to resign, 24 commissars of the Provisional Committee of the State Duma were appointed" (12 March N.S.). [Russian Provisional Government, 1380963712]
7.12 Abdication: Nicholas II abdicated at Pskov on 2 March O.S. / 15 March N.S. 1917; quote: "renounced the throne on behalf of himself and his son, Tsarevich Alexei Nikolaevich, in favor of his brother Grand Duke Michael Alexandrovich". The manifesto says: "We transmit the succession to Our brother, the Grand Duke Michael Alexandrovich". [Abdication of Nicholas II, 1385539273]
7.13 Michael's response, with his own wording on whom he asked citizens to submit to: "I therefore request all the citizens of the Russian Empire to submit to the Provisional Government, established and invested with full authority by the Duma". He would take supreme power "only if and when" a Constituent Assembly invested him. [Grand Duke Michael Alexandrovich of Russia, 1386250357]
7.14 DISAGREEMENT on how to describe Michael's act. Abdication page: "the Grand Duke refused to accept the imperial authority, stating that he would accept it only if that was the consensus of democratic action by the Russian Constituent Assembly". Michael page: "Michael, however, deferred acceptance of the throne until ratification by an elected assembly." Government page: "He did not want to take the poisoned chalice and deferred acceptance of imperial power the next day." [Abdication of Nicholas II, 1385539273; Grand Duke Michael Alexandrovich of Russia, 1386250357; Russian Provisional Government, 1380963712]
7.15 Armed force and the Duma side: quote: "It seized the railway telegraph and issued orders claiming that the Duma now controlled the government." A further telegram barred trains near Petrograd so loyal troops "could not arrive by rail". [February Revolution, 1387367478]
7.16 Commissars and ministries: quote: "The committee sent commissars to take over ministries and other government institutions, dismissing Tsar-appointed ministers". [State Duma (Russian Empire), 1388839290]
7.17 DISAGREEMENT on when the government was formed. February Revolution: "On the same day [27 February O.S. (12 March N.S.)], the Russian Provisional Government, made up of left-leaning Duma members, was formed." Government page: "The Provisional Government was formed on 15 March 1917 (N.S.) by the Provisional Committee in cooperation with the Petrograd Soviet". Committee page: "On March 15 (March 2 O.S.) the committee and the Petrograd Soviet agreed to create the Provisional Government." [February Revolution, 1387367478; Russian Provisional Government, 1380963712; Provisional Committee of the State Duma, 1260517925]
7.18 DISAGREEMENT on the date the Fourth Duma ended. State Duma page: "it existed until 2 March 1917, and was formally dissolved on 6 October 1917." Committee page: "until the Fourth Duma was dissolved on September 19 (September 6 O.S.)." [State Duma (Russian Empire), 1388839290; Provisional Committee of the State Duma, 1260517925]
7.19 Territory: the government page gives policy toward regions of the empire; quote: "Poland was granted independence and Lithuania and Ukraine became more autonomous." It also records "great loss of territory" after the June Offensive. [Russian Provisional Government, 1380963712]
7.20 Where it sat and what it replaced: quote: "It replaced the Council of Ministers of Russia, which presided in the Mariinsky Palace." Another page places the committee's base at Petrograd's Tauride Palace, "the main center of opposition". [Russian Provisional Government, 1380963712; February Revolution, 1387367478]
```

### c8.txt

```text
CASE 8
S = Austria-Hungary (Austrian imperial government); H = Republic of German-Austria, 1918.
Key: revids are lastrevid values from the MediaWiki API, fetched 2026-12-03.
8.1 The page describes the Reichsrat as "the imperial Parliament of Cisleithania", whose lower chamber was the Abgeordnetenhaus. [Republic of German-Austria, 1383973620]
8.2 The Imperial Council page describes it as a bicameral legislature in which bills needed assent from the monarch: "granted royal assent by the Emperor". [Imperial Council (Austria), 1388744151]
8.3 On 21 October 1918 the deputies of German-speaking areas in the lower chamber declared a new body: they "declared that they were the new Provisional National Assembly for German-Austria". [Republic of German-Austria, 1383973620]
8.4 The page gives the size and composition of that meeting: "all 208 deputies met on 21 October, and unanimously voted that they now constituted the 'Provisional National Assembly'". Groups named: German nationalists (109 deputies elected 1911), Christian Social Party (65), Social Democrats (37). [Republic of German-Austria, 1383973620]
8.5 The Assembly's declaration stated an intent: "the German people in Austria are resolved to determine their own future political organization to form an independent German-Austrian state". It elected three presidents (Dinghofer, Fink, Seitz) and on 30 October created a State Council as executive body that "immediately nominated 14 State Secretaries". [Republic of German-Austria, 1383973620]
8.6 Before the collapse Karl Renner held Reichsrat posts: he represented the SDAP "in the National Council (German: Reichsrat) from the 1907 elections until its dissolution in November 1918" and was "a librarian for the Reichsrat". [Karl Renner, 1386392862]
8.7 Renner's 1918 roles: he "became the first head of government ('State Chancellor')" of the German-speaking republic; the German-Austria page says the National Assembly on 12 November "named Social Democrat Karl Renner as provisional chancellor". [Karl Renner, 1386392862; Republic of German-Austria, 1383973620]
8.8 Two administrations existed at the end of October: "the German-speaking part of the empire effectively had two governments: the new administration created by the Provisional National Assembly and the imperial government appointed by the emperor under Heinrich Lammasch, last minister-president of Cisleithania". The page adds the imperial government "was pleased with the constitutional measures brought in on 30 October". [Republic of German-Austria, 1383973620]
8.9 Of the last imperial cabinet: "Karl I's last Austrian prime minister, Heinrich Lammasch, concluded that Karl I was in an impossible situation, and persuaded Karl I that the best course was to relinquish, at least temporarily, his right to exercise sovereign authority." [Dissolution of Austria-Hungary, 1380797380]
8.10 On 11 November the proclamation also ended the cabinet and oaths: Karl "dismissed Lammasch and his government from office and released the officials in the Austrian half of the empire from their oath of loyalty to him." The Charles page says he "released his officials from their oath of loyalty to him" and that the family moved to Schloss Eckartsau that day. [Dissolution of Austria-Hungary, 1380797380; Charles I of Austria, 1388259609]
8.11 Wording of the 11 November proclamation as quoted: Charles "relinquish[ed] every participation in the administration of the State" and recognised "the Austrian people's right to determine the form of the state". The lead of the same page says he "renounced any participation" in government affairs. [Charles I of Austria, 1388259609]
8.12 On whether it was an abdication, the Charles page states: "the word itself was never used in either proclamation", and that he avoided it "in the hope that the people of either Austria or Hungary would vote to recall him". Republic of German-Austria page similarly: "He deliberately avoided using the term 'abdication'". [Charles I of Austria, 1388259609; Republic of German-Austria, 1383973620]
8.13 Charles's private statement as quoted on his page: "I did not abdicate, and never will", and he described the manifesto as "a cheque which a street thug has forced me to issue at gunpoint". [Charles I of Austria, 1388259609]
8.14 DISAGREEMENT between pages on abdication. Imperial Council (Austria) says the council was dissolved "the day after the de facto abdication of Emperor Charles"; Dissolution of Austria-Hungary says "he did not abdicate, remaining available in the event the people of either state should recall him"; Charles I of Austria says it "has widely been cited as an 'abdication'". [Imperial Council (Austria), 1388744151; Dissolution of Austria-Hungary, 1380797380; Charles I of Austria, 1388259609]
8.15 Pages differ in dating the end of the Imperial Council. It "was permanently dissolved on 12 November 1918", and its House of Lords last met 30 October, "adjourned within five minutes". Karl Renner page puts the Reichsrat's dissolution "in November 1918". [Imperial Council (Austria), 1388744151; Karl Renner, 1386392862]
8.16 On force and unrest in autumn 1918 the Dissolution page says: "uprisings in the army had become commonplace", and "the German defeat and the minor revolutions in Vienna and Budapest gave political power to the left/liberal political parties." [Dissolution of Austria-Hungary, 1380797380]
8.17 Hungary's separation from the Austrian side: "On 17 October 1918, the Hungarian Parliament voted to terminate the real union with Austria", and the Dissolution page says Károlyi's repudiation of the compromise on 31 October was "officially dissolving the Austro-Hungarian monarchy and state". [Dissolution of Austria-Hungary, 1380797380]
8.18 Armistice context: "the Habsburg administration signed an armistice on 3 November and the last Habsburg emperor, Karl I, relinquished his powers on 11 November." [Republic of German-Austria, 1383973620]
8.19 The republic was proclaimed on 12 November: "the National Assembly officially declared German-Austria a republic". Provisional constitution Article 1: "German-Austria is a democratic republic"; Article 2: "German-Austria is an integral part of the German republic". [Republic of German-Austria, 1383973620]
8.20 Territory claimed versus ruled: the page says the state covered "118,311 km2" with "10.4 million inhabitants", but "its authority was limited to the Danubian and Alpine provinces which had been the core of Cisleithania. Much of its claimed territory was de facto administered by the newly formed Czechoslovakia". It is also called "a de facto state". The Charles page calls it "the independent Republic of German-Austria". [Republic of German-Austria, 1383973620; Charles I of Austria, 1388259609]
```

### opusA.txt

```text
1 | handover | 1204 | Q3 | 1.5, 1.13, 1.14, 1.15 | Constantinople fell in 1204; Theodore, a Byzantine despot, kept ruling the Byzantine Bithynian holdings
2 | seizure | 1922 | Q2 | 2.2, 2.3, 2.11, 2.14 | Ankara defeated the sultan's army, then abolished the sultanate on its own; no capitulation
3 | handover | 1644 | Q3 | 3.1, 3.8, 3.9, 3.16 | Beijing fell; Nanjing's own Ming ministries carried on governing; no force used against Beijing
4 | handover | 907 | Q3 | 4.2, 4.9, 4.12, 4.17 | Zhu ended the Tang; Tang governor Qian Liu kept ruling Zhenhai without a break
5 | seizure | 461 | Q2 | 5.5, 5.8, 5.9 | Imperial magister militum Aegidius revolted against Severus and kept Gaul in armed opposition
6 | NO CLAIM | 868 | Q1 | 6.1, 6.13, 6.14, 6.17 | Governor appointed by the caliph still recognised the caliph; nothing passed and no claim made
7 | seizure | 1917 | Q2 | 7.8, 7.10, 7.15, 7.16, 7.12 | Mutiny and Duma takeover of ministries came before the abdication, with Petrograd already held
8 | handover | 1918 | Q3 | 8.3, 8.8, 8.10, 8.11 | Karl gave up power; Reichsrat deputies formed the new government; imperial cabinet welcomed it
```

### sonnetA.txt

```text
1 | handover | 1204 | Q3 | 1.5, 1.13, 1.14, 1.15 | Centre fell 1204; Theodore, a Byzantine despot, kept ruling Bithynia without break.
2 | seizure | 1922 | Q2 | 2.1, 2.2, 2.11, 2.14 | Imperial government held power to 1922; Ankara's forces defeated its army, then abolished sultanate.
3 | assertion | 1644 | Q1 | 3.1, 3.5, 3.11, 3.12, 3.20 | Beijing government ended; no item shows Nanjing offices ruling unbroken; cousin installed afterwards.
4 | handover | 907 | Q3 | 4.2, 4.9, 4.12, 4.17 | Tang centre ended 907; Qian Liu, a Tang governor, kept ruling unbroken, no force.
5 | U | - | Q1 | 5.9, 5.10, 5.18 | Continuity of rule after Aegidius is unclear; sheet states no break or non-break.
6 | NO CLAIM | 868 | Q1 | 6.1, 6.5, 6.13, 6.17 | Governor appointed by caliph; nominal autonomy; investiture not transfer; no inheritance declared.
7 | seizure | 1917 | Q2 | 7.7, 7.10, 7.15, 7.16 | Mutiny, telegraph seizure, ministers arrested; Duma committee took ministries by force.
8 | handover | 1918 | Q3 | 8.8, 8.9, 8.10, 8.11 | Karl relinquished authority and dismissed his cabinet 11 November; no force stated.
```

### codexA.txt

```text
1 | handover | 1204 | Q3 | 1.5, 1.13, 1.14 | Theodore, a Byzantine office-holder, continued Bithynia as the centre fell.
2 | seizure | 1922 | Q2 | 2.1, 2.11, 2.14 | Ankara defeated the imperial government’s forces and abolished the sultanate.
3 | assertion | 1644 | Q1 | 3.1, 3.12 | After Beijing’s fall, Nanjing officials created a caretaker court and crowned the Prince of Fu.
4 | handover | 907 | Q3 | 4.2, 4.9, 4.17 | Qian, a Tang governor, continued ruling his territory when Tang ended.
5 | seizure | 461 | Q2 | 5.5, 5.8, 5.9 | Aegidius revolted against Severus, retaining forces that fought Visigoths acting for Rome.
6 | U | U | Q3 | 6.1, 6.6, 6.17 | Appointment and later de facto independence do not establish transfer or an inheritance claim.
7 | seizure | 1917 | Q2 | 7.15, 7.16, 7.20 | Duma-side forces seized government institutions while imperial authority collapsed.
8 | handover | 1918 | Q3 | 8.6, 8.8, 8.10 | Imperial authority ceased; former Reichsrat member Renner’s parallel administration carried on.
```

### opusB.txt

```text
1 | handover | 1204 | Q3 | 1.5, 1.13, 1.14 | Theodore held the despot office before the sack, then kept ruling Bithynia after the centre fell
2 | seizure | 1922 | Q2 | 2.1, 2.2, 2.11, 2.14 | Assembly abolished the sultanate after Ankara's forces beat the Istanbul government's army
3 | handover | 1644 | Q3 | 3.1, 3.8, 3.12, 3.15, 3.16 | Beijing fell; Nanjing's own ministries carried on and installed the Prince of Fu, with no force used
4 | handover | 907 | Q3 | 4.2, 4.9, 4.12, 4.17 | Tang military governor kept ruling Zhenhai without a break; no force against Tang
5 | seizure | 461 | Q2 | 5.1, 5.5, 5.8 | Magister militum openly refused Severus in 461; an armed revolt while the centre still functioned
6 | NO CLAIM | - | Q1 | 6.1, 6.13, 6.17 | Governor under a caliph who continued; acknowledged the caliph and ruled on his behalf
7 | seizure | 1917 | Q2 | 7.9, 7.12, 7.15, 7.16 | Duma defied dissolution; mutiny and seized ministries came before the abdication
8 | handover | 1918 | Q3 | 8.8, 8.10, 8.11, 8.19 | Emperor gave up all part in government and recognised self-determination; imperial government approved
```

### sonnetB.txt

```text
1 | handover | 1204 | Q3 | 1.5, 1.13, 1.14, 1.15 | Centre fell 1204; founder held despot office, kept ruling Bithynia unconquered
2 | seizure | 1920 | Q2 | 2.9, 2.10, 2.11, 2.14 | Ankara rejected functioning Istanbul centre; Istanbul's force defeated by Ankara's National Forces
3 | handover | 1644 | Q3 | 3.8, 3.9, 3.12, 3.15, 3.16 | Beijing fell; Nanjing ministry officials kept ruling and installed Zhu Yousong; no force against Beijing
4 | handover | 1907 | Q3 | 4.2, 4.9, 4.12, 4.17 | Tang ended 907; Qian Liu, Tang military governor, kept ruling unbroken
5 | seizure | 461 | Q2 | 5.5, 5.8, 5.9 | Aegidius openly revolted against Severus while centre functioned; fighting reported, Italy never invaded
6 | NO CLAIM | 868 | Q1 | 6.5, 6.13, 6.17 | Governor kept acknowledging caliph and paying tribute; suzerainty is no transfer; no inheritance declared
7 | seizure | 1917 | Q2 | 7.9, 7.10, 7.15, 7.16 | Duma defied dissolution; Committee seized telegraph, arrested ministers, took ministries by force
8 | handover | 1918 | Q3 | 8.3, 8.6, 8.8, 8.10 | Emperor relinquished rule 11 November; Reichsrat deputies and Renner already in government carried on
```

### codexB.txt

```text
1 | handover | 1204 | Q3 | 1.5, 1.13, 1.14 | Theodore held Byzantine office and ruled Bithynia when Constantinople fell.  
2 | seizure | 1920 | Q2 | 2.9, 2.11, 2.14 | Ankara claimed parliamentary continuity and defeated Istanbul’s forces.  
3 | handover | 1644 | Q3 | 3.1, 3.8, 3.12 | Ming auxiliary-capital officials installed an imperial ruler after Beijing fell.  
4 | handover | 907 | Q3 | 4.2, 4.9, 4.17 | Tang governor Qian continued ruling his territory after Tang ended.  
5 | seizure | 461 | Q2 | 5.5, 5.8, 5.9 | Aegidius rejected Severus and fought forces acting for Rome.  
6 | handover | 868 | Q3 | 6.1, 6.3 | Caliphal government sent Ahmad as lieutenant and governor of Egypt.  
7 | seizure | 1917 | Q2 | 7.9, 7.15, 7.16 | Duma committee seized communications and ministries after defying dissolution.  
8 | handover | 1918 | Q3 | 8.5, 8.10, 8.11 | Imperial authority ended cabinet rule while the Assembly already administered German-Austria.
```
