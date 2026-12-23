import { findNearbyInteractable, resolveInteraction } from "./world/generated/interactions.js";
import { createNavigationData, restoreNavigationData } from "./world/generated/navigation.js";
import { MULTIVERSE } from "./world/generated/navigationData.js";
import { createProgression, restoreProgression } from "./world/space.js";
import { createSpaceProgress, nearestSpaceObject, restoreSpaceProgress, universeObjects } from "./world/universe.js";

export const SPACE = { width: 1600, height: 1000, planet: { x: 800, y: 500, radius: 62 } };
export const TILE = 32;
export const MAP = [
  "#########################",
  "#TT....TT.......TT....TT#",
  "#T.....TT..TT...TT.....T#",
  "#......TT..TT..........T#",
  "#..TT..............TT...#",
  "#..TT..~~~~.....T..TT...#",
  "#......~~~~.............#",
  "#......~~~~........TT...#",
  "#..................TT...#",
  "#...TT.......TT.........#",
  "#...TT.......TT...TT....#",
  "#.................TT....#",
  "#..TT.....TT............#",
  "#..TT.....TT.......TT...#",
  "#...............TT.TT...#",
  "#TT....TT.......TT....TT#",
  "#########################",
];
export const SHIP = { x: 12 * TILE + TILE / 2, y: 8 * TILE + TILE / 2 };

export function findLocation(universeId, systemId, planetId) {
  const universe = MULTIVERSE.universes.find(item => item.id === universeId);
  const system = universe?.systems.find(item => item.id === systemId);
  const planet = system?.planets.find(item => item.id === planetId);
  return universe && system && planet ? { universe, system, planet } : null;
}

export function getPlanetVisual(planetId) {
  let hash = 0;
  for (const character of planetId) hash = ((hash * 31) + character.charCodeAt(0)) >>> 0;
  const hue = hash % 360;
  const complement = (hue + 95 + (hash % 70)) % 360;
  return {
    hue,
    complement,
    space: `hsl(${hue} 48% 38%)`,
    spaceLight: `hsl(${complement} 55% 58%)`,
    surface: `hsl(${hue} 38% 42%)`,
    surfaceAlt: `hsl(${hue + 12} 40% 53%)`,
    land: `hsl(${complement} 34% 48%)`,
    accent: `hsl(${hue} 58% 66%)`,
  };
}

export function getUniverseVisual(universeId) {
  const themes = {
    primaria: { hue: 184, nebula: "#5d8fc7", accent: "#9ed8c5", anomaly: "wormhole" },
    ambra: { hue: 38, nebula: "#c58f59", accent: "#ddb4ff", anomaly: "mirror" },
    cristallina: { hue: 282, nebula: "#b58ad8", accent: "#73d7dc", anomaly: "crystal" },
    noctis: { hue: 228, nebula: "#4b4f88", accent: "#c8a4ff", anomaly: "black-hole" },
  };
  return themes[universeId] ?? themes.primaria;
}

export function getPlanetEnvironment(planetId) {
  let hash = 0;
  for (const character of planetId) hash = ((hash * 17) + character.charCodeAt(0)) >>> 0;
  const types = ["crystalline", "dunes", "forest", "volcanic", "frozen", "alien"];
  return { type: types[hash % types.length], seed: hash };
}

export function newGame() {
  return {
    scene: "space",
    space: { x: 650, y: 500 },
    player: { x: SHIP.x, y: SHIP.y + 38 },
    facing: { x: 1, y: 0 },
    lastInteraction: null,
    navigation: createNavigationData(),
    location: { universeId: "primaria", systemId: "sistema-urania", planetId: "urania" },
    progression: createProgression(),
    spaceVersion: 1,
    spaceProgress: createSpaceProgress(),
  };
}

export function setDestination(state, location) {
  const resolved = findLocation(location.universeId, location.systemId, location.planetId);
  if (!resolved) return false;
  state.location = { universeId: resolved.universe.id, systemId: resolved.system.id, planetId: resolved.planet.id };
  state.scene = "space";
  const body = universeObjects(resolved.universe.id).find(item => item.id === resolved.planet.id);
  state.space = { x: body.x - 150, y: body.y };
  state.player = { x: SHIP.x, y: SHIP.y + 38 };
  state.lastInteraction = null;
  return true;
}

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export function canWalk(x, y) {
  const radius = 8;
  return [[-radius, -radius], [radius, -radius], [-radius, radius], [radius, radius]].every(([dx, dy]) => {
    const tile = MAP[Math.floor((y + dy) / TILE)]?.[Math.floor((x + dx) / TILE)];
    return tile === ".";
  });
}

export function move(state, input, seconds) {
  const length = Math.hypot(input.x, input.y);
  if (!length || !Number.isFinite(length) || !Number.isFinite(seconds) || seconds <= 0) return false;
  const scale = Math.min(1, length) / length;
  const x = input.x * scale;
  const y = input.y * scale;
  const dt = Math.min(seconds, 0.05);
  const position = state.scene === "space" ? state.space : state.player;
  const speed = state.scene === "space" ? 150 : 100;
  const nextX = position.x + x * speed * dt;
  const nextY = position.y + y * speed * dt;
  const previousX = position.x;
  const previousY = position.y;
  if (state.scene === "space") {
    position.x = clamp(nextX, 12, SPACE.width - 12);
    position.y = clamp(nextY, 12, SPACE.height - 12);
  } else {
    if (canWalk(nextX, position.y)) position.x = nextX;
    if (canWalk(position.x, nextY)) position.y = nextY;
  }
  state.facing = { x, y };
  return position.x !== previousX || position.y !== previousY;
}

