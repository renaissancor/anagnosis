# Mode-unit trial, 2026-11-30 (record)

Not a decision. `inheritance.md` is unchanged. Written by the main session, which also designed the trial; not audited.

**Question.** Should `transfer_mode` move from the claim to each thing that passed (government, territory, title)? The hypothesis was that one mode per claim makes graders split by forcing them to choose "the thing".

**Outcome: dropped under the criterion frozen beforehand.** Per-slot modes did not raise agreement on the new cases (1 of 2 under both arms).

## Defect in the prompt, found after grading

`inheritance.md` says of the mode questions "Ask in order; the first answer that applies decides". The prompt listed the three modes **without that order**. Both arms shared the defect, so it does not favour either, but neither arm is a faithful run of the current rule. It also shortened the definitions. The results below are for the prompt as given.

## Trial 1 (six cases, local snapshot)

Arm A: one mode per claim. Arm B: one mode per slot; the state result is the government slot. Codes: S seizure, U undecided, N NO CLAIM, X none (an item says it did not pass). Order: Opus, Sonnet, Codex.

| Case | A | B government | B territory | B title | Decided |
|---|---|---|---|---|---|
| 1 Ottoman 1453 | S S S | S S S | S S S | U U U | S |
| 2 Ottoman 1517 | S S S | S S S | S S S | U U U | S |
| 3 Turkey 1922 | U U U | U U U | U U U | X X U | S |
| 4 Nicaea 1204 | U U U | U U U | U U U | U, assertion, U | handover |
| 5 Hawaii 1893 (new) | S S S | S S S | U S U | U U U | — |
| 6 Sajid > Ziyarid 930 (new) | U N U | U U U | U U U | U U U | — |

- Hits (three equal determinate answers): A 3 of 6, B 3 of 6; new cases 1 and 1.
- Graders named different things in arm A (case 1: Constantinople, or government and territory) and still gave the same mode.
- Cases 3 and 4: the snapshot has no article for Turkey or Nicaea.

## Trial 2 (cases 3 and 4, live pages, arm A)

| Case | Opus | Sonnet | Codex | Decided | Verdict by frozen rule |
|---|---|---|---|---|---|
| 3 | seizure 1922 | handover 1922 | seizure 1922 | seizure | NOT SETTLED |
| 4 | handover 1204 | handover 1204 | assertion 1205 | handover | NOT SETTLED |

- Every U became a determinate answer, and two of three gave the decided mode on each card. Evidence was a real obstacle; it was not the only one.
- Case 3: Sonnet read the collapse case, although seizure is asked first in the contract. The missing order may explain this split; that is untested.
- Case 4: Codex answered that nothing passed, on the 1205 titles. The other two used the collapse case. The contract's question 1 (did the source hold it until the transfer?) and its collapse case pull apart here: no rule says whether land that a surviving office-holder goes on ruling counts as having passed. Order does not obviously settle it, because question 1 comes first.

## Limits

Two new cases only, one with no evident connection. Cases were not anonymised. The designer knew the decided modes. Sheets were not checked against the pages. In trial 2, items 3.15 to 3.17 come wholly or partly from model summaries and most of the Turkish War of Independence page was not read. Claude graders may have seen project instructions; Codex ran in an empty directory. Trial 2 tests no unseen case. The wording "Fewer hits from silence count as misses" in the protocol is loose; no result turned on it.

## Files

```text
fb2d113aadaec4d3f9c51e5d796f008a5d0e57b622f712914e233f00613298ba  common.txt
814275d11ddc1312670049a3ee029b5d6e04807ea5583a6c54ee251fd9ce3dc4  common2.txt
06ce35a98d35dc8cf11500b53c577c5bac81e9c5d73fd54e42bd02565a7a1d8c  armA.txt
d55dcd6ad0ab33260ce7d00a5d5c30607ed82751169c2bde03457b9aa89baa88  armB.txt
9e1da6b96f7d1bc6165e863596989f264939f4b6b1aa3da6c6a4fc4616a1e94a  protocol.md
8c82b0a151caa3218d86b034734c2ff02b24e19e479372d09091b68f3d056cbc  protocol2.md
bd6321831c5d1e467cd6875f3f2fbaa0b73cd6f93ae639cf109ce875c7fb9a3d  sheet.txt
33bff84730ca182869da94cfeff2178ad76d6ea15c10bab3d4ab99862cdae53d  sheet2.txt
```

### protocol.md

```text
Frozen before any evidence was gathered.
Cases: 1 later_byzantine(1204-1453)>ottoman 1453; 2 mamluk>ottoman 1517; 3 ottoman>turkey 1922; 4 byzantine>later_byzantine(Nicaea) 1204.
New, seed 20261130, first two of shuffled 30-pair pool: 5 hawaii_kingdom(1795-1893)>hawaii_republic(1894-1898); 6 sajid_dynasty(889-929)>ziyarid_dynasty(930-1090).
Graders: Opus, Sonnet, Codex; a fresh context per arm (6 runs).
Determinate = not U. Arm A hit = all three same determinate mode. Arm B hit = all three same determinate mode in the state result. State result = government slot if determinate, else territory slot.
ADOPT direction if B has more hits than A over cases 5-6, and cases 1-4 B state results by majority equal seizure, seizure, seizure, handover.
DROP if B hits over 5-6 do not exceed A's. Otherwise inconclusive. Title slots reported separately and never counted as hits. Fewer hits from silence count as misses.
Limits: n=2 new; designer knows cases 1-4; graders may recognise cases.
```

