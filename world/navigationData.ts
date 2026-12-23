export interface MapPoint {
  readonly x: number;
  readonly y: number;
}

export type FeatureKind = "wormhole" | "station" | "anomaly" | "field" | "poi" | "entropy";

export interface MapFeature {
  readonly id: string;
  readonly name: string;
  readonly kind: FeatureKind;
  readonly position: MapPoint;
  readonly status?: "active" | "unstable";
}

export interface Planet {
  readonly kind: "planet";
  readonly id: string;
  readonly name: string;
  readonly biome: string;
  readonly position: MapPoint;
  readonly features: readonly MapFeature[];
}

export interface StarSystem {
  readonly kind: "system";
  readonly id: string;
  readonly name: string;
  readonly position: MapPoint;
  readonly planets: readonly Planet[];
  readonly features: readonly MapFeature[];
}

export interface Universe {
  readonly kind: "universe";
  readonly id: string;
  readonly name: string;
  readonly position: MapPoint;
  readonly systems: readonly StarSystem[];
  readonly features: readonly MapFeature[];
}

export interface Multiverse {
  readonly kind: "multiverse";
  readonly id: string;
  readonly name: string;
  readonly universes: readonly Universe[];
}

export type MapNode = Multiverse | Universe | StarSystem | Planet;

const planet = (id: string, name: string, biome: string, x: number, y: number, features?: readonly MapFeature[]): Planet => ({
  kind: "planet",
  id,
  name,
  biome,
  position: { x, y },
  features: features ?? [
    { id: `${id}-anomaly`, name: `Anomalia ${name}`, kind: "anomaly", position: { x: 0.24, y: 0.72 } },
    { id: `${id}-site`, name: `Avamposto ${name}`, kind: "station", position: { x: 0.74, y: 0.28 } },
    { id: `${id}-rift`, name: `Frattura ${name}`, kind: "wormhole", status: "unstable", position: { x: 0.78, y: 0.74 } },
  ],
});

