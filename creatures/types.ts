export type CreatureScale = "micro" | "meso" | "macro" | "cosmic";
export type CreatureType = "Quantum" | "Entropy" | "Gravity" | "Bio-Field" | "Thermal" | "Harmonic" | "Void" | "Spectral";
export type CreatureRarity = "common" | "uncommon" | "rare" | "legendary";

export interface CreatureStats {
  readonly coherence: number;
  readonly flux: number;
  readonly entropyRes: number;
  readonly speed: number;
  readonly attack: number;
  readonly defense: number;
}

export interface CreatureMove {
  readonly name: string;
  readonly damage: number;
  readonly energyCost: number;
  readonly type: CreatureType;
  readonly effect: string;
}

export interface CreatureDef {
  readonly id: `#${string}`;
  readonly name: string;
  readonly scale: CreatureScale;
  readonly type: CreatureType;
  readonly levelRange: readonly [min: number, max: number];
  readonly originUniverse: string;
  readonly originPlanet: string;
  readonly habitatBiome: string;
  readonly rarity: CreatureRarity;
  readonly baseStats: CreatureStats;
  readonly moves: readonly [CreatureMove, CreatureMove, CreatureMove, CreatureMove];
  readonly description: string;
  readonly discovered: boolean;
  readonly captured: boolean;
}
