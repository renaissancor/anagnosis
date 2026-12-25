/**
 * Strata: time as height, on a dark map.
 * Each territory is a disc at its lat/lon on a flat equirectangular map, an approximate anchor and not a border.
 * Above it, time rises: one block per polity for each period it held that territory (polity_territory through
 * /api/territory), so the land stays put and rulers layer. A period that only repeats the polity's whole lifespan
 * (polity_territory.md, TODO #13) is drawn hollow: the polity was there at some point, the years are not known.
 * Years with no holder in the data are a dashed "no data yet" line, not hidden.
 * Decided claims (/api/claim) are glowing arcs at their transfer year, coloured by transfer_mode as on /graph.html
 * and /polity/. Computed candidates (/api/succession) stay hidden until asked for and are always thin dashed pencil,
 * bowed to the other side. Data comes only from /api/*; the base map is a vendored public-domain backdrop.
 */
import * as THREE from 'three';
import { OrbitControls } from '/shared/vendor/three-OrbitControls.js';

/** The territories drawn. Set to null to draw every territory with a position. */
const TERRITORY_IDS = ['italy', 'balkans', 'anatolia', 'levant', 'egypt', 'mesopotamia', 'iran_plateau', 'gaul', 'germany', 'kievan_rus'];

const NOW = new Date().getFullYear();
const YEAR_UNITS = 0.012;   // build scale: map units per year. The shown range is then stretched to a fixed height, still linear.
const DISC_R = 1.6;         // fixed disc radius in degrees; area is not encoded
const LANE_RING = 1.1;      // concurrent holders stand in a ring this far from the disc centre
const LANE_W = 0.42;        // block width
const MIN_H = 0.08;         // a one-year holding still shows
const RANGE_MARGIN = 0.05;  // the default year range is the claims' (or the chosen lineage's) span plus 5% each side
const MIN_BLOCK_PX = 3;     // a block is never drawn thinner than this on screen
const MARGIN = 5;           // degrees around the columns when fitting a view

/** Transfer mode colours and words, one home for every view (presentation.md rule 6). A kind, not a rank. */
const { MODE, MODE_WORD } = window.SuccessionKit;
/** WebGL colours. Those shared with the page come from the galaxy palette in reading-room.css (body.galaxy). */
const cssVar = (name, fallback) => getComputedStyle(document.body).getPropertyValue(name).trim() || fallback;
const C = { held: '#9fb4d6', hollow: '#8a99b6', gap: '#4a5a7a', pencil: cssVar('--pencil', '#7b8aa6'), cursor: '#ffe3a1', land: '#0e1625', coast: '#22304a', rim: cssVar('--binding-dim', '#5c86a3'), axis: cssVar('--ink-soft', '#a7b0c0'), night: cssVar('--paper', '#070a10') };

const $ = id => document.getElementById(id);
const stage = $('stage'), stateEl = $('state'), labelsEl = $('labels'), tip = $('tip'), panel = $('panel');
const yearInput = $('year'), yearOut = $('year-out'), yearClear = $('year-clear'), candButton = $('cand');

const state = { year: null, selected: null, lineage: null, view: 'overview', openClaim: null, fullRange: false, hoverSeg: null, candidates: false };
const yOf = year => (year - model.y0) * YEAR_UNITS;
const model = { y0: 0, columns: [], segments: [], segmentsByPolity: new Map(), claims: [], unplaced: [], polityById: new Map(), claimsByPolity: new Map(), unmapped: [] };

init();

async function init() {
  let territories, polities, claims;
  try {
    [territories, polities, claims] = await Promise.all([cachedFetch('/api/territory'), cachedFetch('/api/polity'), cachedFetch('/api/claim')]);
  } catch {
    stateEl.textContent = 'The territories, polities and claims could not be loaded from the server.';
    return;
  }
  const land = await cachedFetch('/shared/vendor/ne_110m_land.geojson').catch(() => null);
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch {
    stateEl.textContent = 'This page draws in 3D with WebGL, which this browser has turned off or does not support.';
    return;
  }
  stateEl.textContent = '';
  buildModel(territories, polities, claims);
  start(renderer, land);
}

// ── Data → model ────────────────────────────────────────────────────────────

/** One span per unbroken holding, as on the territory page: adjoining periods of one polity merge. */
function holdings(territory, polityById) {
  const periods = territory.polities
    .filter(p => polityById.has(p.polity_id))
    .map(p => ({ id: p.polity_id, start: p.start_year, end: p.end_year ?? null }))
    .sort((a, b) => a.id.localeCompare(b.id) || a.start - b.start);
  const merged = [];
  for (const period of periods) {
    const last = merged[merged.length - 1];
    if (last && last.id === period.id && last.end !== null && period.start <= last.end) {
      last.end = period.end === null ? null : Math.max(last.end, period.end);
    } else merged.push({ ...period });
  }
  return merged.map(h => {
    const p = polityById.get(h.id);
    // Lifespan only: the period repeats the polity's whole life, so the years held here are not known.
    const whole = h.start === p.start && h.end === (p.end ?? null);
    return { ...h, to: h.end ?? NOW, whole };
  }).sort((a, b) => a.start - b.start || a.to - b.to);
}

function buildModel(territories, polities, claims) {
  model.polityById = new Map(polities.map(p => [p.id, p]));
  const byId = new Map(territories.map(t => [t.id, t]));
  const wanted = TERRITORY_IDS ? TERRITORY_IDS.map(id => byId.get(id)).filter(Boolean) : territories;
  const placed = wanted.filter(t => typeof t.lat === 'number' && typeof t.lon === 'number');
  model.unmapped = wanted.filter(t => !placed.includes(t)).map(t => t.id);

  let minYear = Infinity;
  for (const t of placed) {
    const spans = holdings(t, model.polityById);
    spans.forEach(s => { minYear = Math.min(minYear, s.start); });
    model.columns.push({ id: t.id, x: t.lon, z: -t.lat, spans });
  }
  model.y0 = Math.floor((Number.isFinite(minYear) ? minYear : 0) / 500) * 500;

  for (const col of model.columns) {
    // Greedy lanes: a holder takes the first lane free by its start year. Lanes carry no meaning beyond that.
    const laneEnds = [];
    for (const s of col.spans) {
      let lane = laneEnds.findIndex(end => end <= s.start);
      if (lane < 0) { lane = laneEnds.length; laneEnds.push(0); }
      laneEnds[lane] = s.to;
      s.lane = lane;
    }
    const n = Math.max(laneEnds.length, 1);
    const ring = n === 1 ? 0 : Math.max(LANE_RING, (n * LANE_W * 1.3) / (2 * Math.PI));
    col.laneWidth = n === 1 ? LANE_W * 1.6 : Math.min(LANE_W, (2 * Math.PI * ring) / n * 0.8);
    for (const s of col.spans) {
      const a = (2 * Math.PI * s.lane) / n + Math.PI / 2; // lane 0 faces south, toward the Timeline camera
      const seg = { ...s, territory: col.id, col, x: col.x + Math.cos(a) * ring, z: col.z + Math.sin(a) * ring };
      model.segments.push(seg);
      if (!model.segmentsByPolity.has(seg.id)) model.segmentsByPolity.set(seg.id, []);
      model.segmentsByPolity.get(seg.id).push(seg);
    }
    // Years with no recorded holder, from the common base year to now.
    col.gaps = [];
    let cursor = model.y0;
    for (const s of [...col.spans].sort((a, b) => a.start - b.start)) {
      if (s.start > cursor) col.gaps.push({ start: cursor, to: s.start });
      cursor = Math.max(cursor, s.to);
    }
    if (cursor < NOW) col.gaps.push({ start: cursor, to: NOW });
  }

  for (const claim of claims) {
    for (const id of [claim.heir_polity_id, claim.source_type === 'polity' ? claim.source_id : null]) {
      if (!id) continue;
      if (!model.claimsByPolity.has(id)) model.claimsByPolity.set(id, []);
      model.claimsByPolity.get(id).push(claim);
    }
    const ends = claim.source_type === 'polity' ? placeLink(claim.source_id, claim.heir_polity_id, claim.transfer_year) : null;
    if (ends) model.claims.push({ claim, ...ends });
    else model.unplaced.push(claim);
  }
}