### protocol2.md

```text
Frozen before the live evidence was gathered.
Follow-up on cases 3 (Turkey 1922) and 4 (Nicaea 1204) only. Arm A, unchanged except "six" to "two" in the first line.
Evidence: live encyclopedia pages only, one new sheet that replaces the earlier items for these two cases. Graders: Opus, Sonnet, Codex, fresh contexts.
EVIDENCE PROBLEM for a card: all three give the approved mode (3 seizure; 4 handover).
COUNTEREXAMPLE: all three give the same different determinate mode.
NOT SETTLED: anything else (any U or any split). No further sheet is added after grading.
Limits: cases are known to the designer; modes are decided in the repository; this does not test the definitions on unseen cases.
```

### common.txt

```text
You judge six historical cases from the fact sheet at the end. Use ONLY the sheet, never your own knowledge. Open no files, run no commands, and search nothing.
S is the nominated source polity; H is the nominated heir polity. Items are numbered.
EVIDENCE. Every answer, including a negative one, needs an item that states it. Silence, "not found" or inference alone gives U. One item is enough. If items conflict, prefer the one quoting or naming its own source; if still tied, answer U.
MODES. handover: H received it, without armed force by H or a power acting for H against S's government, through an arrangement or procedure of S; OR S's centre had ceased to function and H's founder, who had held any office in S's government before its collapse, carried on ruling part of it. seizure: S held it until the transfer and H obtained it by armed force of H or of a power acting for H, against S's government (conquest, revolution, coup, or an instrument signed while such forces held S's seat). assertion: it did not pass from S, but H declared, took up or installed it as an inheritance on its own, in a dated act.
Suzerainty, investiture by a continuing sovereign, and a change of ruling family alone are not transfers.
```

### armA.txt

```text
TASK. For each case give ONE claim-level answer.
1. thing: the one thing that decides the case: what S itself held until the transfer (government, territory, or an office-holder) that passed to H. If nothing passed, say NOTHING.
2. mode: if something passed, handover or seizure, by how that thing passed. If nothing passed and H declared an inheritance from S, assertion. If neither, NO CLAIM. If undecidable on the evidence, U.
3. year of the transfer or declaration, or U.
4. item numbers.
Reply with ONLY lines, one per case:
case | thing | mode (handover/seizure/assertion/NO CLAIM/U) | year | items | reason in at most 12 words
```

### armB.txt

```text
TASK. For each case answer THREE slots separately, each on its own evidence. Never choose between slots; a slot may be U without affecting the others.
- government: S's central government (its sovereign power or ruling organs).
- territory: land S itself governed until the transfer.
- title: a title or sole office S's head held. Custody of a person counts as obtaining the title only if an item says the title passed with that person. Taking up the title on one's own is assertion.
For each slot: mode, year, item numbers. mode is handover, seizure, assertion, NONE (an item states that it did not pass and H did not take it up), or U.
Reply with ONLY lines, three per case:
case | slot | mode (handover/seizure/assertion/NONE/U) | year | items | reason in at most 12 words
```

### sheet.txt

