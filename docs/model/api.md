# API contract: data layer ↔ frontend

This is the contract between layer 3 (built JSON in `data/`) and layer 4 (`server.js` + `public/`). If the JSON shapes below hold, the frontend needs nothing else from the data layer. If a generator changes, section 3 says what it feeds and section 5 says whether the change breaks anyone.

Verified on 2026-10-31 by running `node server.js` (port 3000) against a fresh `data/` (523 polities at the time, 4107 succession edges, 54 territories, 192 dynasties, 29 governments, 72 panels). Counts below were re-measured on 2026-11-05 from the running server (481 polities, 3736 edges). Counts will drift; shapes should not.

## 1. Boundary rule

Layer 4 reads **only** layer 3, and only through the routes in section 2.

- `server.js` loads `data/index.js` once at start-up (`loadDir` / `loadTree`) and serves it from memory. It never reads `csvs/` or `derived/`.
- `public/**` reaches data only via `fetch('/api/...')` (through `cachedFetch` in `public/shared/cache.js`). D3, three.js, the Natural Earth base map and fonts are served from `public/shared/` (origins in `public/shared/vendor/ORIGIN.txt`), so no page needs a third-party host. The base map is a public-domain backdrop for `/strata/`, not Anagnosis data. No page fetches a CSV, and none uses `/data/*` or `/api/db`.
- **One exception, by design:** history panels (`panels/**/*.json`, layer 1, authored) are read directly from disk by `server.js` (`/api/panel*`). They are nested and hand-curated, so they have no built form. Treat them as an authored file with its own contract (section 2.9).
- `data/` is gitignored and rebuilt by `npm run make:all`. `server.js` crashes or serves empty arrays if it is missing (`loadDir` returns `[]` for a missing dir). `npm start` runs `make:all` first via `prestart`.

## 2. Routes

All routes are `GET`, return `application/json`, and are read-only. Errors are always `{"error": "<message>"}`. A non-API path that does not exist gets `public/404.html`; an unknown `/api/*` path gets 404 `{"error":"Not found"}`. Any other failure goes to the last handler in `server.js`, which sends a bad request (for example a malformed `%` escape) as 400 and anything else as 500, as `{"error": "<status text>"}` under `/api/` and a one-line plain-text page elsewhere; no response carries a stack trace or a file path, and the trace goes to the server log only. There is no auth, pagination, or query-string handling.

Nullability convention used below: `?` means the key can be absent (generators only write the key when the CSV cell is non-empty); `| null` means the key is present with value `null`.

### 2.1 `GET /api/polity`: lightweight list

Source: `db.polities`, projected in `server.js`. 481 rows, about 127 KB.

| field | type | notes |
|---|---|---|
| `id` | string | |
| `name` | string | |
| `start` | integer | always present in current data; BCE negative |
| `end` | integer \| null | `null` = ongoing (41 polities) |
| `ruling_ethnicity` | string \| null | id into ethnicity taxonomy; null for 0 polities today |
| `cultural_language` | string \| null | id into language taxonomy; null for 35 |
| `government` | string \| null | id into `/api/government`; null for 23 |
| `ideology` | `{religion?, government?}` \| null | null for 6 polities (no religion and no government) |
| `territories` | string[] | ids into `/api/territory`; `[]` for 6 polities |

Trimmed example:

```json
{"id":"roman_empire","name":"Roman Empire","start":-27,"end":395,
 "ruling_ethnicity":"roman","cultural_language":"latin",
 "government":"imperial_monarchy","ideology":{"government":"imperial_monarchy"},
 "territories":["anatolia","balkans","britannia","egypt","gaul","iberia","italy","levant","north_africa"]}
```

Note `government` duplicates `ideology.government`. The list **omits** `policies`, `note`, `figures` (see mismatch M1). Consumers: `public/graph.js`, `public/polity/app.js` (index), `public/territory/app.js`, `public/strata/app.js` (`id, name, start, end`), `public/shared/tree.js` (for `/ethnicity/`, `/language/`, `/religion/`), `public/history/app.js` (`id` and `name` only).

### 2.2 `GET /api/polity/:id`: full detail

Source: `data/polity/<id>.json` plus computed `successors` and `predecessors` from `succession/all.json`. 404 `{"error":"Not found"}` for an unknown id. Up to about 15 KB.

Fields of the list route, **except** that `government` is not hoisted (only `ideology.government`), plus:

| field | type | notes |
|---|---|---|
| `policies` | string[]? | from `polity.policies` split on `\|` |
| `note` | string? | free text |
| `figures` | `{id?,name?,role?,years?,significance?}[]`? | from `figure.csv`; `years` is a string like `"714/775"`, not integers |
| `successors` | edge[] | always present, may be `[]` |
| `predecessors` | edge[] | always present, may be `[]` |

`edge` (reduced succession edge): `{id, name, territorial_direction, relation, shared_territories[], same_ethnicity, same_language, same_religion}`. The other `successions` fields (`shared_territory_count`, `temporal_gap_years`) are dropped. `relation` is the computed class of section 2.4. `name` falls back to the id if the other polity is missing.

Example (trimmed): `GET /api/polity/roman_empire`

```json
{"id":"roman_empire","name":"Roman Empire","ruling_ethnicity":"roman","cultural_language":"latin",
 "ideology":{"government":"imperial_monarchy"},"territories":["anatolia","…"],
 "start":-27,"end":395,"policies":["pax_romana","edict_of_milan","edict_of_thessalonica"],
 "successors":[{"id":"western_roman_empire","name":"Western Roman Empire","territorial_direction":"contraction",
   "relation":"continuation","shared_territories":["balkans","gaul","iberia","italy","north_africa"],
   "same_ethnicity":true,"same_language":true,"same_religion":false}],
 "predecessors":[{"id":"roman_republic","name":"Roman Republic","territorial_direction":"expansion","relation":"continuation","…":"…"}]}
```

