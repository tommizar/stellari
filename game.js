import { validEmail } from "./identity.js";

export const WIDTH = 32;
export const HEIGHT = 24;
export const GALAXIES = [
  { id: "culla", name: "Culla di Urania", x: 25, y: 58, color: "#7fd9bd", planets: ["urania", "rubra"] },
  { id: "velo", name: "Velo di Orione", x: 60, y: 30, color: "#b99af1", planets: ["nivea", "vesper"] },
  { id: "abisso", name: "Abisso di Perseo", x: 79, y: 72, color: "#f19a99", planets: ["tethys", "ombra"] },
];
export const PLANETS = [
  { id: "urania", name: "Urania", galaxy: "culla", terrain: "Prati della Sorgente", color: "#72ad7f", water: "#48989e", entropy: 18 },
  { id: "rubra", name: "Rubra", galaxy: "culla", terrain: "Area dei Mari Quantistici Rossi", color: "#c27b70", water: "#953e56", entropy: 43 },
  { id: "nivea", name: "Nivea", galaxy: "velo", terrain: "Via delle Grandi Nebulose", color: "#adc6c0", water: "#668eae", entropy: 32 },
  { id: "vesper", name: "Vesper", galaxy: "velo", terrain: "Bosco delle Ore Perdute", color: "#9b88ad", water: "#645e9f", entropy: 56 },
  { id: "tethys", name: "Tethys", galaxy: "abisso", terrain: "Litorale delle Eco", color: "#75ada7", water: "#436d9c", entropy: 62 },
  { id: "ombra", name: "Ombra", galaxy: "abisso", terrain: "Piana del Campo Profondo", color: "#897e9d", water: "#574b78", entropy: 77 },
];
const NAMES = [
  "Briciola", "Spora", "Nimbo", "Pip", "Lume", "Muffo", "Tic", "Goccia", "Nocciolo", "Quark",
  "Bolla", "Micelio", "Piuma", "Ciclope", "Marea", "Fiamma", "Nebbia", "Granito", "Lichene", "Vortice",
  "Pulsar", "Aster", "Zefiro", "Seme", "Fosforo", "Prisma", "Bruma", "Corallo", "Scintilla", "Sussurro",
  "Muschio", "Cometa", "Radura", "Ambra", "Cenere", "Tundra", "Eclisse", "Polline", "Miraggio", "Riflesso",
  "Onda", "Aurora", "Risonanza", "Vespro", "Oracolo", "Fenice", "Leviatano", "Titano", "Cosmo", "Origine",
];
export const CREATURES = NAMES.map((name, id) => ({
  id, name, kind: ["microbo", "bestia", "volatile", "ciclope", "umanoide", "leviatano", "fenice", "titano"][id % 8],
  color: ["#a6d982", "#f0ac86", "#a9c5e8", "#dbb2dc", "#e7d48e", "#81c9bd", "#ed9e8e", "#b9a5df"][id % 8],
  lore: `Una forma di ${["vita microscopica", "coerenza nomade", "materia risonante", "luce antica"][id % 4]}. Il campo la trasforma, non la cancella.`,
}));
export const BUILDINGS = [
  { x: 7, y: 7, id: "dock", name: "Base di attracco" },
  { x: 15, y: 7, id: "care", name: "Centro di cura" },
  { x: 23, y: 7, id: "workshop", name: "Officina navicella" },
  { x: 7, y: 17, id: "stasis", name: "Pozzo di Stasi" },
  { x: 23, y: 17, id: "archive", name: "Archivio reliquie" },
];
export const SIGNS = [
  { x: 12, y: 12, text: "VIA DELLE GRANDI NEBULOSE — Panorama eccellente. L'assicurazione non copre il panorama." },
  { x: 20, y: 19, text: "OSPITALITÀ LOCALE — Il campo ti accoglie a braccia aperte. Le braccia non sono necessariamente sue." },
];
export const UPGRADES = [
  { id: "hull", name: "Scafo", desc: "Materiali e struttura rinforzata" },
  { id: "anchor", name: "Aggancio", desc: "Armi di fase e stabilizzazione" },
  { id: "drive", name: "Propulsione", desc: "Velocità e rotte verso altre galassie" },
  { id: "fuel", name: "Serbatoio", desc: "Autonomia e riserve di carburante" },
  { id: "shield", name: "Schermature", desc: "Protezione dagli ambienti instabili" },
];
export const MAX_LEVEL = 100;
export const SAVE_VERSION = 3;
export const maxHP = creature => 20 + creature.level * 4 + creature.id % 5;
export const makeCreature = (id, level = 5) => {
  const c = { id, level, resonance: 0 };
  return { ...c, hp: maxHP(c) };
};
export const completion = (state, id) => Math.round((state.fog[id]?.length || 0) / (WIDTH * HEIGHT) * 100);
export const planetById = id => PLANETS.find(p => p.id === id);
export const galaxyById = id => GALAXIES.find(g => g.id === id);