```text
CASE 1. Byzantine state 1204-1453 (S) and the Ottoman Empire (H), events around 1453
Snapshot: sources/wikipedia/2026-10-31/articles.jsonl. There is no FETCHED.json in that folder. Items cite [article title, oldid].

1.1 The Byzantine article says the empire was severely fragmented in 1204. It says Constantinople was recovered in 1261, after which the reconstituted empire wielded "only regional power" for its last two centuries. [Byzantine Empire, 1382611872]
1.2 The Ottomans gradually subjugated Anatolia and expanded into Europe from 1354. They took Philippopolis in 1363, Adrianople in 1369 and Thessalonica in 1387. [Byzantine Empire, 1382611872]
1.3 Manuel II (r. 1391-1425) refused to pay homage to Bayezid I in 1394, and Constantinople was then besieged. Timur defeated Bayezid in 1402, with the city "perilously close to surrender". [Byzantine Empire, 1382611872]
1.4 In 1421 Manuel II's unsuccessful backing of the claimant Mustafa Celebi led to a renewed Ottoman assault. John VIII (r. 1425-1448) reconciled with the Catholic West at the Council of Florence, yet his empire "steadily diminished". [Byzantine Empire, 1382611872]
1.5 In 1452 Mehmed II resolved to capture Constantinople and laid siege early the following year. On 29 May 1453 the city was captured, the last emperor Constantine XI died in battle, and the Byzantine Empire ended. [Byzantine Empire, 1382611872]
1.6 The Ottoman article gives the same date and force: Mehmed II "conquered Constantinople" on 29 May 1453, ending the Byzantine Empire. [Ottoman Empire, 1382868502]
1.7 The Ottoman article says Mehmed let the Eastern Orthodox Church keep its autonomy and land in exchange for accepting Ottoman authority. It adds that most of the Orthodox population accepted Ottoman rule as preferable to Venetian rule. [Ottoman Empire, 1382868502]
1.8 After 1453 the Ottomans absorbed the remaining independent territories: Acciaiuoli Athens in 1458, Morea in 1460, Trebizond in 1461 and Gattilusi Lesbos in 1462. They "dismantled the Empire's political and secular institutions", leaving the Church to manage what later became the Rum Millet. [Byzantine Empire, 1382611872]
1.9 The Rum Millet, covering most Eastern Orthodox Christians, is described as governed by the Byzantine-era Corpus Juris Civilis. The Ecumenical Patriarch was its highest religious and political authority. [Ottoman Empire, 1382868502]
1.10 The Epirote successor state's last stronghold, Vonitsa, fell to the Ottomans in 1479. [Despotate of Epirus, 1376047537]
1.11 The Mamluk article says the Mamluk sultan reigning when Mehmed took Constantinople "ordered public celebrations" of the event. [Mamluk Sultanate, 1382799606]
1.12 Conflicting views are reported under the heading "Historiographical debate". Gibbon, Kitsikis and others argue the Ottoman state took over Byzantine machinery and was "in essence a continuation" of the Byzantine Empire. Wittek and the Ghaza-thesis historians stress an Islamic or Turkic character instead. Norman Stone lists continuities (tax, pronoia and timar, land measure) but says timar grants were not hereditary at first. [Ottoman Empire, 1382868502]
1.13 Russia is said to have developed the Third Rome doctrine "as the sole sovereign Orthodox state" after the fall. [Byzantine Empire, 1382611872]
1.14 Not found in the snapshot: any office held by Mehmed II or his father under the Byzantine state, any Roman or imperial title Mehmed took up or declared after 1453 (with date), any surrender or agreement terms, or the fate of Constantine XI's family or court. Nothing states that anything "did not pass".

CASE 2. Mamluk Sultanate (S) and the Ottoman Empire (H), events around 1516-1517
2.1 Selim I defeated the Safavids at Chaldiran in 1514, then defeated the Dulkadirids, a Mamluk vassal, for refusing to aid him against the Safavids. [Mamluk Sultanate, 1382799606]
2.2 In 1516 Selim assembled a great army aimed at Egypt. The article says he presented the mobilisation as part of the war against Ismail I to obscure this aim. [Mamluk Sultanate, 1382799606]
2.3 Qansuh al-Ghuri (r. 1501-1516) had relied more on the Ottomans for aid, and a joint Ottoman-Mamluk fleet sailed in 1515. He was then killed at Marj Dabiq on 24 August 1516 at the head of the Mamluk army. [Mamluk Sultanate, 1382799606]
2.4 Khayr Bak, governor of Aleppo, "secretly conspired" with Selim and left the battle with his troops. Surviving Mamluk forces were denied entry to Aleppo and returned to Egypt. Syria passed into Ottoman possession, and the Ottomans were welcomed in many places. [Mamluk Sultanate, 1382799606]
2.5 Tuman Bay, whom al-Ghuri had left as deputy in Cairo, was proclaimed sultan "hastily and unanimously" on 10 October 1516. The emirs rejected his plan to meet the Ottomans at Gaza. [Mamluk Sultanate, 1382799606]
2.6 The Ottomans overwhelmed the defenders at al-Raydaniyya on 22 January 1517 and entered Cairo. Fighting and three days of pillaging followed. Selim proclaimed an amnesty on 31 January and many Mamluks surrendered. [Mamluk Sultanate, 1382799606]
2.7 Tuman Bay fled to Bahnasa. Selim's offer of peace as an Ottoman vassal failed because his messengers were intercepted and killed by mamluks. Tuman Bay was defeated and captured near Giza on 2 April 1517 and hanged at Bab Zuwayla on 13 April 1517. Selim "intended to spare him" but was persuaded by Khayr Bak and Janbirdi al-Ghazali. [Mamluk Sultanate, 1382799606]
2.8 Selim made Khayr Bak Ottoman governor of Egypt as a reward for his betrayal at Marj Dabiq. He made Janbirdi governor of Damascus. [Mamluk Sultanate, 1382799606]
2.9 The Mamluk article ends the state in 1517 but says the mamluks "as a military-social class survived" under Ottoman rule. They formed households and held power until Muhammad Ali eliminated them after the 1811 civil war. [Mamluk Sultanate, 1382799606]
2.10 The Ottoman article gives the outcome as Selim I establishing Ottoman rule in Egypt "by defeating and annexing the Mamluk Sultanate". It also lists Egypt's addition in 1517. [Ottoman Empire, 1382868502]
2.11 The Ottoman article says the caliphate "was officially transferred from the Mamluks to the Ottoman sultanate in 1517". In the same paragraph it says Ottoman sultans had claimed the title since Murad I (1362-1389). The lead says Selim's conquests led the sultans to adopt the title of caliph. [Ottoman Empire, 1382868502]
2.12 The Mamluk article describes the Abbasid caliphs in Cairo as holding "no real power" and as religious dignitaries by the 15th century. It does not mention a transfer to Selim. [Mamluk Sultanate, 1382799606]
2.13 Not found: any office the Ottoman founder or Selim held under the Mamluks. The Mamluk and Ottoman articles do not name any Abbasid caliph handed to Selim. No statement says the Mamluk state or sultanate title did not pass.

CASE 3. Ottoman Empire (S) and the Republic of Turkey, Ankara government (H), events 1919-1924
No separate Turkey article exists in the snapshot. Evidence comes from the Ottoman article and two neighbours.

3.1 The Ottoman Empire signed the Armistice of Mudros on 30 October 1918. Istanbul was occupied by British, French, Italian and Greek forces, and Greece took the Smyrna area in May 1919. [Ottoman Empire, 1382868502]
3.2 The 1920 Treaty of Sèvres, as designed at the Conference of London, "allowed the Sultan to retain his position and title". [Ottoman Empire, 1382868502]
3.3 A nationalist opposition won the Turkish War of Independence (1919-1923) under Mustafa Kemal. [Ottoman Empire, 1382868502]
3.4 The Greek article says the nationalist movement led by Mustafa Kemal "set up a rival government in Ankara" and fought the Greek army. It dates the Turkish army's shattering of the Greek front and capture of Smyrna to August 1922. [Kingdom of Greece, 1380915534]
3.5 The Ottoman article says the "newly established Ankara-based Turkish government" chose Turkey as the sole official name in 1920-1923. [Ottoman Empire, 1382868502]
3.6 The sultanate was abolished on 1 November 1922. The last sultan, Mehmed VI (r. 1918-1922), left the country on 17 November 1922. [Ottoman Empire, 1382868502]
3.7 The Republic of Turkey was established "in its place" on 29 October 1923 in the new capital Ankara. [Ottoman Empire, 1382868502]
3.8 The caliphate was abolished on 3 March 1924 by the Republic of Turkey. The last caliph, Abdulmecid II, was exiled to France. [Ottoman Empire, 1382868502]
3.9 The article says Ataturk "systematically dismantled" the overlapping religious and secular system after 1922. The caliphate was abolished, madrasas closed and sharia courts abolished. [Ottoman Empire, 1382868502]
3.10 The Treaty of Lausanne is mentioned only in the Greek article, in connection with territory and a population exchange. It is not mentioned in the Ottoman article. [Kingdom of Greece, 1380915534]
3.11 The Ottoman dynasty is described as the House of Osman, with Mehmed VI a direct male-line descendant of Osman I. The article gives no continuation of the dynasty in Turkey. [Ottoman Empire, 1382868502]
3.12 Not found: any office Mustafa Kemal held under the Ottoman state (the article says nothing). Also not found: whether the Ankara government claimed to inherit Ottoman obligations or territory, the date the Ankara assembly formed, and any formal transfer act.

CASE 4. Byzantine Empire to 1204 (S) and the Empire of Nicaea from 1204 (H)
No separate Nicaea article exists in the snapshot. Evidence comes from the Byzantine, Latin Empire and Epirus articles, with other neighbours.

4.1 Isaac II was deposed by his brother Alexios III in 1195. In 1203 the crusaders reinstated Isaac II and his son Alexios IV, and Alexios V then deposed them. [Byzantine Empire, 1382611872]
4.2 The crusaders sacked the city in April 1204, "ransacking the accumulated wealth of Constantinople". [Byzantine Empire, 1382611872]
4.3 The Byzantine article says territories "fragmented into competing political entities" in 1204. It names three successor states: Nicaea, Trebizond and the Despotate of Epirus. [Byzantine Empire, 1382611872]
4.4 The crusaders crowned Baldwin I as ruler of a new Latin Empire. The Latin article gives his election on 9 May 1204 and coronation on 16 May in the Hagia Sophia. [Byzantine Empire, 1382611872; Latin Empire, 1382912684]
4.5 The Latin article says the Latin Empire's authority was "immediately challenged" by rump states. Nicaea was led by the Laskaris family, described as "connected to the Angelos dynasty of 1185-1204". [Latin Empire, 1382912684]
4.6 The Latin article names Theodore I Laskaris as the Nicaean leader defeated in Bithynia by 1205. It says he was "newly proclaimed Emperor of Nicaea" when a truce was signed in 1207. [Latin Empire, 1382912684]
4.7 The Nicaea article is not in the snapshot. The Byzantine article says Nicaea was "ruled by the Laskarid dynasty and drawing on both Byzantine refugees and local populations". It says Nicaea blocked the Latins and the Seljuks of Rum, and that John III (r. 1221-1254) strengthened it. [Byzantine Empire, 1382611872]
4.8 The Epirus article says Patriarch John X Kamateros of Constantinople did not consider Michael of Epirus a legitimate successor and "joined Theodore I Laskaris in Nicaea". [Despotate of Epirus, 1376047537]
4.9 The Epirus article says the Epirote state "claimed to be the legitimate successor of the Byzantine Empire" along with Nicaea and Trebizond. [Despotate of Epirus, 1376047537]
4.10 The Latin article says there were five simultaneous polities claiming to be the Roman Empire. They were the Latin Empire, the Holy Roman Empire, Epirus, Nicaea and Trebizond. [Latin Empire, 1382912684]
4.11 Theodore of Epirus crowned himself emperor (c. 1225 or 1227), and the article says this was not recognised by most Greeks, especially not the Patriarch in Nicaea. In 1248 John III of Nicaea forced Michael II of Epirus to recognise him as emperor and recognised him as despot in return. [Despotate of Epirus, 1376047537]
4.12 Nicaean forces under Alexios Strategopoulos retook Constantinople on the night of 24/25 July 1261. The Latin article names Michael VIII Palaiologos as the Nicaean emperor concerned. It says Baldwin II went into exile but the Latin imperial title survived with pretenders until the 14th century. [Latin Empire, 1382912684]
4.13 The Byzantine article says John III's grandson was "usurped" by Michael VIII, "founder of the Palaiologos dynasty", soon after John's death. [Byzantine Empire, 1382611872]
4.14 The Venice and Genoa articles describe the 1261 recovery as the Empire of Nicaea dissolving the Latin Empire or re-establishing the Byzantine Empire, and Genoa as the ally. [Republic of Venice, 1381773460; Republic of Genoa, 1382906115]
4.15 Not found: where the Byzantine government and head went in April 1204 (the fate of Alexios V is not stated), who held which office before 1204 among the Laskaris family, an exact Nicaean founding or coronation date, and any statement that something did not pass.

CASE 5. Kingdom of Hawaii (S) and the Republic of Hawaii, including its Provisional Government (H), events 1893-1894
5.1 Queen Liliuokalani succeeded Kalakaua in 1891 and tried to abrogate the 1887 constitution. She was "overthrown in a 1893 coup engineered by the Committee of Safety", a group of Hawaiian subjects mostly of American descent, "supported by the U.S. military". [Hawaiian Kingdom, 1381487766]
5.2 The Committee of Safety had thirteen members: six non-native Kingdom subjects, five Americans, one British and one German. It "overthrew the regime and took over the government". [Hawaiian Kingdom, 1381487766]
5.3 US Minister John L. Stevens landed Marines and sailors on 16 January 1893 at the Committee's request. The article says Stevens "was accused" of acting on his own authority. A historian concludes the injunction against fighting "made it impossible for the monarchy to protect itself". [Hawaiian Kingdom, 1381487766]
5.4 The Republic article says over 1,000 armed local men led by planters and businessmen carried out the coup. It says there was no bloodshed because "the royal armed forces did not resist". [Republic of Hawaii, 1381492279]
5.5 The Kingdom article's date for the Provisional Government's formation is 17 July 1893, when Dole and his committee "took control of the government" and declared themselves the Provisional Government "to rule until annexation". The same article's lead cites the US Apology Resolution's overthrow date of 17 January 1893. The two dates conflict. [Hawaiian Kingdom, 1381487766]
5.6 The Republic article says the Committee "formed" a Provisional Government. It says the intent was annexation by the US, which President Cleveland refused. [Republic of Hawaii, 1381492279]
5.7 Cleveland regarded the overthrow as an illegal act of war and initially worked to restore the Queen. The Blount Report concluded that Marines were landed under a false or exaggerated pretext and that the revolution was against the wishes of most residents. [Hawaiian Kingdom, 1381487766; Republic of Hawaii, 1381492279]
5.8 Cleveland asked for Dole's resignation, and Dole "ignored the request". In May 1894 the US Senate passed a resolution opposing restoration of the Queen, and Cleveland dropped the issue. [Republic of Hawaii, 1381492279]
5.9 The Provisional Government convened a constitutional convention limited to Hawaiians and to taxpayers of American or European origin, not including Asians. [Republic of Hawaii, 1381492279]
5.10 The Republic is dated from 4 July 1894 "when the Provisional Government of Hawaii had ended". Article 23 of its 1894 constitution named Sanford B. Dole as first President. [Republic of Hawaii, 1381492279]
5.11 The Kingdom article says the Provisional Government was "reorganized as the Republic of Hawaii in 1894" and Dole kept the presidency. Its lead says the Committee "dissolved the kingdom and established the Republic". [Hawaiian Kingdom, 1381487766]
5.12 Before 1893 Dole was a former royal legislator from Koloa and a Justice of the Kingdom's Supreme Court. Thurston, whom Dole appointed to lobby in Washington, had been Minister of the Interior under Kalakaua. [Republic of Hawaii, 1381492279]
5.13 Liliuokalani lobbied Washington in 1893-1894, and royalists organised petitions. The Republic article says the royalists boycotted the Republic. In January 1895 the Wilcox rising was suppressed. On 24 January 1895 she signed a declaration, under house arrest, that "formally abdicated the throne", and she says it was obtained under duress. [Hawaiian Kingdom, 1381487766; Republic of Hawaii, 1381492279]
5.14 The Kingdom article's lead quotes the 1993 US Apology Resolution: Hawaiians "never directly relinquished their claims to their inherent sovereignty". [Hawaiian Kingdom, 1381487766]
5.15 Not found: any agreement between the Queen and the Provisional Government in 1893, a statement that the Republic inherited the Kingdom's title or treaties, and any royal title declared by the Republic.

CASE 6. Sajid dynasty 889-929 (S) and the Ziyarid dynasty 930-1090 (H), events around 929-931
6.1 The Sajids ruled Azerbaijan and parts of Armenia from 889/890 to 929, from Maragha and Barda and then Ardabil. The dynasty "ended with the death of Abu'l-Musafir al-Fath in 929". [Sajid dynasty, 1382228362]
6.2 The Sajid chronology lists Fath b. Muhammad (928-929) as the last ruler. In the narrative text he is poisoned in Ardabil by a slave, which ended the dynasty and enabled the later Sallarid expansion into Azerbaijan in 941. [Sajid dynasty, 1382228362]
6.3 The Sajid article is internally inconsistent on names. The lead names "Abu'l-Musafir al-Fath" as the last ruler who died in 929, while the chronology names "Abu'l Musafir Devdad" for 901 and Fath for 928-929. The chronology also lists Yusuf restored 922-928 after a caretaker, Subuk, in 919-922. [Sajid dynasty, 1382228362]
6.4 The Sajid article describes Muhammad ibn Abi'l-Saj as appointed ruler in 889/890. His father had served the caliphs. The article describes the Sajids as virtually independent with a caliphal governorship of Azerbaijan from 909, and as Sogdian-descended. [Sajid dynasty, 1382228362]
6.5 The Ziyarid article says Mardavij "betrayed" Asfar ibn Shiruya, a Gilaki military leader he had served, and conquered Tabaristan. That "led to the foundation of the Ziyarid dynasty", named after his father Ziyar. [Ziyarid dynasty, 1382295370]
6.6 The Ziyarid article gives the Ziyarid rule in Tabaristan as 931-1090. It says Mardavij killed Asfar and took Hamadan, Dinavar, Kashan, Isfahan, Shiraz and Ahvaz from the Abbasids. [Ziyarid dynasty, 1382295370]
6.7 The Samanid article says that in 930 the Daylamite leader Makan ibn Kaki seized Tabaristan and Gurgan, then withdrew. Makan was later "defeated by the Ziyarid ruler Mardavij, who managed to conquer the region". [Samanid Empire, 1381430250]
6.8 The Ziyarid article says Mardavij planned to restore the Sasanian Empire by ousting the Abbasid Caliphate. It says he was murdered in 935 and succeeded by his brother Vushmgir, who was crowned in Ray. [Ziyarid dynasty, 1382295370]
6.9 The Buyid article says 'Ali ibn Buya had served Makan and then Mardavij. It says Mardavij gave him Karaj in 932 and later planned to have him killed. It also says Mardavij forced 'Ali to recognise him as suzerain, and describes him as wanting a "Zoroastrian Iranian Empire". [Buyid Dynasty, 1380225647]
6.10 The Ziyarid article says Vushmgir recognised Samanid supremacy. It later records Ziyarid rulers receiving titles, for example Zahir al-Dawla for Bisutun in 971. [Ziyarid dynasty, 1382295370]
6.11 The Ziyarid and Sajid articles give different origins. The Sajids are described as Sogdian from Ushrusana, and the Ziyarids as of Gilaki origin. [Sajid dynasty, 1382228362; Ziyarid dynasty, 1382295370]
6.12 Not found: any link in any article between the Sajid and Ziyarid dynasties, any office Mardavij or Ziyar held under the Sajids, any Sajid territory passing to the Ziyarids (the Sajid lands were Azerbaijan and Armenia, the Ziyarid base Tabaristan), and any title or inheritance declared by Mardavij from the Sajids. Only the Sajid-Sallarid connection is stated.
```

