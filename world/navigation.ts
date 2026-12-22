import { MULTIVERSE } from "./navigationData.js";
import type { MapFeature, MapNode, MapPoint, Multiverse, Planet, StarSystem, Universe } from "./navigationData.js";

export type ExplorationFlag = "scanned" | "visited" | "creaturesDiscovered" | "anomaliesAnalyzed";
export type MinimapMode = "full" | "compact" | "hidden";
export type NavigationScale = "universe" | "system" | "planet" | "micro";

export interface PlanetProgress {
  scanned: boolean;
  visited: boolean;
  creaturesDiscovered: boolean;
  anomaliesAnalyzed: boolean;
}

export interface NavigationData {
  progress: Record<string, PlanetProgress>;
  waypoint: string | null;
  minimap: MinimapMode;
}

export interface NavigationContext {
  scale: NavigationScale;
  universeId: string;
  systemId: string;
  planetId: string;
  position: MapPoint;
}

export type LocatedItem = MapNode | MapFeature;
const FLAGS: readonly ExplorationFlag[] = ["scanned", "visited", "creaturesDiscovered", "anomaliesAnalyzed"];

export function indexMultiverse(world: Multiverse): Map<string, LocatedItem> {
  const index = new Map<string, LocatedItem>();
  const add = (item: LocatedItem) => {
    if (index.has(item.id)) throw new Error(`ID di navigazione duplicato: ${item.id}`);
    index.set(item.id, item);
  };
  add(world);
  for (const universe of world.universes) {
    add(universe);
    universe.features.forEach(add);
    for (const system of universe.systems) {
      add(system);
      system.features.forEach(add);
      for (const planet of system.planets) {
        add(planet);
        planet.features.forEach(add);
      }
    }
  }
  return index;
}

export function explorationPercent(node: MapNode, data: NavigationData): number {
  if (node.kind === "planet") {
    const progress = data.progress[node.id];
    return Math.round(100 * FLAGS.filter(flag => progress?.[flag] === true).length / FLAGS.length);
  }
  const children: readonly MapNode[] = node.kind === "multiverse" ? node.universes
    : node.kind === "universe" ? node.systems : node.planets;
  return children.length ? Math.round(children.reduce((sum, child) => sum + explorationPercent(child, data), 0) / children.length) : 0;
}

export function explorationState(percent: number): "unexplored" | "in_progress" | "complete" {
  return percent <= 0 ? "unexplored" : percent >= 100 ? "complete" : "in_progress";
}

export function createNavigationData(): NavigationData {
  return { progress: {}, waypoint: null, minimap: "full" };
}

export function restoreNavigationData(value: unknown, world: Multiverse = MULTIVERSE): NavigationData | null {
  if (value === undefined) return createNavigationData();
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const raw = value as Record<string, unknown>;
  if (!raw.progress || typeof raw.progress !== "object" || Array.isArray(raw.progress) ||
      !["full", "compact", "hidden"].includes(String(raw.minimap)) ||
      !(raw.waypoint === null || typeof raw.waypoint === "string")) return null;
  const index = indexMultiverse(world);
  if (typeof raw.waypoint === "string" && (!index.has(raw.waypoint) || raw.waypoint === world.id)) return null;
  const result = createNavigationData();
  result.minimap = raw.minimap as MinimapMode;
  result.waypoint = raw.waypoint as string | null;
  for (const [id, entry] of Object.entries(raw.progress)) {
    const item = index.get(id);
    if (!item || !("kind" in item) || item.kind !== "planet" || !entry || typeof entry !== "object" || Array.isArray(entry)) return null;
    const flags = entry as Record<string, unknown>;
    if (!FLAGS.every(flag => typeof flags[flag] === "boolean")) return null;
    result.progress[id] = {
      scanned: flags.scanned as boolean,
      visited: flags.visited as boolean,
      creaturesDiscovered: flags.creaturesDiscovered as boolean,
      anomaliesAnalyzed: flags.anomaliesAnalyzed as boolean,
    };
  }
  return result;
}

export class NavigationStore {
  readonly index: Map<string, LocatedItem>;
  private listeners = new Set<() => void>();
  private context: NavigationContext = {
    scale: "system", universeId: "primaria", systemId: "sistema-urania", planetId: "urania", position: { x: 0.5, y: 0.5 },
  };

  constructor(readonly data: NavigationData, readonly world: Multiverse = MULTIVERSE) {
    this.index = indexMultiverse(world);
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(): void {
    for (const listener of this.listeners) listener();
  }

  getContext(): NavigationContext {
    return { ...this.context, position: { ...this.context.position } };
  }

  setContext(context: NavigationContext): void {
    const universe = this.index.get(context.universeId);
    const system = this.index.get(context.systemId);
    const planet = this.index.get(context.planetId);
    if (!universe || !("kind" in universe) || universe.kind !== "universe" ||
        !system || !("kind" in system) || system.kind !== "system" ||
        !planet || !("kind" in planet) || planet.kind !== "planet" ||
        !universe.systems.some(item => item.id === system.id) || !system.planets.some(item => item.id === planet.id) ||
        !["universe", "system", "planet", "micro"].includes(context.scale) ||
        !Number.isFinite(context.position.x) || !Number.isFinite(context.position.y)) {
      throw new Error("Contesto di navigazione non valido");
    }
    const changed = this.context.scale !== context.scale || this.context.universeId !== context.universeId ||
      this.context.systemId !== context.systemId || this.context.planetId !== context.planetId;
    this.context = { ...context, position: { ...context.position } };
    if (changed) this.notify();
  }

  markPlanet(id: string, flag: ExplorationFlag): boolean {
    const planet = this.index.get(id);
    if (!planet || !("kind" in planet) || planet.kind !== "planet" || !FLAGS.includes(flag)) {
      throw new Error(`Dato di esplorazione non valido: ${id}/${flag}`);
    }
    const progress = this.data.progress[id] ??= {
      scanned: false, visited: false, creaturesDiscovered: false, anomaliesAnalyzed: false,
    };
    if (progress[flag]) return false;
    progress[flag] = true;
    this.notify();
    return true;
  }

  setWaypoint(id: string | null): boolean {
    if (id !== null && (!this.index.has(id) || id === this.world.id)) throw new Error(`Waypoint sconosciuto: ${id}`);
    if (this.data.waypoint === id) return false;
    this.data.waypoint = id;
    this.notify();
    return true;
  }

  setMinimap(mode: MinimapMode): boolean {
    if (!["full", "compact", "hidden"].includes(mode)) throw new Error(`Modalità minimappa sconosciuta: ${mode}`);
    if (this.data.minimap === mode) return false;
    this.data.minimap = mode;
    this.notify();
    return true;
  }

  universe(): Universe {
    const item = this.index.get(this.context.universeId);
    if (!item || item.kind !== "universe") throw new Error("Universo corrente non valido");
    return item;
  }

  system(): StarSystem {
    const item = this.index.get(this.context.systemId);
    if (!item || item.kind !== "system") throw new Error("Sistema corrente non valido");
    return item;
  }

  planet(): Planet {
    const item = this.index.get(this.context.planetId);
    if (!item || item.kind !== "planet") throw new Error("Pianeta corrente non valido");
    return item;
  }
}
