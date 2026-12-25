const express = require('express');
const path = require('path');
const fs = require('fs');
const db = require('./data');

const app = express();
// PORT lets parallel worktrees each run a server; the binding stays 127.0.0.1 (presentation.md rule 3).
const PORT = Number.parseInt(process.env.PORT, 10) || 3000;

// ── Static assets ────────────────────────────────────────────
app.use(express.static(path.join(__dirname, 'public')));
// data/ is not served statically: pages fetch /api/* only (docs/model/api.md section 1).

// ── Build indexes ────────────────────────────────────────────
// Null-prototype lookups, so an id like `constructor` is simply not found.
const polityById = Object.create(null);
(db.polities || []).forEach(r => { polityById[r.id] = r; });

const succByFrom = {};
const succByTo = {};
(db.successions || []).forEach(s => {
  if (!succByFrom[s.from]) succByFrom[s.from] = [];
  if (!succByTo[s.to]) succByTo[s.to] = [];
  succByFrom[s.from].push(s);
  succByTo[s.to].push(s);
});

// ── API: Polity ──────────────────────────────────────────────

// List all polities (lightweight)
app.get('/api/polity', (req, res) => {
  const list = (db.polities || []).map(r => ({
    id: r.id,
    name: r.name,
    start: r.start,
    end: r.end,
    ruling_ethnicity: r.ruling_ethnicity || null,
    cultural_language: r.cultural_language || null,
    government: r.ideology?.government || null,
    ideology: r.ideology || null,
    territories: r.territories || [],
  }));
  res.json(list);
});

// Bulk color mapping: polity_id → ruling_ethnicity
app.get('/api/polity/colors', (req, res) => {
  const colors = {};
  (db.polities || []).forEach(r => {
    colors[r.id] = r.ruling_ethnicity || null;
  });
  res.json(colors);
});

// Single polity with full detail
app.get('/api/polity/:id', (req, res) => {
  const r = polityById[req.params.id];
  if (!r) return res.status(404).json({ error: 'Not found' });

  const successors = (succByFrom[r.id] || []).map(s => ({
    id: s.to,
    name: polityById[s.to]?.name || s.to,
    territorial_direction: s.territorial_direction,
    relation: s.relation,
    shared_territories: s.shared_territories || [],
    same_ethnicity: s.same_ethnicity,
    same_language: s.same_language,
    same_religion: s.same_religion,
  }));

  const predecessors = (succByTo[r.id] || []).map(s => ({
    id: s.from,
    name: polityById[s.from]?.name || s.from,
    territorial_direction: s.territorial_direction,
    relation: s.relation,
    shared_territories: s.shared_territories || [],
    same_ethnicity: s.same_ethnicity,
    same_language: s.same_language,
    same_religion: s.same_religion,
  }));

  res.json({ ...r, successors, predecessors });
});

// ── API: Claims ──────────────────────────────────────────────

// A name for any claim endpoint; non-polity sources keep their id.
const withNames = c => ({
  ...c,
  heir_name: polityById[c.heir_polity_id]?.name || c.heir_polity_id,
  source_name: (c.source_type === 'polity' && polityById[c.source_id]?.name) || c.source_id,
  recognition: (c.recognition || []).map(r => ({
    ...r,
    observer_name: (r.observer_type === 'polity' && polityById[r.observer_id]?.name) || r.observer_id,
  })),
});

app.get('/api/claim', (req, res) => {
  res.json((db.inheritanceClaims || []).map(withNames));
});

app.get('/api/polity/:id/claims', (req, res) => {
  const r = polityById[req.params.id];
  if (!r) return res.status(404).json({ error: 'Not found' });

  const claims = (db.inheritanceClaims || []).map(withNames);
  res.json({
    as_heir: claims.filter(c => c.heir_polity_id === r.id),
    as_source: claims.filter(c => c.source_type === 'polity' && c.source_id === r.id),
    termini: (db.inheritanceTermini || []).filter(t => t.polity_id === r.id),
  });
});

// ── API: Succession ──────────────────────────────────────────

app.get('/api/succession', (req, res) => {
  res.json(db.successions || []);
});

// ── API: Territory ───────────────────────────────────────────

app.get('/api/territory', (req, res) => {
  res.json(db.territories || []);
});

app.get('/api/territory/:id', (req, res) => {
  const t = (db.territories || []).find(t => t.id === req.params.id);
  if (!t) return res.status(404).json({ error: 'Not found' });
  res.json(t);
});