### sheet2.txt

```text
CASE 3
S = Ottoman Empire; H = Republic of Turkey, including the Ankara government (Grand National Assembly); events 1919–1924.
Key: revids are the lastrevid values from the MediaWiki API (prop=info), fetched 2026-11-30. "(summary)" marks a point drawn only from a model-written summary of unread text, not verbatim page text. The Turkish War of Independence page was read verbatim only to its navigation and infobox; its last 212,816 characters were not read at all.

3.1 The Abolition page states that the Grand National Assembly of Turkey abolished the monarchy on 1 November 1922 and "ended the Ottoman Empire," and that the Caliphate was abolished in March 1924. [Abolition of the Ottoman sultanate, 1384987097]

3.2 The Abolition page says that on 1 November 1922 the Assembly declared the Constantinople government "no longer the legal representative" and declared that the sultanate "was to be abolished." [Abolition of the Ottoman sultanate, 1384987097]

3.3 The Abolition page says "There is no official document" declaring that the Ottoman government or sultan capitulated, and that "the system resolved by itself." [Abolition of the Ottoman sultanate, 1384987097]

3.4 The Government page says the GNA "abolished the imperial Sultanate" after the Armistice of Mudanya was signed, and that the National Assembly declared the Republic of Turkey on 29 October 1923. [Government of the Grand National Assembly, 1388527843]

3.5 The Abolition page says Mehmed VI "sought refuge" aboard the British warship Malaya on 17 November 1922, and that the remaining ministers of his government "accepted the new political reality." [Abolition of the Ottoman sultanate, 1384987097]

3.6 Before abolition, the Abolition page calls the sultan "sole and absolute regent, head of state and head of government," and says the grand viziers and constitutional polity "functioned at the pleasure of the sultan." [Abolition of the Ottoman sultanate, 1384987097]

3.7 Pages differ on the 11 April 1920 closure of parliament: the Abolition page says "Sultan Mehmed VI dissolved the General Assembly" on that date, while the Government page says parliament "was officially closed on 11 April 1920, under pressure from the occupying forces." [Abolition of the Ottoman sultanate, 1384987097; Government of the Grand National Assembly, 1388527843]

3.8 Pages differ on the start of the Allied occupation of Constantinople: the Abolition page gives 13 November 1918, while the Occupation page lead gives 12 November 1918 for the first French troops, and the Government page also gives 12 November 1918. [Abolition of the Ottoman sultanate, 1384987097; Occupation of Constantinople (requested as Occupation of Istanbul; redirect), 1387165054; Government of the Grand National Assembly, 1388527843]

3.9 The Government page says the new Ankara parliament "declared itself to be the continuation of the parliament closed in Istanbul," and that the Ankara Government "never claimed that it was a new or different state." [Government of the Grand National Assembly, 1388527843]

3.10 The Government page says the Ankara Government was "officially loyal to the Ottoman Sultan and the Caliphate," while declaring that the Istanbul government "could not govern the country and had no validity" because of the occupation. [Government of the Grand National Assembly, 1388527843]

3.11 The Government page says "A brief civil war between Ankara and Istanbul erupted," and that the Istanbul government "attempted to militarily defeat the Ankara Government" using the Kuva-yi Inzibatiye, "but failed to do so." [Government of the Grand National Assembly, 1388527843]

3.12 The Kuva-yi Inzibatiye page says the force was established on 18 April 1920 by the imperial government "in order to fight against the Turkish National Movement," was commanded by Süleyman Şefik Pasha, and was active until 25 June 1920. [Kuva-yi Inzibatiye, 1372031025]

3.13 The Kuva-yi Inzibatiye page says the force was established "Under British pressure" by Damat Ferid Pasha and was disbanded after "some three-month existence," and the Abolition page says the Caliphate army was "armed by the British." [Kuva-yi Inzibatiye, 1372031025; Abolition of the Ottoman sultanate, 1384987097]

3.14 The Kuva-yi Inzibatiye page says many of its soldiers "joined the National Forces" after being "routed" by Ali Fuad's men at İzmit, and the Abolition page says the Army of the Caliphate "was defeated by the Kuva-yi Milliye." [Kuva-yi Inzibatiye, 1372031025; Abolition of the Ottoman sultanate, 1384987097]

3.15 Pages differ on the Kuva-yi Inzibatiye's leader: the Kuva-yi Inzibatiye page names Süleyman Şefik Pasha as commander, while the Occupation page (summary) says the British-backed force "was led by Ahmet Anzavur and later dismantled," with the dismantling dated 25 June 1920. [Kuva-yi Inzibatiye, 1372031025; Occupation of Constantinople (summary), 1387165054]

3.16 Pages differ on the head of the Istanbul government: the Turkish War page (summary) says Damat Ferid Pasha was replaced in October 1919 by Ali Rıza Pasha, while the Occupation page (summary) gives 18 October, with the year marked "1920, per context," for replacement by a ministry under Ahmed Tevfik Pasha. [Turkish War of Independence (summary), 1387438809; Occupation of Constantinople (summary), 1387165054]

3.17 The Turkish War page (summary) says Mustafa Kemal became inspector of the Ninth Army Troops Inspectorate on 30 April 1919, held an honorary aide-de-camp post to the sultan in 1918, and was later "discharged for insubordination" around late 1919. [Turkish War of Independence (summary), 1387438809]

3.18 The Government page says the president of the GNA, "and later of the Republic of Turkey," was Mustafa Kemal Pasha, and its infobox lists him as Speaker for 1920–1923 and Prime Minister for 1920–1921; whether he then held an Ottoman post in November 1922 is not stated in the pages read. [Government of the Grand National Assembly, 1388527843]

3.19 The Government page says the Ankara Government "was founded to represent Turkey because the de jure capital, Constantinople, was under occupation," and its map caption says the Kemalists "control more or less effectively the area shaded"; the Turkish War infobox gives the location as "Anatolia, southwestern Caucasus, Upper Mesopotamia, and East Thrace." [Government of the Grand National Assembly, 1388527843; Turkish War of Independence, 1387438809]

3.20 Pages differ on the Lausanne dates: the Abolition page says the Conference of Lausanne on 11 November 1922 "recognized the sovereignty of the Grand National Assembly of Turkey," while the Government page says the Treaty of Lausanne, signed 24 July 1923, "officially recogniz[ed] the government of Ankara as the legitimate Turkish government." [Abolition of the Ottoman sultanate, 1384987097; Government of the Grand National Assembly, 1388527843]

CASE 4
S = Byzantine Empire to 1204; H = Empire of Nicaea, 1204 onward.
Key: revids are the lastrevid values from the MediaWiki API (prop=info), fetched 2026-11-30. All points below come from verbatim page text; no model summary was used. The Sack page title requested as "Sack of Constantinople (1204)" redirects to "Sack of Constantinople."

4.1 The Alexios V page says he "achieved power through a palace coup," and that on the night of 28–29 January 1204 he bribed the Varangian Guard, and "with their backing arrest the emperors." [Alexios V Doukas, 1380775281]

4.2 Pages differ on Alexios V's accession date: the Theodore page says "The army rebelled and proclaimed" him emperor on 28 January 1204, his infobox gives a reign from 27 January with coronation on 5 February 1204, and the Sack page says he "declared himself Emperor on 5 February." [Theodore I Laskaris, 1374669319; Alexios V Doukas, 1380775281; Sack of Constantinople, 1388451749]

4.3 The Alexios V page says that after his release he "was invested with the court position of protovestiarios (head of imperial finances)," while the Theodore page calls him "the general Alexios Mourtzouphlos Doukas." [Alexios V Doukas, 1380775281; Theodore I Laskaris, 1374669319]

4.4 Pages differ on Alexios IV's death: the Sack page says Alexios V had him strangled on 8 February, the Theodore page says the new emperor "had Alexios IV murdered," and the Alexios V page says Alexios IV "was probably killed the same day" as a crusader cavalry attack on Alexios V. [Sack of Constantinople, 1388451749; Theodore I Laskaris, 1374669319; Alexios V Doukas, 1380775281]

4.5 The Sack page dates the sack to "12–15 April 1204," says Alexios V "fled from the city that night," says the Crusaders looted Constantinople "for three days," and lists the result as "Crusader victory." [Sack of Constantinople, 1388451749]

4.6 The Alexios V page says he fled on the night of 12 April 1204, was captured by Latins under Thierry de Loos in November 1204, was tried for treason against Alexios IV, and was "thrown to his death" from the Column of Theodosius. [Alexios V Doukas, 1380775281]

4.7 Pages differ on who was acclaimed in Hagia Sophia: the Alexios V page says Constantine Laskaris "was acclaimed as emperor" there, the Constantine page says "lots were cast and Laskaris was selected" and that he then refused the imperial purple, and the Theodore page says aristocrats offered the crown to Constantine, "but he rejected it." [Alexios V Doukas, 1380775281; Constantine Laskaris, 1384099130; Theodore I Laskaris, 1374669319]

4.8 The Constantine page says historians including Runciman and Queller "have argued that it was in fact Theodore and not Constantine who was in Hagia Sophia that fateful day." [Constantine Laskaris, 1384099130]

4.9 The Empire of Nicaea page says that after Alexios V's flight, Theodore I Laskaris "was proclaimed emperor," and then fled to Nicaea; the page gives no date for the proclamation. [Empire of Nicaea, 1388451957]

4.10 Pages differ on Constantine's flight: the Constantine page says he "quickly fled the capital with his brother, Theodore, in the early hours of 13 April 1204," while the Theodore page says Theodore escaped prison "in September 1203," crossed into Asia Minor, and that his family reached Nicaea. [Constantine Laskaris, 1384099130; Theodore I Laskaris, 1374669319]

4.11 The Constantine page says that after the Battle of Adramyttion (19 March 1205) Constantine "either perished in the defeat, or was captured," and the Theodore page says Henry of Flanders defeated Theodore Mangaphas and Constantine at Adramyttion on 19 March 1205. [Constantine Laskaris, 1384099130; Theodore I Laskaris, 1374669319]

4.12 The Theodore page says Alexios III "fled in panic to Thrace during the night of 17–18 July" 1203, and that the Latins later arrested him in Thessaly, "forcing him to cede the imperial insignia" early in 1205. [Theodore I Laskaris, 1374669319]

4.13 The Theodore page says he "received the title of despot before 1203, demonstrating his right to succeed his father-in-law on the throne," that his first seal names him sebastos and protovestiarites, and its infobox gives his despot office as "In office 1203–1205." [Theodore I Laskaris, 1374669319]

4.14 The Theodore page says that after escaping prison he "appeared as his father-in-law's representative" and secured the Bithynian towns' loyalty "in Alexios III's name until the end of 1204," that the local Greeks acknowledged him as strategos of Bithynia, and that "He established his seat in Bursa." [Theodore I Laskaris, 1374669319]

4.15 The Empire of Nicaea page says it was established "in the Byzantine holdings of northwestern Anatolia"; the Theodore page says the new patriarch "established his seat at Theodore's capital, Nicaea," and that the crusaders granted the "duchy of Nicaea" to Louis I of Blois "although the Latins had not conquered these lands." [Empire of Nicaea, 1388451957; Theodore I Laskaris, 1374669319]

4.16 Pages differ on the battle at Poimanenon/Poemanenum in 1204: the Empire of Nicaea page says Henry of Flanders "defeated him" there and at Prusa in 1204, while the Theodore page says Peter of Bracieux's force "routed Theodore at Poemanenum on 6 December" (1204, by context). [Empire of Nicaea, 1388451957; Theodore I Laskaris, 1374669319]

4.17 The Theodore page says that "In 1205, he assumed the traditional titles of the Byzantine emperors," that three years later the new patriarch "crowned Theodore emperor," and its infobox dates the coronation to 6 April 1208; the Empire of Nicaea page gives the same 1205 titles. [Theodore I Laskaris, 1374669319; Empire of Nicaea, 1388451957]

4.18 Pages differ on Theodore's reign: the Empire of Nicaea emperor list gives "1204–1222," while the Theodore page infobox gives "May 1205–November 1221" and its lead says he was emperor "from 1205 to his death." [Empire of Nicaea, 1388451957; Theodore I Laskaris, 1374669319]

4.19 The Sack page says that "according to a prearranged treaty the empire was apportioned between Venice and the crusade's leaders," and that the Latin Empire was established with Baldwin crowned in Hagia Sophia (no date given); the Theodore page says the crusaders elected Baldwin of Flanders emperor in May 1204 and set up a commission to distribute the territories in September. [Sack of Constantinople, 1388451749; Theodore I Laskaris, 1374669319]

4.20 The Empire of Nicaea page says the Nicene Empire "is seen as a direct continuation of the Byzantine Empire," having "fully assumed the traditional titles and government of the Byzantines in 1205"; the Sack page calls Nicaea one of "a number of small independent splinter states." [Empire of Nicaea, 1388451957; Sack of Constantinople, 1388451749]
```