export function newGame() {
  const state = {
    version: SAVE_VERSION, identity: { email: "", nickname: "" }, planet: "urania", player: { x: 15, y: 13 },
    fog: {}, seen: [0], squad: [makeCreature(0)], stasis: [], relics: [],
    discovered: ["culla"], visited: ["urania"], upgrades: { hull: 0, anchor: 0, drive: 0, fuel: 0, shield: 0 },
    completed: [], command: 0, rations: 3, fuel: 6, musicVolume: 0.25, sfxVolume: 0.4,
  };
  reveal(state);
  return state;
}

export function tileAt(x, y) {
  if (x <= 0 || y <= 0 || x >= WIDTH - 1 || y >= HEIGHT - 1) return "edge";
  if (BUILDINGS.some(b => Math.abs(x - b.x) <= 1 && y >= b.y - 2 && y <= b.y)) return "building";
  if (SIGNS.some(s => s.x === x && s.y === y)) return "sign";
  if ((x >= 2 && x <= 6 && y >= 11 && y <= 14) || (x >= 26 && x <= 29 && y >= 11 && y <= 15)) return "water";
  if ((y === 3 || y === 21) && x % 4 !== 0) return "tree";
  if ((x === 3 || x === 28) && y >= 4 && y <= 19 && y % 4 !== 0) return "tree";
  return "ground";
}
export const walkable = (x, y) => Number.isInteger(x) && Number.isInteger(y) && tileAt(x, y) === "ground";

export function reveal(state) {
  const found = new Set(state.fog[state.planet] || []);
  for (let y = state.player.y - 3; y <= state.player.y + 3; y++) {
    for (let x = state.player.x - 3; x <= state.player.x + 3; x++) {
      if (x >= 0 && y >= 0 && x < WIDTH && y < HEIGHT && Math.abs(x - state.player.x) + Math.abs(y - state.player.y) <= 4) found.add(y * WIDTH + x);
    }
  }
  state.fog[state.planet] = [...found];
}
export function movePlayer(state, dx, dy) {
  const x = state.player.x + dx, y = state.player.y + dy;
  if (Math.abs(dx) + Math.abs(dy) !== 1 || !walkable(x, y)) return false;
  state.player = { x, y };
  reveal(state);
  return true;
}
export function nearby(state) {
  const { x, y } = state.player;
  return [...BUILDINGS, ...SIGNS].find(item => Math.abs(item.x - x) + Math.abs((item.id ? item.y + 1 : item.y) - y) <= 1);
}
export function land(state, id) {
  const planet = planetById(id);
  if (!planet || !state.discovered.includes(planet.galaxy)) return false;
  state.planet = id;
  state.player = { x: 7, y: 9 };
  if (!state.visited.includes(id)) state.visited.push(id);
  reveal(state);
  return true;
}
export function award(state, id, amount = 1) {
  if (state.completed.includes(id)) return false;
  state.completed.push(id);
  state.command += amount;
  return true;
}
export function train(creature, amount) {
  creature.resonance += amount;
  while (creature.level < MAX_LEVEL && creature.resonance >= creature.level * 5) {
    creature.resonance -= creature.level * 5;
    creature.level++;
    creature.hp = maxHP(creature);
  }
  if (creature.level === MAX_LEVEL) creature.resonance = 0;
}
export function capture(state, enemy) {
  const caught = { ...enemy };
  (state.squad.length < 6 ? state.squad : state.stasis).push(caught);
  if (!state.seen.includes(enemy.id)) state.seen.push(enemy.id);
  award(state, "capture", 2);
}
export function heal(state) {
  [...state.squad, ...state.stasis].forEach(c => { c.hp = maxHP(c); });
}
export function upgrade(state, id) {
  if (!UPGRADES.some(u => u.id === id)) return "Modulo sconosciuto.";
  const tier = state.upgrades[id];
  if (tier >= 3) return "Modulo al livello massimo.";
  if (tier >= 1 && state.relics.length < tier) return `Serve ${tier} reliquia/e per il prossimo livello.`;
  const cost = tier + 1;
  if (state.command < cost) return `Servono ${cost} punti comando.`;
  state.command -= cost;
  state.upgrades[id]++;
  if (id === "drive") {
    const galaxy = GALAXIES[state.upgrades.drive];
    if (galaxy && !state.discovered.includes(galaxy.id)) state.discovered.push(galaxy.id);
  }
  return `${UPGRADES.find(u => u.id === id).name} potenziato al livello ${tier + 1}.`;
}