// ── API: Taxonomy ────────────────────────────────────────────

app.get('/api/taxonomy/:type', (req, res) => {
  const types = {
    ethnicity: db.ethnicities,
    language: db.languages,
    religion: db.religions,
  };
  const data = Object.hasOwn(types, req.params.type) ? types[req.params.type] : null;
  if (!data) return res.status(404).json({ error: 'Unknown taxonomy type' });
  res.json(data);
});

// ── API: Government ──────────────────────────────────────────

const govById = Object.create(null);
(db.governments || []).forEach(g => { govById[g.id] = g; });

app.get('/api/government', (req, res) => {
  res.json(db.governments || []);
});

app.get('/api/government/:id', (req, res) => {
  const g = govById[req.params.id];
  if (!g) return res.status(404).json({ error: 'Not found' });

  // Include polities with this government
  const polities = (db.polities || [])
    .filter(r => r.ideology?.government === req.params.id)
    .map(r => ({ id: r.id, name: r.name, start: r.start, end: r.end }));

  res.json({ ...g, polities });
});

// ── API: Dynasty ─────────────────────────────────────────────

const dynastyById = Object.create(null);
(db.dynasties || []).forEach(d => { dynastyById[d.id] = d; });

app.get('/api/dynasty', (req, res) => {
  const list = (db.dynasties || []).map(d => ({
    id: d.id,
    name: d.name,
    ethnicity: d.ethnicity || null,
    origin_region: d.origin_region || null,
    polity_count: (d.polities || []).length,
  }));
  res.json(list);
});

app.get('/api/dynasty/:id', (req, res) => {
  const d = dynastyById[req.params.id];
  if (!d) return res.status(404).json({ error: 'Not found' });

  // Enrich polity links with names
  const polities = (d.polities || []).map(p => ({
    ...p,
    name: polityById[p.polity_id]?.name || p.polity_id,
  }));

  res.json({ ...d, polities });
});

// ── API: History panels ──────────────────────────────────────

const HISTORY_DIR = path.join(__dirname, 'panels');

app.get('/api/panel', (req, res) => {
  const panels = [];
  function walk(dir, prefix) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        walk(path.join(dir, entry.name), prefix ? `${prefix}/${entry.name}` : entry.name);
      } else if (entry.name.endsWith('.json')) {
        const id = prefix ? `${prefix}/${entry.name.replace('.json', '')}` : entry.name.replace('.json', '');
        try {
          const data = JSON.parse(fs.readFileSync(path.join(dir, entry.name), 'utf8'));
          panels.push({ id, title: data.title || id, region: prefix || '' });
        } catch { /* skip malformed */ }
      }
    }
  }
  walk(HISTORY_DIR, '');
  res.json(panels);
});

app.get('/api/panel/:region/:id', (req, res) => {
  const panelPath = `${req.params.region}/${req.params.id}`;
  const filePath = path.resolve(HISTORY_DIR, panelPath + '.json');
  if (!filePath.startsWith(HISTORY_DIR + path.sep) || !fs.existsSync(filePath)) return res.status(404).json({ error: 'Panel not found' });
  // root keeps send's dotfile test on the path below panels/, so a checkout under .claude/worktrees/ still serves.
  res.sendFile(path.relative(HISTORY_DIR, filePath), { root: HISTORY_DIR });
});

// ── API: Figure ──────────────────────────────────────────────

app.get('/api/figure', (req, res) => {
  const figures = [];
  (db.polities || []).forEach(r => {
    if (r.figures) {
      r.figures.forEach(f => figures.push({ ...f, polity_id: r.id, polity_name: r.name }));
    }
  });
  res.json(figures);
});

// ── API: Full DB (backward compat, will deprecate) ──────────

app.get('/api/db', (req, res) => res.json(db));

// ── Not found ────────────────────────────────────────────────

app.use((req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.status(404).sendFile(path.join(__dirname, 'public', '404.html'));
});

// ── Start ────────────────────────────────────────────────────

app.listen(PORT, '127.0.0.1', () => {
  console.log(`Anagnosis → http://localhost:${PORT}`);
  console.log(`  Polities:    ${db.polities?.length || 0}`);
  console.log(`  Successions: ${db.successions?.length || 0}`);
  console.log(`  Territories: ${db.territories?.length || 0}`);
  console.log(`  Dynasties:   ${db.dynasties?.length || 0}`);
  console.log(`  Governments: ${db.governments?.length || 0}`);
});
