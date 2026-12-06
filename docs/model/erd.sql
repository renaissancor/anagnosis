-- ============================================================
-- Anagnosis ERD v3 — Active Tables Only
-- ============================================================
-- Singular table names. No FK enforcement (data has gaps).
--
-- Hierarchy:
--   Civilization → nominal top tier — DEFERRED, not an authored table.
--                  A future computed projection over the graph (see docs/model/civilization.md).
--   Polity   → political entity (e.g., Roman Empire, Tang Dynasty)
--
-- Future tables (create when data is ready):
--   Dynasty  → ruling family, cross-cutting via polity_dynasty
--   Culture  → prehistoric/archaeological entities
--   History panel/column/cell → panel visualization layer
--   Province/province_period → fine-grained GeoJSON
--
-- Years: negative = BCE (e.g., -753 = 753 BCE)
-- ============================================================


-- ─── GEOGRAPHY ──────────────────────────────────────────────

CREATE TABLE territory (
    id   TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    lat  DOUBLE,          -- display anchor, decimal degrees; not a border
    lon  DOUBLE
);


-- ─── TAXONOMY TREES ─────────────────────────────────────────

CREATE TABLE ethnicity (
    id          TEXT PRIMARY KEY,
    name        TEXT NOT NULL,
    parent_id   TEXT,
    depth       INTEGER NOT NULL DEFAULT 0,
    description TEXT,
    founded     TEXT
);

CREATE TABLE language (
    id          TEXT PRIMARY KEY,
    name        TEXT NOT NULL,
    parent_id   TEXT,
    depth       INTEGER NOT NULL DEFAULT 0,
    description TEXT,
    founded     TEXT
);

CREATE TABLE religion (
    id          TEXT PRIMARY KEY,
    name        TEXT NOT NULL,
    parent_id   TEXT,
    depth       INTEGER NOT NULL DEFAULT 0,
    description TEXT,
    founded     TEXT
);


-- ─── POLITICAL HIERARCHY ────────────────────────────────────

CREATE TABLE polity (
    id                TEXT PRIMARY KEY,
    name              TEXT NOT NULL,
    ruling_ethnicity  TEXT,
    cultural_language TEXT,
    religion          TEXT,
    government        TEXT,
    start_year        INTEGER NOT NULL,
    end_year          INTEGER,
    note              TEXT,
    start_basis       TEXT,
    end_basis         TEXT
);


-- ─── POLITY RELATIONSHIPS ───────────────────────────────────

CREATE TABLE polity_territory (
    polity_id    TEXT NOT NULL,
    territory_id TEXT NOT NULL,
    start_year   INTEGER,
    end_year     INTEGER,
    PRIMARY KEY (polity_id, territory_id, start_year)
);

CREATE TABLE polity_policy (
    polity_id TEXT NOT NULL,
    policy    TEXT NOT NULL,
    PRIMARY KEY (polity_id, policy)
);

CREATE TABLE polity_succession (
    id                    INTEGER PRIMARY KEY,
    from_polity_id        TEXT NOT NULL,
    to_polity_id          TEXT NOT NULL,
    type                  TEXT,
    territorial_direction TEXT,
    relation              TEXT,
    temporal_gap_years    INTEGER DEFAULT 0,
    same_ethnicity        BOOLEAN,
    same_language         BOOLEAN,
    same_religion         BOOLEAN,
    UNIQUE (from_polity_id, to_polity_id)
);

CREATE TABLE polity_succession_territory (
    succession_id INTEGER NOT NULL,
    territory_id  TEXT NOT NULL,
    PRIMARY KEY (succession_id, territory_id)
);


-- ─── GOVERNMENT ─────────────────────────────────────────────

CREATE TABLE government (
    id               TEXT PRIMARY KEY,
    name             TEXT NOT NULL,
    finer_type       TEXT,
    weber_legitimacy TEXT,
    description      TEXT
);


-- ─── DYNASTY ────────────────────────────────────────────────

CREATE TABLE dynasty (
    id            TEXT PRIMARY KEY,
    name          TEXT NOT NULL,
    ethnicity     TEXT,
    origin_region TEXT,
    note          TEXT
);

