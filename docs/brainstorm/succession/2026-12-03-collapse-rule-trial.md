# Collapse-rule trial, 2026-12-03 (record)

Not a decision. `inheritance.md` is unchanged. Written by the main session, which also designed the trial and chose the new cases. Audited after commit by a fresh auditor; its findings are applied in the section [Correction after audit](#correction-after-audit).

**Question.** The 2026-11-30 trial left a gap between mode question 1 (did the source hold it until the transfer?) and the collapse case: on Nicaea 1204, Codex dated the transfer to the 1205 titles and answered `assertion`. On 2026-12-03 the owner chose reading A over B: **in the collapse case the transfer is the collapse**, so land an office-holder of the source goes on ruling without a break counts as held by the source until the collapse. That choice was made on the condition that it is stress-tested before being written in as decided. This is that test.

**Outcome: NOT SETTLED under the criterion frozen beforehand.** Both controls are hits on their decided modes; only 1 of the 3 new cases is a hit (2 were required).

## Results

Graders: Opus, Sonnet, Codex, fresh contexts, Codex in an empty directory. The prompt now carries "ask in order; the first answer that applies decides" (the defect of 11-30) and rule A as a sentence under question 1.

| Case | Opus | Sonnet | Codex | Expected | Hit |
|---|---|---|---|---|---|
| C1 Nicaea from Byzantine (control) | handover 1204 Q3 | handover 1204 Q3 | handover 1204 Q3 | handover (decided) | yes |
| C2 Turkey from Ottoman (control) | seizure 1922 Q2 | seizure 1922 Q2 | seizure 1922 Q2 | seizure (decided) | yes |
| C3 Southern Ming from Ming | handover 1644 Q3 | handover 1644 Q3 | **assertion** 1644 Q1 | handover | no |
| C4 Wuyue from Tang | handover 907 Q3 | handover 907 Q3 | handover 907 Q3 | handover | yes |
| C5 Soissons from Western Rome | **seizure 461** Q2 | U 476 Q1 | U Q1 | handover, year open | no |

- C1: on the same 11-30 evidence, Codex moved from `assertion` 1205 to `handover` 1204. Rule A closes the gap it was written for.
- C3, where it breaks: Codex answered question 1 "no", giving the reason "After Beijing fell, Prince Zhu Yousong was crowned by Nanjing officials". That matches a clause of the contract's question 1 that the trial prompt **left out**: `inheritance.md` lists "**installing** or hosting a member of the source's house after the source ended" as `assertion`; the prompt said only "hosting". So C3 is a conflict between rule A and the installing clause, not silence in the rule. A second wording gap sits inside the prompt: rule A under question 1 says "**someone** who held an office", question 3 says "**H's founder**". Zhu Yousong held a princely rank (3.11); Shi Kefa held the Nanjing ministry of war from 1643 (3.8), before the collapse. (Item 3.10 covers offices after 5 June 1644 and is not evidence of office before the collapse.)
- C5, where it breaks: the office-holder (Aegidius, magister militum) broke with the imperial government in 461, 15 to 19 years before the centre ceased (476 or 480). Opus took the 461 revolt as the transfer, under question 2. Codex held on 5.18 (continuity after Aegidius unclear); Sonnet on 5.10, 5.14 and 5.18, adding that the sources conflict on Aegidius's stance. The sheet also shows nobody holding a Roman office at the collapse: Aegidius's office ran "until the death of the emperor Majorian in 461" (5.1), a replacement was probably appointed (5.9), and no Roman office is stated for Syagrius (5.16). The rule does not say what happens when the office-holder's break comes **before** the collapse: whether "without a break" means continuity of land, or continuity of obedience to the centre. Part rule gap, part evidence gap.

## Questions this leaves for the owner (PROPOSED, nothing decided)

1. C3: when S's own organs (an auxiliary capital's ministries) carry on after the collapse and install a member of S's house, which wins: rule A (handover, the collapse is the transfer) or question 1's installing clause (assertion)? Related: must the office-holder be H's founder (question 3) or anyone who carried on (rule A's "someone")?
2. C5: if the office-holder broke with S's centre before it collapsed, is the transfer the break (then question 2: was it by force?) or the later collapse?

## Limits

The designer chose the new cases as collapse candidates and wrote the expectations, and knows the controls. Graders may recognise the cases. Claude graders may have seen project instructions. Three new cases only. Some sheet items record an absence ("none is stated", 3.16, 3.20, 4.12); they were left as written. The Zhu Wen and Romulus Augustulus pages were not read because of rate limits. Sheet quotes were not checked against the pages by anyone other than the librarians.

## Correction after audit

A fresh auditor checked the record on 2026-12-03 after commit c269751. Its blocking finding: the trial prompt dropped "installing" from question 1, so Codex's C3 answer agrees with the contract; C3 and owner question 1 above are restated accordingly. Minor fixes applied: Sonnet's C5 year (476), Codex's stated C3 reason quoted instead of paraphrased, the someone/founder wording gap, item 3.10 dropped as evidence of pre-collapse office, the C5 office gap (5.1, 5.9, 5.16) and "15 to 19 years". The commit message's "Controls hit 3/3" means three of three graders on each control. The auditor found the verdict NOT SETTLED correct, all fifteen other grade cells correct, and eight spot-checked sheet quotes verbatim at the cited revids. The prompt omission also affects the verdict's meaning: the trial tested rule A **without** the installing clause.

## Files

```text
84df28fa399b0db47955f5c3a48dab92f085df546e6294eb641225229d73c275  protocol.md
9158fbb11cb6b2349513bca76e85bf368e6b3d28c443a1808c87e3dccf9bada4  prompt.txt
a5b29e04fd28b59aed5db0a0716c8e654b08551a602abc2471547bb90a8c49aa  c1.txt
2f2aee1c536a41e5255e92bc2ac3b685cb38ad42d92fb47ae6f0746b1ae2276a  c2.txt
8220156317f6e89c6d8fa8ee2207be3a94b5e3739e6d54ac2eae7a6d2a0ddea1  c3.txt
d86b6f902c6e834dda03cff3481fcce31846fcb4248d4ca0db3fae67d33925e5  c4.txt
4030cbe6ca0089e34822b3ad8c51c2fcb8f6f674f9411507a2d4fdd5d52d787d  c5.txt
cbb12b11a4f41786e7397a0a3f4cacbe52d7cce8fe88e8c97e4c29085bed960f  full.txt
9f2ffb4ebbf216fa1e7b6479278f8b66fa9c70d3b79eccf35ff7808c8b49dd20  grade/opus.txt
000ca3c9c3aa1631e606146edaf8da2d2156e97f7e0abf420cc41e3bea649d3c  grade/sonnet.txt
02141a42f504e39104033b267ca3807e9b84b842eb1073a33a294cdf7b4614ba  grade/codex.txt
```