export function restoreGame(value) {
  if (value?.version === 2) {
    if (typeof value.name !== "string" || !value.name.trim() || value.name.length > 20) return null;
    value = { ...value, version: SAVE_VERSION, identity: { email: "", nickname: value.name.trim() } };
    delete value.name;
  }
  if (!value || value.version !== SAVE_VERSION || !value.identity ||
      !validEmail(value.identity.email) || value.identity.email !== value.identity.email.trim() ||
      typeof value.identity.nickname !== "string" || value.identity.nickname.length > 20 ||
      value.identity.nickname !== value.identity.nickname.trim() ||
      !planetById(value.planet) || !value.player || !walkable(value.player.x, value.player.y)) return null;
  const validIds = (arr, ids) => Array.isArray(arr) && new Set(arr).size === arr.length && arr.every(id => ids.includes(id));
  const validCreature = c => c && Number.isInteger(c.id) && c.id >= 0 && c.id < CREATURES.length &&
    Number.isInteger(c.level) && c.level >= 1 && c.level <= MAX_LEVEL && Number.isInteger(c.resonance) &&
    c.resonance >= 0 && c.resonance < (c.level === MAX_LEVEL ? 1 : c.level * 5) &&
    Number.isInteger(c.hp) && c.hp >= 0 && c.hp <= maxHP(c);
  if (!Array.isArray(value.squad) || value.squad.length < 1 || value.squad.length > 6 || !value.squad.every(validCreature) ||
      !Array.isArray(value.stasis) || !value.stasis.every(validCreature) ||
      !validIds(value.seen, CREATURES.map(c => c.id)) || ![...value.squad, ...value.stasis].every(c => value.seen.includes(c.id)) ||
      !validIds(value.discovered, GALAXIES.map(g => g.id)) || !value.discovered.includes("culla") || !value.discovered.includes(planetById(value.planet).galaxy) ||
      !validIds(value.visited, PLANETS.map(p => p.id)) || !value.visited.includes(value.planet) ||
      !validIds(value.relics, PLANETS.map(p => p.id)) || !Array.isArray(value.completed) ||
      value.completed.some(x => typeof x !== "string") || !Number.isInteger(value.command) || value.command < 0 ||
      !Number.isInteger(value.rations) || value.rations < 0 || !Number.isInteger(value.fuel) || value.fuel < 0 ||
      !value.upgrades || UPGRADES.some(u => !Number.isInteger(value.upgrades[u.id]) || value.upgrades[u.id] < 0 || value.upgrades[u.id] > 3) ||
      value.fuel > 6 + value.upgrades.fuel * 3 ||
      !value.fog || typeof value.fog !== "object" || Array.isArray(value.fog) ||
      Object.entries(value.fog).some(([id, cells]) => !planetById(id) || !validIds(cells, Array.from({ length: WIDTH * HEIGHT }, (_, i) => i))) ||
      !["musicVolume", "sfxVolume"].every(k => Number.isFinite(value[k]) && value[k] >= 0 && value[k] <= 1)) return null;
  return JSON.parse(JSON.stringify(value));
}