CREATE TABLE polity_dynasty (
    polity_id  TEXT NOT NULL,
    dynasty_id TEXT NOT NULL,
    start_year INTEGER,
    end_year   INTEGER,
    PRIMARY KEY (polity_id, dynasty_id, start_year)
);


-- ─── FIGURES ────────────────────────────────────────────────

CREATE TABLE figure (
    id           TEXT PRIMARY KEY,
    name         TEXT NOT NULL,
    polity_id    TEXT,
    role         TEXT,
    birth_year   INTEGER,
    death_year   INTEGER,
    significance TEXT
);


-- ─── CITY ───────────────────────────────────────────────────

CREATE TABLE city (
    id               TEXT PRIMARY KEY,
    name             TEXT NOT NULL,
    lat              DOUBLE,
    lon              DOUBLE,
    founding_year    INTEGER,
    abandonment_year INTEGER,
    region           TEXT,
    modern_country   TEXT,
    note             TEXT
);

CREATE TABLE city_name (
    city_id    TEXT NOT NULL,
    name       TEXT NOT NULL,
    language   TEXT,
    start_year INTEGER,
    end_year   INTEGER,
    note       TEXT
);

CREATE TABLE city_succession (
    from_city_id    TEXT NOT NULL,
    to_city_id      TEXT NOT NULL,
    succession_type TEXT,
    year            INTEGER,
    note            TEXT
);

-- ─── PROVENANCE (see source.md) ─────────────────────────────

CREATE TABLE source (
    id        TEXT PRIMARY KEY,
    name      TEXT NOT NULL,
    url       TEXT NOT NULL,
    licence   TEXT NOT NULL,
    version   TEXT NOT NULL,
    retrieved TEXT NOT NULL,
    citation  TEXT NOT NULL,
    note      TEXT
);

CREATE TABLE fact_source (
    entity_table  TEXT NOT NULL,
    entity_id     TEXT NOT NULL,
    field         TEXT,
    source_id     TEXT NOT NULL REFERENCES source(id),
    source_record TEXT,
    note          TEXT
);

-- ─── INHERITANCE (see inheritance.md) ───────────────────────

CREATE TABLE inheritance_claim (
    id                     TEXT PRIMARY KEY,
    heir_polity_id         TEXT NOT NULL,
    source_id              TEXT NOT NULL,
    source_type            TEXT NOT NULL,
    source_temporal_status TEXT,             -- authored for a non-polity source only; computed in the JSON for a polity source
    transfer_year          INTEGER NOT NULL,
    topology               TEXT NOT NULL,
    mechanism              TEXT NOT NULL,
    transfer_mode          TEXT NOT NULL,    -- handover | seizure | assertion
    exclusivity            TEXT NOT NULL,
    provenance             TEXT NOT NULL,
    note                   TEXT
);

CREATE TABLE inheritance_axis (
    claim_id TEXT NOT NULL,
    axis     TEXT NOT NULL,
    stance    TEXT NOT NULL,
    strength  INTEGER,
    title_key TEXT,
    note      TEXT
);

CREATE TABLE inheritance_recognition (
    claim_id      TEXT NOT NULL,
    observer_id   TEXT NOT NULL,
    observer_type TEXT NOT NULL,
    degree        TEXT NOT NULL,
    year          INTEGER,
    note          TEXT
);

CREATE TABLE axis_terminus (
    polity_id TEXT NOT NULL,
    axis      TEXT NOT NULL,
    year      INTEGER,
    note      TEXT
);

-- ─── INDEXES ────────────────────────────────────────────────

CREATE INDEX idx_polity_years ON polity(start_year, end_year);
CREATE INDEX idx_polity_succession_from ON polity_succession(from_polity_id);
CREATE INDEX idx_polity_succession_to ON polity_succession(to_polity_id);
CREATE INDEX idx_polity_territory_territory ON polity_territory(territory_id);
CREATE INDEX idx_figure_polity ON figure(polity_id);
CREATE INDEX idx_polity_dynasty_dynasty ON polity_dynasty(dynasty_id);
CREATE INDEX idx_dynasty_ethnicity ON dynasty(ethnicity);
