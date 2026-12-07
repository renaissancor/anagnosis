# Validator warning triage, 2026-12-03 (record)

A measurement, not a change. No row, code or rule was edited, and no warning was "fixed": `ARCHITECTURE.md` lists "warnings are triaged" as a target, and targets are not fixed unasked. Branch `warning-triage`, measured at `strata-3d` 0a695a0. Written by the main session while the owner was away; audited after commit, see [Audit](#audit).

## Where the 1,766 warnings come from

`node scripts/validate.js`: PASSED with 1,766 warnings, equal to `scripts/warning-baseline.json`.

| Warning | Count | Share |
|---|---|---|
| panel cell `polity` not in `polity.csv` (distinct ids) | 1,679 | 95.1% |
| polity `id_ruling_religion` empty | 48 | 2.7% |
| polity `government` empty | 24 | 1.4% |
| `dynasty.ethnicity` not in `ethnicity.csv` | 15 | 0.8% |

The plausibility metrics (1,201 `no_people_no_land_edges`, 324 `gap_over_200`, 24 `start_inversions`, 7 `long_lived_polities`) are printed but not counted as warnings.

## 1. Panel polity refs (1,679 ids, 2,035 cells)

All 1,679 ids already have a row in `derived/polity_stubs.csv` (1,693 rows), so being a stub separates nothing. Rule-based buckets, first match wins:

| Bucket | ids | cells | Example |
|---|---|---|---|
| A: the id exists in another table (ethnicity 8, dynasty 2, city 1) | 11 | 16 | `ryukyuan`, `khitan`, `tatar` (ethnicity); `zangid` (dynasty); `athens` (city) |
| B: suffix/prefix variant of an existing polity id: **candidates only**; some are different entities | 29 | 38 | `sultanate_of_sulu` vs `sulu_sultanate`; `bukhara_khanate` vs `khanate_of_bukhara`; false match: `serbian_principality` vs `serbian_empire` |
| C: id contains a non-polity keyword (migration, expansion, raids, war, culture…) | 176 | 236 | `bantu_expansion`, `hunnic_raids`, `hundred_years_war` |
| D: the remainder (not A–C) | 1,463 | 1,745 | `ezo`, `emishi`, `kingdom_of_portugal` |

Bucket rules. B: strip the prefix `/^(kingdom|empire|republic|sultanate|duchy|principality|emirate|khanate)_of_/` and then the suffix `/_(kingdom|empire|dynasty|state|sultanate|caliphate|republic|khanate|confederation|confederacy|principality|duchy|emirate|county|realm|polity|rule|period|era)$/` (twice) from both the panel id and every polity id, and compare. C: the id matches `/(expansion|migration|migrations|culture|cultures|tribes|tribal|peoples|people|trade|invasion|invasions|colonization|colonisation|settlement|settlements|raids|conquest|occupation|mandate_period|period|age|era|revolt|rebellion|war|wars|movement|civilization|civilisation|chiefdoms|clans|nomads|hunter|neolithic|paleolithic|bronze|iron_age|prehistor|diaspora|missions|protectorate_period)/`.

Only 14 ids appear in more than one panel. The panels with the most unresolved ids are oceania (56), iberia (52), west_africa (51) and indonesia (49).

**What the ids are: blind sample.** 100 ids were drawn by seed 20261203 from all 1,679. Sonnet and Codex classified each label separately, from the label text and panel name only, into the categories of CLAUDE.md's non-polity rule. They agreed on 89 of 100.

| Agreed category | n of 100 | Rough share of 1,679 (±10 points at n = 100) |
|---|---|---|
| POLITY | 52 | about 870 |
| PEOPLE | 12 | about 200 |
| EVENT | 11 | about 185 |
| CULTURE | 2 | about 35 |
| OTHER: mixed labels ("Buyeo · Okjeo"), a city, region or organisation, unclear | 12 | about 200 |
| disagreed (mostly OTHER against POLITY or EVENT) | 11 | |

Reading, not a decision: about half the unresolved ids are polities that `polity.csv` lacks. About a quarter are peoples, events or cultures. Under CLAUDE.md, those should carry an `ethnicity` key or be plain labels, not a `polity` key. About an eighth are OTHER, roughly half of them mixed labels naming two or more entities in one cell. Choosing which to admit is curation work under the admission test ("entity rows are earned by inbound foreign keys"), and neither CLAUDE.md nor `polity.md` section 2.1 says whether a panel ref counts as an inbound foreign key.

## 2. Empty `id_ruling_religion` (48)

`polity.md` already says an empty value is ambiguous: unknown, no state religion, or mixed across the span. The same two classifiers sorted the 48 rows into those three readings plus NAMEABLE (one value fits). They agreed on 32 of 48.

| Agreed | n | Rows |
|---|---|---|
| NONE (no state religion) | 18 | Soviet Union, Nazi Germany, SFR Yugoslavia, North Korea, both Germanys, Russian Federation, the Beiyang, Nationalist, Wuhan and Wang Jingwei governments, Chinese Soviet Republic, Ba'athist Syria, and 5 more |
| UNKNOWN | 8 | Punt, Gutian dynasty, Yuezhi, Kangju, Lullubi, Mannai, Marhashi, Ba and Shu |
| NAMEABLE | 4 | Ganden Phodrang, Sikkim, Bhutan, Hashemite Hejaz |
| MIXED | 2 | Roman Empire, Alchon Huns |
| disagreed | 16 | half (8) are MIXED against NAMEABLE (Carthaginian Sardinia and Sicily, Guge, Ladakh, Mauretania and others) |

This bears on `polity.md` open question 6, which already asks whether the column needs a `none` or `mixed` value. For reference only, `religion.csv` contains an id `atheism_agnosticism`.

## 3. Empty `government` (24)

`polity.md`: "not filled in, not 'none'". The rows: `cao_wei`, `shu_han`, `eastern_wu`, `western_jin`, `eastern_jin`, `northern_song`, `southern_song`; `silla`, `baekje`; `grand_duchy_moscow`, `tsardom_russia`, `kingdom_of_prussia`; `afsharid_dynasty`, `qajar_dynasty`, `pahlavi_dynasty`, `islamic_republic_iran`; and 20th-century states (`soviet_union`, `nazi_germany`, both Koreas, both Germanys, `russian_federation`, `baathist_syrian_arab_republic`). Not classified. For the Chinese rows, `polity.md` open question 5 is relevant: it asks whether `chinese_imperial` should stay a value.

## 4. `dynasty.ethnicity` (15)

Every bad value is a near miss of an existing ethnicity id:

| Value | Rows | Existing id nearby |
|---|---|---|
| `berber` | 10 (alawite, almohad, almoravid, banu_marin, hafsid, marinid, saadian, wattasid, zirid, berber_tribal) | `berber_amazigh_cluster` |
| `turkic` | 2 (ashina, turgesh) | `turkic_cluster` |
| `indo_aryan` | 2 (hindu_shahi, dogra) | `indo_aryan_cluster` |
| `germanic` | 1 (gepid_royal) | `germanic_cluster`, `germanic_peoples`, `germanic_tribes` |

Whether to point these at the cluster ids or add leaf ethnicities is a curator choice under `ethnicity.md`.

## Stale counts noticed

`polity.md` gives 1,686 distinct unresolved panel ids twice (in its list of warnings and in section 7 open question 11, "Promotion from stubs", which is the open question these ids belong to); the validator now reports 1,679.

## Limits

The buckets in section 1 are first-match heuristics; bucket B is name similarity, not identity. The classifiers saw only label text and the panel name, used their own knowledge, and were not told the repository's rules. The sample is 100 of 1,679, so the shares are ±10 points. The 48 religion rows were classified from name and years only.

## Audit

A fresh auditor re-measured commit 36a6ee3. Every count was confirmed: the warning breakdown, 1,679 ids and 2,035 cells, bucket A, the 14 multi-panel ids, the top panels, the 100 sample rows, both agreement tables and their row lists, sections 3 and 4, and the stale 1,686. It found two blocking errors, now fixed. The "mixed labels" share was overstated: about 6 of the 12 agreed OTHER rows name several entities. There was also no Audit section. Minor fixes applied: bucket D relabelled, since every id is a stub; the B and C rules printed; the OTHER example taken from the sample; "half" of the religion disagreements; "ethnicity id", not "cluster id"; and the doc that is silent on panel refs named. Wording in sections 2 and 3 that read as a value suggestion was replaced by references to `polity.md` open questions 5 and 6. It also noted that `polity.md`'s Counts table gives 492 rows; the validator reports 493. Not verifiable from the repository: how the sample was drawn (Python `random.Random(20261203).sample(rows, 100)` over ids in panel-walk order) and that the two classifiers ran independently (separate fresh contexts; Codex in an empty directory).

## Prompts

```text
Classify each panel label below. Each is a label from a regional history panel (a table of who held a region over time); the panel's region is given. Use your general knowledge. Do not open files or search.
Categories (pick exactly one):
POLITY: a political entity with its own government (state, kingdom, empire, republic, colony with its own administration, city-state, chiefdom with a ruler).
PEOPLE: an ethnic group, tribe or population named as such, without a specific government.
CULTURE: an archaeological or cultural horizon, religion or tradition.
EVENT: a migration, war, conquest, raid, trade network, process or period.
OTHER: anything else (a place, a mixed label naming several entities, unclear).
Reply with ONLY lines: number | category | at most 8 words why
```

```text
Each line is a historical polity whose ruling religion is left empty in a dataset (number, name, start year, end year; BCE negative). For each, say why the field is empty, using your general knowledge. Do not open files or search.
UNKNOWN: the ruling group's religion is not known well enough to name.
NONE: the state had no official or ruling religion (secular or atheist state).
MIXED: a known religion changed or several coexisted across the span, so one value does not fit.
NAMEABLE: one religion clearly fits the whole span.
Reply with ONLY lines: number | category | at most 8 words why
```

## Raw classifications

The bucket script is not in the repository. The prompts asked for one category per line with a short reason; only the categories are reproduced here.

### Panel id sample (seed 20261203)

| # | id | label | panel | Sonnet | Codex |
|---|---|---|---|---|---|
| 1 | `zubu` | Zubu (阻卜) | mongolia | PEOPLE | PEOPLE |
| 2 | `uzbek_khanate` | Uzbek Khanate (Shaybani dynasty) | uzbekistan | POLITY | POLITY |
| 3 | `lithuanian_first_republic` | Lithuanian First Republic | baltic | POLITY | POLITY |
| 4 | `asturias` | Asturias / Galicia reconquest of north | iberia | EVENT | EVENT |
| 5 | `duchy_of_saxony` | Duchy of Saxony (Ottonian heartland) | germany | POLITY | POLITY |
| 6 | `suebi_kingdom` | Suebi Kingdom (Gallaecia · NW Iberia) | iberia | POLITY | POLITY |
| 7 | `french_comoros` | Comoros — French colony | swahili_coast | POLITY | POLITY |
| 8 | `iraqi_government_retakes` | Iraqi government retakes | iraq | EVENT | EVENT |
| 9 | `silesia_remains_under_bohemian_crown` | Silesia remains under Bohemian (Habsburg) Crown | poland | OTHER | EVENT |
| 10 | `uriankhai` | Uriankhai (兀良哈) | mongolia | PEOPLE | PEOPLE |
| 11 | `mahan_confederacy` | Mahan Confederacy | korea | POLITY | POLITY |
| 12 | `south_seas_mandate` | South Seas Mandate (Japanese) | oceania | POLITY | POLITY |
| 13 | `hatra` | Hatra | iraq | POLITY | POLITY |
| 14 | `second_burgundian_kingdom` | Second Burgundian Kingdom | switzerland_austria | POLITY | POLITY |
| 15 | `taurians` | Taurians (indigenous) | ukraine | PEOPLE | PEOPLE |
| 16 | `singhasari_kingdom` | Singhasari kingdom (East Java) | indonesia | POLITY | POLITY |
| 17 | `chenla` | Chenla (Water Chenla · Land Chenla) | thailand_cambodia_laos | POLITY | POLITY |
| 18 | `malay_peoples` | Malay peoples (Austronesian settlement) | indonesia | PEOPLE | PEOPLE |
| 19 | `tibet_autonomous_region` | Tibet Autonomous Region · Qinghai Province · Sichuan Province | tibet | OTHER | OTHER |
| 20 | `champasak_kingdom` | Champasak kingdom | thailand_cambodia_laos | POLITY | POLITY |
| 21 | `aventicum` | Aventicum (Avenches) — Helvetian capital | switzerland_austria | OTHER | POLITY |
| 22 | `basques` | Basques (Pyrenees — continuous) | iberia | PEOPLE | PEOPLE |
| 23 | `syrian_1st_republic` | Syrian 1st Republic · Ba'athist Syria | levant | OTHER | OTHER |
| 24 | `stem_duchies_franconia` | Stem duchies: Franconia · Lotharingia (Lorraine) | germany | OTHER | OTHER |
| 25 | `mauretanian_atlantic` | Mauretanian Atlantic | morocco | OTHER | OTHER |
| 26 | `kingdom_of_iberia` | Kingdom of Iberia — Arsacid dynasty | georgia | POLITY | POLITY |
| 27 | `uriankhai_three_guards` | Uriankhai Three Guards (兀良哈三衛) | mongolia | POLITY | OTHER |
| 28 | `western_samoa` | Western Sāmoa (independent) | oceania | POLITY | POLITY |
| 29 | `turku` | Turku — administrative center · bishopric | scandinavia | OTHER | OTHER |
| 30 | `kazakh_soviet_socialist_republic` | Kazakh Soviet Socialist Republic | kazakhstan | POLITY | POLITY |
| 31 | `iceland_under_norwegian_crown` | Iceland under Norwegian Crown | scandinavia | OTHER | POLITY |
| 32 | `an_nam` | An Nam — Ngô dynasty | vietnam | POLITY | POLITY |
| 33 | `middle_kingdom` | Middle Kingdom (11th–13th Dynasty) | egypt | POLITY | POLITY |
| 34 | `viru` | Virú / Gallinazo (200 BCE – 300 CE) | peru | CULTURE | CULTURE |
| 35 | `transcaspia_oblast` | Transcaspia Oblast | turkmenistan | POLITY | POLITY |
| 36 | `ukrainian_state` | Ukrainian State (Hetmanate — Skoropadsky) | ukraine | POLITY | POLITY |
| 37 | `luba_kingdom` | Luba Kingdom | congo | POLITY | POLITY |
| 38 | `qataban_kingdom` | Qataban kingdom | yemen | POLITY | POLITY |
| 39 | `scythian_steppe_fringe` | Scythian steppe fringe | ukraine | OTHER | OTHER |
| 40 | `swedish_empire` | Swedish Empire — N. Estonia | baltic | OTHER | POLITY |
| 41 | `scythian_tribes` | Scythian tribes | hungary | PEOPLE | PEOPLE |
| 42 | `state_of_greece` | State of Greece (Axis puppet) | greece | POLITY | POLITY |
| 43 | `mozambican_civil_war` | Mozambican Civil War (FRELIMO vs RENAMO) | southern_africa | EVENT | EVENT |
| 44 | `main_kingdom` | Ma'in kingdom (Minaean) | yemen | POLITY | POLITY |
| 45 | `alemannic_settlement` | Alemannic settlement (Alsace) | france | EVENT | EVENT |
| 46 | `ostsiedlung` | Ostsiedlung (German eastward colonization) | germany | EVENT | EVENT |
| 47 | `francoist_spain` | Francoist Spain (Estado Español) | iberia | POLITY | POLITY |
| 48 | `provisional_government` | Provisional Government (GPRF) | france | POLITY | POLITY |
| 49 | `celtic_noricum_tribes` | Celtic Noricum tribes (Celts / Norici) | slovenia | PEOPLE | PEOPLE |
| 50 | `zeila` | Zeila (port) — early Arab settlements | somalia | OTHER | OTHER |
| 51 | `tiele` | Tiele / Gaoche (高車) | mongolia | PEOPLE | PEOPLE |
| 52 | `savoy_dominance_in_vaud` | Savoy dominance in Vaud · Geneva region | switzerland_austria | OTHER | EVENT |
| 53 | `byelorussian_ssr` | Byelorussian SSR (in USSR) | belarus | POLITY | POLITY |
| 54 | `eastern_three_kings` | Eastern Three Kings | manchuria | OTHER | OTHER |
| 55 | `sarmatian_iazyges` | Sarmatian Iazyges (Great Plain) | hungary | PEOPLE | PEOPLE |
| 56 | `democratic_kampuchea` | Democratic Kampuchea (Khmer Rouge — Pol Pot) | thailand_cambodia_laos | POLITY | POLITY |
| 57 | `buyeo_okjeo` | Buyeo · Okjeo | korea | OTHER | OTHER |
| 58 | `norman_sicily` | Norman Sicily (tribute) | libya | OTHER | EVENT |
| 59 | `liberal_constitutional_spain` | Liberal constitutional Spain | iberia | POLITY | POLITY |
| 60 | `livonian_coastal_tribes` | Livonian coastal tribes (N. fringe) | baltic | PEOPLE | PEOPLE |
| 61 | `duchy_of_athens` | Duchy of Athens — de la Roche (Frankish) | greece | POLITY | POLITY |
| 62 | `sultanate_of_sulu` | Sultanate of Sulu | philippines | POLITY | POLITY |
| 63 | `thessalian_league` | Thessalian League | greece | POLITY | POLITY |
| 64 | `french_indochina` | French Indochina (Indochine française) | vietnam | POLITY | POLITY |
| 65 | `banu_hilal` | Banu Hilal / Banu Sulaym | libya | PEOPLE | PEOPLE |
| 66 | `moche` | Moche (c. 100–700 CE) | peru | CULTURE | CULTURE |
| 67 | `south_sudan_referendum` | South Sudan referendum | sudan | EVENT | EVENT |
| 68 | `indo_european_migrations` | Indo-European migrations (East Iranian · Tocharian) | uzbekistan | EVENT | EVENT |
| 69 | `federal_republic_of_somalia` | Federal Republic of Somalia | somalia | POLITY | POLITY |
| 70 | `minor_byzantine_presence` | Minor Byzantine presence | morocco | OTHER | EVENT |
| 71 | `mali_senegal_federation` | Mali-Senegal Federation (brief) | west_africa | POLITY | POLITY |
| 72 | `taliban_second_emirate` | Taliban Second Emirate | afghanistan | POLITY | POLITY |
| 73 | `uyunid_dynasty` | Uyunid Dynasty | arabia | POLITY | POLITY |
| 74 | `samos_realm` | Samo's Realm (623–658) | slovenia | POLITY | POLITY |
| 75 | `jianzhou_haixi_wild_jurchen` | Jianzhou · Haixi · Wild Jurchen | manchuria | OTHER | OTHER |
| 76 | `fort_jesus_mombasa` | Fort Jesus built in Mombasa | swahili_coast | EVENT | EVENT |
| 77 | `maitraka_dynasty` | Maitraka dynasty (Gujarat) | india | POLITY | POLITY |
| 78 | `international_african_association` | International African Association | congo | OTHER | OTHER |
| 79 | `hunnic_raids` | Hunnic raids | bulgaria | EVENT | EVENT |
| 80 | `kuku_kingdom` | Kuku Kingdom (Kabylie) | algeria | POLITY | POLITY |
| 81 | `mutawakkilite_kingdom` | Mutawakkilite Kingdom (North) | arabia | POLITY | POLITY |
| 82 | `massina_empire` | Massina Empire (Fulani theocratic state) | west_africa | POLITY | POLITY |
| 83 | `mongolia` | Mongolia (Монгол Улс) | mongolia | POLITY | POLITY |
| 84 | `byzantine_reconquest` | Byzantine reconquest — Basil II | bulgaria | EVENT | EVENT |
| 85 | `principality_of_serbia` | Principality of Serbia — Obrenović | serbia | POLITY | POLITY |
| 86 | `jutes_danes` | Jutes · Danes (Jutland · Zealand) | scandinavia | OTHER | PEOPLE |
| 87 | `polynesians` | Polynesians | oceania | PEOPLE | PEOPLE |
| 88 | `great_socialist_peoples_libyan_arab_jamahiriya` | Great Socialist People's Libyan Arab Jamahiriya | libya | POLITY | POLITY |
| 89 | `republic_of_albania` | Republic of Albania — NATO (2009) · EU candidate | albania | POLITY | POLITY |
| 90 | `hail_emirate` | Ha'il Emirate (Rashidi) | arabia | POLITY | POLITY |
| 91 | `ternate_tidore_sultanates` | Ternate · Tidore sultanates (Maluku) | indonesia | OTHER | OTHER |
| 92 | `rajahnate_of_cebu` | Rajahnate of Cebu | philippines | POLITY | POLITY |
| 93 | `military_junta` | Military Junta (Colonels' Regime) | greece | POLITY | POLITY |
| 94 | `wales_under_english_crown` | Wales under English Crown | britain_ireland | OTHER | POLITY |
| 95 | `early_mogadishu` | Mogadishu emerges as Arab-Somali trading center | swahili_coast | EVENT | EVENT |
| 96 | `duchy_of_livonia` | Duchy of Livonia (Polish-Lithuanian) | baltic | POLITY | POLITY |
| 97 | `transcaspian_provisional_government` | Transcaspian Provisional Government (anti-Bolshevik · British-backed) | turkmenistan | POLITY | POLITY |
| 98 | `mirdasid_dynasty` | Mirdasid dynasty (Aleppo) | levant | POLITY | POLITY |
| 99 | `yuan_territory` | Yuan territory | mongolia | OTHER | POLITY |
| 100 | `second_spanish_republic` | Second Spanish Republic | iberia | POLITY | POLITY |

### Empty religion rows

| # | name | start | end | Sonnet | Codex |
|---|---|---|---|---|---|
| 1 | Punt (Egyptian trading land) | -2500 | -1000 | UNKNOWN | UNKNOWN |
| 2 | Gutian dynasty | -2141 | -2050 | UNKNOWN | UNKNOWN |
| 3 | Illyrian Kingdom | -400 | -168 | MIXED | NAMEABLE |
| 4 | Yuezhi | -300 | -130 | UNKNOWN | UNKNOWN |
| 5 | Mauretania Kingdom | -285 | 40 | MIXED | NAMEABLE |
| 6 | Kangju | -200 | 400 | UNKNOWN | UNKNOWN |
| 7 | Roman Empire | -27 | 395 | MIXED | MIXED |
| 8 | Alchon Huns | 380 | 565 | MIXED | MIXED |
| 9 | Nezak Huns | 475 | 560 | UNKNOWN | MIXED |
| 10 | Zunbil dynasty | 680 | 870 | MIXED | NAMEABLE |
| 11 | Transcaucasian Democratic Federative Republic | 1918 | 1918 | NONE | NONE |
| 12 | Turkestan ASSR | 1918 | 1924 | NONE | NONE |
| 13 | Soviet Union | 1922 | 1991 | NONE | NONE |
| 14 | Albanian Kingdom | 1928 | 1939 | MIXED | NONE |
| 15 | Nazi Germany (Third Reich) | 1933 | 1945 | NONE | NONE |
| 16 | Mengjiang | 1936 | 1945 | MIXED | NAMEABLE |
| 17 | British Military Administration | 1943 | 1951 | NONE | NONE |
| 18 | SFR Yugoslavia | 1945 | 1992 | NONE | NONE |
| 19 | Modern Japan (Postwar) | 1947 |  | NONE | NONE |
| 20 | Democratic People's Republic of Korea (North Korea) | 1948 |  | NONE | NONE |
| 21 | German Democratic Republic (East Germany) | 1949 | 1990 | NONE | NONE |
| 22 | Federal Republic of Germany | 1949 |  | NONE | NONE |
| 23 | Russian Federation | 1991 |  | NONE | NONE |
| 24 | Anshan Kingdom | -2400 | -550 | UNKNOWN | NAMEABLE |
| 25 | Lullubi Kingdom | -2300 | -1200 | UNKNOWN | UNKNOWN |
| 26 | Mannai Kingdom | -850 | -616 | UNKNOWN | UNKNOWN |
| 27 | Marhashi Kingdom | -2500 | -2000 | UNKNOWN | UNKNOWN |
| 28 | Azerbaijan Peoples Government | 1945 | 1946 | NONE | NONE |
| 29 | Xia Dynasty (夏) | -2070 | -1600 | UNKNOWN | NAMEABLE |
| 30 | Ba and Shu (巴·蜀) | -1200 | -316 | UNKNOWN | UNKNOWN |
| 31 | Empire of China (Yuan Shikai) (中华帝国) | 1915 | 1916 | NONE | NAMEABLE |
| 32 | Beiyang Government (北洋政府) | 1912 | 1928 | NONE | NONE |
| 33 | Nationalist Government (国民政府) | 1928 | 1949 | NONE | NONE |
| 34 | Wuhan Government (武汉政府) | 1927 | 1927 | NONE | NONE |
| 35 | Wang Jingwei Regime (汪精卫政权) | 1940 | 1945 | NONE | NONE |
| 36 | Chinese Soviet Republic (中华苏维埃) | 1931 | 1937 | NONE | NONE |
| 37 | Carthaginian Sardinia | -550 | -238 | MIXED | NAMEABLE |
| 38 | Carthaginian Western Sicily | -550 | -241 | MIXED | NAMEABLE |
| 39 | Guge Kingdom | 912 | 1630 | MIXED | NAMEABLE |
| 40 | Ladakh Kingdom (Maryul) | 930 | 1842 | MIXED | NAMEABLE |
| 41 | Ganden Phodrang | 1642 | 1959 | NAMEABLE | NAMEABLE |
| 42 | Kingdom of Sikkim | 1642 | 1975 | NAMEABLE | NAMEABLE |
| 43 | Kingdom of Bhutan | 1907 |  | NAMEABLE | NAMEABLE |
| 44 | Italian Somaliland | 1880 | 1936 | MIXED | NONE |
| 45 | Somali Republic | 1960 | 1969 | NAMEABLE | NONE |
| 46 | Kingdom of Hejaz (Hashemite) | 1916 | 1926 | NAMEABLE | NAMEABLE |
| 47 | Lebanese Republic | 1943 |  | MIXED | NONE |
| 48 | Ba'athist Syria (Syrian Arab Republic) | 1963 | 2024 | NONE | NONE |
