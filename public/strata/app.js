/**
 * Strata: time as height, on a map.
 * Each territory is a disc at its lat/lon on a flat equirectangular map. Above
 * it, time rises: one block per polity for each period it held that territory
 * (polity_territory through /api/territory), so the land stays put and rulers
 * layer. Years with no holder in the data are drawn as a dashed "no data yet"
 * line, not hidden. Decided claims (/api/claim, ink) are thick green arcs with
 * an arrowhead; computed candidates (/api/succession, pencil) stay hidden until
 * asked for and are always thin, dashed and grey.
 * Data comes only from /api/*; the base map is a vendored public-domain file.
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

const stage = document.getElementById('stage');
const stateEl = document.getElementById('state');
const labelsEl = document.getElementById('labels');
const tip = document.getElementById('tip');
const selectionSlip = document.getElementById('strata-selection');
const claimSlip = document.getElementById('claim-slip');
const statusEl = document.getElementById('status');
const yearInput = document.getElementById('year');
const yearOut = document.getElementById('year-out');
const yearClear = document.getElementById('year-clear');
const candidateBox = document.getElementById('candidates');
const candidateKey = document.getElementById('candidate-key');
const params = new URLSearchParams(location.search);

const state = { year: null, selected: null, view: 'overview', openClaim: null, fullRange: false, hoverSeg: null };
const yOf = year => (year - model.y0) * YEAR_UNITS;
const model = { y0: 0, columns: [], segments: [], segmentsByPolity: new Map(), claims: [], unplaced: [], polityById: new Map(), claimsByPolity: new Map() };

init();

async function init() {
  let territories, polities, claims;
  try {
    [territories, polities, claims] = await Promise.all([cachedFetch('/api/territory'), cachedFetch('/api/polity'), cachedFetch('/api/claim')]);
  } catch {
    renderLoadError(stateEl, 'The territories, polities and claims');
    return;
  }
  const land = await cachedFetch('/shared/vendor/ne_110m_land.geojson').catch(() => null);
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true });
  } catch {
    stateEl.className = 'state state-error';
    stateEl.textContent = 'This page draws in 3D with WebGL, which this browser has turned off or does not support.';
    return;
  }
  stateEl.remove();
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
  return merged.map(h => ({ ...h, to: h.end ?? NOW })).sort((a, b) => a.start - b.start || a.to - b.to);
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
    // Greedy lanes: a holder takes the first lane free by its start year.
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
 * Where a link between two polities is drawn: at a claim's transfer year, or
 * at the heir's start year when no year is given (computed candidates, or a
 * claim without one; `stand_in` says which). Pick the source and heir blocks
 * nearest that year, then prefer the same territory, then the nearest one.
 * Each end is clamped into its own block, so a claim with a gap rises from the
 * end of the source to the heir's block at the transfer year.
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
    const cost = [off(s) + off(h), s.territory === h.territory ? 0 : 1, geo];
    if (!best || cost[0] < best.cost[0] || (cost[0] === best.cost[0] && (cost[1] < best.cost[1] || (cost[1] === best.cost[1] && cost[2] < best.cost[2])))) {
      best = { cost, s, h };
    }
  }
  const clamp = (y, seg) => Math.min(Math.max(y, seg.start), seg.to);
  return { from: best.s, to: best.h, fromYear: clamp(year, best.s), toYear: clamp(year, best.h), year, standIn };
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

// ── Scene ───────────────────────────────────────────────────────────────────

function start(renderer, land) {
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 4000);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  stage.prepend(renderer.domElement);
  renderer.domElement.setAttribute('role', 'img');
  renderer.domElement.setAttribute('aria-label', 'Territories on a map with time rising above each; blocks are periods held and green arcs are decided claims of succession.');

  const mats = makeMaterials();
  const xs = model.columns.map(c => c.x), zs = model.columns.map(c => c.z);
  const bounds = { minX: Math.min(...xs) - MARGIN, maxX: Math.max(...xs) + MARGIN, minZ: Math.min(...zs) - MARGIN, maxZ: Math.max(...zs) + MARGIN };
  const centre = new THREE.Vector3((bounds.minX + bounds.maxX) / 2, 0, (bounds.minZ + bounds.maxZ) / 2);
  // Whatever year range is shown stands this tall: half the map's width. Within a view the scale stays linear.
  const height = (bounds.maxX - bounds.minX) / 2;

  // The shown year range. Time objects are built once at YEAR_UNITS inside timeGroup, which is
  // stretched and shifted so range.lo sits on the ground and range.hi at `height`; two clipping
  // planes cut off what lies outside. Claims, axis and year plane are placed in world units by wy().
  const range = { lo: model.y0, hi: NOW };
  const wy = year => (year - range.lo) / (range.hi - range.lo) * height;
  const clipLo = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const clipHi = new THREE.Plane(new THREE.Vector3(0, -1, 0), height);
  renderer.localClippingEnabled = true;
  for (const key of ['held', 'heldDim', 'decided', 'decidedDim', 'edge', 'edgeDim', 'gap', 'gapDim', 'claim', 'claimDim', 'candidate', 'candidateDim', 'axis', 'plane', 'planeEdge']) {
    mats[key].clippingPlanes = [clipLo, clipHi];
  }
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
    const inset = y1 - y0 > 0.3 ? 0.03 : 0; // a hairline of paper between successive holders
    const h = Math.max(y1 - y0 - 2 * inset, MIN_H);
    const decided = model.claimsByPolity.has(seg.id);
    const mesh = new THREE.Mesh(blockGeo, decided ? mats.decided : mats.held);
    mesh.scale.set(seg.col.laneWidth, h, seg.col.laneWidth);
    mesh.position.set(seg.x, y0 + inset + h / 2, seg.z);
    mesh.userData = { kind: 'segment', seg, decided };
    const edges = new THREE.LineSegments(blockEdges, mats.edge);
    mesh.add(edges);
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
    const curve = linkCurve(link, centre, 1, wy);
    const group = new THREE.Group();
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.13, 8), mats.claim);
    const tangent = curve.getTangentAt(1);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1, 12), mats.claim);
    cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tangent);
    cone.position.copy(curve.getPointAt(1)).addScaledVector(tangent, -0.5);
    // A wider, unseen tube takes the pointer, so a thin arc is easy to hover and click.
    const hit = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.5, 6), mats.hit);
    group.add(tube, cone, hit);
    group.userData = { kind: 'claim', link, mid: curve.getPointAt(0.5), parts: [tube, cone] };
    tube.userData = cone.userData = hit.userData = group.userData;
    claimLayer.add(group);
    claimObjects.push(group);
    pickables.push(hit, cone);
  }
    if (state.openClaim) state.openClaim = claimObjects.find(g => g.userData.link === state.openClaim.userData.link) || null;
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

  // ── Labels laid over the canvas ───────────────────────────────────────────
  const labels = [];
  function addLabel(cls, text, pos, priority) {
    const el = document.createElement('span');
    el.className = cls;
    el.textContent = text;
    labelsEl.append(el);
    const label = { el, pos, priority, rank: 0, w: 0, h: 0 };
    labels.push(label);
    return label;
  }
  model.columns.forEach(c => addLabel('strata-label', placeName(c.id), new THREE.Vector3(c.x, 0, c.z + DISC_R), 0));
  let tickLabels = [];
  function rebuildTickLabels() {
    tickLabels.forEach(l => { l.el.remove(); labels.splice(labels.indexOf(l), 1); });
    // There is no year 0, so that tick is labelled and placed at 1 CE.
    tickLabels = tickYears().map(y => addLabel('strata-tick', formatYear(y || 1), new THREE.Vector3(axisX - 0.8, wy(y || 1), axisZ), 1));
    tickLabels.forEach(l => { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; });
  }
  const yearLabel = addLabel('strata-yearlabel', '', new THREE.Vector3(bounds.maxX, 0, bounds.maxZ), 0);
  let nameLabels = [];
  labels.forEach(l => { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; });

  function refreshNameLabels() {
    nameLabels.forEach(l => { l.el.remove(); labels.splice(labels.indexOf(l), 1); });
    nameLabels = [];
    const seen = new Set();
    for (const mesh of segmentMeshes) {
      const { seg } = mesh.userData;
      if (!mesh.userData.lit) continue;
      let pos;
      if (state.year !== null) pos = new THREE.Vector3(seg.x, wy(state.year), seg.z);
      else if (state.selected ? state.lineage.has(seg.id) || seg.id === state.hoverSeg : mesh.userData.decided || seg.id === state.hoverSeg) {
        // Mid-height of the part of the block inside the shown range.
        const lo = Math.max(seg.start, range.lo), hi = Math.min(seg.to, range.hi);
        if (lo > hi) continue;
        pos = new THREE.Vector3(seg.x, wy((lo + hi) / 2), seg.z);
      } else continue;
      const key = `${seg.id}|${seg.territory}`;
      if (seen.has(key)) continue;
      seen.add(key);
      pos.x += seg.col.laneWidth / 2;
      const name = model.polityById.get(seg.id)?.name || seg.id;
      // Labels that collide give way by importance: the longer the held period, the more important.
      const l = addLabel('strata-name', name, pos, seg.id === state.hoverSeg ? -1 : seg.id === state.selected ? 2 : 3);
      l.rank = seg.to - seg.start;
      l.w = l.el.offsetWidth; l.h = l.el.offsetHeight;
      nameLabels.push(l);
    }
  }

  const v3 = new THREE.Vector3();
  function toScreen(pos) {
    v3.copy(pos).project(camera);
    return { x: (v3.x + 1) / 2 * stage.clientWidth, y: (1 - v3.y) / 2 * stage.clientHeight, ok: Math.abs(v3.z) <= 1 };
  }
  // The year axis reads true only when the view looks along the ground; seen from above
  // or obliquely, depth would shift heights against it, so it is hidden there.
  const sideOn = () => Math.abs(camera.getWorldDirection(v3).y) < 0.2;
  function placeLabels() {
    const taken = [];
    const W = stage.clientWidth, H = stage.clientHeight;
    const showAxis = sideOn();
    for (const l of [...labels].sort((a, b) => a.priority - b.priority || b.rank - a.rank)) {
      const outside = l.pos.y < -0.01 || l.pos.y > height + 0.01;
      if (outside || (l === yearLabel && state.year === null) || (l.el.className === 'strata-tick' && !showAxis)) { l.el.hidden = true; continue; }
      const p = toScreen(l.pos);
      // Boxes roughly match each class's CSS transform, enough to stop overlaps.
      const cls = l.el.className;
      const box = cls === 'strata-tick' ? [p.x - l.w, p.y - l.h / 2] : cls === 'strata-name' ? [p.x + 6, p.y - l.h / 2] : cls === 'strata-yearlabel' ? [p.x + 6, p.y - l.h] : [p.x - l.w / 2, p.y + 6];
      const r = { x0: box[0], y0: box[1], x1: box[0] + l.w, y1: box[1] + l.h };
      const hit = !p.ok || r.x1 < 0 || r.x0 > W || r.y1 < 0 || r.y0 > H || taken.some(t => r.x0 < t.x1 && r.x1 > t.x0 && r.y0 < t.y1 && r.y1 > t.y0);
      l.el.hidden = hit;
      if (hit) continue;
      taken.push(r);
      l.el.style.left = `${p.x}px`;
      l.el.style.top = `${p.y}px`;
    }
    if (state.openClaim) positionSlip(claimSlip, toScreen(state.openClaim.userData.mid));
  }

  // ── State → appearance ────────────────────────────────────────────────────
  // The year slider never dims a claim. That default was set while arcs stood at a stand-in year;
  // claims now carry a transfer year, and whether the slider should dim by it is open (presentation.md).
  function applyState() {
    const sel = state.selected, lin = state.lineage, y = state.year;
    for (const mesh of segmentMeshes) {
      const { seg, decided } = mesh.userData;
      const lit = (!sel || lin.has(seg.id)) && (y === null || (seg.start <= y && y <= seg.to));
      mesh.userData.lit = lit;
      mesh.material = decided ? (lit ? mats.decided : mats.decidedDim) : (lit ? mats.held : mats.heldDim);
      mesh.children[0].material = lit ? mats.edge : mats.edgeDim;
    }
    for (const line of gapLines) {
      const g = line.userData.gap;
      line.material = !sel && (y === null || (g.start <= y && y <= g.to)) ? mats.gap : mats.gapDim;
    }
    for (const group of claimObjects) {
      const { link } = group.userData;
      const lit = !sel || (lin.has(link.claim.source_id) && lin.has(link.claim.heir_polity_id));
      group.userData.parts.forEach(m => { m.material = lit ? mats.claim : mats.claimDim; });
    }
    for (const line of candidateObjects) {
      const { edge } = line.userData;
      const lit = !sel || lin.has(edge.from) || lin.has(edge.to);
      line.material = lit ? mats.candidate : mats.candidateDim;
    }
    plane.visible = y !== null;
    if (y !== null) {
      plane.position.y = wy(y);
      yearLabel.pos.y = wy(y);
      yearLabel.el.textContent = formatYear(y);
      yearLabel.w = yearLabel.el.offsetWidth; yearLabel.h = yearLabel.el.offsetHeight;
    }
    refreshNameLabels();
    renderSelectionSlip();
    syncUrl();
    requestRender();
  }

  function select(polityId) {
    state.selected = polityId && model.polityById.has(polityId) ? polityId : null;
    state.lineage = state.selected ? lineage(state.selected) : null;
    applyRange();
  }
  function setYear(y) {
    state.year = y;
    yearOut.textContent = y === null ? 'All years' : formatYear(y);
    yearClear.hidden = y === null;
    if (y !== null) yearInput.value = String(y);
    applyState();
  }

  function renderSelectionSlip() {
    const id = state.selected;
    if (!id) { selectionSlip.hidden = true; return; }
    const p = model.polityById.get(id);
    const linked = model.claims.filter(l => state.lineage.has(l.claim.source_id) && state.lineage.has(l.claim.heir_polity_id)).length;
    selectionSlip.innerHTML = `<button type="button" class="close" aria-label="Clear the chosen polity">×</button>
      <h3><a href="/polity/?id=${encodeURIComponent(id)}">${esc(p.name)}</a></h3>
      <p>${esc(formatDateRange(p.start, p.end))}</p>
      <p>${model.claimsByPolity.has(id)
        ? `Lineage through decided claims: ${state.lineage.size} ${state.lineage.size === 1 ? 'polity' : 'polities'}, ${linked} ${linked === 1 ? 'claim' : 'claims'} drawn.`
        : 'No decided claim touches this polity yet.'}</p>`;
    selectionSlip.hidden = false;
    selectionSlip.querySelector('.close').addEventListener('click', () => select(null));
  }

  function openClaim(group) {
    state.openClaim = group;
    const { claim, year, standIn } = group.userData.link;
    const heir = model.polityById.get(claim.heir_polity_id);
    const byId = claimsByIdOf([...model.claims.map(l => l.claim), ...model.unplaced]);
    const axes = (claim.axes || []).map(a => `<li><b>${esc(humanize(a.axis))}</b> ${esc(a.stance)}${a.strength ? `, strength ${esc(a.strength)}` : ''}${a.note ? `: ${esc(a.note)}` : ''}</li>`).join('');
    const gap = claim.temporal_gap_years > 0 ? `${claim.temporal_gap_years}-year gap` : 'no gap';
    claimSlip.innerHTML = `<button type="button" class="close" aria-label="Close the claim">×</button>
      <h3>${claimSentenceHtml(claim)}</h3>
      <p class="claim-meta">${esc(humanize([claim.topology, claim.mechanism].filter(Boolean).join(' by ')))}; ${esc(transferModeText(claim))} ${esc(transferYearText(claim))}; ${esc(claim.exclusivity || 'exclusivity not recorded')}; ${esc(gap)}.</p>
      ${axes ? `<ul class="claim-axes">${axes}</ul>` : '<p class="claim-meta">No axes recorded.</p>'}
      ${contestHtml(claim, byId)}
      <p class="claim-meta">${recognitionSummaryHtml(claim)}</p>
      <p class="claim-meta claim-cited">Source: ${provenanceHtml(claim.provenance)}</p>
      ${standIn ? `<p class="claim-meta">This claim records no transfer year, so it is drawn at ${esc(heir?.name || claim.heir_polity_id)}'s first year, ${esc(formatYear(year))}, a stand-in, not a date of transfer.</p>` : ''}
      ${claimGlossaryHtml(['axes', 'mode', 'exclusivity', 'gap', 'contest'])}`;
    claimSlip.hidden = false;
    claimSlip.querySelector('.close').addEventListener('click', closeClaim);
    claimSlip.querySelector('details').addEventListener('toggle', requestRender);
    requestRender();
  }
  function closeClaim() { state.openClaim = null; claimSlip.hidden = true; requestRender(); }
  function positionSlip(el, p) {
    const W = stage.clientWidth, H = stage.clientHeight;
    const w = el.offsetWidth, h = el.offsetHeight;
    el.style.left = `${Math.min(Math.max(p.x + 16, 8), Math.max(W - w - 8, 8))}px`;
    el.style.top = `${Math.min(Math.max(p.y - h / 2, 8), Math.max(H - h - 8, 8))}px`;
  }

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
    hits.sort((a, b) => isDim(a.object) - isDim(b.object) || a.distance - b.distance);
    return hits[0]?.object || null;
  }
  const isDim = o => [mats.heldDim, mats.decidedDim, mats.gapDim, mats.claimDim, mats.candidateDim]
    .includes(o.userData.kind === 'claim' ? o.userData.parts[0].material : o.material);

  function tipHtml(o) {
    const d = o.userData;
    if (d.kind === 'segment') {
      const s = d.seg, p = model.polityById.get(s.id);
      const n = model.claimsByPolity.get(s.id)?.length || 0;
      return `<b>${esc(p?.name || s.id)}</b><br>Held ${esc(placeName(s.territory))}: ${esc(formatDateRange(s.start, s.end))}<br>Polity: ${esc(formatDateRange(p?.start, p?.end))}${n ? `<br>In ${n} decided ${n === 1 ? 'claim' : 'claims'}` : ''}`;
    }
    if (d.kind === 'gap') return `No holder of ${esc(placeName(d.col.id))} recorded, ${esc(formatYear(d.gap.start))} – ${esc(d.gap.to === NOW ? 'present' : formatYear(d.gap.to))}.<br>Not yet curated; it does not mean nothing happened.`;
    if (d.kind === 'claim') return `<b>${esc(d.link.claim.source_name)} → ${esc(d.link.claim.heir_name)}</b><br>Decided claim: ${esc(humanize(d.link.claim.mechanism || '').toLowerCase())}. Click for its terms.`;
    if (d.kind === 'candidate') return `<span class="pencil">Computed overlap: ${esc(nameOf(d.edge.from))} and ${esc(nameOf(d.edge.to))}. A script found it; nobody has judged it, so it is not a claim of succession.</span>`;
    return '';
  }
  const nameOf = id => model.polityById.get(id)?.name || id;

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
    const o = pick(ev);
    const kind = o?.userData.kind;
    if (kind === 'segment') select(state.selected === o.userData.seg.id ? null : o.userData.seg.id);
    else if (kind === 'claim') openClaim(claimObjects.find(g => g.userData === o.userData));
    else if (!o) { closeClaim(); select(null); }
  });
  addEventListener('keydown', ev => {
    if (ev.key !== 'Escape') return;
    if (state.openClaim) closeClaim(); else if (state.selected) select(null);
  });

  // ── Year slider ───────────────────────────────────────────────────────────
  yearInput.value = String(Math.round((model.y0 + NOW) / 2));
  yearInput.addEventListener('input', () => setYear(Number(yearInput.value)));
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
  const rangeButton = document.getElementById('full-range');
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
    writeStatus();
    applyState();
    if (changed && started) setView(state.view, animate);
  }
  rangeButton.addEventListener('click', () => { state.fullRange = !state.fullRange; applyRange(); });

  // ── Computed candidates, on request ───────────────────────────────────────
  candidateBox.addEventListener('change', async () => {
    candidateKey.hidden = !candidateBox.checked;
    if (candidateBox.checked && !candidateObjects.length) {
      let edges;
      try { edges = await cachedFetch('/api/succession'); } catch {
        candidateBox.checked = false; candidateKey.hidden = true;
        statusEl.textContent = 'The computed overlaps could not be loaded from the server.';
        return;
      }
      const decided = new Set(model.claims.map(l => `${l.claim.source_id}>${l.claim.heir_polity_id}`));
      for (const edge of edges) {
        // A pair already decided is drawn once, as its claim.
        if (decided.has(`${edge.from}>${edge.to}`)) continue;
        const link = placeLink(edge.from, edge.to);
        if (!link) continue;
        const pts = linkCurve(link, centre, -1).getPoints(24); // built in timeGroup's units, like the blocks
        const dashes = [];
        for (let i = 0; i < pts.length - 1; i += 2) dashes.push(pts[i], pts[i + 1]); // drawn dashes: pencil, never a solid line
        const line = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(dashes), mats.candidate);
        line.userData = { kind: 'candidate', edge, link };
        candidateObjects.push(line);
        timeGroup.add(line);
      }
      writeStatus();
    }
    candidateObjects.forEach(l => { l.visible = candidateBox.checked; });
    const kept = pickables.filter(o => o.userData.kind !== 'candidate');
    pickables.splice(0, pickables.length, ...kept, ...(candidateBox.checked ? candidateObjects : []));
    applyState();
  });

  // ── Theme, resize, render ─────────────────────────────────────────────────
  function applyTheme() {
    const css = getComputedStyle(document.documentElement);
    const token = name => css.getPropertyValue(name).trim();
    scene.background = new THREE.Color(token('--paper'));
    for (const [, m] of Object.entries(mats)) if (m.userData.token) m.color.set(token(m.userData.token));
    requestRender();
  }
  document.addEventListener('themechange', applyTheme);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);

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

  function syncUrl() {
    const q = new URLSearchParams();
    if (state.view !== 'overview') q.set('view', state.view);
    if (state.year !== null) q.set('year', String(state.year));
    if (state.selected) q.set('polity', state.selected);
    if (state.fullRange) q.set('range', 'full');
    const s = q.toString();
    history.replaceState(null, '', s ? `?${s}` : location.pathname);
  }

  function writeStatus() {
    const per1000 = Math.round(height / (range.hi - range.lo) * 1000 * 10) / 10;
    const parts = [`${model.columns.length} territories, ${model.segmentsByPolity.size} polities, ${model.segments.length} held periods and ${model.claims.length} of ${model.claims.length + model.unplaced.length} decided claims drawn.`,
      `Each arc stands at the claim's transfer year, from the source's block nearest that year to the heir's${model.claims.some(l => l.standIn) ? '; a claim with no transfer year stands at the heir\'s first year, a stand-in' : ''}. The year slider does not dim claims.`,
      `Shown: ${formatYear(range.lo)} to ${formatYear(range.hi)}${state.fullRange ? ', the full span' : state.selected ? ', the chosen lineage plus 5% each side (at least 5 years)' : ', the span of the decided claims plus 5% each side (at least 5 years)'}. Time rises at a constant rate: 1,000 years stand as tall as ${per1000} degrees of the map. Read years against the axis in Timeline, or with the year slider in any view. Hover a block for its years; click it to follow its lineage, and click an arc for the claim.`];
    if (candidateObjects.length) parts.push(`${candidateObjects.length} computed overlaps among these polities are drawn in pencil.`);
    if (model.unplaced.length) parts.push(`Not drawn, because a party has no period on these territories: ${model.unplaced.map(c => `${c.source_name} → ${c.heir_name}`).join('; ')}.`);
    if (model.unmapped.length) parts.push(`No map position yet: ${model.unmapped.map(placeName).join(', ')}.`);
    statusEl.textContent = parts.join(' ');
  }

  // ── Start ─────────────────────────────────────────────────────────────────
  renderer.setSize(stage.clientWidth, stage.clientHeight, false);
  applyTheme();
  state.fullRange = params.get('range') === 'full';
  const startYear = Number.parseInt(params.get('year'), 10);
  state.year = Number.isInteger(startYear) && startYear >= model.y0 && startYear <= NOW ? startYear : null;
  const startPolity = params.get('polity');
  state.selected = startPolity && model.polityById.has(startPolity) ? startPolity : null;
  state.lineage = state.selected ? lineage(state.selected) : null;
  // Only a year from the URL widens the range: if it falls outside the default, start on the full span.
  if (state.year !== null && !state.fullRange) {
    const d = defaultRange();
    if (state.year < d.lo || state.year > d.hi) state.fullRange = true;
  }
  applyRange(false);
  setYear(state.year);
  state.view = VIEWS[params.get('view')] ? params.get('view') : 'overview';
  started = true;
  refit();
}

// ── Geometry helpers ────────────────────────────────────────────────────────

/** A link as a curve that bows sideways, never up or down, so it does not read as a later or earlier year. */
function linkCurve(link, centre, side = 1, yMap = yOf) {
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
    bow.normalize().multiplyScalar(3.2 * side);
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

/** Natural Earth land, flat at sea level: lon → x, lat → −z (north is away from the Timeline camera). */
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
 * Every colour is a Reading Room token, re-read on a theme change.
 * Ink (--binding) marks decided claims; computed candidates take --pencil,
 * thin and dashed. "Dim" keeps a claim in ink (--binding-dim), never pencil.
 */
function makeMaterials() {
  const basic = (token, extra = {}) => { const m = new THREE.MeshBasicMaterial({ transparent: true, ...extra }); m.userData.token = token; return m; };
  const line = (token, extra = {}) => { const m = new THREE.LineBasicMaterial({ transparent: true, ...extra }); m.userData.token = token; return m; };
  const dashed = (token, extra = {}) => { const m = new THREE.LineDashedMaterial({ transparent: true, dashSize: 0.35, gapSize: 0.3, ...extra }); m.userData.token = token; return m; };
  return {
    land: basic('--paper-raised', { side: THREE.DoubleSide, transparent: false }),
    coast: line('--rule'),
    disc: basic('--paper', { transparent: false }),
    rim: line('--ink'),
    held: basic('--ink-soft'),
    heldDim: basic('--ink-soft', { opacity: 0.12, depthWrite: false }),
    decided: basic('--binding'),
    decidedDim: basic('--binding', { opacity: 0.14, depthWrite: false }),
    edge: line('--paper'),
    edgeDim: line('--paper', { opacity: 0.1, depthWrite: false }),
    gap: dashed('--field-edge'),
    gapDim: dashed('--field-edge', { opacity: 0.2 }),
    claim: basic('--binding'),
    claimDim: basic('--binding-dim', { opacity: 0.35, depthWrite: false }),
    candidate: line('--pencil', { opacity: 0.75 }),
    candidateDim: line('--pencil', { opacity: 0.12, depthWrite: false }),
    axis: line('--ink-soft'),
    plane: basic('--ink', { opacity: 0.07, side: THREE.DoubleSide, depthWrite: false }),
    planeEdge: line('--ink', { opacity: 0.6 }),
    hit: new THREE.MeshBasicMaterial({ visible: false }),
  };
}