export const MULTIVERSE: Multiverse = {
  kind: "multiverse",
  id: "multiverso",
  name: "Multiverso",
  universes: [
    {
      kind: "universe", id: "primaria", name: "Cintura Primaria", position: { x: 0.3, y: 0.46 },
      features: [
        { id: "vortice-aurora", name: "Wormhole Aurora", kind: "wormhole", status: "active", position: { x: 0.82, y: 0.24 } },
        { id: "campo-primario", name: "Filamenti di coerenza", kind: "field", position: { x: 0.45, y: 0.2 } },
      ],
      systems: [
        {
          kind: "system", id: "sistema-urania", name: "Sistema Urania", position: { x: 0.28, y: 0.56 },
          features: [
            { id: "stazione-iris", name: "Stazione Iris", kind: "station", position: { x: 0.21, y: 0.27 } },
            { id: "anomalia-iris", name: "Anomalia Iris", kind: "anomaly", position: { x: 0.8, y: 0.22 } },
            { id: "wormhole-iris", name: "Wormhole Iris", kind: "wormhole", status: "unstable", position: { x: 0.84, y: 0.73 } },
          ],
          planets: [
            planet("urania", "Urania", "Bosco dei Salici", 0.5, 0.5, [
              { id: "urania-navicella", name: "Navicella", kind: "poi", position: { x: 0.5, y: 0.5 } },
              { id: "urania-mare", name: "Mare Rosso Quantico", kind: "entropy", position: { x: 0.3, y: 0.38 } },
              { id: "urania-reliquia", name: "Reliquia viscosa", kind: "poi", position: { x: 0.5, y: 0.64 } },
            ]),
            planet("europa", "Europa", "Crosta di Euridice", 0.67, 0.34),
            planet("titano", "Titano", "Mare di Kraken", 0.72, 0.66),
          ],
        },
        {
          kind: "system", id: "sistema-eliaco", name: "Sistema Eliaco", position: { x: 0.68, y: 0.44 },
          features: [
            { id: "stazione-eliaca", name: "Stazione Eliaca", kind: "station", position: { x: 0.2, y: 0.35 } },
            { id: "anomalia-eliaca", name: "Eco eliaca", kind: "anomaly", position: { x: 0.79, y: 0.72 } },
          ],
          planets: [
            planet("helion", "Helion", "Corona di Plasma", 0.32, 0.42),
            planet("silex", "Silex", "Canyon minerali", 0.56, 0.58),
            planet("cantoria", "Cantoria", "Anelli Risonanti", 0.76, 0.38),
          ],
        },
      ],
    },
    {
      kind: "universe", id: "ambra", name: "Specchio di Ambra", position: { x: 0.7, y: 0.52 },
      features: [
        { id: "vortice-nadir", name: "Wormhole Nadir", kind: "wormhole", status: "unstable", position: { x: 0.16, y: 0.76 } },
        { id: "campo-ambra", name: "Nebulosa specchiante", kind: "field", position: { x: 0.58, y: 0.21 } },
      ],
      systems: [
        {
          kind: "system", id: "sistema-kepler", name: "Sistema Kepler", position: { x: 0.32, y: 0.4 },
          features: [
            { id: "stazione-kepler", name: "Stazione Kepler", kind: "station", position: { x: 0.23, y: 0.22 } },
            { id: "anomalia-ambra", name: "Eco d'Ambra", kind: "anomaly", position: { x: 0.75, y: 0.22 } },
          ],
          planets: [
            planet("kepler-22b", "Kepler-22b", "Nebbia d'Ambra", 0.33, 0.47),
            planet("kepler-186f", "Kepler-186f", "Foresta di Radici", 0.55, 0.66),
            planet("vespera", "Vespera", "Nebulosa degli Specchi", 0.77, 0.4),
          ],
        },
        {
          kind: "system", id: "sistema-nadir", name: "Sistema Nadir", position: { x: 0.7, y: 0.62 },
          features: [
            { id: "stazione-nadir", name: "Stazione Nadir", kind: "station", position: { x: 0.25, y: 0.26 } },
            { id: "frattura-nadir", name: "Frattura di Nadir", kind: "anomaly", position: { x: 0.72, y: 0.76 } },
          ],
          planets: [
            planet("nadir", "Nadir", "Soglia degli Abissi", 0.32, 0.56),
            planet("proxima-b", "Proxima b", "Dune di Cenere Nera", 0.56, 0.38),
            planet("trappist-1e", "TRAPPIST-1e", "Sassi Sospesi", 0.76, 0.6),
          ],
        },
      ],
    },
    {
      kind: "universe", id: "cristallina", name: "Arcipelago Cristallino", position: { x: 0.18, y: 0.78 },
      features: [
        { id: "vortice-prisma", name: "Wormhole Prisma", kind: "wormhole", status: "active", position: { x: 0.78, y: 0.28 } },
        { id: "campo-cristalli", name: "Campo di Silicio", kind: "field", position: { x: 0.42, y: 0.68 } },
      ],
      systems: [
        {
          kind: "system", id: "sistema-prisma", name: "Sistema Prisma", position: { x: 0.3, y: 0.35 },
          features: [{ id: "stazione-prisma", name: "Stazione Prisma", kind: "station", position: { x: 0.24, y: 0.34 } }],
          planets: [
            planet("prisma", "Prisma", "Laghi di Vetro", 0.35, 0.48),
            planet("calce", "Calce", "Dune Calcinate", 0.58, 0.32),
            planet("selenaria", "Selenaria", "Crateri Argentati", 0.77, 0.64),
          ],
        },
        {
          kind: "system", id: "sistema-reflex", name: "Sistema Reflex", position: { x: 0.72, y: 0.64 },
          features: [{ id: "eco-reflex", name: "Eco Riflessa", kind: "anomaly", position: { x: 0.76, y: 0.26 } }],
          planets: [
            planet("reflex", "Reflex", "Montagne Specchio", 0.28, 0.62),
            planet("opal", "Opal", "Tundra Opalescente", 0.52, 0.38),
            planet("lume", "Lume", "Aurora Immobile", 0.78, 0.56),
          ],
        },
      ],
    },
    {
      kind: "universe", id: "noctis", name: "Dominio Noctis", position: { x: 0.82, y: 0.78 },
      features: [
        { id: "vortice-tenebra", name: "Wormhole Tenebra", kind: "wormhole", status: "unstable", position: { x: 0.18, y: 0.24 } },
        { id: "nube-noctis", name: "Nube di Polvere Oscura", kind: "entropy", position: { x: 0.62, y: 0.72 } },
      ],
      systems: [
        {
          kind: "system", id: "sistema-oblivion", name: "Sistema Oblivion", position: { x: 0.32, y: 0.68 },
          features: [{ id: "frattura-oblivion", name: "Frattura di Oblivion", kind: "anomaly", position: { x: 0.78, y: 0.38 } }],
          planets: [
            planet("oblivion", "Oblivion", "Occhio delle Tenebre", 0.32, 0.48),
            planet("umbra", "Umbra", "Foresta Ombrale", 0.56, 0.66),
            planet("corvus", "Corvus", "Altopiani Corvino", 0.78, 0.36),
          ],
        },
        {
          kind: "system", id: "sistema-eclisse", name: "Sistema Eclisse", position: { x: 0.68, y: 0.32 },
          features: [{ id: "stazione-eclisse", name: "Stazione Eclisse", kind: "station", position: { x: 0.24, y: 0.72 } }],
          planets: [
            planet("eclisse", "Eclisse", "Anello in Ombra", 0.34, 0.36),
            planet("raven", "Raven", "Canyon di Gas", 0.58, 0.58),
            planet("nyx", "Nyx", "Oceano Sotterraneo", 0.8, 0.68),
          ],
        },
      ],
    },
  ],
};