Consumer: `public/polity/app.js` (`/polity/?id=<id>`), which shows the edges in a section labelled computed evidence, ordered by `relation` from most to least succession-like (`continuation`, `replacement`, `revival`, `coexisted`, `later_occupant`, `kin`; not the test order in section 2.4) and then by the number of `shared_territories`, and words each edge's `relation` as a computed class.

### 2.3 `GET /api/polity/colors`

`{ "<polity_id>": "<ruling_ethnicity id>" | null, … }`, one key per polity. About 14 KB. **No page reads it since 2026-11-02**: history cells no longer carry ethnicity colours. The route stays served. Route order matters: it is registered before `/api/polity/:id`, so a polity with id `colors` would be shadowed.

### 2.4 `GET /api/succession`

Flat array of directed edges (3736, about 1 MB, the biggest payload). Source: `data/succession/all.json`.

| field | type | notes |
|---|---|---|
| `from`, `to` | string | polity ids |
| `territorial_direction` | `"same"\|"expansion"\|"contraction"\|"displacement"\|"unknown"` | counts: 1111 / 737 / 865 / 1019 / 4. Generator defaults empty to `"unknown"` |
| `relation` | `"kin"\|"coexisted"\|"continuation"\|"replacement"\|"revival"\|"later_occupant"` | computed class, decided 2026-12-03 (`graph.md`), tested in this order: no shared territory is `kin`; the heir existed more than 10 years before the source ended is `coexisted`; otherwise same land with a gap of at most 50 years is `continuation` (same ruling ethnicity) or `replacement` (different), and a longer gap is `revival` (same) or `later_occupant` (different). Replaced `strength` and `related_ethnicity`. A candidate class, never decided succession |
| `shared_territories` | string[] | territory ids |
| `shared_territory_count` | integer | |
| `same_ethnicity`, `same_language`, `same_religion` | boolean | |
| `temporal_gap_years` | integer | |

```json
{"from":"umayyad_caliphate","to":"abbasid_caliphate","territorial_direction":"contraction","relation":"continuation",
 "shared_territories":["arabia","egypt","iran_plateau","khorasan","levant","mesopotamia","north_africa","transoxiana"],
 "shared_territory_count":8,"same_ethnicity":true,"same_language":true,"same_religion":false,"temporal_gap_years":0}
```

Consumers: `public/graph.js`, `public/territory/app.js` and `public/strata/app.js` (`from`, `to` only), all only when the reader asks for computed evidence. **No A/B/C/D type is served** (section 6).

### 2.4a Claims: decided succession

Source: `data/inheritance/` through `db.inheritanceClaims` and `db.inheritanceTermini`. These routes, and the `kind: "claim"` edges of `/api/graph.json` (section 2.4b), are the only ones that state succession. `/api/succession` and the `successors` and `predecessors` of `/api/polity/:id` are computed candidates, despite their names (`graph.md`), and a page must label them as computed.