/**
 * Where a link between two polities is drawn: at the given year (a claim's
 * transfer year; for a computed candidate, the later of the two start years),
 * or at the heir's start year when a claim has none (`standIn` says so). Pick the source and heir blocks
 * nearest that year, then blocks with years held over lifespan-only ones (TODO #99),
 * then the same territory, then the nearest one.
 * Each end is clamped into its own block, so a claim with a gap rises from the
 * end of the source to the heir's block at the transfer year.
 * An end on a lifespan-only block is a stand-in place: the data does not say the polity
 * held that territory at that year. `hollowEnds` lists such ends so the panel can say so.
 */
function placeLink(sourceId, heirId, transferYear) {
  const heir = model.polityById.get(heirId);
  const from = model.segmentsByPolity.get(sourceId);
  const to = model.segmentsByPolity.get(heirId);
  if (!heir || !from || !to) return null;
  const standIn = !Number.isInteger(transferYear);
  const year = standIn ? heir.start : transferYear;
  const off = s => (year < s.start ? s.start - year : year > s.to ? year - s.to : 0);
  let best = null;
  for (const s of from) for (const h of to) {
    const geo = Math.hypot(s.col.x - h.col.x, s.col.z - h.col.z);
    const cost = [off(s) + off(h), s.whole + h.whole, s.territory === h.territory ? 0 : 1, geo];
    const i = best ? cost.findIndex((v, k) => v !== best.cost[k]) : -1;
    if (!best || (i >= 0 && cost[i] < best.cost[i])) best = { cost, s, h };
  }
  const clamp = (y, seg) => Math.min(Math.max(y, seg.start), seg.to);
  const hollowEnds = [[sourceId, best.s], [heirId, best.h]].filter(([, seg]) => seg.whole).map(([id, seg]) => ({ id, territory: seg.territory }));
  return { from: best.s, to: best.h, fromYear: clamp(year, best.s), toYear: clamp(year, best.h), year, standIn, hollowEnds };
}

function lineage(polityId) {
  const out = new Set([polityId]);
  const walk = (id, up) => {
    for (const c of model.claimsByPolity.get(id) || []) {
      if (c.source_type !== 'polity') continue;
      const [self, next] = up ? [c.heir_polity_id, c.source_id] : [c.source_id, c.heir_polity_id];
      if (self === id && !out.has(next)) { out.add(next); walk(next, up); }
    }
  };
  walk(polityId, true);
  walk(polityId, false);
  return out;
}

const nameOf = id => model.polityById.get(id)?.name || id;
const kv = (k, v, cls = '') => `<p class="kv${cls ? ` ${cls}` : ''}"><b>${esc(k)}:</b> ${v}</p>`;
const polityLink = (id, name) => `<a href="/polity/?id=${encodeURIComponent(id)}">${esc(name)}</a>`;

// ── Scene ───────────────────────────────────────────────────────────────────