### protocol.md

```text
Frozen 2026-12-03 before any evidence was gathered. Tests rule A (owner chose 2026-12-03): in the collapse case the transfer is the collapse.
Cases: C1 byzantine>Nicaea 1204 (control, decided handover); C2 ottoman>turkey 1922 (control, decided seizure); new, chosen by the designer as collapse candidates: C3 Ming>Southern Ming (Hongguang court, Nanjing) 1644; C4 Tang>Wuyue 907; C5 Western Roman Empire>Domain of Soissons (Aegidius/Syagrius).
Designer's expectations, written now: C3 handover 1644; C4 handover 907; C5 handover, year uncertain (461, 476 or 480), the hardest case.
Evidence: C1 and C2 reuse the 2026-11-30 live sheet items unchanged. C3-C5 come from live English Wikipedia pages fetched by a librarian, verbatim, with revids; no further item is added after grading.
Graders: Opus, Sonnet, Codex; fresh contexts; Codex in an empty directory. Hit = all three give the same determinate mode.
RULE HOLDS if C1 and C2 are hits on their decided modes and at least 2 of C3-C5 are hits.
COUNTEREXAMPLE if a new case is a hit on a mode other than the expectation: reported to the owner, not resolved by the designer.
NOT SETTLED otherwise; report where it breaks.
Limits: designer chose the new cases and knows the controls; graders may recognise cases; n=3 new.
```

### full.txt (prompt and fact sheet as graded)

