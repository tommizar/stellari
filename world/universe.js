import { MULTIVERSE } from "./generated/navigationData.js";

export const UNIVERSE_SIZE = { width: 1600, height: 1000 };
const PLANET_POSITIONS = [
  [800, 500], [400, 250], [1200, 250], [300, 700], [800, 800], [1300, 700],
];

export function universeObjects(universeId) {
  const index = MULTIVERSE.universes.findIndex(item => item.id === universeId);
  if (index < 0) throw new Error(`Universo sconosciuto: ${universeId}`);
  const universe = MULTIVERSE.universes[index];
  const planets = universe.systems.flatMap(system => system.planets.map(planet => ({ planet, system })));
  if (planets.length > PLANET_POSITIONS.length) throw new Error(`Troppe orbite per ${universeId}`);
  const bodies = planets.map(({ planet, system }, i) => ({
    id: planet.id, name: planet.name, kind: "planet", biome: planet.biome, systemId: system.id,
    x: PLANET_POSITIONS[(i + index) % PLANET_POSITIONS.length][0],
    y: PLANET_POSITIONS[(i + index) % PLANET_POSITIONS.length][1], radius: 62,
  }));
  const previous = MULTIVERSE.universes[(index + MULTIVERSE.universes.length - 1) % MULTIVERSE.universes.length];
  const next = MULTIVERSE.universes[(index + 1) % MULTIVERSE.universes.length];
  return [
    ...bodies,
    { id: `${universeId}:west`, name: `Varco ${previous.name}`, kind: "wormhole", x: 120, y: 120, radius: 35, destination: previous.id, arrival: "east" },
    { id: `${universeId}:east`, name: `Varco ${next.name}`, kind: "wormhole", x: 1480, y: 120, radius: 35, destination: next.id, arrival: "west" },
    { id: `${universeId}:station`, name: index === 0 ? "Stazione Iris" : `Stazione ${universe.name}`, kind: "station", x: 350, y: 465, radius: 28 },
    { id: `${universeId}:nebula`, name: `Nebulosa ${universe.name}`, kind: "nebula", x: 670, y: 135, radius: 70 },
    { id: `${universeId}:anomaly`, name: `Anomalia ${universe.name}`, kind: "anomaly", x: 1040, y: 510, radius: 22 },
    { id: `${universeId}:echo`, name: `Eco ${universe.name}`, kind: "echo", x: 1140, y: 880, radius: 24 },
    { id: `${universeId}:field`, name: `Campo ${universe.name}`, kind: "field", x: 550, y: 900, radius: 45 },
    { id: `${universeId}:black-hole`, name: `Buco nero ${universe.name}`, kind: "black-hole", x: index % 2 ? 160 : 1400, y: index < 2 ? 460 : 880, radius: 38 },
  ];
}

export function createSpaceProgress() {
  return { scanned: [], blackHoles: {} };
}

export function restoreSpaceProgress(value) {
  if (value === undefined) return createSpaceProgress();
  if (!value || typeof value !== "object" || Array.isArray(value) ||
      !Array.isArray(value.scanned) || !value.blackHoles ||
      typeof value.blackHoles !== "object" || Array.isArray(value.blackHoles)) return null;
  const entities = MULTIVERSE.universes.flatMap(universe => universeObjects(universe.id));
  const ids = new Set(entities.map(item => item.id));
  if (new Set(value.scanned).size !== value.scanned.length ||
      value.scanned.some(id => typeof id !== "string" || !ids.has(id))) return null;
  const holes = new Set(entities.filter(item => item.kind === "black-hole").map(item => item.id));
  for (const [id, count] of Object.entries(value.blackHoles)) {
    if (!holes.has(id) || !Number.isInteger(count) || count < 1 || count > 3) return null;
  }
  return { scanned: [...value.scanned], blackHoles: { ...value.blackHoles } };
}

export function nearestSpaceObject(state, maxDistance = 110) {
  return universeObjects(state.location.universeId)
    .map(object => ({ object, distance: Math.hypot(state.space.x - object.x, state.space.y - object.y) - object.radius }))
    .filter(item => item.distance <= maxDistance)
    .sort((a, b) => a.distance - b.distance)[0]?.object ?? null;
}

export function scanSpace(state) {
  const object = nearestSpaceObject(state, 135);
  if (!object) return null;
  if (!state.spaceProgress.scanned.includes(object.id)) state.spaceProgress.scanned.push(object.id);
  return object;
}

export function universeSurveyPercent(state, universeId = state.location.universeId) {
  const objects = universeObjects(universeId);
  const scanned = objects.filter(object => state.spaceProgress.scanned.includes(object.id)).length;
  const hole = objects.find(object => object.kind === "black-hole");
  return Math.round(100 * (scanned + Number((state.spaceProgress.blackHoles[hole.id] ?? 0) >= 3)) / (objects.length + 1));
}

export function applyGravity(state, seconds) {
  if (state.scene !== "space" || !Number.isFinite(seconds) || seconds <= 0) return false;
  const hole = universeObjects(state.location.universeId).find(object => object.kind === "black-hole");
  const hits = state.spaceProgress.blackHoles[hole.id] ?? 0;
  if (hits >= 3) return false;
  const dx = hole.x - state.space.x, dy = hole.y - state.space.y;
  const distance = Math.hypot(dx, dy);
  if (distance < 1 || distance >= 240) return false;
  const strength = 100 * (1 - hits / 3) * (1 - distance / 240) * Math.min(seconds, .05);
  const x = Math.max(12, Math.min(UNIVERSE_SIZE.width - 12, state.space.x + dx / distance * strength));
  const y = Math.max(12, Math.min(UNIVERSE_SIZE.height - 12, state.space.y + dy / distance * strength));
  const changed = x !== state.space.x || y !== state.space.y;
  state.space.x = x;
  state.space.y = y;
  return changed;
}

export function counterGravity(state) {
  if (state.scene !== "space" || !state.progression.modules.includes("coherence")) return null;
  const hole = universeObjects(state.location.universeId).find(object => object.kind === "black-hole");
  if ((state.spaceProgress.blackHoles[hole.id] ?? 0) >= 3 ||
      Math.hypot(state.space.x - hole.x, state.space.y - hole.y) > 250) return null;
  const count = Math.min(3, (state.spaceProgress.blackHoles[hole.id] ?? 0) + state.progression.antigravityLevel);
  state.spaceProgress.blackHoles[hole.id] = count;
  if (count === 3) {
    state.progression.inventory.entropy_cores += 2;
    if (!state.spaceProgress.scanned.includes(hole.id)) state.spaceProgress.scanned.push(hole.id);
  }
  return { hole, hits: count, destroyed: count === 3 };
}