function start(renderer, land) {
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 4000);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0); // the stage's night gradient shows through
  stage.prepend(renderer.domElement);
  renderer.domElement.setAttribute('role', 'img');
  renderer.domElement.setAttribute('aria-label', 'Territories on a map with time rising above each; blocks are periods held and glowing arcs are decided claims of succession.');

  const mats = makeMaterials();
  const xs = model.columns.map(c => c.x), zs = model.columns.map(c => c.z);
  const bounds = { minX: Math.min(...xs) - MARGIN, maxX: Math.max(...xs) + MARGIN, minZ: Math.min(...zs) - MARGIN, maxZ: Math.max(...zs) + MARGIN };
  const centre = new THREE.Vector3((bounds.minX + bounds.maxX) / 2, 0, (bounds.minZ + bounds.maxZ) / 2);
  // Whatever year range is shown stands this tall: half the map's width. Within a view the scale stays linear.
  const height = (bounds.maxX - bounds.minX) / 2;
  const ARC_R = height * 0.0042; // claim tube radius: a share of the scene, so arcs read at any map width

  // The shown year range. Time objects are built once at YEAR_UNITS inside timeGroup, which is
  // stretched and shifted so range.lo sits on the ground and range.hi at `height`; two clipping
  // planes cut off what lies outside. Claims, axis and year plane are placed in world units by wy().
  const range = { lo: model.y0, hi: NOW };
  const wy = year => (year - range.lo) / (range.hi - range.lo) * height;
  const clipLo = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const clipHi = new THREE.Plane(new THREE.Vector3(0, -1, 0), height);
  renderer.localClippingEnabled = true;
  mats.clip([clipLo, clipHi]);
  let started = false; // refits wait until the first view is set
  const timeGroup = new THREE.Group();
  scene.add(timeGroup);

  if (land) scene.add(drawLand(land, mats));

  const pickables = [];
  const segmentMeshes = [];
  const gapLines = [];
  const claimObjects = [];
  let candidateObjects = [];

  for (const col of model.columns) {
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(DISC_R, DISC_R, 0.1, 48), mats.disc);
    disc.position.set(col.x, -0.05, col.z);
    scene.add(disc);
    const rim = new THREE.LineLoop(circle(DISC_R, 48), mats.rim);
    rim.position.set(col.x, 0.005, col.z);
    scene.add(rim);
    for (const g of col.gaps) {
      const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(col.x, yOf(g.start), col.z), new THREE.Vector3(col.x, yOf(g.to), col.z)]);
      const line = new THREE.Line(geo, mats.gap);
      line.computeLineDistances();
      line.userData = { kind: 'gap', gap: g, col };
      timeGroup.add(line);
      gapLines.push(line);
      pickables.push(line);
    }
  }

  const blockGeo = new THREE.BoxGeometry(1, 1, 1);
  const blockEdges = new THREE.EdgesGeometry(blockGeo);
  for (const seg of model.segments) {
    const y0 = yOf(seg.start), y1 = yOf(seg.to);
    const inset = y1 - y0 > 0.3 ? 0.03 : 0; // a hairline of night between successive holders
    const h = Math.max(y1 - y0 - 2 * inset, MIN_H);
    const decided = model.claimsByPolity.has(seg.id);
    const mesh = new THREE.Mesh(blockGeo, seg.whole ? mats.hollow : mats.held);
    mesh.scale.set(seg.col.laneWidth, h, seg.col.laneWidth);
    mesh.position.set(seg.x, y0 + inset + h / 2, seg.z);
    mesh.userData = { kind: 'segment', seg, decided };
    mesh.add(new THREE.LineSegments(blockEdges, seg.whole ? mats.hollowEdge : mats.edge));
    timeGroup.add(mesh);
    segmentMeshes.push(mesh);
    pickables.push(mesh);
  }

  // Claims are rebuilt in world units whenever the range changes, so tubes and arrowheads keep their shape.
  const claimLayer = new THREE.Group();
  scene.add(claimLayer);
  function buildClaims() {
    claimLayer.children.forEach(g => g.children.forEach(m => m.geometry.dispose()));
    claimLayer.clear();
    claimObjects.length = 0;
    for (let i = pickables.length - 1; i >= 0; i--) if (pickables[i].userData.kind === 'claim') pickables.splice(i, 1);
    for (const link of model.claims) {
      const m = mats.mode(link.claim.transfer_mode);
      const curve = linkCurve(link, centre, 1, wy, height * 0.07);
      const group = new THREE.Group();
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, ARC_R, 8), m.core);
      // Two wide, faint, additive tubes make the glow; they take no pointer.
      const glow = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, ARC_R * 2.6, 8), m.glow);
      const haze = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, ARC_R * 5.5, 8), m.haze);
      const tangent = curve.getTangentAt(1);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(ARC_R * 2.8, ARC_R * 7, 12), m.core);
      cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tangent);
      cone.position.copy(curve.getPointAt(1)).addScaledVector(tangent, -ARC_R * 3.5);
      // A wider, unseen tube takes the pointer, so a thin arc is easy to hover and click.
      const hit = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, ARC_R * 3.5, 6), mats.hit);
      group.add(haze, glow, tube, cone, hit);
      group.userData = { kind: 'claim', link, mid: curve.getPointAt(0.5), parts: { core: [tube, cone], glow, haze }, m, dim: false };
      tube.userData = cone.userData = hit.userData = glow.userData = haze.userData = group.userData;
      claimLayer.add(group);
      claimObjects.push(group);
      pickables.push(hit, cone);
    }
    if (state.openClaim?.userData.mid) state.openClaim = claimObjects.find(g => g.userData.link === state.openClaim.userData.link) || null;
  }

  // Year axis at the south-west corner, rebuilt for each range, and the year plane.
  const axisX = bounds.minX, axisZ = bounds.maxZ;
  const axis = new THREE.LineSegments(new THREE.BufferGeometry(), mats.axis);
  scene.add(axis);
  function tickYears() {
    const span = range.hi - range.lo;
    const step = [1, 2, 5, 10, 25, 50, 100, 250, 500, 1000].find(s => span / s <= 12) || 1000;
    const out = [];
    for (let y = Math.ceil(range.lo / step) * step; y <= range.hi; y += step) out.push(y);
    return out;
  }
  function buildAxis() {
    const pts = [new THREE.Vector3(axisX, 0, axisZ), new THREE.Vector3(axisX, height, axisZ)];
    for (const y of tickYears()) pts.push(new THREE.Vector3(axisX, wy(y || 1), axisZ), new THREE.Vector3(axisX - 0.8, wy(y || 1), axisZ));
    axis.geometry.dispose();
    axis.geometry = new THREE.BufferGeometry().setFromPoints(pts);
  }

  const planeW = bounds.maxX - bounds.minX, planeD = bounds.maxZ - bounds.minZ;
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(planeW, planeD), mats.plane);
  plane.rotation.x = -Math.PI / 2;
  const planeEdge = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-planeW / 2, -planeD / 2, 0), new THREE.Vector3(planeW / 2, -planeD / 2, 0),
    new THREE.Vector3(planeW / 2, planeD / 2, 0), new THREE.Vector3(-planeW / 2, planeD / 2, 0)]), mats.planeEdge);
  plane.add(planeEdge);
  plane.position.set(centre.x, 0, centre.z);
  plane.visible = false;
  scene.add(plane);

  // ── Camera and views ──────────────────────────────────────────────────────
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.zoomToCursor = true;
  controls.addEventListener('change', requestRender);
  let viewHeight = 60;
  const timelineAzimuth = bestSideAzimuth(model.columns);
  const VIEWS = {
    map: { phi: 1e-4, theta: 0, target: new THREE.Vector3(centre.x, 0, centre.z) },
    timeline: { phi: Math.PI / 2, theta: timelineAzimuth, target: new THREE.Vector3(centre.x, height / 2, centre.z) },
    overview: { phi: Math.PI / 3, theta: timelineAzimuth, target: new THREE.Vector3(centre.x, height / 2, centre.z) },
  };

  function fitHeight(v) {
    const dir = new THREE.Vector3().setFromSphericalCoords(1, v.phi, v.theta);
    const right = new THREE.Vector3(Math.cos(v.theta), 0, -Math.sin(v.theta));
    const up = new THREE.Vector3().crossVectors(right, dir.clone().negate());
    let w0 = Infinity, w1 = -Infinity, h0 = Infinity, h1 = -Infinity;
    for (const x of [bounds.minX, bounds.maxX]) for (const y of [0, height]) for (const z of [bounds.minZ, bounds.maxZ]) {
      const p = new THREE.Vector3(x, y, z).sub(v.target);
      w0 = Math.min(w0, p.dot(right)); w1 = Math.max(w1, p.dot(right));
      h0 = Math.min(h0, p.dot(up)); h1 = Math.max(h1, p.dot(up));
    }
    return Math.max(h1 - h0, (w1 - w0) / aspect()) * 1.08;
  }
  const aspect = () => stage.clientWidth / Math.max(stage.clientHeight, 1);
  function setFrustum() {
    const a = aspect();
    camera.left = -viewHeight * a / 2; camera.right = viewHeight * a / 2;
    camera.top = viewHeight / 2; camera.bottom = -viewHeight / 2;
    camera.updateProjectionMatrix();
  }
  function place(target, phi, theta, vh) {
    controls.target.copy(target);
    camera.position.copy(target).add(new THREE.Vector3().setFromSphericalCoords(1000, phi, theta));
    camera.zoom = 1;
    viewHeight = vh;
    setFrustum();
    controls.update();
  }

  let tween = null;
  let fittedSize = null; // stage size at the last fit; see the ResizeObserver below
  function setView(name, animate = true) {
    state.view = name;
    fittedSize = { w: stage.clientWidth, h: stage.clientHeight };
    document.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === name)));
    const v = VIEWS[name];
    const to = { target: v.target.clone(), phi: v.phi, theta: v.theta, vh: fitHeight(v) };
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!animate || reduce) { place(to.target, to.phi, to.theta, to.vh); tween = null; }
    else {
      const sph = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
      let dTheta = to.theta - sph.theta;
      dTheta = Math.atan2(Math.sin(dTheta), Math.cos(dTheta));
      tween = { t0: performance.now(), from: { target: controls.target.clone(), phi: sph.phi, theta: sph.theta, vh: viewHeight / camera.zoom }, to, dTheta };
    }
    syncUrl();
    requestRender();
  }
  function stepTween(now) {
    const k = Math.min((now - tween.t0) / 600, 1);
    const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
    const f = tween.from, t = tween.to;
    place(f.target.clone().lerp(t.target, e), f.phi + (t.phi - f.phi) * e, f.theta + tween.dTheta * e, f.vh + (t.vh - f.vh) * e);
    if (k >= 1) tween = null;
  }
  document.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => setView(b.dataset.view)));

  function zoomBy(k) {
    camera.zoom = Math.min(Math.max(camera.zoom * k, controls.minZoom || 0.2), 40);
    camera.updateProjectionMatrix();
    controls.update();
    requestRender();
  }
  $('zoom-in').addEventListener('click', () => zoomBy(1.3));
  $('zoom-out').addEventListener('click', () => zoomBy(1 / 1.3));
  $('zoom-fit').addEventListener('click', () => setView(state.view));

  // ── Labels laid over the canvas ───────────────────────────────────────────
  const labels = [];
  function addLabel(cls, text, pos, priority) {
    const el = document.createElement('span');
    el.className = cls;
    el.textContent = text;
    labelsEl.append(el);
    const label = { el, cls, pos, priority, rank: 0, w: 0, h: 0 };
    labels.push(label);
    return label;
  }
  // Widths are measured after layout, never before the fonts and boxes exist.
  const measure = list => requestAnimationFrame(() => { list.forEach(l => { l.el.hidden = false; l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; }); requestRender(); });
  model.columns.forEach(c => addLabel('l-place', placeName(c.id), new THREE.Vector3(c.x, 0, c.z + DISC_R), 0));
  let tickLabels = [];
  function rebuildTickLabels() {
    tickLabels.forEach(l => { l.el.remove(); labels.splice(labels.indexOf(l), 1); });
    // There is no year 0, so that tick is labelled and placed at 1 CE.
    tickLabels = tickYears().map(y => addLabel('l-tick', formatYear(y || 1), new THREE.Vector3(axisX - 0.8, wy(y || 1), axisZ), 1));
    measure(tickLabels);
  }
  const yearLabel = addLabel('l-year', '', new THREE.Vector3(bounds.maxX, 0, bounds.maxZ), 0);
  const claimLabel = addLabel('l-claim', '', new THREE.Vector3(), -2);
  let nameLabels = [];
  measure([...labels]);

  function refreshNameLabels() {
    nameLabels.forEach(l => { l.el.remove(); labels.splice(labels.indexOf(l), 1); });
    nameLabels = [];
    const seen = new Set();
    for (const mesh of segmentMeshes) {
      const { seg } = mesh.userData;
      const hovered = seg.id === state.hoverSeg;
      if (!mesh.userData.lit && !hovered) continue;
      let pos;
      if (state.year !== null && !hovered) {
        if (seg.whole) continue; // years not known here, so never named as present at the chosen year
        pos = new THREE.Vector3(seg.x, wy(state.year), seg.z);
      } else if (hovered || (state.selected ? state.lineage.has(seg.id) : mesh.userData.decided)) {
        // Mid-height of the part of the block inside the shown range.
        const lo = Math.max(seg.start, range.lo), hi = Math.min(seg.to, range.hi);
        if (lo > hi) continue;
        pos = new THREE.Vector3(seg.x, wy((lo + hi) / 2), seg.z);
      } else continue;
      const key = `${seg.id}|${seg.territory}`;
      if (seen.has(key)) continue;
      seen.add(key);
      pos.x += seg.col.laneWidth / 2;
      // Labels that collide give way by importance: the longer the held period, the more important.
      const l = addLabel(hovered ? 'l-name hover' : 'l-name', nameOf(seg.id), pos, hovered ? -1 : seg.id === state.selected ? 2 : 3);
      l.rank = seg.to - seg.start;
      nameLabels.push(l);
    }
    measure(nameLabels);
  }

  const v3 = new THREE.Vector3();
  function toScreen(pos) {
    v3.copy(pos).project(camera);
    return { x: (v3.x + 1) / 2 * stage.clientWidth, y: (1 - v3.y) / 2 * stage.clientHeight, ok: Math.abs(v3.z) <= 1 };
  }
  // The year axis reads true only when the view looks along the ground; seen from above
  // or obliquely, depth would shift heights against it, so it is hidden there.
  const sideOn = () => Math.abs(camera.getWorldDirection(v3).y) < 0.2;
  // Names never go under the panel, the legend or the zoom buttons: only the measured label box is tested.
  const occluders = () => [panel, $('legend'), document.querySelector('.zoom')].filter(el => el && !el.hidden && el.offsetWidth)
    .map(el => { const r = el.getBoundingClientRect(), s = stage.getBoundingClientRect(); return { x0: r.left - s.left, y0: r.top - s.top, x1: r.right - s.left, y1: r.bottom - s.top }; });
  function placeLabels() {
    const taken = occluders();
    const W = stage.clientWidth, H = stage.clientHeight;
    const showAxis = sideOn();
    for (const l of [...labels].sort((a, b) => a.priority - b.priority || b.rank - a.rank)) {
      const outside = l.pos.y < -0.01 || l.pos.y > height + 0.01;
      if (outside || (l === yearLabel && state.year === null) || (l === claimLabel && !state.openClaim?.userData.mid) || (l.cls === 'l-tick' && !showAxis) || !l.w) { l.el.hidden = true; continue; }
      const p = toScreen(l.pos);
      // Boxes match each class's CSS transform.
      const box = l.cls === 'l-tick' ? [p.x - l.w, p.y - l.h / 2] : l.cls.startsWith('l-name') ? [p.x + 6, p.y - l.h / 2] : l.cls === 'l-year' ? [p.x + 6, p.y - l.h] : l.cls === 'l-claim' ? [p.x - l.w / 2, p.y - l.h - 8] : [p.x - l.w / 2, p.y + 6];
      const r = { x0: box[0], y0: box[1], x1: box[0] + l.w, y1: box[1] + l.h };
      const hit = !p.ok || r.x1 < 0 || r.x0 > W || r.y1 < 0 || r.y0 > H || taken.some(t => r.x0 < t.x1 && r.x1 > t.x0 && r.y0 < t.y1 && r.y1 > t.y0);
      l.el.hidden = hit;
      if (hit) continue;
      taken.push(r);
      l.el.style.left = `${p.x}px`;
      l.el.style.top = `${p.y}px`;
    }
  }

  // ── State → appearance ────────────────────────────────────────────────────
  // The year slider never dims a claim. That default was set while arcs stood at a stand-in year;
  // claims now carry a transfer year, and whether the slider should dim by it is open (presentation.md).
  function applyState() {
    const sel = state.selected, lin = state.lineage, y = state.year;
    for (const mesh of segmentMeshes) {
      const { seg } = mesh.userData;
      const inSel = !sel || lin.has(seg.id);
      // A lifespan-only block never lights for a chosen year: its years on this territory are not known.
      const lit = seg.whole ? inSel && y === null : inSel && (y === null || (seg.start <= y && y <= seg.to));
      mesh.userData.lit = lit;
      mesh.userData.dim = !lit;
      mesh.material = seg.whole ? (lit ? mats.hollow : mats.hollowDim) : (lit ? mats.held : mats.heldDim);
      mesh.children[0].material = seg.whole ? (lit ? mats.hollowEdge : mats.hollowEdgeDim) : (lit ? mats.edge : mats.edgeDim);
    }
    for (const line of gapLines) {
      const g = line.userData.gap;
      const lit = !sel && (y === null || (g.start <= y && y <= g.to));
      line.userData.dim = !lit;
      line.material = lit ? mats.gap : mats.gapDim;
    }
    for (const group of claimObjects) {
      const d = group.userData;
      const lit = !sel || (lin.has(d.link.claim.source_id) && lin.has(d.link.claim.heir_polity_id));
      const open = state.openClaim === group;
      const quiet = !!state.openClaim?.userData.mid && !open; // while one claim is open, the others keep their line but lose their glow
      d.dim = !lit;
      d.parts.core.forEach(m => { m.material = lit ? d.m.core : d.m.dim; });
      d.parts.glow.visible = lit && !quiet;
      d.parts.haze.visible = lit && !quiet;
      d.parts.glow.material = open ? d.m.glowOpen : d.m.glow;
    }
    for (const line of candidateObjects) {
      const { edge } = line.userData;
      const lit = !sel || lin.has(edge.from) || lin.has(edge.to);
      line.userData.dim = !lit;
      line.material = lit ? mats.candidate : mats.candidateDim;
    }
    // The open claim's transfer year, written beside its arc.
    const drawnOpen = state.openClaim && state.openClaim.userData.mid;
    claimLabel.el.hidden = !drawnOpen;
    if (drawnOpen) {
      const link = state.openClaim.userData.link;
      claimLabel.pos.copy(state.openClaim.userData.mid);
      claimLabel.el.textContent = `${formatYear(link.year)}${link.standIn ? ' (stand-in)' : ''}`;
      claimLabel.el.style.color = MODE[link.claim.transfer_mode] || '#ffffff';
      measure([claimLabel]);
    }
    plane.visible = y !== null;
    if (y !== null) {
      plane.position.y = wy(y);
      yearLabel.pos.y = wy(y);
      yearLabel.el.textContent = formatYear(y);
      measure([yearLabel]);
    }
    refreshNameLabels();
    renderPanel();
    syncUrl();
    requestRender();
  }

  // The reading-list button that opened the panel; closing the panel gives it focus back.
  // A pointer click on the map clears it, so a mouse reader's focus is never moved.
  let opener = null;
  const returnFocus = () => { if (opener?.isConnected) opener.focus(); };
  function select(polityId) {
    state.selected = polityId && model.polityById.has(polityId) ? polityId : null;
    state.lineage = state.selected ? lineage(state.selected) : null;
    if (state.openClaim && state.selected) state.openClaim = null;
    applyRange();
    if (!state.selected) returnFocus();
  }
  function setYear(y) {
    if (y === 0) y = 1; // never shown as "0 CE", never written as year=0
    state.year = y;
    yearOut.textContent = y === null ? 'All years' : formatYear(y);
    yearClear.hidden = y === null;
    if (y !== null) yearInput.value = String(y);
    applyState();
  }

  // ── Panel: one claim, or the chosen polity; key: value lines ──────────────
  const claimsById = claimsByIdOf([...model.claims.map(l => l.claim), ...model.unplaced]);
  function renderPanel() {
    if (state.openClaim) panel.innerHTML = claimPanel(state.openClaim.userData.link);
    else if (state.selected) panel.innerHTML = polityPanel(state.selected);
    else { panel.hidden = true; return; }
    panel.hidden = false;
    panel.querySelector('.close').addEventListener('click', () => keepFocus(() => {
      if (state.openClaim) closeClaim(); else select(null);
    }));
    dock();
  }
  /** On phone the panel docks just above the legend and the zoom buttons, so the key stays readable. */
  const PHONE = matchMedia('(max-width: 40rem)');
  function dock() {
    if (!PHONE.matches || panel.hidden) { panel.style.bottom = ''; return; }
    const tops = [$('legend'), document.querySelector('.zoom')].filter(n => n && n.offsetParent && (n.childElementCount || n.textContent.trim())).map(n => n.getBoundingClientRect().top);
    if (!tops.length) { panel.style.bottom = ''; return; }
    panel.style.bottom = `${Math.round(panel.offsetParent.getBoundingClientRect().bottom - Math.min(...tops) + 6)}px`;
  }
  addEventListener('resize', dock);
  function claimPanel({ claim: c, year, standIn, unplaced, hollowEnds }) {
    const color = MODE[c.transfer_mode] || '#ffffff';
    const lines = [
      kv('from', claimPartyHtml(c.source_id, c.source_name, c.source_type)),
      kv('to', polityLink(c.heir_polity_id, c.heir_name)),
      kv('year', standIn ? `${esc(formatYear(year))}, the heir's first year (stand-in)` : esc(formatYear(c.transfer_year))),
      kv('mode', `<span style="color:${color}">${esc(MODE_WORD[c.transfer_mode] || transferModeText(c))}</span>`),
      kv('kind', esc(humanize(c.topology || '').toLowerCase())),
      kv('by', esc(humanize(c.mechanism || '').toLowerCase())),
    ];
    if (c.exclusivity) lines.push(kv('exclusivity', esc(c.exclusivity)));
    lines.push(kv('gap', c.temporal_gap_years > 0 ? `${c.temporal_gap_years} years` : 'none'));
    // Axis notes stay on one line, cut with an ellipsis; a line with a note is a button that opens it in full,
    // so the note is reachable by keyboard and touch, not only by a mouse title (TODO #98).
    for (const a of c.axes || []) {
      const body = `<b>${esc(humanize(a.axis).toLowerCase())}:</b> ${esc(a.stance || 'no stance')}${a.strength ? `, strength ${esc(a.strength)}` : ''}${a.note ? ` — ${esc(a.note)}` : ''}`;
      lines.push(a.note ? `<button type="button" class="kv one note" aria-expanded="false" title="${esc(a.note)}">${body}</button>` : `<p class="kv one">${body}</p>`);
    }
    const rivals = (c.contested_with || []).map(id => { const o = claimsById.get(id); return o ? polityLink(o.heir_polity_id, o.heir_name) : esc(humanize(id)); });
    if (rivals.length) lines.push(kv('contested with (computed)', andList(rivals), 'pn'));
    if (c.contested_with_source) lines.push(kv('contests its source (computed)', 'yes', 'pn'));
    const rec = c.recognition || [];
    if (rec.length) for (const r of rec) lines.push(kv(r.degree || 'recognition', claimPartyHtml(r.observer_id, r.observer_name, r.observer_type)));
    else lines.push(kv('recognition', 'none recorded'));
    if (c.provenance) lines.push(kv('cited', provenanceHtml(c.provenance)));
    if (unplaced) lines.push(kv('on the map', 'not drawn: a party holds none of these territories'));
    // An end on a lifespan-only block is a stand-in place, not a holding at that year (TODO #99).
    for (const e of hollowEnds || []) lines.push(kv('stand-in place', `${esc(nameOf(e.id))} on ${esc(placeName(e.territory))}, lifespan only`, 'pn'));
    return `<button type="button" class="close" aria-label="Close the claim">×</button><h2>Decided claim</h2>${lines.join('')}`;
  }
  function polityPanel(id) {
    const p = model.polityById.get(id);
    const n = model.claims.filter(l => state.lineage.has(l.claim.source_id) && state.lineage.has(l.claim.heir_polity_id)).length;
    const segs = model.segmentsByPolity.get(id) || [];
    const lines = [kv('years', esc(formatDateRange(p.start, p.end)))];
    for (const s of segs) lines.push(kv(placeName(s.territory), s.whole ? 'lifespan only' : esc(formatDateRange(s.start, s.end))));
    lines.push(model.claimsByPolity.has(id) ? kv('lineage', `${state.lineage.size} polities · ${n} ${n === 1 ? 'claim' : 'claims'} drawn`) : kv('decided claims', 'none yet'));
    return `<button type="button" class="close" aria-label="Clear the chosen polity">×</button><h2>${polityLink(id, p.name)}</h2>${lines.join('')}`;
  }

  function openClaim(group) {
    state.openClaim = group;
    applyState();
  }
  function closeClaim() { state.openClaim = null; applyState(); returnFocus(); }

  // ── Pointer: hover and click ──────────────────────────────────────────────
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  function pick(ev) {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    raycaster.params.Line.threshold = 6 * viewHeight / camera.zoom / stage.clientHeight; // about 6 px
    const hits = raycaster.intersectObjects(pickables, false).filter(h => h.point.y >= -0.01 && h.point.y <= height + 0.01);
    // The nearest lit thing wins; dimmed things answer only when nothing lit is under the pointer.
    hits.sort((a, b) => !!a.object.userData.dim - !!b.object.userData.dim || a.distance - b.distance);
    return hits[0]?.object || null;
  }

  function tipHtml(o) {
    const d = o.userData;
    if (d.kind === 'segment') {
      const s = d.seg;
      return `<b>${esc(nameOf(s.id))}</b><br>${esc(placeName(s.territory))}: ${s.whole ? `lifespan only, ${esc(formatDateRange(s.start, s.end))}` : esc(formatDateRange(s.start, s.end))}`;
    }
    if (d.kind === 'gap') return `${esc(placeName(d.col.id))}: no data yet, ${esc(formatYear(d.gap.start))} – ${esc(d.gap.to === NOW ? 'present' : formatYear(d.gap.to))}`;
    if (d.kind === 'claim') {
      const c = d.link.claim;
      return `<b>${esc(c.source_name)} → ${esc(c.heir_name)}</b><br>${esc(MODE_WORD[c.transfer_mode] || transferModeText(c))}, ${esc(formatYear(d.link.year))}${d.link.standIn ? ' (stand-in)' : ''}`;
    }
    if (d.kind === 'candidate') {
      // Same id sort as the drawing, so the text does not depend on which end is from.
      const [a, b] = d.edge.from < d.edge.to ? [d.edge.from, d.edge.to] : [d.edge.to, d.edge.from];
      return `<span class="pn">computed candidate: ${esc(nameOf(a))} · ${esc(nameOf(b))}</span>`;
    }
    return '';
  }

  let hoverFrame = 0, lastMove = null;
  renderer.domElement.addEventListener('pointermove', ev => {
    lastMove = ev;
    if (hoverFrame) return;
    hoverFrame = requestAnimationFrame(() => {
      hoverFrame = 0;
      if (lastMove.buttons) { tip.hidden = true; return; }
      const o = pick(lastMove);
      renderer.domElement.classList.toggle('pointing', !!o && o.userData.kind !== 'gap');
      // A block's name label shows while it is hovered, even where it gave way to a longer period.
      const hovered = o?.userData.kind === 'segment' ? o.userData.seg.id : null;
      if (hovered !== state.hoverSeg) { state.hoverSeg = hovered; refreshNameLabels(); requestRender(); }
      if (!o) { tip.hidden = true; return; }
      tip.innerHTML = tipHtml(o);
      tip.hidden = false;
      const r = stage.getBoundingClientRect();
      positionTip(lastMove.clientX - r.left, lastMove.clientY - r.top);
    });
  });
  renderer.domElement.addEventListener('pointerleave', () => {
    tip.hidden = true;
    if (state.hoverSeg) { state.hoverSeg = null; refreshNameLabels(); requestRender(); }
  });
  function positionTip(x, y) {
    const W = stage.clientWidth, w = tip.offsetWidth, h = tip.offsetHeight;
    tip.style.left = `${x + 14 + w > W ? x - w - 14 : x + 14}px`;
    tip.style.top = `${Math.max(y - h - 10, 4)}px`;
  }

  let down = null;
  renderer.domElement.addEventListener('pointerdown', ev => { down = { x: ev.clientX, y: ev.clientY }; });
  renderer.domElement.addEventListener('pointerup', ev => {
    if (!down || Math.hypot(ev.clientX - down.x, ev.clientY - down.y) > 5) return;
    down = null;
    tip.hidden = true;
    opener = null;
    const o = pick(ev);
    const kind = o?.userData.kind;
    if (kind === 'segment') select(state.selected === o.userData.seg.id ? null : o.userData.seg.id);
    else if (kind === 'claim') openClaim(claimObjects.find(g => g.userData === o.userData));
    else if (!o) { state.openClaim = null; select(null); }
  });
  addEventListener('keydown', ev => {
    if (ev.key !== 'Escape') return;
    keepFocus(() => { if (state.openClaim) closeClaim(); else if (state.selected) select(null); });
  });
  panel.addEventListener('click', ev => {
    const b = ev.target.closest('button.note');
    if (!b) return;
    const open = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', String(open));
    b.classList.toggle('one', !open);
  });
  /** Runs `close`; if focus was in the panel and the panel took it away, it lands on the drawing, not on <body> (TODO #98). */
  renderer.domElement.tabIndex = -1;
  function keepFocus(close) {
    const had = panel.contains(document.activeElement);
    close();
    const now = document.activeElement;
    const lost = !now || now === document.body || (panel.hidden && panel.contains(now)); // a hidden panel loses focus only later
    if (had && lost) renderer.domElement.focus({ preventScroll: true });
  }

  // ── Keyboard reach: every claim and claim party as a button ───────────────
  function buildReading() {
    const nav = $('reading');
    // The open list stops above the legend, so the key stays readable.
    nav.addEventListener('focusin', e => {
      if (nav.contains(e.relatedTarget)) return;
      const lg = document.getElementById('legend'); nav.style.maxHeight = '';
      if (!lg?.offsetParent || !lg.childElementCount) return;
      const L = lg.getBoundingClientRect(), R = nav.getBoundingClientRect();
      if (L.left < R.right && L.right > R.left && L.top < R.bottom) nav.style.maxHeight = `${Math.max(96, Math.floor(L.top - R.top - 6))}px`;
    });
    const parties = [...new Set(model.claims.flatMap(l => [l.claim.source_id, l.claim.heir_polity_id]))].sort((a, b) => nameOf(a).localeCompare(nameOf(b)));
    // Listed by transfer year, then id; data-claim keeps the index into model.claims.
    const ty = c => (Number.isInteger(c.transfer_year) ? c.transfer_year : Infinity);
    const byYearId = list => list.map((c, i) => i).sort((a, b) => {
      const ca = list[a], cb = list[b];
      return ty(ca) - ty(cb) || (ca.id < cb.id ? -1 : ca.id > cb.id ? 1 : 0);
    });
    const order = byYearId(model.claims.map(l => l.claim));
    nav.innerHTML = `<h2>Decided claims</h2><ul>${order.map(i => [model.claims[i], i]).map(([l, i]) => `<li><button type="button" data-claim="${i}"><span class="mode" style="--c:${MODE[l.claim.transfer_mode] || '#fff'}"></span>${esc(l.claim.source_name)} → ${esc(l.claim.heir_name)}, ${esc(formatYear(l.year))}</button></li>`).join('')}</ul>`
      + `<h2>Their polities</h2><ul>${parties.map(id => `<li><button type="button" data-polity="${esc(id)}">${esc(nameOf(id))}</button></li>`).join('')}</ul>`
      + (model.unplaced.length ? `<h2>Not drawn</h2><ul>${byYearId(model.unplaced).map(i => [model.unplaced[i], i]).map(([c, i]) => `<li><button type="button" data-unplaced="${i}">${esc(c.source_name)} → ${esc(c.heir_name)}${Number.isInteger(c.transfer_year) ? `, ${esc(formatYear(c.transfer_year))}` : ''}</button></li>`).join('')}</ul>` : '')
      // A territory with no position is a link to its own page, so the group can take focus and show (TODO #98).
      + (model.unmapped.length ? `<h2>No map position</h2><ul>${model.unmapped.map(id => `<li><a href="/territory/?id=${encodeURIComponent(id)}">${esc(placeName(id))}</a></li>`).join('')}</ul>` : '');
    nav.addEventListener('click', ev => {
      const b = ev.target.closest('button');
      if (!b) return;
      if (b.dataset.claim) openClaim(claimObjects.find(g => g.userData.link === model.claims[Number(b.dataset.claim)]));
      else if (b.dataset.unplaced) {
        // An undrawn claim opens its panel with no arc.
        const c = model.unplaced[Number(b.dataset.unplaced)];
        openClaim({ userData: { link: { claim: c, year: c.transfer_year, standIn: false, unplaced: true } } });
      } else if (b.dataset.polity) select(b.dataset.polity);
      else return;
      opener = b;
      panel.querySelector('.close')?.focus();
    });
  }

  // ── Year slider ───────────────────────────────────────────────────────────
  // There is no year 0 (BCE negative, CE positive): the slider steps from 1 BCE straight to 1 CE and back.
  yearInput.value = String(Math.round((model.y0 + NOW) / 2));
  let lastThumb = 1;
  yearInput.addEventListener('focus', () => { lastThumb = Number(yearInput.value) || 1; });
  yearInput.addEventListener('input', () => {
    let y = Number(yearInput.value);
    if (y === 0) {
      y = lastThumb > 0 ? -1 : 1; // the side the thumb came from decides
      if (y < Number(yearInput.min)) y = 1; // a range starting at 0 has no 1 BCE
    }
    setYear(y);
    lastThumb = y;
  });
  yearClear.addEventListener('click', () => setYear(null));

  // ── Year range ────────────────────────────────────────────────────────────
  /** The default range: lifespans of the chosen lineage, or of every claim party, plus 5% each side. */
  function defaultRange() {
    const ids = state.selected ? [...state.lineage] : [...model.claimsByPolity.keys()];
    let lo = Infinity, hi = -Infinity;
    for (const id of ids) {
      const p = model.polityById.get(id);
      if (!p || !model.segmentsByPolity.has(id)) continue;
      lo = Math.min(lo, p.start); hi = Math.max(hi, p.end ?? NOW);
    }
    if (!Number.isFinite(lo)) return { lo: model.y0, hi: NOW };
    const m = Math.max(Math.round((hi - lo) * RANGE_MARGIN), 5);
    return { lo: lo - m, hi: Math.min(hi + m, NOW) }; // no margin past the present: those years have no data by definition
  }
  const rangeButton = $('full-range');
  function applyRange(animate = true) {
    const r = state.fullRange ? { lo: model.y0, hi: NOW } : defaultRange();
    const changed = r.lo !== range.lo || r.hi !== range.hi;
    range.lo = r.lo; range.hi = r.hi;
    const s = height / ((range.hi - range.lo) * YEAR_UNITS);
    timeGroup.scale.y = s;
    timeGroup.position.y = -(range.lo - model.y0) * YEAR_UNITS * s;
    timeGroup.updateMatrixWorld(true);
    buildClaims();
    buildAxis();
    rebuildTickLabels();
    yearInput.min = String(range.lo);
    yearInput.max = String(range.hi);
    // The reader asked for this range (Fit button or a chosen polity): a year outside it is
    // cleared back to "All years", never clamped to a year nobody picked.
    if (state.year !== null && (state.year < range.lo || state.year > range.hi)) {
      state.year = null;
      yearOut.textContent = 'All years';
      yearClear.hidden = true;
    }
    if (state.year !== null) yearInput.value = String(state.year);
    rangeButton.setAttribute('aria-pressed', String(state.fullRange));
    rangeButton.textContent = state.fullRange ? (state.selected ? 'Fit to lineage' : 'Fit to claims') : 'Full range';
    writeCount();
    applyState();
    if (changed && started) setView(state.view, animate);
  }
  rangeButton.addEventListener('click', () => { state.fullRange = !state.fullRange; applyRange(); });

  // ── Computed candidates, on request ───────────────────────────────────────
  candButton.addEventListener('click', async () => {
    state.candidates = !state.candidates;
    candButton.setAttribute('aria-pressed', String(state.candidates));
    if (state.candidates && !candidateObjects.length) {
      let edges;
      try { edges = await cachedFetch('/api/succession'); } catch {
        state.candidates = false;
        candButton.setAttribute('aria-pressed', 'false');
        stateEl.textContent = 'The computed candidates could not be loaded from the server.';
        return;
      }
      // A candidate's from/to is ordering, not flow (graph.md), so a pair is keyed and drawn
      // without direction: ids sorted, anchored at the later of the two start years.
      const pairKey = (x, y) => (x < y ? `${x}|${y}` : `${y}|${x}`);
      const drawn = new Set(model.claims.map(l => pairKey(l.claim.source_id, l.claim.heir_polity_id)));
      for (const edge of edges) {
        // A pair already decided is drawn once, as its claim; a pair listed both ways is drawn once.
        const key = pairKey(edge.from, edge.to);
        if (drawn.has(key)) continue;
        drawn.add(key);
        const [a, b] = edge.from < edge.to ? [edge.from, edge.to] : [edge.to, edge.from];
        const pa = model.polityById.get(a), pb = model.polityById.get(b);
        if (!pa || !pb) continue;
        const link = placeLink(a, b, Math.max(pa.start, pb.start));
        if (!link) continue;
        const pts = linkCurve(link, centre, -1).getPoints(24); // built in timeGroup's units, like the blocks
        const dashes = [];
        for (let i = 0; i < pts.length - 1; i += 2) dashes.push(pts[i], pts[i + 1]); // drawn dashes: pencil, never a solid line
        const line = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(dashes), mats.candidate);
        line.userData = { kind: 'candidate', edge, link };
        candidateObjects.push(line);
        timeGroup.add(line);
      }
    }
    candidateObjects.forEach(l => { l.visible = state.candidates; });
    const kept = pickables.filter(o => o.userData.kind !== 'candidate');
    pickables.splice(0, pickables.length, ...kept, ...(state.candidates ? candidateObjects : []));
    writeCount();
    applyState();
  });

  // ── Resize, render ────────────────────────────────────────────────────────
  // Every resize keeps the frustum's aspect true; only a real change of size refits the camera,
  // so a phone's address bar showing or hiding does not throw away the reader's orbit and zoom.
  let interacting = false, refitPending = false;
  const REFIT_SHARE = 0.15; // a change of more than 15% in width or height counts as a new size
  controls.addEventListener('start', () => { interacting = true; });
  controls.addEventListener('end', () => {
    interacting = false;
    if (refitPending) { refitPending = false; refit(); }
  });
  function refit() { setView(state.view, false); }
  new ResizeObserver(() => {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false);
    setFrustum();
    if (started && fittedSize && (Math.abs(w - fittedSize.w) > fittedSize.w * REFIT_SHARE || Math.abs(h - fittedSize.h) > fittedSize.h * REFIT_SHARE)) {
      if (interacting) refitPending = true; else refit();
    }
    requestRender();
  }).observe(stage);

  let frame = 0;
  function requestRender() { if (!frame) frame = requestAnimationFrame(render); }
  function render(now) {
    frame = 0;
    if (tween) { stepTween(now); requestRender(); }
    // Blocks keep their width in map units, so they scale with the view, but never fall below MIN_BLOCK_PX.
    const minW = MIN_BLOCK_PX * (camera.top - camera.bottom) / camera.zoom / Math.max(stage.clientHeight, 1);
    for (const mesh of segmentMeshes) {
      const w = Math.max(mesh.userData.seg.col.laneWidth, minW);
      if (mesh.scale.x !== w) { mesh.scale.x = w; mesh.scale.z = w; }
    }
    axis.visible = sideOn();
    renderer.render(scene, camera);
    placeLabels();
  }

  /** The reader's choices in the address (presentation.md rule 7); a default is left out. */
  function syncUrl() {
    writeUrlState({
      view: state.view === 'overview' ? null : state.view,
      year: state.year,
      id: state.selected,
      range: state.fullRange ? 'full' : null,
    });
  }

  function writeCount() {
    const all = model.claims.length + model.unplaced.length;
    const claims = model.unplaced.length ? `${model.claims.length} of ${all} claims drawn` : `${all} decided claims`;
    const cand = state.candidates && candidateObjects.length ? ` · <span class="pn">${candidateObjects.length.toLocaleString('en')} candidate pairs drawn</span>` : '';
    $('count').innerHTML = `${model.columns.length} territories · ${claims}${cand}`;
  }

  function writeLegend() {
    const items = [];
    if (model.segments.some(s => !s.whole)) items.push(['solid', 'years held']);
    if (model.segments.some(s => s.whole)) items.push(['hollow', 'lifespan only']);
    if (model.columns.some(c => c.gaps.length)) items.push(['gap', 'no data yet']);
    const modes = new Set(model.claims.map(l => l.claim.transfer_mode));
    for (const m of Object.keys(MODE)) if (modes.has(m)) items.push([`arc" style="--c:${MODE[m]}`, MODE_WORD[m]]);
    $('legend').innerHTML = items.slice(0, 6).map(([cls, word]) => `<div><i class="${cls}"></i>${esc(word)}</div>`).join('');
  }

  // ── Start ─────────────────────────────────────────────────────────────────
  renderer.setSize(stage.clientWidth, stage.clientHeight, false);
  const url = readUrlState(); // `id` also reads the old `polity` key, so earlier links still open
  state.fullRange = url.range === 'full';
  state.year = url.year !== null && url.year >= model.y0 && url.year <= NOW ? url.year : null;
  state.selected = url.id && model.polityById.has(url.id) ? url.id : null;
  state.lineage = state.selected ? lineage(state.selected) : null;
  // Only a year from the URL widens the range: if it falls outside the default, start on the full span.
  if (state.year !== null && !state.fullRange) {
    const d = defaultRange();
    if (state.year < d.lo || state.year > d.hi) state.fullRange = true;
  }
  writeLegend();
  applyRange(false);
  if (yearInput.value === '0') yearInput.value = '1'; // the thumb never rests on the missing year 0
  buildReading();
  setYear(state.year);
  state.view = Object.hasOwn(VIEWS, url.view ?? '') ? url.view : 'overview';
  started = true;
  refit();
}

