export interface Archetype {
  readonly id: string;
  readonly name: string;
  readonly universeId: string;
  readonly planetId: string;
  readonly biome: string;
}

export const ARCHETYPES: readonly Archetype[] = [
  { id: "optics", name: "Ciclopi & Ottiche", universeId: "primaria", planetId: "urania", biome: "Bosco dei Salici" },
  { id: "tectonic", name: "Giganti di Pietra & Tettonici", universeId: "primaria", planetId: "silex", biome: "Canyon minerali" },
  { id: "acoustic", name: "Sequencer & Acustici", universeId: "primaria", planetId: "cantoria", biome: "Anelli Risonanti" },
  { id: "fluid", name: "Ultraonde & Fluidi", universeId: "primaria", planetId: "titano", biome: "Mare di Kraken" },
  { id: "residual", name: "Fantasmi & Residui", universeId: "ambra", planetId: "vespera", biome: "Nebulosa degli Specchi" },
  { id: "cartographic", name: "Fauna Cartografica & Temporale", universeId: "cristallina", planetId: "selenaria", biome: "Crateri Argentati" },
  { id: "symbiotic", name: "Botanica, Funghi & Simbionti", universeId: "ambra", planetId: "kepler-186f", biome: "Foresta di Radici" },
  { id: "anomalous", name: "Sciami, Vetri & Colossi Anomali", universeId: "noctis", planetId: "oblivion", biome: "Occhio delle Tenebre" },
];