export function actionHint(state) {
  const location = findLocation(state.location?.universeId, state.location?.systemId, state.location?.planetId);
  const planetName = location?.planet.name ?? "Urania";
  if (state.scene === "space") {
    const object = nearestSpaceObject(state, 45);
    if (object?.kind === "planet") return `Premi A per atterrare su ${object.name}`;
    if (object?.kind === "wormhole") return `Premi A per attraversare ${object.name} · attivo`;
    if (object?.kind === "station") return `Premi A per contattare ${object.name}`;
    return "Naviga: Scanner per analizzare · Impulso per estrarre";
  }
  if (distance(state.player, SHIP) <= 55) return "Premi A vicino alla navicella per ripartire";
  if (findNearbyInteractable(planetName, state.player)) return "Premi A per esaminare ciò che ti circonda";
  return `Esplora ${planetName}, poi torna alla navicella`;
}

export function inspectNearby(state, preference = "full-spectrum") {
  if (state.scene !== "planet") return false;
  const location = findLocation(state.location?.universeId, state.location?.systemId, state.location?.planetId);
  const planetName = location?.planet.name ?? "Urania";
  const node = findNearbyInteractable(planetName, state.player);
  if (!node) return false;
  state.lastInteraction = resolveInteraction(node, preference);
  return true;
}

export function interact(state, preference = "full-spectrum") {
  if (state.scene === "planet" && distance(state.player, SHIP) <= 55) {
    state.scene = "space";
    const body = universeObjects(state.location.universeId).find(item => item.id === state.location.planetId);
    state.space = { x: body.x - body.radius - 24, y: body.y };
    state.lastInteraction = null;
    return true;
  }
  if (inspectNearby(state, preference)) return true;
  if (state.scene === "space") {
    const object = nearestSpaceObject(state, 45);
    if (object?.kind === "planet") {
      state.location = { universeId: state.location.universeId, systemId: object.systemId, planetId: object.id };
      state.scene = "planet";
      state.player = { x: SHIP.x, y: SHIP.y + 38 };
      state.lastInteraction = null;
      return true;
    }
    if (object?.kind === "wormhole") {
      const destination = MULTIVERSE.universes.find(item => item.id === object.destination);
      const system = destination.systems[0], planet = system.planets[0];
      state.location = { universeId: destination.id, systemId: system.id, planetId: planet.id };
      state.space = { x: object.arrival === "east" ? 1380 : 220, y: 120 };
      state.lastInteraction = { line: `Transito completato: ${destination.name}.`, technicalNote: "Il varco è stabile e non richiede moduli." };
      return true;
    }
    if (object?.kind === "station") {
      state.lastInteraction = { line: `${object.name}: collegamento radio stabilito.`, technicalNote: "La stazione trasmette su una banda di navigazione protetta." };
      return true;
    }
  }
  return false;
}

export function restoreGame(value) {
  if (!value || !["space", "planet"].includes(value.scene)) return null;
  const navigation = restoreNavigationData(value.navigation);
  if (!navigation) return null;
  const progression = restoreProgression(value.progression);
  if (!progression) return null;
  const spaceProgress = restoreSpaceProgress(value.spaceProgress);
  if (!spaceProgress || (value.spaceVersion !== undefined && value.spaceVersion !== 1)) return null;
  const validPoint = point => point && Number.isFinite(point.x) && Number.isFinite(point.y);
  if (!validPoint(value.space) || !validPoint(value.player) ||
      value.space.x < 12 || value.space.x > SPACE.width - 12 ||
      value.space.y < 12 || value.space.y > SPACE.height - 12 ||
      !canWalk(value.player.x, value.player.y)) return null;
  const facing = validPoint(value.facing) && Math.hypot(value.facing.x, value.facing.y) > 0
    ? value.facing : { x: 1, y: 0 };
  const locationValue = value.location ?? { universeId: "primaria", systemId: "sistema-urania", planetId: "urania" };
  if (!findLocation(locationValue.universeId, locationValue.systemId, locationValue.planetId)) return null;
  const body = universeObjects(locationValue.universeId).find(item => item.id === locationValue.planetId);
  const space = { ...value.space };
  if (value.spaceVersion === undefined && value.scene === "space") {
    space.x = clamp(space.x + body.x - SPACE.planet.x, 12, SPACE.width - 12);
    space.y = clamp(space.y + body.y - SPACE.planet.y, 12, SPACE.height - 12);
  }
  return {
    scene: value.scene,
    space,
    player: { ...value.player },
    facing: { ...facing },
    lastInteraction: null,
    navigation,
    location: { ...locationValue },
    progression,
    spaceVersion: 1,
    spaceProgress,
  };
}