- `GET /api/claim`: every claim, 14 today, all with a polity source (measured 2026-12-26 on the running server). Fields are those of `inheritance.md` as built by `inheritance.js`, plus `heir_name` and `source_name`, and `observer_name` on each `recognition` entry. A name falls back to the id.

  | field | type | notes |
  |---|---|---|
  | `id`, `heir_polity_id`, `source_id` | string | |
  | `source_type` | string | `polity` \| `ethnicity` \| `religion` \| `civilization` \| `stateless_people` |
  | `source_temporal_status` | string | computed for a polity source: `prior` \| `ongoing`; authored `ongoing` \| `abstract` otherwise |
  | `transfer_year` | integer | the year the inheritance passed or was first declared |
  | `topology`, `mechanism` | string | |
  | `transfer_mode` | `"handover"\|"seizure"\|"assertion"` | how it passed, not a verdict on legitimacy |
  | `exclusivity` | `"exclusive"\|"shared"` | |
  | `temporal_gap_years` | integer \| null | computed; an integer for a polity source, `null` otherwise |
  | `provenance`, `note` | string | |
  | `contested_with` | string[] | computed; ids of claims in contest with this one, may be `[]` |
  | `contested_with_source` | boolean | computed; the claim contests its own still-ongoing source |
  | `axes[]` | `{axis, stance, strength, title_key\|null, note}` | `title_key` only on `title` and `political_legitimacy` rows |
  | `recognition[]` | `{observer_id, observer_type, degree, year\|null, note, observer_name}` | |

  Consumers (read 2026-12-26):
  - `public/graph.js` draws each claim as an edge coloured by `transfer_mode` and, when one is opened, lists it in `claimPanel` as key: value lines: `source_name`, `heir_name`, `transfer_year` ("not recorded" when absent), `transfer_mode`, `topology`, `mechanism`, `exclusivity`, `temporal_gap_years` (only when above 0), `source_temporal_status` (only when `ongoing`), each `axes[]` `axis` and `stance`, the contest (`contested_with` named through each rival's `heir_name`, and `contested_with_source`, both set in pencil because they are computed), `recognition[]` (`degree`, `observer_name`; "none recorded" when empty), `provenance` and `note`.
  - `public/home.js` (the home page's succession thumbnail) reads `heir_polity_id`, `source_id`, `source_type` and `transfer_mode`, and counts the list.
  - `public/polity/app.js` (index) marks and filters polities that are a claim's heir or polity source; (entry) reads the list only to name contest rivals.
  - `public/strata/app.js` draws each claim as an arc glowing in its `transfer_mode` colour at its `transfer_year`, or at the heir's first year when there is none, which the hover line, the year label beside the open arc and the panel all call a stand-in. Clicking an arc, or its line in the side list (ordered by `transfer_year`, then `id`), opens a panel of key: value lines: from, to, year, mode, `topology`, `mechanism`, `exclusivity`, `temporal_gap_years`, each `axes[]` row (`axis`, `stance`, `strength`; a row with a `note` is a button that opens the note in full), the contest in pencil, `recognition[]` ("none recorded" when empty) and `provenance`. A claim with no drawable end is listed under "Not drawn" and opens the same panel with "on the map: not drawn". For each arc end that sits on a lifespan-only block, a pencil line "stand-in place: <polity> on <territory>, lifespan only" says the data does not place the polity there at that year (TODO #99).

  No page reads `title_key` or `recognition[].year` yet.
- `GET /api/polity/:id/claims`: `{as_heir: claim[], as_source: claim[], termini: {polity_id, axis, year, note}[]}`. All three arrays may be empty, which means not curated. 404 `{"error":"Not found"}` for an unknown id. Consumer: `public/polity/app.js`, which shows each claim's `topology`, `mechanism`, `transfer_mode`, `transfer_year`, `exclusivity`, `source_temporal_status`, `temporal_gap_years`, `axes[]`, the contest and `recognition[]`.

### 2.4b `GET /api/graph.json`: graph export for Gephi Lite

Added 2026-12-26 (TODO #120). A read-only export of claims and candidates in [graphology's serialization format](https://graphology.github.io/serialization.html), so a reader can open the graph in [Gephi Lite](https://lite.gephi.org). Built once at start-up in `server.js` from `db.polities`, `db.inheritanceClaims` and `db.successions`; adds no data. About 770 KB (496 nodes, 14 claim edges, 3808 candidate edges, measured 2026-12-26 after `color` and `weight` were added).

- `attributes`: `{name, kinds, claims_not_drawn}`. `kinds` says in words what the two edge kinds mean; `claims_not_drawn` lists the ids of claims whose source is not a polity (or whose ends are not polities), which have no node to attach to. Empty today.
- `options`: `{type: "mixed", multi: true, allowSelfLoops: false}`, so `graphology.Graph.from(data)` builds the right graph.
- `nodes[]`: `{key: <polity id>, attributes: {label, start, end}}`, every polity; `end` is `null` when ongoing. No positions: the viewer lays the graph out.
- `edges[]`, two kinds, told apart by `attributes.kind`:
  - `kind: "claim"`: decided succession. `key` is `claim:<claim id>`; directed, `source` = the claim's `source_id`, `target` = `heir_polity_id`; attributes `transfer_year` (integer \| null), `transfer_mode` (section 2.4a vocabulary \| null), `color` (the mode's colour from `MODE` in `public/shared/succession-kit.js`, which `server.js` requires, so there is one home; `#2b2118` ink if the mode is not recorded) and `weight` 4.
  - `kind: "candidate"`: computed by a script, never decided (`graph.md`). `undirected: true`, one edge per polity pair (`key` is `candidate:<a>|<b>`, ids sorted), because a candidate's `from`/`to` is ordering, not flow; the 31 pairs that `/api/succession` holds in both directions become one edge. Attributes `color` `#9a9a9a` (grey) and `weight` 1.

`color` and `weight` are there for Gephi Lite (added 2026-12-26): on import it colours edges by a field named `color` whose values are all colours, and sizes them by a numeric field named `weight` (gephi-lite 1.1.2 source, `core/appearance/utils.ts` and `core/graph/fieldModel.ts`), so a candidate opens thin and grey and never looks like a claim. Not yet checked in a browser.

Headers: `Access-Control-Allow-Origin: https://lite.gephi.org` on this route only; no other route sends a CORS header.

Link: `gephiLiteUrl()` in `public/shared/site.js` gives `https://lite.gephi.org/v1.1.2/?file=<encoded absolute URL of this route>`. Gephi Lite fetches the file from the reader's browser, and the server binds `127.0.0.1` (`presentation.md` rule 3), so **the link works only for a visitor on the same machine** as the server. A public deployment would need the export at a public URL. Opening it in Gephi Lite was not tried in a browser (2026-12-26); the JSON was checked by loading it with the vendored graphology 0.26.0 (`Graph.from`: mixed, multi, 496 nodes, 3822 edges, every claim directed, every candidate undirected).

Consumers: none yet; a view that adds the link names itself here.

### 2.5 Territory

- `GET /api/territory`: array of all 56 territories (measured 2026-11-10) (about 55 KB). Consumer: `public/territory/app.js`, which draws bars from `polities[]`, so a bar shows the period held on that territory and not the polity's whole life. Adjoining periods of one polity are drawn as one bar. The page also takes `?year=<integer>` (BCE negative), a client-side year cursor: it lists the bars whose period includes that year, both ends inclusive, and keeps solid (period differs from the lifespan) apart from hollow (period equals the lifespan). No route reads the year.
  `public/strata/app.js` reads `id`, `lat`, `lon` and `polities[]` to stand each territory on a map with its holdings stacked above it.
- `GET /api/territory/:id`: one object; 404 `{"error":"Not found"}`. No frontend page calls it.

```json
{"id":"egypt","name":"egypt","lat":27,"lon":31,"polity_count":22,
 "polities":[{"polity_id":"old_kingdom_egypt","start_year":-2686,"end_year":-2181},
             {"polity_id":"new_kingdom_egypt","start_year":-1550,"end_year":-1070}]}
```

`lat` and `lon` (added 2026-11-22) are numbers in decimal degrees or null; a display anchor for the zone, not a border; an addition, not a breaking change. All 56 have both today.

`polities[].end_year` is **absent** (not null) when the CSV is empty. `name` is currently the lowercase id (`territory.csv` has `name == id`), so it is not display-quality. The list is sorted by `start_year`. `polity_count` counts distinct `polity_id`s.

### 2.6 `GET /api/taxonomy/:type`, with `type` in `ethnicity | language | religion`

Flat array of nodes (`parent` is the id of the parent node or `null` for roots; the tree is reconstructed client-side). Unknown type gives 404 `{"error":"Unknown taxonomy type"}`. Sizes: 276 / 695 / 262 nodes.

Branch node (has children): `{id, name, parent, description|null, founded|null}`. `status`, and religion's `founder` and `founded_region`, were removed from the build on 2026-12-03; no node had a value.
Leaf node: the same, plus a block of placeholder fields that the generators hard-code to `null`/`[]` (ethnicity: `historical_depth, languages, origin_territory, ancestry, social_structure, population, major_regions`; language: `iso6393, glottocode, macro_area, coordinates, scripts, speaker_count`; religion: `scriptures, theology, adherent_count, major_regions, sub_sects`). **Leaf and branch shapes differ**, and the placeholder fields carry no data. Do not read them. `population.date` / `speaker_count.date` / `adherent_count.date` are the build year, not a data date. `founded` is text, not a year, and is empty on every node of all three taxonomies today; the page formats it as a year only when it is a whole number. Names, roots included, arrive in display case; `public/shared/tree.js` title-cases a name only if it has no lowercase letter, and none does today.

```json
{"id":"christianity","name":"Christianity","parent":"abrahamic_religions","description":null,"founded":null}
```

Consumers: `public/shared/tree.js`, configured by `public/ethnicity|language|religion/app.js` (the matching type), and `public/polity/app.js` (display names).

### 2.7 Government

- `GET /api/government`: array of 29 `{id, name, finer_type|null, weber_legitimacy|null, description|null, polity_count}`.
- `GET /api/government/:id`: same plus `polities: [{id, name, start, end}]`; 404 `{"error":"Not found"}`.

Consumer: `public/polity/app.js` reads `id` and `name` of the list for display names. Nothing calls the single route.

### 2.8 Dynasty and figure

- `GET /api/dynasty`: array of `{id, name, ethnicity|null, origin_region|null, polity_count}` (192; 7 have `polity_count` 0).
- `GET /api/dynasty/:id`: `{id, name, ethnicity?, origin_region?, note?, polities?: [{polity_id, start, end, name}]}`, where `polities` is absent when there are no links. `start` and `end` are integer \| null; `name` is added by the server, falling back to the id. 404 `{"error":"Not found"}`.
- `GET /api/figure`: flat array of every polity's figures, `{id?, name?, role?, years?, significance?, polity_id, polity_name}`. Derived from polity JSON, so it has no file of its own.

No frontend page calls any of these.

### 2.9 History panels (authored, not built)

- `GET /api/panel`: `[{id:"<region>/<name>", title, region}]`, 72 entries. Consumer: `public/history/app.js`, which builds its picker from this list, so a new panel file appears with no page change.
- `GET /api/panel/:region/:id`: the raw panel JSON (`{id, title, columns:[{id,name,slots,type?}], rows…}`) via `res.sendFile`; 404 `{"error":"Panel not found"}`. The client calls it as `/api/panel/${region}/${name}` and keeps the choice in the URL as `/history/?panel=<region>/<name>`.
- Cells reference polities by `polity: "<polity_id>"`. 4191 such references exist; 2077 point at ids not in `data/polity/` (1697 unique). The client checks each id against `/api/polity`: a known id gets a link and the tint for linked cells, and an unknown one reads as plain text with no link. This is not an error, but it is where retired or never-created ids surface (section 6).
- A cell may instead hold `ethnicity: "<ethnicity_id>"`, an FK to `ethnicity.csv`, for a people that is not a polity. 57 cells do. An entry has at most one of `polity` and `ethnicity`, and `scripts/validate.js` fails on an unresolved `ethnicity` or on both keys. The client ignores this key today, so these cells render as plain text like a label (`non_polity.md`). A `note` shows on every cell form.
- A cell with only `label` is the intended form for any other non-polity: a culture, collective, event or period. 767 entries are label-only.

Panels are the layer-1 file shape, so a change to the panel JSON schema is a data-owner change that the history page must follow.

### 2.10 Other

- `GET /api/db`: the whole in-memory DB (about 1.6 MB), including the unused empty `provinces: []`. Marked "will deprecate" in `server.js`. No page uses it. Treat as unsupported.
- `GET /data/*`: not served. `server.js` no longer mounts `data/` statically, so `/data/index.js` and the built JSON return 404. No page used it.
- `GET /` and the static pages: `/` → `public/index.html` (home and how to read the data), `/graph.html` + `graph.js` (the one graph), `/polity/?id=`, `/territory/?id=` (and `&year=`), `/strata/` (and `?view=map|timeline`, `&year=`, `&polity=`, `&range=full`, all client-side), `/ethnicity/`, `/language/`, `/religion/`, `/history/`.

### 2.11 PNG export (client, no route)

`public/shared/sigma-export.js` (global `SigmaExport`, load after `sigma.min.js`) saves what a sigma page shows as a PNG. It reads no route and adds no data.

`SigmaExport.downloadPng(renderer, { fileName, layers, background, key, credit, maps, pixelRatio })`:

- `layers`: Elements or selectors for the `<canvas>` and `<svg>` laid over the graph. They are stacked by z-index, then document order, with the sigma container, each at its on-screen place; the image covers the union of their boxes. An SVG is copied with its computed fill, stroke, font and opacity inlined, its own CSS background and border painted under it, and the `@font-face` files of the families its text uses embedded (fetched from `/shared/fonts/`), so names keep Alegreya Sans. A selector that matches nothing, or a hidden element, is skipped. HTML (the legend, panel, buttons) is never in the image.
- `background`: `'stage'` paints the container's nearest `.stage` ancestor: its colour, then its `radial-gradient` layers, computed from the CSS (within one colour step of the screen, measured 2026-12-26). Linear gradients and images are not painted. Or a CSS colour, `'transparent'`, or an Element. Default: the container's colour.
- `key`: what the image's marks mean, since the HTML legend is not in it. Any number of items, one per glyph kind the page shows (`../frontend/views/README.md`, text budget; no cap since 2026-12-26), `{ label, color, kind, size?, glow?, opacity? }`; `kind` is `line`, `dashed`, `dot`, `dim` (a dot at `opacity`, default 0.22, the trees' dimmed nodes), `ring` (dashed, as the pages draw it) or `arrow`; `size` is a dot's radius (at most 7) or a line's width; each label is cut to 3 words. `glow: true` on a dot is a soft radial fade with no core, the colour as given at the centre and transparent about 10 px out; it matches `.legend i.glow` in `tree.css` only when the caller passes the colour at alpha .45, as `tree.js` does (`rgba(143,211,255,.45)`), since the fade adds no alpha of its own; on a line or arrow, and `glow: 'shadow'` on any kind, it is a 6 px shadow, as the graph and polity legends' `box-shadow`. `SigmaExport.keyFrom(triples)` turns the `[colour, legend class, word]` triples that the graph and polity pages give their HTML legend into items, with `glow: 'shadow'`.
- A pinned name: when a name is pinned, the page dims the rest, so the view adds a `pinned` and a `dimmed` item to the key; on the trees, `{ label: 'pinned', color: '#ffffff', kind: 'dot' }` and `{ label: 'dimmed', color: '#8fd3ff', kind: 'dim' }`, in place of `more polities` (5 items unpinned, 6 pinned). On `/territory/` a pinned star or a picked link adds `{ label: 'pinned' or 'link ends', color: '#ffffff', kind: 'dot' }` and `{ label: 'dimmed', color: '#8fd3ff', kind: 'dim', opacity: 0.18 }` to its 3 items.
- `credit`: one line, default `Anagnosis · data CC BY-SA 4.0`. When `key` or `credit` is given, the key and the credit are drawn in a strip of the page colour below the stage, in the page's sans font: the image grows taller by the strip, and nothing in the stage is covered. The key wraps to as many rows as its items need, and the strip, and so the image, grows by one row each; a key of 6 or fewer items lays out as it did under the old cap of 6.
- `maps`: MapLibre maps whose canvas is in the image, the `map` that `bindMaplibreLayer` from `@sigma/layer-maplibre` returns. The layer puts the map canvas inside the sigma container, so it is copied with sigma's canvases, but its WebGL buffer is cleared after each frame and comes out blank; with `maps` the export calls `map.redraw()`, which draws synchronously, and copies it in the same task. The page needs no `preserveDrawingBuffer`. Checked headless 2026-12-26 on `/territory/` at 1440 (DPR 1) and 390 (DPR 2): the land is in the image with `maps` and missing without it, matching the screen; no request off the server.
- `pixelRatio`: device pixels per CSS pixel in the image; default `devicePixelRatio`.
- Layers match the stars: sigma resizes its stage to its container on every render, and a page redraws its overlays a frame later. When the container changed size without a window resize (on `/graph.html` at 390 wide the stage was 583 px tall in a 554 px container), the export's own render moved the stars after the overlays were copied, so names sat about 15 CSS px under their stars at any ratio. With layers, `compose` now renders first, waits two frames (or 100 ms each where frames do not run), then copies; the image matches the screen as it stands after the click, but only while the camera stays still. Each SVG layer is cloned before its font files are fetched and its image decodes, and sigma renders for the copy only after that, so a camera that moves during the export (a Fit animation, a pan) puts names off their stars (TODO #139). Cloning later does not close this: the final render and the copy must share one task, since the WebGL buffer is cleared after each frame, and the SVG image cannot load inside that task. A possible fix, not made: in that task, set the camera to its state when the layers were cloned, render and copy, then restore it. Checked headless 2026-12-26 on `/graph.html`, `/polity/` (index and entry), `/religion/?id=islam` and `/territory/` at 390 and 1440 wide, ratios 1, 1.5 and 2, against a screenshot. `toCanvas` cannot wait.
- The old call `downloadPng(renderer, { fileName })` copies sigma's canvases in device pixels with no transform, onto a flat colour, with no strip, as the first version of the file did. Its bytes equal that version's (`git show 5b821df:public/shared/sigma-export.js`) at ratios 1, 1.25, 1.5 and 2, on frames 775, 601 and 333 CSS pixels tall, so 1162.5 device pixels at 1.5 (checked headless 2026-12-26 on `/religion/` and `/graph.html`). Every call copies canvases this way; only the painted background, borders and key are drawn in CSS pixels. `compose(renderer, options)` resolves to the canvas; `toCanvas` is synchronous and refuses SVG layers.

The call each view makes, read from the code on 2026-12-26. The key and the page's HTML legend come from the same items: the trees and `/territory/` recompute them from one function at click time, and the graph and polity pages read the triples the legend was last drawn from:

| View | Call |
|---|---|
| taxonomy-tree (`shared/tree.js`) | `{ fileName: config.type, layers: ['#glow', '#overlay'], background: 'stage', key: legendRows().map(r => r[2]) }`. `legendRows()` gives `no polity` (`#56647e` dot, size 2), `polities here` (`#8fd3ff` dot), `more polities` (`#8fd3ff` dot, size 7), `here + <subName>` (`rgba(143,211,255,.45)` dot, size 7, `glow: true`) and `part of` (`#33445f` line, size 2): 5 items; with a name pinned, `pinned` and `dimmed` replace `more polities`: 6 |
| succession-graph (`graph.js`) | `{ fileName: 'succession-graph', layers: ['#grid', '#overlay', '#axis'], background: 'stage', key: SigmaExport.keyFrom(legendItems) }`, `legendItems` being the triples `header()` last drew the legend from. The header is not in the image, so the ink items read `claim handed over`, `claim by force` and `claim declared` (`CLAIM_WORD`) |
| polity (`polity/app.js`) | `` { fileName: `polity-${polityId || 'all'}`, layers: ['#grid', '#overlay', '#axis'], background: 'stage', key: SigmaExport.keyFrom(keyTriples) } ``: `polity-<id>.png` on an entry, `polity-all.png` on the index; `keyTriples` is what `legend()` last drew |
| territory index (`territory/app.js`, sigma 4.1) | `const { map } = bindMaplibreLayer(renderer, { mapOptions: { style: '/shared/land-style.json', attributionControl: false, renderWorldCopies: false } })`, then `{ fileName: 'territories', layers: ['#overlay'], maps: [map], background: 'stage', key: keyItems().map(({ cls, ...k }) => k) }`. `keyItems()` gives `territory` (`#8fd3ff` dot), `more holders` (`#8fd3ff` dot, size 7) and `shared holder` (`#5c86a3` line, size 2), plus `pinned` or `link ends` and `dimmed` (opacity 0.18) while a star is pinned or a link is picked. MapLibre draws the land |

Consumers: `public/graph.js`, `public/polity/app.js`, `public/territory/app.js`, `public/shared/tree.js` (for `/religion/`, `/language/`, `/ethnicity/`).

### 2.12 Row order (client, no route)

`public/shared/row-order.js` (global `RowOrder`, load after `/shared/vendor/dagre.min.js`) chooses rows with fewer crossings for a page whose x is the year (TODO #122). It reads no route and adds no data; a row is layout and says nothing about a polity.

- `RowOrder.layout(nodes, edges, { bucket })` → `Map` id → y. `nodes` are `{ id, x }` with x the year the page draws; `edges` are `{ source, target, weight? }`. Each distinct x is one layer, or each `bucket` years from the earliest x. dagre keeps every node in its layer (`ranker: 'none'`) and only orders and places the rows. y is in row units, 0 at the top, nodes in one layer at least 1 apart, and may be fractional. Edge direction does not matter, and an edge inside one layer does not count.
- `RowOrder.crossings(edges, pos)` → the number of edge pairs whose straight segments cross away from a shared end, `pos` being a `Map` id → `{ x, y }`. It is O(E²), for comparing orders.
- Measured 2026-12-26 in headless Chromium on the running server, x = `start` from `/api/polity`: the 14 polity-to-polity claims of `/api/claim` (18 polities) go from 10 crossings to 0, in 4 ms. All 3839 `/api/succession` candidates (493 polities) go from 530583 to 131918 but take 21 s with a layer per year, 4.3 s with `bucket: 25` (134081) and 1.1 s with `bucket: 100` (161429), so a view lays out the claims and the candidates it draws, not all of them. The before counts number each polity's row by its place in the whole `/api/polity` list sorted by `start`, then `id` with `localeCompare`, so rows have gaps where a polity has no edge; numbering only the polities in the set, in the same order, gives other counts.

Consumers: none yet; `/graph.html` is to adopt it (TODO #122, view-builder).

## 3. Built files: generator and CSV provenance

All generators are `code/makejson/*.js`, run by `npm run make:all` in the order: taxonomies, territories, polities, `code/generate-successions.js` (writes `derived/`), successions, dynasties, governments. CSV reading goes through `code/lib/csv.js`. Each generator **deletes** its output dir/files first.

| Built file | Generator | Feeds from | Renames and computed fields |
|---|---|---|---|
| `data/polity/<id>.json` | `polities.js` | `polity.csv`, `polity_territory.csv`, `figure.csv` | `id_ruling_ethnicity`→`ruling_ethnicity`; `id_ruling_language`→`cultural_language`; `id_ruling_religion`→`ideology.religion`; `government`→`ideology.government`; `start_year`→`start`; `end_year`→`end` (empty→`null`); `policies` split on `\|`; `note` verbatim. `territories` is **computed** from `polity_territory` (de-duplicated, ordered by first `start_year`). `figures` is **computed** by joining `figure.csv` on `polity_id` (`figure_id`→`id`). Empty cells omit the key. |
| `data/succession/all.json` | `successions.js` | `derived/polity_succession.csv` (written by `code/generate-successions.js` from the polity and territory CSVs) | `from_polity_id`→`from`; `to_polity_id`→`to`; `from_name`/`to_name` dropped; `shared_territories` split on `\|`; `same_*` become booleans; `relation` copied as text. |
| `data/territory/<id>.json` | `territories.js` | `territory.csv`, `polity_territory.csv` | `polity_count` and `polities[]` **computed** from the junction. `end_year` omitted if empty. |
| `data/inheritance/{claims,terminus}.json` | `inheritance.js` | `inheritance_*.csv`, `axis_terminus.csv`, `polity.csv` (heir and source years) | Axes and recognition nested under each claim. **Computed:** `source_temporal_status` and `temporal_gap_years` for a polity source (from the source's `end_year` against `transfer_year`), `contested_with` and `contested_with_source` (`inheritance.md`, Contests). |
| `data/dynasty/<id>.json` | `dynasties.js` | `dynasty.csv`, `polity_dynasty.csv` | `polities[]` from the junction (`start_year`→`start`, `end_year`→`end`), sorted by start. |
| `data/government/<id>.json` | `governments.js` | `government.csv`, `polity.csv` | `polity_count` **computed** by counting `polity.government`. Empty strings become `null`. |
| `data/{ethnicity,language,religion}/…` (tree) | `ethnicities.js`, `languages.js`, `religions.js` via `_taxonomy_from_csv.js` | `ethnicity.csv`, `language.csv`, `religion.csv` (`id,name,parent_id,description,founded`) | `parent_id`→`parent`, re-derived from the directory path by `loadTree`. Branch = `<id>/index.json`, leaf = `<id>.json`. |

Joined in `server.js`, not in `data/`: claim `heir_name`, `source_name` and `observer_name`, polity `successors`/`predecessors`, dynasty `polities[].name`, government `polities`, `/api/figure`, `/api/polity/colors`.

**Not served at all:** the whole provenance layer (`source.csv`, `fact_source.csv`), the `city*` CSVs, `polity.csv` columns none of the generators read, `figure.csv` as its own entity, and the `derived/` panel and entity files. If the frontend wants citations or cities, that needs a new generator and route (breaking-rule 5.2 does not apply to purely additive changes).

## 4. Served but unused, and expected but missing

### Served, never read by any page

- Whole routes: `/api/government/:id`, `/api/dynasty*`, `/api/figure`, `/api/territory/:id`, `/api/polity/colors`, `/api/db`, `/api/graph.json` (an export for Gephi Lite, section 2.4b; no page links it yet).
- Succession fields on `/api/succession`: `territorial_direction`, `relation` (the polity page reads it from `/api/polity/:id` only), `shared_territories`, `shared_territory_count`, `temporal_gap_years`.
- Polity: `ideology` + `government` duplication in the list.
- Taxonomy leaf placeholders (section 2.6).

### Real mismatches (found by reading the code and running it)

- **M1. Fixed 2026-11-02.** The `/` detail panel that read fields absent from the list route is gone. The polity entry shows `figures`, `policies` and `note` from `/api/polity/:id`.
- **M2. Fixed 2026-11-02.** The graph no longer reads territories.
- **M3. Territory `name` equals the id** (`"egypt"`), so no page shows it. Every label comes from the id through `placeName` in `public/shared/site.js`.
- **M4. Fixed 2026-11-02.** `public/history/app.js` loads its panel list from `/api/panel`, so all 72 panels are reachable, including the six the old hard-coded list missed: `central_africa/congo`, `east_africa/swahili_coast`, `latin_america/peru`, `oceania/oceania`, `southeast_asia/philippines`, `southern_africa/southern_africa`.
- **M5. Path traversal in `/api/panel/:region/:id`. Fixed 2026-11-01.** An encoded `..` or `/` in a route parameter could read any non-dot `.json` the process could reach, and the server listened on all interfaces. The route now requires the resolved path to stay inside `panels/`, and the server binds to `127.0.0.1`. The `/data/*` static mount, which exposed all of `data/` including `index.js`, was removed 2026-11-05.
- **M6. `/api/polity/colors` is not a function of colours, and nothing reads it.** It returns ethnicity ids. The history page's `ETH_CLASS` table that used them was removed on 2026-11-02, because hashed or tabled colours implied shared identity. The route stays served until someone decides to remove it (section 5).
- **M7. Fixed 2026-12-26.** Unknown ids and unknown `/api/...` paths both give JSON 404s (section 2). The non-API 404 page also failed in a checkout under a dot folder (an agent worktree) and Express then sent its stack trace with home paths; it is now served with `root`, as the panel route is, and a last error handler keeps stacks off the wire. Pages handle `!res.ok` through `cachedFetch` (`throw new Error("404 Not Found")`) and `renderLoadError` in `public/shared/site.js`. `/polity/` turns a 404 into a not-found page; `/territory/` and `/history/` do the same by checking the id against their list route.

## 5. What is breaking

**Breaking** (a frontend page stops working or silently shows wrong data):

1. Removing or renaming any field or route listed in section 2 that a page reads: `polity.{id,name,start,end,ruling_ethnicity,cultural_language,ideology.religion,ideology.government,territories,policies,note,figures}`; succession `{from,to,same_ethnicity,same_language,same_religion}`; `/api/polity/:id` `successors[]`/`predecessors[]` (`id,name,territorial_direction,relation,shared_territories`, and the `same_*` flags); claim fields in 2.4a; taxonomy `{id,name,parent,description,founded}`; government `{id,name}`; territory `{id,lat,lon,polities[].{polity_id,start_year,end_year}}`.
2. Changing a type: integer years to strings, boolean `same_*` to strings, `end: null` to `0`, `territories` from array to string, `parent` from id to object.
3. Changing the **vocabulary** of `territorial_direction` (the five values `same|expansion|contraction|displacement|unknown`). The polity page words the five values, and a sixth falls back to the `unknown` wording. The territory page no longer colours or words them. Likewise for `relation` (six values, section 2.4): the polity page sorts on their order, and an unknown value sorts last. Likewise for `transfer_mode` (three values): `public/shared/site.js` words them, and an unknown value is shown humanized.

**Done (2026-12-06):** claim `legitimacy_mode` was renamed `transfer_mode`, and its vocabulary `organic|claimed|fictive` was replaced by `handover|seizure|assertion` (`inheritance.md`, decided 2026-11-21). Under rule (b) below, `legitimacy_mode` was emitted for one commit (624bdd1) as an alias equal to `transfer_mode`, while the pages moved to `transfer_mode`; the alias was dropped on 2026-12-06, one commit after the rename. No page reads `legitimacy_mode`.
4. Changing id semantics (renaming or retiring a polity, territory, ethnicity, language or religion id). Ids are cross-references across responses and into `panels/`. CLAUDE.md already says ids are never reused. Retiring one also breaks every panel `polity:` reference to it.
5. Changing the taxonomy tree encoding (the `parent` convention), or making ids non-unique.
6. Changing the meaning of `null` vs absent for a field that pages test with `=== undefined` or `in`. Pages treat `null` and absent alike, and `?` fields (`policies`, `note`, `figures`, `end_year`) are currently read with `|| []`/truthiness.

**Not breaking:** adding a field, adding a route, adding a new enum value that no page switches on, adding polities, edges, territories or taxonomy nodes, reordering arrays (no page relies on order except that territory `polities` and polity `territories` are sorted by start, which the territory page re-sorts anyway).

**Rule for a breaking change:** (a) say so in the commit message and update this file in the same commit; (b) ship the new field **alongside** the old one for at least one commit (add, migrate the page, then remove); (c) the frontend change and the generator change land together or the old field stays; (d) run the server and open the affected pages (`/`, `/graph.html`, `/polity/?id=roman_empire`, `/territory/`, `/strata/`, `/ethnicity/`, `/language/`, `/religion/`, `/history/`) since no test covers the frontend.

## 6. Current state and open questions

- **Succession type.** The A/B/C/D classification is retired (`graph.md`). **No JSON edge carries it**: `derived/polity_succession.csv` has no such column, `successions.js` copies none, and no `public/` file reads `.type` on an edge. The only classification that reaches the frontend is `territorial_direction` (5 values).
- **What `public/graph.js` uses.** From `/api/polity`: `id, name, start, end`. From `/api/claim`: `id, heir_polity_id, source_id, source_type, heir_name, source_name`, plus the fields `claimPanel` in `public/graph.js` reads when a claim is opened (section 2.4a). From `/api/succession`, only when the reader asks for computed evidence: `from, to`.
- **Hardcoded polity ids in `public/`.** None found: no polity id string appears in any `public/**/*.js` or `.html` (checked for polity-id literals and for the merged and retired ids, including `kidarites` and `alchon_huns`, which exist as polities today, and `kidarite_kingdom`, which is retired). Hard-coded vocabularies that do exist: one default panel id and a few panel group names in `public/history/app.js`. A renamed panel loses only its group name, or the default if it was the default.
- **Retired polity ids in panels.** Panel cells still reference polity ids that are not in `data/polity/` (2077 of 4191 refs; most were never polities, since panels are sparse by design, but retired and merged ids would also land here). Several panels mention `kidarites` or `alchon` (`central_asia/*`, `south_asia/*`, `persia_central_asia/iran`); those currently resolve. Settled: label-only is the intended form for a non-polity cell (section 2.9), and an unresolved `polity` stays a warning until the remaining ids are triaged.
- **Met (2026-12-06): a claim's transfer year.** Raised 2026-11-22 from `/strata/`. Claims now carry `transfer_year` (an integer, required by `inheritance.md`), and `/strata/` draws each arc at it. The heir's `start` remains only as a fallback for a claim without one, which the slip then calls a stand-in.
- **Open (2026-12-06, `/strata/`):** the year slider never dims a claim, a default set while arcs stood at a stand-in year. With a real `transfer_year`, should a claim dim when the slider year is before it? A presentation decision for the owner; no route change needed.
- **Open:** whether unused routes (`dynasty`, `government`, `figure`, `db`) are kept as public contract or removed; whether territory `name` should become a display name.

## 7. PROPOSED (not implemented): JSON shape check in the build

A small, dependency-free check, `scripts/check-json.js`, appended to `make:all` (or run from `npm test` after the build), would turn section 2 into an executable guard:

- For each of `data/polity/*.json`, `data/succession/all.json`, `data/territory/*.json`, `data/dynasty/*.json`, `data/government/*.json` and the three taxonomy trees, assert required keys and types: for example polity `{id:string, name:string, start:integer, end:integer|null, territories?:string[]}`; succession `{from,to:string, territorial_direction ∈ {same,expansion,contraction,displacement,unknown}, same_*:boolean}`.
- Cross-reference checks: every `from`/`to` is a polity id; every `territories[]` entry is a territory id; every `ruling_ethnicity`, `cultural_language`, `ideology.religion`, `ideology.government` resolves to a node in the matching taxonomy or government table; every taxonomy `parent` exists.
- Optional warning (not failure): panel `polity:` ids missing from `data/polity/`.
- Exit non-zero on any failure, with the file and field named, so a generator change that breaks section 5 fails the build rather than a page.

A hand-rolled check keeps the "no new dependency" stance (the only runtime dependency today is `express`); a JSON Schema validator such as `ajv` would also work if a dependency is acceptable. Neither exists yet.

## 8. How to validate

`npm test` proves the build, not this contract; section 7 is PROPOSED. After a route change, request the route on the running server and compare it with section 2.
