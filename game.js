import { findNearbyInteractable, resolveInteraction } from "./world/generated/interactions.js";
import { createNavigationData, restoreNavigationData } from "./world/generated/navigation.js";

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

export function newGame() {
  return {
    scene: "space",
    space: { x: 650, y: 500 },
    player: { x: SHIP.x, y: SHIP.y + 38 },
    facing: { x: 1, y: 0 },
    lastInteraction: null,
    navigation: createNavigationData(),
  };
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
  if (state.scene === "space") {
    return distance(state.space, SPACE.planet) <= SPACE.planet.radius + 45
      ? "Premi A per atterrare su Urania"
      : "Raggiungi Urania con il joystick";
  }
  if (distance(state.player, SHIP) <= 55) return "Premi A vicino alla navicella per ripartire";
  if (findNearbyInteractable("Urania", state.player)) return "Premi A per esaminare ciò che ti circonda";
  return "Esplora Urania, poi torna alla navicella";
}

export function inspectNearby(state, preference = "full-spectrum") {
  if (state.scene !== "planet") return false;
  const node = findNearbyInteractable("Urania", state.player);
  if (!node) return false;
  state.lastInteraction = resolveInteraction(node, preference);
  return true;
}

export function interact(state, preference = "full-spectrum") {
  if (state.scene === "planet" && distance(state.player, SHIP) <= 55) {
    state.scene = "space";
    state.space = { x: SPACE.planet.x - SPACE.planet.radius - 24, y: SPACE.planet.y };
    state.lastInteraction = null;
    return true;
  }
  if (inspectNearby(state, preference)) return true;
  if (state.scene === "space" && distance(state.space, SPACE.planet) <= SPACE.planet.radius + 45) {
    state.scene = "planet";
    state.player = { x: SHIP.x, y: SHIP.y + 38 };
    state.lastInteraction = null;
    return true;
  }
  return false;
}

export function restoreGame(value) {
  if (!value || !["space", "planet"].includes(value.scene)) return null;
  const navigation = restoreNavigationData(value.navigation);
  if (!navigation) return null;
  const validPoint = point => point && Number.isFinite(point.x) && Number.isFinite(point.y);
  if (!validPoint(value.space) || !validPoint(value.player) ||
      value.space.x < 12 || value.space.x > SPACE.width - 12 ||
      value.space.y < 12 || value.space.y > SPACE.height - 12 ||
      !canWalk(value.player.x, value.player.y)) return null;
  const facing = validPoint(value.facing) && Math.hypot(value.facing.x, value.facing.y) > 0
    ? value.facing : { x: 1, y: 0 };
  return {
    scene: value.scene,
    space: { ...value.space },
    player: { ...value.player },
    facing: { ...facing },
    lastInteraction: null,
    navigation,
  };
}
