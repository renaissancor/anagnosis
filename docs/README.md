# Anagnosis documentation

The index of repository documents. **Read [ARCHITECTURE.md](ARCHITECTURE.md) first**: it holds the layers and write sets, and every other doc defers to it. `scripts/validate.js` fails if a doc is missing here or a link is dead. `brainstorm/succession/` is an archive, indexed by its own README.

## Start here

| Doc | Answers | Read when |
|---|---|---|
| [STATUS.md](STATUS.md) | Where the work stands; what waits on the owner; how to run a task | First, when resuming |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Where data lives; who writes what; what is enforced | Before any change |
| [TODO.md](TODO.md) | Known defects and open work | Before starting work; when you find a defect |
| [model/data-model.md](model/data-model.md) | The property-graph model | First data-model question |
| [model/editorial-policy.md](model/editorial-policy.md) | How content is added and verified | Before writing rows |
| [migration/csv_workflow.md](migration/csv_workflow.md) | Editing CSVs and panels, regenerating | Before writing rows |

## Contracts by area

| Doc | Answers | Reader |
|---|---|---|
| [model/polity.md](model/polity.md) | What is a polity row | curator |
| [model/polity_territory.md](model/polity_territory.md) | Which polity held which territory | curator |
| [model/polity_dynasty.md](model/polity_dynasty.md) | Polity and dynasty junction | curator |
| [model/territory.md](model/territory.md) | Macro territories | curator |
| [model/dynasty.md](model/dynasty.md) | Dynasty as a tag | curator |
| [model/figure.md](model/figure.md) | Key people | curator |
| [model/government.md](model/government.md) | Government forms | curator |
| [model/ethnicity.md](model/ethnicity.md) | Ethnicity taxonomy | curator |
| [model/language.md](model/language.md) | Language taxonomy | curator |
| [model/religion.md](model/religion.md) | Religion taxonomy | curator |
| [model/city.md](model/city.md) | Place-not-polis identity | curator |
| [model/source.md](model/source.md) | Sources and provenance | curator, librarians |
| [model/non_polity.md](model/non_polity.md) | Peoples, cultures, collectives, events | curator |
| [model/inheritance.md](model/inheritance.md) | The four claim tables | succession-curator |
| [model/graph.md](model/graph.md) | Candidates vs claims; open succession questions | succession-curator |
| [model/build.md](model/build.md) | Generators, validator, handoffs | build-owner |
| [model/erd.md](model/erd.md) | ERD and example queries; DDL in `erd.sql` and `erd_nofk.sql` | build-owner |
| [model/presentation.md](model/presentation.md) | Pages and routes | ui-kit, view-builder |
| [model/api.md](model/api.md) | The JSON contract | ui-kit, view-builder, build-owner |
| [frontend/views/README.md](frontend/views/README.md) | The views, how the main session sends viewer work out, the brief template | main session |
| [frontend/views/home.md](frontend/views/home.md) | View `home`: the landing page | view-builder (home) |
| [frontend/views/succession-graph.md](frontend/views/succession-graph.md) | View `succession-graph`: claims and candidates around a polity | view-builder (succession-graph) |
| [frontend/views/polity.md](frontend/views/polity.md) | View `polity`: one polity's span and claims | view-builder (polity) |
| [frontend/views/territory.md](frontend/views/territory.md) | View `territory`: who held which zone when | view-builder (territory) |
| [frontend/views/taxonomy-tree.md](frontend/views/taxonomy-tree.md) | View `taxonomy-tree`: religion, language, ethnicity trees | view-builder (taxonomy-tree) |
| [frontend/views/strata.md](frontend/views/strata.md) | View `strata`: the 3D map of held periods | view-builder (strata) |
| [frontend/views/history.md](frontend/views/history.md) | View `history`: panel lanes by era | view-builder (history) |

## Reference

| Doc | Answers | Reader |
|---|---|---|
| [model/succession.md](model/succession.md) | How to read a computed candidate | succession-curator |
| [model/civilization.md](model/civilization.md) | Why civilization is deferred | anyone |
| [model/ideology.md](model/ideology.md) | Ideology vs policy | curator |
| [model/naming.md](model/naming.md) | Id naming and collisions | curator |
| [migration/merge_map.md](migration/merge_map.md) | Panel label to entity id | curator |
| [frontend/loop.md](frontend/loop.md) | Log of the stopped viewer improvement loop (sigma.js + Impeccable detector) | main session |
| [frontend/graph-libraries.md](frontend/graph-libraries.md) | Which graph libraries and reference viewers we studied, and which ideas fit | ui-kit, view-builder, main session |
| [frontend/lab.md](frontend/lab.md) | Prototype rounds in `public/lab/` and their status | view-builder (lab) |
| [brainstorm/succession/README.md](brainstorm/succession/README.md) | Archived succession design reasoning | succession-curator |

Outside `docs/`: [`../README.md`](../README.md) for people, [`../CLAUDE.md`](../CLAUDE.md) for agents, [`../code/README.md`](../code/README.md) for generators, [`../data/README.md`](../data/README.md) for built files.
