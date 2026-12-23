import { MULTIVERSE } from "./generated/navigationData.js";

export const MATERIALS = ["field_shards", "entropy_cores", "phase_coils", "bio_flux"];

export const ASTEROIDS = [
  { id: "field-1", x: 420, y: 430, radius: 21, material: "field_shards" },
  { id: "field-2", x: 340, y: 560, radius: 25, material: "field_shards" },
  { id: "entropy-1", x: 1160, y: 270, radius: 23, material: "entropy_cores" },
  { id: "entropy-2", x: 1270, y: 390, radius: 20, material: "entropy_cores" },
  { id: "phase-1", x: 1050, y: 750, radius: 23, material: "phase_coils" },
  { id: "phase-2", x: 1200, y: 830, radius: 19, material: "phase_coils" },
  { id: "bio-1", x: 360, y: 800, radius: 22, material: "bio_flux" },
  { id: "bio-2", x: 490, y: 710, radius: 20, material: "bio_flux" },
  { id: "field-3", x: 170, y: 420, radius: 18, material: "field_shards" },
  { id: "field-4", x: 270, y: 320, radius: 19, material: "field_shards" },
  { id: "entropy-3", x: 1390, y: 230, radius: 19, material: "entropy_cores" },
  { id: "entropy-4", x: 1460, y: 380, radius: 24, material: "entropy_cores" },
  { id: "phase-3", x: 1350, y: 780, radius: 22, material: "phase_coils" },
  { id: "phase-4", x: 1450, y: 890, radius: 18, material: "phase_coils" },
  { id: "bio-3", x: 240, y: 880, radius: 18, material: "bio_flux" },
  { id: "bio-4", x: 130, y: 730, radius: 21, material: "bio_flux" },
];

export const SHIP_MODULES = [
  { id: "coherence", name: "Iniettore di Antigravità", material: "field_shards", cost: 2, stat: "Coerenza", delta: 10 },
  { id: "flow", name: "Propulsore di fase", material: "phase_coils", cost: 2, stat: "Flusso", delta: 10 },
  { id: "entropy", name: "Schermo entropico", material: "entropy_cores", cost: 2, stat: "Entropia", delta: -10 },
  { id: "bio", name: "Filtro biologico", material: "bio_flux", cost: 2, stat: "Coerenza", delta: 5 },
  { id: "focus", name: "Lente di campo", material: "field_shards", cost: 2, stat: "Flusso", delta: 5 },
  { id: "anchor", name: "Ancora di fase", material: "phase_coils", cost: 2, stat: "Coerenza", delta: 5 },
  { id: "shield", name: "Dissipatore", material: "entropy_cores", cost: 2, stat: "Entropia", delta: -5 },
  { id: "reserve", name: "Riserva vivente", material: "bio_flux", cost: 2, stat: "Flusso", delta: 5 },
];

export function asteroidsForUniverse(universeId) {
  const index = MULTIVERSE.universes.findIndex(item => item.id === universeId);
  if (index < 0) throw new Error(`Universo sconosciuto: ${universeId}`);
  return ASTEROIDS.map(asteroid => ({
    ...asteroid,
    damageId: index === 0 ? asteroid.id : `${universeId}:${asteroid.id}`,
    x: index % 2 ? 1600 - asteroid.x : asteroid.x,
    y: index >= 2 ? 1000 - asteroid.y : asteroid.y,
  }));
}

export function createProgression() {
  return {
    inventory: Object.fromEntries(MATERIALS.map(id => [id, 0])),
    asteroidDamage: {},
    modules: [],
    antigravityLevel: 0,
  };
}

export function restoreProgression(value) {
  if (value === undefined) return createProgression();
  if (!value || typeof value !== "object" || Array.isArray(value) ||
      !value.inventory || typeof value.inventory !== "object" || Array.isArray(value.inventory) ||
      !value.asteroidDamage || typeof value.asteroidDamage !== "object" || Array.isArray(value.asteroidDamage) ||
      !Array.isArray(value.modules)) return null;
  const result = createProgression();
  for (const id of MATERIALS) {
    if (!Number.isSafeInteger(value.inventory[id]) || value.inventory[id] < 0) return null;
    result.inventory[id] = value.inventory[id];
  }
  for (const [id, damage] of Object.entries(value.asteroidDamage)) {
    if (!MULTIVERSE.universes.some(universe => asteroidsForUniverse(universe.id).some(asteroid => asteroid.damageId === id)) ||
        !Number.isInteger(damage) || damage < 1 || damage > 2) return null;
    result.asteroidDamage[id] = damage;
  }
  if (new Set(value.modules).size !== value.modules.length ||
      value.modules.some(id => !SHIP_MODULES.some(module => module.id === id))) return null;
  result.modules = [...value.modules];
  const level = value.antigravityLevel === undefined ? (result.modules.includes("coherence") ? 1 : 0) : value.antigravityLevel;
  if (!Number.isInteger(level) || level < 0 || level > 2 ||
      (level > 0) !== result.modules.includes("coherence")) return null;
  result.antigravityLevel = level;
  return result;
}

export function fireAtAsteroid(state) {
  const facingLength = Math.hypot(state.facing.x, state.facing.y);
  if (!facingLength) return null;
  const target = asteroidsForUniverse(state.location.universeId).map(asteroid => {
    const dx = asteroid.x - state.space.x;
    const dy = asteroid.y - state.space.y;
    return { asteroid, distance: Math.hypot(dx, dy), forward: (dx * state.facing.x + dy * state.facing.y) / facingLength };
  }).filter(({ asteroid, distance, forward }) =>
    (state.progression.asteroidDamage[asteroid.damageId] ?? 0) < 2 &&
    distance <= 200 + asteroid.radius && forward > 0 &&
    Math.sqrt(Math.max(0, distance * distance - forward * forward)) <= asteroid.radius + 12)
    .sort((a, b) => a.distance - b.distance)[0];
  if (!target) return null;
  const { asteroid } = target;
  const damage = (state.progression.asteroidDamage[asteroid.damageId] ?? 0) + 1;
  state.progression.asteroidDamage[asteroid.damageId] = damage;
  if (damage === 2) state.progression.inventory[asteroid.material]++;
  return { asteroid, destroyed: damage === 2 };
}

export function installModule(progression, id) {
  const module = SHIP_MODULES.find(item => item.id === id);
  if (!module || progression.modules.includes(id) || progression.inventory[module.material] < module.cost) return false;
  progression.inventory[module.material] -= module.cost;
  progression.modules.push(id);
  if (id === "coherence") progression.antigravityLevel = 1;
  return true;
}

export function upgradeAntigravity(progression) {
  if (progression.antigravityLevel !== 1 || progression.inventory.phase_coils < 2 || progression.inventory.entropy_cores < 1) return false;
  progression.inventory.phase_coils -= 2;
  progression.inventory.entropy_cores -= 1;
  progression.antigravityLevel = 2;
  return true;
}

export function shipStats(progression) {
  const stats = { Coerenza: 100, Flusso: 100, Entropia: 50 };
  for (const module of SHIP_MODULES) {
    if (progression.modules.includes(module.id)) stats[module.stat] += module.delta;
  }
  return stats;
}