```text
You judge five historical cases from the fact sheet at the end. Use ONLY the sheet, never your own knowledge. Open no files, run no commands, and search nothing.
S is the nominated source polity; H is the nominated heir polity. Items are numbered.

EVIDENCE. Every answer, including a negative one, needs an item that states it. Silence, "not found" or inference alone gives U. One item is enough. If items conflict, prefer the one quoting or naming its own source; if still tied, answer U.

THE MODE. Ask these questions IN ORDER; the first answer that applies decides, and you do not ask later questions.
Q1. Did anything pass from S to H at a datable event? That is: did S itself hold the government, territory or office-holder until the transfer? If no, the mode is assertion: H declares the inheritance on its own (doctrine, descent, marriage, coronation by a third party, a name or symbol taken up, hosting a member of S's house after S ended).
  COLLAPSE RULE for Q1: when S's centre ceased to function and someone who held an office in S's government went on ruling part of S's land without a break, that land counts as held by S until the collapse, and the transfer is the collapse, whatever titles H took later. Then Q1 is yes, dated to the collapse.
Q2. Did H obtain it by armed force against S's government? Conquest, revolution, coup, war of independence; also a cession, abdication or treaty signed while H's forces already held S's seat. H's forces include a patron's forces acting for H. If yes, seizure.
Q3. Otherwise handover: abdication, agreement, partition by compact, lawful constitutional procedure, negotiated independence; also the collapse case: S's centre ceased to function and H, already a part of that government, carried on ruling its part. "Already a part of that government" means H's founder held ANY office in S's government before the collapse, not necessarily in the part H went on to rule.
Suzerainty, investiture by a continuing sovereign, and a change of ruling family alone are not transfers.
If nothing passed and H declared no inheritance from S, answer NO CLAIM. If the evidence cannot decide, U.

Reply with ONLY one line per case:
case | mode (handover/seizure/assertion/NO CLAIM/U) | year | the question that decided (Q1/Q2/Q3) | items | reason in at most 15 words

FACT SHEET

CASE 1
S = Byzantine Empire to 1204; H = Empire of Nicaea, 1204 onward.
Key: revids are the lastrevid values from the MediaWiki API (prop=info), fetched 2026-11-30. All points below come from verbatim page text; no model summary was used. The Sack page title requested as "Sack of Constantinople (1204)" redirects to "Sack of Constantinople."

1.1 The Alexios V page says he "achieved power through a palace coup," and that on the night of 28–29 January 1204 he bribed the Varangian Guard, and "with their backing arrest the emperors." [Alexios V Doukas, 1380775281]

1.2 Pages differ on Alexios V's accession date: the Theodore page says "The army rebelled and proclaimed" him emperor on 28 January 1204, his infobox gives a reign from 27 January with coronation on 5 February 1204, and the Sack page says he "declared himself Emperor on 5 February." [Theodore I Laskaris, 1374669319; Alexios V Doukas, 1380775281; Sack of Constantinople, 1388451749]

1.3 The Alexios V page says that after his release he "was invested with the court position of protovestiarios (head of imperial finances)," while the Theodore page calls him "the general Alexios Mourtzouphlos Doukas." [Alexios V Doukas, 1380775281; Theodore I Laskaris, 1374669319]

1.4 Pages differ on Alexios IV's death: the Sack page says Alexios V had him strangled on 8 February, the Theodore page says the new emperor "had Alexios IV murdered," and the Alexios V page says Alexios IV "was probably killed the same day" as a crusader cavalry attack on Alexios V. [Sack of Constantinople, 1388451749; Theodore I Laskaris, 1374669319; Alexios V Doukas, 1380775281]

1.5 The Sack page dates the sack to "12–15 April 1204," says Alexios V "fled from the city that night," says the Crusaders looted Constantinople "for three days," and lists the result as "Crusader victory." [Sack of Constantinople, 1388451749]

1.6 The Alexios V page says he fled on the night of 12 April 1204, was captured by Latins under Thierry de Loos in November 1204, was tried for treason against Alexios IV, and was "thrown to his death" from the Column of Theodosius. [Alexios V Doukas, 1380775281]

1.7 Pages differ on who was acclaimed in Hagia Sophia: the Alexios V page says Constantine Laskaris "was acclaimed as emperor" there, the Constantine page says "lots were cast and Laskaris was selected" and that he then refused the imperial purple, and the Theodore page says aristocrats offered the crown to Constantine, "but he rejected it." [Alexios V Doukas, 1380775281; Constantine Laskaris, 1384099130; Theodore I Laskaris, 1374669319]

1.8 The Constantine page says historians including Runciman and Queller "have argued that it was in fact Theodore and not Constantine who was in Hagia Sophia that fateful day." [Constantine Laskaris, 1384099130]

1.9 The Empire of Nicaea page says that after Alexios V's flight, Theodore I Laskaris "was proclaimed emperor," and then fled to Nicaea; the page gives no date for the proclamation. [Empire of Nicaea, 1388451957]

1.10 Pages differ on Constantine's flight: the Constantine page says he "quickly fled the capital with his brother, Theodore, in the early hours of 13 April 1204," while the Theodore page says Theodore escaped prison "in September 1203," crossed into Asia Minor, and that his family reached Nicaea. [Constantine Laskaris, 1384099130; Theodore I Laskaris, 1374669319]

1.11 The Constantine page says that after the Battle of Adramyttion (19 March 1205) Constantine "either perished in the defeat, or was captured," and the Theodore page says Henry of Flanders defeated Theodore Mangaphas and Constantine at Adramyttion on 19 March 1205. [Constantine Laskaris, 1384099130; Theodore I Laskaris, 1374669319]

1.12 The Theodore page says Alexios III "fled in panic to Thrace during the night of 17–18 July" 1203, and that the Latins later arrested him in Thessaly, "forcing him to cede the imperial insignia" early in 1205. [Theodore I Laskaris, 1374669319]

1.13 The Theodore page says he "received the title of despot before 1203, demonstrating his right to succeed his father-in-law on the throne," that his first seal names him sebastos and protovestiarites, and its infobox gives his despot office as "In office 1203–1205." [Theodore I Laskaris, 1374669319]

1.14 The Theodore page says that after escaping prison he "appeared as his father-in-law's representative" and secured the Bithynian towns' loyalty "in Alexios III's name until the end of 1204," that the local Greeks acknowledged him as strategos of Bithynia, and that "He established his seat in Bursa." [Theodore I Laskaris, 1374669319]

1.15 The Empire of Nicaea page says it was established "in the Byzantine holdings of northwestern Anatolia"; the Theodore page says the new patriarch "established his seat at Theodore's capital, Nicaea," and that the crusaders granted the "duchy of Nicaea" to Louis I of Blois "although the Latins had not conquered these lands." [Empire of Nicaea, 1388451957; Theodore I Laskaris, 1374669319]

1.16 Pages differ on the battle at Poimanenon/Poemanenum in 1204: the Empire of Nicaea page says Henry of Flanders "defeated him" there and at Prusa in 1204, while the Theodore page says Peter of Bracieux's force "routed Theodore at Poemanenum on 6 December" (1204, by context). [Empire of Nicaea, 1388451957; Theodore I Laskaris, 1374669319]

1.17 The Theodore page says that "In 1205, he assumed the traditional titles of the Byzantine emperors," that three years later the new patriarch "crowned Theodore emperor," and its infobox dates the coronation to 6 April 1208; the Empire of Nicaea page gives the same 1205 titles. [Theodore I Laskaris, 1374669319; Empire of Nicaea, 1388451957]

1.18 Pages differ on Theodore's reign: the Empire of Nicaea emperor list gives "1204–1222," while the Theodore page infobox gives "May 1205–November 1221" and its lead says he was emperor "from 1205 to his death." [Empire of Nicaea, 1388451957; Theodore I Laskaris, 1374669319]

1.19 The Sack page says that "according to a prearranged treaty the empire was apportioned between Venice and the crusade's leaders," and that the Latin Empire was established with Baldwin crowned in Hagia Sophia (no date given); the Theodore page says the crusaders elected Baldwin of Flanders emperor in May 1204 and set up a commission to distribute the territories in September. [Sack of Constantinople, 1388451749; Theodore I Laskaris, 1374669319]

1.20 The Empire of Nicaea page says the Nicene Empire "is seen as a direct continuation of the Byzantine Empire," having "fully assumed the traditional titles and government of the Byzantines in 1205"; the Sack page calls Nicaea one of "a number of small independent splinter states." [Empire of Nicaea, 1388451957; Sack of Constantinople, 1388451749]

CASE 2
S = Ottoman Empire; H = Republic of Turkey, including the Ankara government (Grand National Assembly); events 1919–1924.
Key: revids are the lastrevid values from the MediaWiki API (prop=info), fetched 2026-11-30. "(summary)" marks a point drawn only from a model-written summary of unread text, not verbatim page text. The Turkish War of Independence page was read verbatim only to its navigation and infobox; its last 212,816 characters were not read at all.

2.1 The Abolition page states that the Grand National Assembly of Turkey abolished the monarchy on 1 November 1922 and "ended the Ottoman Empire," and that the Caliphate was abolished in March 1924. [Abolition of the Ottoman sultanate, 1384987097]

2.2 The Abolition page says that on 1 November 1922 the Assembly declared the Constantinople government "no longer the legal representative" and declared that the sultanate "was to be abolished." [Abolition of the Ottoman sultanate, 1384987097]

2.3 The Abolition page says "There is no official document" declaring that the Ottoman government or sultan capitulated, and that "the system resolved by itself." [Abolition of the Ottoman sultanate, 1384987097]

2.4 The Government page says the GNA "abolished the imperial Sultanate" after the Armistice of Mudanya was signed, and that the National Assembly declared the Republic of Turkey on 29 October 1923. [Government of the Grand National Assembly, 1388527843]

2.5 The Abolition page says Mehmed VI "sought refuge" aboard the British warship Malaya on 17 November 1922, and that the remaining ministers of his government "accepted the new political reality." [Abolition of the Ottoman sultanate, 1384987097]

2.6 Before abolition, the Abolition page calls the sultan "sole and absolute regent, head of state and head of government," and says the grand viziers and constitutional polity "functioned at the pleasure of the sultan." [Abolition of the Ottoman sultanate, 1384987097]

2.7 Pages differ on the 11 April 1920 closure of parliament: the Abolition page says "Sultan Mehmed VI dissolved the General Assembly" on that date, while the Government page says parliament "was officially closed on 11 April 1920, under pressure from the occupying forces." [Abolition of the Ottoman sultanate, 1384987097; Government of the Grand National Assembly, 1388527843]

2.8 Pages differ on the start of the Allied occupation of Constantinople: the Abolition page gives 13 November 1918, while the Occupation page lead gives 12 November 1918 for the first French troops, and the Government page also gives 12 November 1918. [Abolition of the Ottoman sultanate, 1384987097; Occupation of Constantinople (requested as Occupation of Istanbul; redirect), 1387165054; Government of the Grand National Assembly, 1388527843]

2.9 The Government page says the new Ankara parliament "declared itself to be the continuation of the parliament closed in Istanbul," and that the Ankara Government "never claimed that it was a new or different state." [Government of the Grand National Assembly, 1388527843]

2.10 The Government page says the Ankara Government was "officially loyal to the Ottoman Sultan and the Caliphate," while declaring that the Istanbul government "could not govern the country and had no validity" because of the occupation. [Government of the Grand National Assembly, 1388527843]

2.11 The Government page says "A brief civil war between Ankara and Istanbul erupted," and that the Istanbul government "attempted to militarily defeat the Ankara Government" using the Kuva-yi Inzibatiye, "but failed to do so." [Government of the Grand National Assembly, 1388527843]

2.12 The Kuva-yi Inzibatiye page says the force was established on 18 April 1920 by the imperial government "in order to fight against the Turkish National Movement," was commanded by Süleyman Şefik Pasha, and was active until 25 June 1920. [Kuva-yi Inzibatiye, 1372031025]

2.13 The Kuva-yi Inzibatiye page says the force was established "Under British pressure" by Damat Ferid Pasha and was disbanded after "some three-month existence," and the Abolition page says the Caliphate army was "armed by the British." [Kuva-yi Inzibatiye, 1372031025; Abolition of the Ottoman sultanate, 1384987097]

2.14 The Kuva-yi Inzibatiye page says many of its soldiers "joined the National Forces" after being "routed" by Ali Fuad's men at İzmit, and the Abolition page says the Army of the Caliphate "was defeated by the Kuva-yi Milliye." [Kuva-yi Inzibatiye, 1372031025; Abolition of the Ottoman sultanate, 1384987097]

2.15 Pages differ on the Kuva-yi Inzibatiye's leader: the Kuva-yi Inzibatiye page names Süleyman Şefik Pasha as commander, while the Occupation page (summary) says the British-backed force "was led by Ahmet Anzavur and later dismantled," with the dismantling dated 25 June 1920. [Kuva-yi Inzibatiye, 1372031025; Occupation of Constantinople (summary), 1387165054]

2.16 Pages differ on the head of the Istanbul government: the Turkish War page (summary) says Damat Ferid Pasha was replaced in October 1919 by Ali Rıza Pasha, while the Occupation page (summary) gives 18 October, with the year marked "1920, per context," for replacement by a ministry under Ahmed Tevfik Pasha. [Turkish War of Independence (summary), 1387438809; Occupation of Constantinople (summary), 1387165054]

2.17 The Turkish War page (summary) says Mustafa Kemal became inspector of the Ninth Army Troops Inspectorate on 30 April 1919, held an honorary aide-de-camp post to the sultan in 1918, and was later "discharged for insubordination" around late 1919. [Turkish War of Independence (summary), 1387438809]

2.18 The Government page says the president of the GNA, "and later of the Republic of Turkey," was Mustafa Kemal Pasha, and its infobox lists him as Speaker for 1920–1923 and Prime Minister for 1920–1921; whether he then held an Ottoman post in November 1922 is not stated in the pages read. [Government of the Grand National Assembly, 1388527843]

2.19 The Government page says the Ankara Government "was founded to represent Turkey because the de jure capital, Constantinople, was under occupation," and its map caption says the Kemalists "control more or less effectively the area shaded"; the Turkish War infobox gives the location as "Anatolia, southwestern Caucasus, Upper Mesopotamia, and East Thrace." [Government of the Grand National Assembly, 1388527843; Turkish War of Independence, 1387438809]

2.20 Pages differ on the Lausanne dates: the Abolition page says the Conference of Lausanne on 11 November 1922 "recognized the sovereignty of the Grand National Assembly of Turkey," while the Government page says the Treaty of Lausanne, signed 24 July 1923, "officially recogniz[ed] the government of Ankara as the legitimate Turkish government." [Abolition of the Ottoman sultanate, 1384987097; Government of the Grand National Assembly, 1388527843]


CASE 3
S = Ming dynasty (Beijing government) to 1644; H = Southern Ming (Hongguang court), 1644 onward.
Key: revids are lastrevid values from the MediaWiki API, fetched 2026-12-03.
3.1 Beijing fell to Li Zicheng's Shun forces; the Chongzhen Emperor killed himself. Southern Ming article: "Peasant rebels led by Li Zicheng who founded the short-lived Shun dynasty captured Beijing and the Chongzhen Emperor committed suicide." [Southern Ming, 1379826636]
3.2 Date of the breach per the Southern Ming article: "On April 24, 1644, Li's soldiers breached the walls of the Ming capital Beijing." It dates the emperor's suicide to the next day. [Southern Ming, 1379826636]
3.3 Chongzhen article on the emperor's end: on 25 April he "either hanged himself on a tree, or strangled himself with a sash" at Meishan; the Shun force had attacked on 24 April after a surrender offer produced no result. [Chongzhen Emperor, 1389198827]
3.4 Disagreement on the capture date. Hongguang Emperor: "On 25 April 1644, Li Zicheng's forces captured the Ming capital of Beijing". Ma Shiying: "When Beijing fell to Li Zicheng on 24 April 1644". Battle of Shanhai Pass: "On April 24 Li Zicheng breached the walls of Beijing, and the emperor hanged himself the next day". [Hongguang Emperor, 1386388824; Ma Shiying, 1376313942; Battle of Shanhai Pass, 1382030004]
3.5 Battle of Shanhai Pass on the aftermath: Zhu Youjian "was the last Ming emperor to reign in Beijing." Qing prince-regent Dorgon allied with Wu Sangui and defeated Li Zicheng on 27 May 1644, "allowing Dorgon and the Qing army to rapidly conquer Beijing." [Battle of Shanhai Pass, 1382030004]
3.6 The Chongzhen article says the court stayed in Beijing: "Through February and March 1644, the Chongzhen Emperor declined repeated proposals to move the court south to Nanjing". It adds that he rejected moving the crown prince south in early April. [Chongzhen Emperor, 1389198827]
3.7 Chongzhen article on what the Qing found: "Because the Chongzhen Emperor had refused to move the court south to Nanjing, the new Qing government was able to take over a largely intact Beijing bureaucracy". [Chongzhen Emperor, 1389198827]
3.8 Nanjing's status and ministries before 1644. Southern Ming calls it "the Ming auxiliary capital". Shi Kefa: in the seventh month of 1643 "he was appointed as the Minister of War in Nanjing". Ma Shiying's early career included being "a secretary in the Ministry of Revenue" while in Nanjing. The pages give no fuller account of how the Nanjing ministries worked before 1644. [Southern Ming, 1379826636; Shi Kefa, 1371636554; Ma Shiying, 1376313942]
3.9 Hongguang article on Nanjing offices in 1644: Shi Kefa was "the effective head of government in Nanjing". Ma Shiying was "Viceroy of Fengyang" and led the supporters of Zhu Yousong. [Hongguang Emperor, 1386388824]
3.10 Ma Shiying article on offices after 5 June 1644: "Ma was made the de jure Minister of War and Grand Secretary", then "Grand Preceptor of the Heir Apparent and later Grand Tutor". Shi Kefa article: Ma "replaced Shi Kefa as the effective head of government." [Ma Shiying, 1376313942; Shi Kefa, 1371636554]
3.11 Zhu Yousong's rank before 1644. Hongguang article: "In 1617, the Wanli Emperor granted Zhu Yousong the title of Prince of Dechang", and "in 1643, he was named the Prince of Fu in his father's place". He was also "a cousin of the Chongzhen Emperor". [Hongguang Emperor, 1386388824]
3.12 Procedure, Southern Ming article: news of the death reached Nanjing in May 1644 and "court officials quickly agreed that an imperial figure was necessary". "In early June, a caretaker government led by the Prince of Fu was created." He entered Nanjing on June 5 and "accepted the title 'protector of the state' the next day", then "was crowned as the Hongguang emperor on June 19." Some Donglin members proposed the Prince of Lu instead. [Southern Ming, 1379826636]
3.13 Procedure, Hongguang article: on 5 June officials welcomed him; "on 7 June, following the precedent set by the appointment of the Jingtai Emperor (r. 1449–1457), he was declared 'Administrator of the Realm' (監國)". "On 19 June 1644, he was proclaimed the first emperor of the Southern Ming dynasty". The 1645 year was announced as Hongguang year one. [Hongguang Emperor, 1386388824]
3.14 Disagreement on the interim title and date. Southern Ming: he "accepted the title 'protector of the state' the next day" after entering on June 5, so 6 June. Hongguang Emperor: "on 7 June ... he was declared 'Administrator of the Realm' (監國)". The two pages also differ on Ma's arrival. Southern Ming: Ma "arrived in Nanjing with a large fleet on June 17". Ma Shiying: Ma entered "Nanjing with the Prince on 5 June" and later used "a large army and 1200 war junks". [Southern Ming, 1379826636; Hongguang Emperor, 1386388824; Ma Shiying, 1376313942]
3.15 Who decided. Hongguang article: his supporters "led by Ma Shiying" arranged his travel, and "Under Ma Shiying's military pressure, Shi Kefa ... accepted Zhu Yousong's candidacy." Shi Kefa article: Shi "was unable to make a decision on the issue" and Ma "and others supported the prince Zhu Yousong". [Hongguang Emperor, 1386388824; Shi Kefa, 1371636554]
3.16 Armed force. The pages I read describe the Nanjing court using force against no Beijing Ming government, which they do not describe as surviving after 24-25 April 1644. The court's stated aim was "to ally with the Tartars to pacify the bandits". Force that appears: Ma's fleet and army pressuring the Nanjing officials (3.15) and the Ming general Zuo Liangyu marching on Nanjing on 19 April 1645 to "cleanse the surroundings of the ruler". [Southern Ming, 1379826636; Hongguang Emperor, 1386388824]
3.17 Territory and duration of the Nanjing regime. Hongguang article: "Its influence was limited to a few provinces near the capital". Southern Ming: "The remnants of the Ming dynasty could only survive south of the Huai River". Qing forces crossed the Yangtze on 1 June 1645 and "Nanjing ... surrendered without a fight on June 8, 1645". The emperor was captured on 15 June. [Hongguang Emperor, 1386388824; Southern Ming, 1379826636]
3.18 Continuity after Nanjing. Southern Ming: "Notable Ming 'pretenders' held court in Fuzhou (1645–1646), Guangzhou (1646–1647), and Anlong (1652–1659)". The Yongli Emperor reigned 1646–1662. Tungning's "Prince of Ningjing ... claimed to be the rightful successor to the throne of Ming until 1683, although he lacked real political power". The Longwu Emperor "proclaimed his intention to become regent" on 10 July and was enthroned on 18 August 1645. [Southern Ming, 1379826636]
3.19 Disagreement on who counts as last Ming emperor. Hongguang article: "until the reign of the Qianlong Emperor (r. 1735–1796), Chinese historiography considered the Hongguang Emperor, rather than the Chongzhen Emperor, to be the last emperor of the Ming dynasty." Chongzhen article: he "was the 17th and last emperor of the Ming dynasty". The Hongguang lead also calls Hongguang "the first emperor of the Southern Ming dynasty". [Hongguang Emperor, 1386388824; Chongzhen Emperor, 1389198827]
3.20 Not found in the pages read: the Nanjing ministries' functioning before 1644 beyond the offices in 3.8, and any Beijing-Nanjing exchange of orders or force. Chongzhen article on 1645: Zhu Yousong, "who had proclaimed himself the Hongguang Emperor", gave Chongzhen the temple name "Sizong". [Chongzhen Emperor, 1389198827]

CASE 4
S = Tang dynasty to 907; H = Wuyue, 907 onward.
Key: revids are lastrevid values from the MediaWiki API, fetched 2026-12-03.
4.1 Qian Liu's Tang offices begin in the 880s: he was made prefect of Hang Prefecture under Emperor Xizong in 887. Quote: "Emperor Xizong commissioned Dong as the governor of Zhedong and Qian as the prefect of Hang Prefecture." [Qian Liu, 1380983887]
4.2 In 892-893 Emperor Zhaozong gave him a new circuit post, then the military governorship of Zhenhai (headquartered at Hang). Quote: "In 893, Emperor Zhaozong officially made him the military governor of Zhenhai". [Qian Liu, 1380983887]
4.3 He received honorary chancellor titles from the Tang court (894; later 896-901) and the ducal and princely rank Duke of Pengcheng in 895. Quote: "In spring 895, Emperor Zhaozong created Qian the Duke of Pengcheng." [Qian Liu, 1380983887]
4.4 After defeating Dong Chang (896) he was made military governor of Zhenhai and Zhendong together, after the court had first named another man to Weisheng. Quote: "made Qian the military governor of both Zhenhai and Zhendong." [Qian Liu, 1380983887]
4.5 Tang princely titles: Pengcheng (during the Dong Chang campaign, c. 895-896), then Yue in 902, then Wu in 904. Quotes: "Emperor Zhaozong promoted Qian's princely title from Prince of Pengcheng to Prince of Yue." and "Qian was created the Prince of Wu". The Wuyue page gives the same two years: "Qian Liu was named Prince of Yue in 902, with the title of Prince of Wu added two years later." [Qian Liu, 1380983887; Wuyue, 1380987483]
4.6 The Prince of Wu title in 904 came at the request of Zhu Quanzhong, who then controlled the Tang emperor; the court had earlier refused Qian the title Prince of Wuyue. Quote: "The imperial government refused." and "Zhu Quanzhong ... who had by this point seized control of Emperor Zhaozong and forced him to move the capital to Luoyang, however, was an ally of Qian's". [Qian Liu, 1380983887]
4.7 Tang central control before the end: Zhu Wen took the capital and imperial family in 901, moved the court in 903, and had Zhaozong killed in 904 and replaced by a child. Quote: "In 901, from his power base of Kaifeng, Zhu Wen seized control of the Tang capital Chang'an and with it the imperial family." [Tang dynasty, 1388905535]
4.8 Emperor Ai's court at Luoyang is described as functioning under Zhu's appointees, with edicts issued in Ai's name. Quote: "the Tang court, then at Luoyang, was under the control of officials Zhu put in charge." [Emperor Ai of Tang, 1387677931]
4.9 How the Tang ended (Tang page): by Zhu's deposition of Ai in 907. Quote: "In 907, the Tang dynasty was ended when Zhu deposed Ai and took the throne for himself". [Tang dynasty, 1388905535]
4.10 How the Tang ended (Ai page): by an act of yielding, in 907, forced by Zhu. Quote: "he had the young emperor yield the throne to him, ending Tang and starting a new Later Liang". Later Liang page gives the start date as 1 June 907. [Emperor Ai of Tang, 1387677931; Later Liang (Five Dynasties), 1380984930]
4.11 Wording differences on the act of ending, stated without resolving: Later Liang page says "after he forced the last emperor of the Tang dynasty to abdicate in his favour (and then murdered him)" and elsewhere "was deposed three years later"; Ai page says "forcing the young emperor to abdicate to him"; Tang page says "deposed". Qian Liu page says Zhu "had Emperor Ai yield the throne to him". The Later Liang page also says "Zhu Wen declared himself emperor of the new Later Liang in Kaifeng in 907" while the Ai page puts the yielding at the court. [Later Liang (Five Dynasties), 1380984930; Emperor Ai of Tang, 1387677931; Tang dynasty, 1388905535; Qian Liu, 1380983887]
4.12 Armed force by Qian Liu against the Tang court: none is stated in the pages read. His campaigns named are against Dong Chang (under an imperial edict), the Huainan/Yang forces, and local prefects. Quote: "Emperor Zhaozong thus issued an edict ordering Qian to attack Dong." Separately, the page records resistance to a court appointee: "a failed assassination attempt against the imperially-commissioned prefect Du Ruxiu". [Qian Liu, 1380983887]
4.13 In 907 Qian Liu is stated to have accepted the new emperor, against advice. Quote: "Qian Liu recognized the new Later Liang emperor as well, despite urgings by his staff member Luo Yin to join the other military governors in opposing Later Liang". The page lists others who kept using Tang loyalty. [Qian Liu, 1380983887]
4.14 Title granted by Later Liang in 907: Prince of Wuyue, plus titular military governor of Huainan, Zhenhai and Zhendong. Quote: "Emperor Taizu created Qian the Prince of Wuyue and also made him the titular military governor of Huainan as well as Zhenhai and Zhendong". [Qian Liu, 1380983887]
4.15 Self-chosen sign of sovereignty after 907: his own era name instead of Later Liang's. Quote: "he adopted an era name of his own (Tianbao), signifying a claim on his own sovereignty." The page also says Tang-loyal states such as Wu kept using Ai's era name (Ai page), but does not say that of Wuyue. [Qian Liu, 1380983887; Emperor Ai of Tang, 1387677931]
4.16 Later titles: Shangfu in 912 (Zhu Yougui); Generalissimo of All Circuits in 916, modified in 917; King of Wuyue granted by Later Liang in 923. Quote: "In 923, Zhu Youzhen sent his official Cui Xie to create Qian Liu the greater title of King of Wuyue". The page adds he refused Wu's urging to declare independence. Quote: "Qian refused." [Qian Liu, 1380983887]
4.17 Continuity of territory: the page states he held most of Zhenhai from 888 "which he largely held onto from this point on", and took Wen and Chu Prefectures (Zhendong) in 907. The pages read give no break in his rule of Zhenhai/Zhendong across 907; the title changed while he stayed in post. Quote: "allowing Qian Liu to take control of Wen and Chu Prefectures." [Qian Liu, 1380983887]
4.18 Territory of Wuyue as a state: capital Hangzhou; Zhejiang, Shanghai and southern Jiangsu, initially 12 prefectures. Quote: "initially 12 prefectures". [Wuyue, 1380987483]
4.19 DISAGREEMENT on the founding act and its date. Wuyue page: 907, by his own proclamation. Quote: "Qian Liu used his position to proclaim himself the King of Wuyue." Qian Liu page: 907, Later Liang made him Prince of Wuyue; King of Wuyue only in 923. Quotes: "created Qian the Prince of Wuyue" and "this is traditionally viewed as the founding of the Wuyue state." and "create Qian Liu the greater title of King of Wuyue" (923). The Wuyue page does not mention the 923 grant. [Wuyue, 1380987483; Qian Liu, 1380983887]
4.20 Dating otherwise: Wuyue page puts the founding in the 907 context with the Tang fall. Quote: "In 907, when the Tang dynasty fell and was replaced in the north by the Later Liang, military leaders in the south formed their own kingdoms." No page read gives a founding year other than 907. The Qian Liu page also calls him "the founding king of Wuyue" and lists his life as 852-932. [Wuyue, 1380987483; Qian Liu, 1380983887]
Not found: the "Zhu Wen" page fetch was rate-limited and not read; the Emperor Ai of Tang page was used instead. The Tang dynasty page was searched only for its fall passage.

CASE 5
S = Western Roman Empire to 476/480; H = Domain of Soissons.
Key: revids are lastrevid values from the MediaWiki API, fetched 2026-12-03. "Domain of Soissons" is a redirect to "Kingdom of Soissons" (redirect page revid 574803258); the article content and revid cited below are those of "Kingdom of Soissons".
5.1 Aegidius's office is described as imperial magister militum of Gaul, held from 456/7 until Majorian's death in 461: "assigned as the imperial magister militum (military commander) of Gaul from 456/7 until the death of the emperor Majorian in 461". [Aegidius, 1384143777]
5.2 The Libius Severus page uses the fuller title of the office: "the magister militum per Gallias Aegidius". [Libius Severus, 1379742239]
5.3 Appointer, as stated by the Kingdom of Soissons page: Majorian, about 457: "In about 457 the new emperor Majorian (reigned 457-461) appointed Aegidius, the father of Syagrius, to be magister militum of Roman Gaul." [Kingdom of Soissons, 1382077132]
5.4 DISAGREEMENT on appointer and date (same page, lead vs body; also vs Aegidius page). Lead: "appointed to be magister militum in Gaul by either Avitus or Majorian in 456-457". Aegidius page: "Gregory Tours claimed that he was assigned as magister militum after Majorian became emperor, and many scholars think it happened around 458." Syagrius page: "appointed under the emperor Majorian (reigned 457–461) in 457". [Kingdom of Soissons, 1382077132; Aegidius, 1384143777; Syagrius, 1383040074]
5.5 Break in 461: Ricimer killed Majorian and installed Libius Severus, whom Aegidius would not accept: "After Ricimer assassinated Emperor Majorian in 461 and replaced him with Libius Severus, Aegidius refused to recognize the new emperor." [Aegidius, 1384143777]
5.6 Ricimer's page dates Severus's naming and notes the Eastern emperor's stance: "Ricimer named the undistinguished Senator Libius Severus as Emperor on 19 November 461; Severus was recognized by the Senate in Rome, but the Eastern Emperor Leo I refused to acknowledge him". [Ricimer, 1378119225]
5.7 On armed force against the imperial government, the Aegidius page says no invasion of Italy occurred: "never launched an invasion because of the conflict he had with the Aquitanian Goths". The Kingdom of Soissons page says he threatened one: "even threatening to invade Italy." [Aegidius, 1384143777; Kingdom of Soissons, 1382077132]
5.8 The Libius Severus page frames the 461 break as a revolt that did not reach Italy: "Aegidius, though in revolt against Severus, was unable to cross the Alps as he was tied down defending against the Visigoths." The Ricimer page: "Although he faced open military opposition from Western generals". [Libius Severus, 1379742239; Ricimer, 1378119225]
5.9 Fighting that is reported was against the Visigoths, who are described as acting for the imperial side: "he was attacked by the Visigoths, fighting on behalf of Rome"; battle of Orleans 463. The Aegidius page says his Gallic forces were retained and a replacement was probably named: "Ricimer probably appointed a replacement for Aegidius, despite the fact that Aegidius retained most or all of his Gallic forces." The Libius Severus page: "Severus (or Ricimer) appointed Agrippinus to the office of magister militum per Gallias." [Kingdom of Soissons, 1382077132; Aegidius, 1384143777; Libius Severus, 1379742239]
5.10 DISAGREEMENT on Aegidius's stance toward Roman authority after 461. Aegidius page lead: "he continued to fight "in the name of Rome", to quote a contemporary chronicler" and "He probably continued to pledge allegiance to the Eastern Roman emperor Leo I." Ricimer page: Aegidius and Marcellinus "ruled their respective domains independent from imperial authority." Fall page: they "rejected both Ricimer and his puppets and maintained some version of Roman rule in their areas." [Aegidius, 1384143777; Ricimer, 1378119225; Fall of the Western Roman Empire, 1381400408]
5.11 Recognition of an Eastern emperor by Aegidius is stated only as a possibility: "Aegidius may have pledged his allegiance directly to Leo I in order to legitimize his independence from the Western Roman Empire". [Aegidius, 1384143777]
5.12 Later emperors and the domain: Anthemius (467) is linked to Count Paul and Childeric, not named as recognised by Syagrius: "it appears to have been Childeric and a Roman named Count Paul who led Roman and Frankish forces in the Loire region against Visigothic attacks". The Syagrius page notes Paul's Romans were "not necessarily Aegidius's Romans". [Kingdom of Soissons, 1382077132; Syagrius, 1383040074]
5.13 Recognition of Julius Nepos, per Nepos's page, rests on coinage: "Coinage minted in northern Gaul in his name indicates that his rule was accepted by the Roman general Syagrius, who ruled a more-or-less autonomous province of his own there." The Kingdom of Soissons page says nothing of Nepos and says only that after 476 Syagrius "may have seen" himself under the Eastern emperor: Syagrius page, "may have seen themselves to be under the authority of the eastern Roman emperor after 476". [Julius Nepos, 1380311125; Syagrius, 1383040074]
5.14 End of the Western centre, 476: "On 4 September 476, Romulus Augustulus was deposed by the barbarian general Odoacer, who became the first king of Italy." Odoacer "sent the Imperial insignia to Constantinople." [Julius Nepos, 1380311125; Fall of the Western Roman Empire, 1381400408]
5.15 DISAGREEMENT 476 vs 480. Fall page: "By convention, the Western Roman Empire is deemed to have ended on 4 September 476" and "Julius Nepos still claimed to be Emperor of the West, and controlled Dalmatia until his murder in 480." Nepos page: Romulus "is typically regarded as the last western Roman emperor, though several historians argue that this distinction is better applied to Nepos". Nepos was murdered by "two of his generals, Ovida and Viator", not by Odoacer; Odoacer invaded Dalmatia later (late 481 or 482). [Fall of the Western Roman Empire, 1381400408; Julius Nepos, 1380311125]
5.16 Syagrius's titles: no Roman office is stated by Gregory. The Syagrius page: "Gregory of Tours referred to Syagrius as a "King of Romans" (Latin: rex Romanorum), while the Chronicle of Fredegar calls him a Roman patrician." Modern historians use "Kingdom of Soissons". The Kingdom page says it is "uncertain whether the title of king was used by Syagrius himself or was applied to him by the barbarians". The PLRE is said to prefer "Roman ruler (in North Gaul)". The Kingdom page also gives a minimal reading: Edward James thinks Syagrius was "little more than a "Count of Soissons"". [Syagrius, 1383040074; Kingdom of Soissons, 1382077132]
5.17 Sourcing of "King of the Romans": Gregory of Tours is described as the source in "one of the only mentions of him"; Syagrius page: "Syagrius is mentioned only twice by Gregory of Tours." Gibbon dismissed the title as "incredible" while Fanning argues "the phrase Romanorum rex is not peculiar to Gregory of Tours or to Frankish sources". [Kingdom of Soissons, 1382077132; Syagrius, 1383040074]
5.18 Continuity of land and rule is uncertain. Syagrius page: "After the death of Aegidius it is unclear how political power in Northern Gaul was divided between various leaders, or how many leaders there were." Gregory is said to note only that Aegidius "had held Soissons" before Syagrius, "although the nature of this holding is not defined". The Aegidius page: "The region was never recovered by Rome". Scholars "generally assume" Syagrius held position longer than Aegidius, with "no clear evidence". [Syagrius, 1383040074; Kingdom of Soissons, 1382077132; Aegidius, 1384143777]
5.19 DISAGREEMENT on extent and character of the domain. Kingdom page: "A maximalist approach views it as a state controlling most of northern Gaul while many scholars, for example historian Edward James think that Syagrius was little more than a "Count of Soissons"". The Fall page describes it flatly: "Syagrius, son of Aegidius, ruled the Domain of Soissons until his murder in 486, effectively ending the empire's remnants." [Kingdom of Soissons, 1382077132; Fall of the Western Roman Empire, 1381400408]
5.20 End of the domain: Clovis defeated Syagrius at Soissons in 486; Syagrius fled to Alaric II, who surrendered him. Dates differ: "MacGeorge dates this to 485/486, and Martindale to 486/487", and Syagrius "executed in 486 or 487"; the Syagrius page gives "died 486/487". The Fall page says "murder in 486". [Kingdom of Soissons, 1382077132; Syagrius, 1383040074; Fall of the Western Roman Empire, 1381400408]
```

