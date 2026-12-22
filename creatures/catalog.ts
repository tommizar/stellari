import { MOVE_SETS } from "./moves.js";
import { HABITATS } from "./profiles.js";
import type { CreatureDef, CreatureRarity, CreatureScale, CreatureStats, CreatureType } from "./types.js";

export type { CreatureDef, CreatureMove, CreatureRarity, CreatureScale, CreatureStats, CreatureType } from "./types.js";

const TYPES: readonly CreatureType[] = [
  "Quantum", "Entropy", "Gravity", "Bio-Field", "Thermal", "Harmonic", "Void", "Spectral",
];

const BASE_STATS: Readonly<Record<CreatureType, CreatureStats>> = {
  Quantum: { coherence: 67, flux: 65, entropyRes: 49, speed: 59, attack: 54, defense: 48 },
  Entropy: { coherence: 48, flux: 57, entropyRes: 70, speed: 48, attack: 62, defense: 57 },
  Gravity: { coherence: 55, flux: 50, entropyRes: 57, speed: 43, attack: 64, defense: 69 },
  "Bio-Field": { coherence: 60, flux: 57, entropyRes: 62, speed: 54, attack: 49, defense: 56 },
  Thermal: { coherence: 50, flux: 62, entropyRes: 59, speed: 56, attack: 65, defense: 46 },
  Harmonic: { coherence: 66, flux: 60, entropyRes: 53, speed: 59, attack: 48, defense: 52 },
  Void: { coherence: 52, flux: 65, entropyRes: 61, speed: 56, attack: 59, defense: 45 },
  Spectral: { coherence: 60, flux: 62, entropyRes: 49, speed: 68, attack: 52, defense: 47 },
};

const LEVELS: Readonly<Record<CreatureScale, readonly [number, number]>> = {
  micro: [1, 12], meso: [5, 20], macro: [12, 32], cosmic: [25, 50],
};

const REFLECTIONS: Readonly<Record<CreatureType, string>> = {
  Quantum: "La coerenza è una relazione, non una proprietà isolata.",
  Entropy: "Il disordine non cancella la forma: ne prepara un'altra.",
  Gravity: "Ogni massa modifica la strada delle altre.",
  "Bio-Field": "La vita è un confine che continua a negoziare.",
  Thermal: "Il calore misura lo scambio, non il possesso.",
  Harmonic: "Una frequenza diventa voce solo nell'incontro.",
  Void: "Il vuoto non è assenza di relazioni, ma il loro limite.",
  Spectral: "La luce rivela solo la parte della materia che riesce a incontrare.",
};

function statsFor(type: CreatureType, id: number): CreatureStats {
  const stats = BASE_STATS[type];
  const variation = (offset: number) => ((id * 17 + offset * 11) % 7) - 3;
  return {
    coherence: stats.coherence + variation(0),
    flux: stats.flux + variation(1),
    entropyRes: stats.entropyRes + variation(2),
    speed: stats.speed + variation(3),
    attack: stats.attack + variation(4),
    defense: stats.defense + variation(5),
  };
}

function rarityFor(scale: CreatureScale, index: number): CreatureRarity {
  if (scale === "cosmic") return index === 7 ? "legendary" : index >= 4 ? "rare" : "uncommon";
  return index === 7 ? "rare" : index >= 4 ? "uncommon" : "common";
}

/**
 * Il catalogo è un seed: discovered/captured sono valori iniziali, non progressi condivisi.
 * Gli intervalli espliciti in HABITATS mantengono gli ID stabili quando si aggiungono habitat.
 */
export const CREATURES: readonly CreatureDef[] = HABITATS.flatMap(habitat =>
  habitat.species.map(([name, adaptation], speciesIndex): CreatureDef => {
    const number = habitat.firstId + speciesIndex;
    const typeIndex = speciesIndex % TYPES.length;
    const type = TYPES[typeIndex];
    const secondary = TYPES[(typeIndex + 1 + habitat.firstId % (TYPES.length - 1)) % TYPES.length];
    const primaryMoves = MOVE_SETS[type];
    const [min, max] = LEVELS[habitat.scale];
    const levelOffset = habitat.firstId % 3;
    return {
      id: `#${String(number).padStart(3, "0")}`,
      name,
      scale: habitat.scale,
      type,
      levelRange: [min + levelOffset, max + levelOffset],
      originUniverse: habitat.universe,
      originPlanet: habitat.planet,
      habitatBiome: habitat.biome,
      rarity: rarityFor(habitat.scale, speciesIndex % 8),
      baseStats: statsFor(type, number),
      moves: [
        { ...primaryMoves[0] },
        { ...primaryMoves[1] },
        { ...MOVE_SETS[secondary][2] },
        { ...primaryMoves[3] },
      ],
      description: `${name} ${adaptation}; il suo campo ${type} interagisce con l'ambiente di ${habitat.biome}. ${REFLECTIONS[type]}`,
      discovered: false,
      captured: false,
    };
  }),
);