// ── Geometry helpers ────────────────────────────────────────────────────────

/** A link as a curve that bows sideways, never up or down, so it does not read as a later or earlier year. */
function linkCurve(link, centre, side = 1, yMap = yOf, loop = 3.2) {
  const a = new THREE.Vector3(link.from.x, yMap(link.fromYear), link.from.z);
  const b = new THREE.Vector3(link.to.x, yMap(link.toYear), link.to.z);
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const flat = new THREE.Vector3(b.x - a.x, 0, b.z - a.z);
  const d = flat.length();
  let bow;
  if (d < DISC_R * 2) {
    // Same column: bow away from the middle of the map.
    bow = new THREE.Vector3(link.from.col.x - centre.x, 0, link.from.col.z - centre.z);
    if (bow.lengthSq() < 1e-6) bow.set(1, 0, 0);
    bow.normalize().multiplyScalar(loop * side);
  } else {
    bow = new THREE.Vector3(-flat.z, 0, flat.x).normalize().multiplyScalar((d * 0.22 + 1) * side);
  }
  return new THREE.QuadraticBezierCurve3(a, mid.add(bow), b);
}

/**
 * The side view looks along the ground. Columns at the same longitude would
 * stand behind one another, so turn the view to the angle that keeps the
 * nearest pair of columns furthest apart on screen.
 */