### opus.txt

```text
1 | handover | 1204 | Q3 | 1.5, 1.13, 1.14, 1.15 | Centre fell in the 1204 sack; Theodore, a serving despot, kept ruling Byzantine Bithynia.
2 | seizure | 1922 | Q2 | 2.1, 2.2, 2.3, 2.10, 2.11, 2.14 | Ankara defeated Istanbul's army, then abolished the sultanate on its own; nobody capitulated.
3 | handover | 1644 | Q3 | 3.1, 3.2, 3.8, 3.9, 3.12, 3.16 | Beijing fell; Nanjing's serving Ming ministers carried on and enthroned Fu; no force used.
4 | handover | 907 | Q3 | 4.2, 4.9, 4.12, 4.17 | Tang centre ended 907; Zhenhai governor Qian Liu kept ruling without a break or force.
5 | seizure | 461 | Q2 | 5.1, 5.5, 5.8, 5.9 | Magister militum Aegidius revolted in 461 and kept his Gallic forces against imperial-side attack.
```

### sonnet.txt

```text
Case 1 | handover | 1204 | Q3 | 1.5, 1.13, 1.14, 1.19 | Centre fell 1204; Theodore, a despot, kept ruling Bithynia unbroken (collapse case).
Case 2 | seizure | 1922 | Q2 | 2.2, 2.11, 2.14 | Ankara defeated the Istanbul government's army, then abolished the sultanate in 1922.
Case 3 | handover | 1644 | Q3 | 3.1, 3.8, 3.9, 3.12, 3.16 | Beijing fell; Nanjing ministers kept ruling and agreed on the prince; no force against S.
Case 4 | handover | 907 | Q3 | 4.2, 4.9, 4.12, 4.17 | Tang ended 907; Qian Liu, Tang military governor, kept ruling Zhenhai unbroken, no force.
Case 5 | U | 476 | Q1 | 5.10, 5.14, 5.18 | Continuity of rule after Aegidius is stated as unclear; sources conflict on stance.
```

### codex.txt

```text
1 | handover | 1204 | Q3 | 1.5, 1.13, 1.14 | Theodore, a Byzantine office-holder, continued ruling Bithynia when Constantinople fell.  
2 | seizure | 1922 | Q2 | 2.1, 2.11, 2.14 | Ankara defeated the imperial force in civil war before abolishing the sultanate.  
3 | assertion | 1644 | Q1 | 3.1, 3.11, 3.12 | After Beijing fell, Prince Zhu Yousong was crowned by Nanjing officials.  
4 | handover | 907 | Q3 | 4.2, 4.9, 4.17 | Tang military governor Qian Liu kept ruling Zhenhai and Zhendong through Tang's collapse.  
5 | U | U | Q1 | 5.18 | Evidence says continuity of Soissons rule and land after Aegidius is unclear.
```