function bestSideAzimuth(columns) {
  let best = 0, bestGap = -1;
  for (let deg = -60; deg <= 60; deg += 1) {
    const t = deg * Math.PI / 180;
    const u = columns.map(c => c.x * Math.cos(t) - c.z * Math.sin(t)).sort((a, b) => a - b);
    let gap = Infinity;
    for (let i = 1; i < u.length; i++) gap = Math.min(gap, u[i] - u[i - 1]);
    if (gap > bestGap + 1e-9 || (Math.abs(gap - bestGap) < 1e-9 && Math.abs(deg) < Math.abs(best))) { bestGap = gap; best = deg; }
  }
  return best * Math.PI / 180;
}

function circle(r, n) {
  const pts = [];
  for (let i = 0; i < n; i++) pts.push(new THREE.Vector3(Math.cos(2 * Math.PI * i / n) * r, 0, Math.sin(2 * Math.PI * i / n) * r));
  return new THREE.BufferGeometry().setFromPoints(pts);
}

/** Natural Earth land, flat at sea level and faint: a backdrop only. lon → x, lat → −z (north is away from the Timeline camera). */
function drawLand(geojson, mats) {
  const group = new THREE.Group();
  const coast = [];
  for (const f of geojson.features || []) {
    const polys = f.geometry?.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry?.type === 'MultiPolygon' ? f.geometry.coordinates : [];
    for (const rings of polys) {
      const shape = new THREE.Shape(rings[0].map(([lon, lat]) => new THREE.Vector2(lon, lat)));
      rings.slice(1).forEach(h => shape.holes.push(new THREE.Path(h.map(([lon, lat]) => new THREE.Vector2(lon, lat)))));
      const geo = new THREE.ShapeGeometry(shape);
      geo.rotateX(-Math.PI / 2);
      group.add(new THREE.Mesh(geo, mats.land));
      for (const ring of rings) for (let i = 0; i < ring.length - 1; i++) {
        coast.push(new THREE.Vector3(ring[i][0], 0.01, -ring[i][1]), new THREE.Vector3(ring[i + 1][0], 0.01, -ring[i + 1][1]));
      }
    }
  }
  group.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(coast), mats.coast));
  group.position.y = -0.12;
  return group;
}

/**
 * The night palette. Claims glow in their mode colour and dim in the same hue, never pencil;
 * computed candidates are always thin pencil; lifespan-only blocks are outlines with a faint fill.
 */
function makeMaterials() {
  const basic = (color, extra = {}) => new THREE.MeshBasicMaterial({ color, ...extra });
  const line = (color, extra = {}) => new THREE.LineBasicMaterial({ color, transparent: true, ...extra });
  const dashed = (color, extra = {}) => new THREE.LineDashedMaterial({ color, transparent: true, dashSize: 0.35, gapSize: 0.3, ...extra });
  const glow = (color, opacity) => basic(color, { transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false });
  const clipped = [];
  let planes = null;
  const clip = mat => { clipped.push(mat); if (planes) mat.clippingPlanes = planes; return mat; };
  const modes = new Map();
  const m = {
    land: basic(C.land, { side: THREE.DoubleSide }),
    coast: line(C.coast),
    disc: basic(C.night),
    rim: line(C.rim, { opacity: 0.9 }),
    held: clip(basic(C.held)),
    heldDim: clip(basic(C.held, { transparent: true, opacity: 0.09, depthWrite: false })),
    hollow: clip(basic(C.hollow, { transparent: true, opacity: 0.07, depthWrite: false })),
    hollowDim: clip(basic(C.hollow, { transparent: true, opacity: 0.02, depthWrite: false })),
    edge: clip(line(C.night, { opacity: 0.7 })),
    edgeDim: clip(line(C.night, { opacity: 0.05, depthWrite: false })),
    hollowEdge: clip(line(C.hollow, { opacity: 0.85 })),
    hollowEdgeDim: clip(line(C.hollow, { opacity: 0.14, depthWrite: false })),
    gap: clip(dashed(C.gap, { opacity: 0.9 })),
    gapDim: clip(dashed(C.gap, { opacity: 0.18 })),
    candidate: clip(line(C.pencil, { opacity: 0.6 })),
    candidateDim: clip(line(C.pencil, { opacity: 0.1, depthWrite: false })),
    axis: clip(line(C.axis, { opacity: 0.7 })),
    plane: clip(basic(C.cursor, { transparent: true, opacity: 0.05, side: THREE.DoubleSide, depthWrite: false })),
    planeEdge: clip(line(C.cursor, { opacity: 0.6 })),
    hit: new THREE.MeshBasicMaterial({ visible: false }),
    clip(p) { planes = p; clipped.forEach(mat => { mat.clippingPlanes = p; }); },
    mode(key) {
      if (!modes.has(key)) {
        const color = MODE[key] || '#ffffff';
        modes.set(key, {
          core: clip(basic(color)),
          dim: clip(basic(color, { transparent: true, opacity: 0.18, depthWrite: false })),
          glow: clip(glow(color, 0.22)),
          glowOpen: clip(glow(color, 0.5)),
          haze: clip(glow(color, 0.07)),
        });
      }
      return modes.get(key);
    },
  };
  return m;
}
