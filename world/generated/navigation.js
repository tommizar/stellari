import { MULTIVERSE } from "./navigationData.js";
const FLAGS = ["scanned", "visited", "creaturesDiscovered", "anomaliesAnalyzed"];
export function indexMultiverse(world) {
    const index = new Map();
    const add = (item) => {
        if (index.has(item.id))
            throw new Error(`ID di navigazione duplicato: ${item.id}`);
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
export function explorationPercent(node, data) {
    if (node.kind === "planet") {
        const progress = data.progress[node.id];
        return Math.round(100 * FLAGS.filter(flag => progress?.[flag] === true).length / FLAGS.length);
    }
    const children = node.kind === "multiverse" ? node.universes
        : node.kind === "universe" ? node.systems : node.planets;
    return children.length ? Math.round(children.reduce((sum, child) => sum + explorationPercent(child, data), 0) / children.length) : 0;
}
export function explorationState(percent) {
    return percent <= 0 ? "unexplored" : percent >= 100 ? "complete" : "in_progress";
}
export function createNavigationData() {
    return { progress: {}, waypoint: null, minimap: "full" };
}
export function restoreNavigationData(value, world = MULTIVERSE) {
    if (value === undefined)
        return createNavigationData();
    if (!value || typeof value !== "object" || Array.isArray(value))
        return null;
    const raw = value;
    if (!raw.progress || typeof raw.progress !== "object" || Array.isArray(raw.progress) ||
        !["full", "compact", "hidden"].includes(String(raw.minimap)) ||
        !(raw.waypoint === null || typeof raw.waypoint === "string"))
        return null;
    const index = indexMultiverse(world);
    if (typeof raw.waypoint === "string" && (!index.has(raw.waypoint) || raw.waypoint === world.id))
        return null;
    const result = createNavigationData();
    result.minimap = raw.minimap;
    result.waypoint = raw.waypoint;
    for (const [id, entry] of Object.entries(raw.progress)) {
        const item = index.get(id);
        if (!item || !("kind" in item) || item.kind !== "planet" || !entry || typeof entry !== "object" || Array.isArray(entry))
            return null;
        const flags = entry;
        if (!FLAGS.every(flag => typeof flags[flag] === "boolean"))
            return null;
        result.progress[id] = {
            scanned: flags.scanned,
            visited: flags.visited,
            creaturesDiscovered: flags.creaturesDiscovered,
            anomaliesAnalyzed: flags.anomaliesAnalyzed,
        };
    }
    return result;
}
export class NavigationStore {
    constructor(data, world = MULTIVERSE) {
        this.data = data;
        this.world = world;
        this.listeners = new Set();
        this.context = {
            scale: "system", universeId: "primaria", systemId: "sistema-urania", planetId: "urania", position: { x: 0.5, y: 0.5 },
        };
        this.index = indexMultiverse(world);
    }
    subscribe(listener) {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
    }
    notify() {
        for (const listener of this.listeners)
            listener();
    }
    getContext() {
        return { ...this.context, position: { ...this.context.position } };
    }
    setContext(context) {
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
        if (changed)
            this.notify();
    }
    markPlanet(id, flag) {
        var _a;
        const planet = this.index.get(id);
        if (!planet || !("kind" in planet) || planet.kind !== "planet" || !FLAGS.includes(flag)) {
            throw new Error(`Dato di esplorazione non valido: ${id}/${flag}`);
        }
        const progress = (_a = this.data.progress)[id] ?? (_a[id] = {
            scanned: false, visited: false, creaturesDiscovered: false, anomaliesAnalyzed: false,
        });
        if (progress[flag])
            return false;
        progress[flag] = true;
        this.notify();
        return true;
    }
    setWaypoint(id) {
        if (id !== null && (!this.index.has(id) || id === this.world.id))
            throw new Error(`Waypoint sconosciuto: ${id}`);
        if (this.data.waypoint === id)
            return false;
        this.data.waypoint = id;
        this.notify();
        return true;
    }
    setMinimap(mode) {
        if (!["full", "compact", "hidden"].includes(mode))
            throw new Error(`Modalità minimappa sconosciuta: ${mode}`);
        if (this.data.minimap === mode)
            return false;
        this.data.minimap = mode;
        this.notify();
        return true;
    }
    universe() {
        const item = this.index.get(this.context.universeId);
        if (!item || item.kind !== "universe")
            throw new Error("Universo corrente non valido");
        return item;
    }
    system() {
        const item = this.index.get(this.context.systemId);
        if (!item || item.kind !== "system")
            throw new Error("Sistema corrente non valido");
        return item;
    }
    planet() {
        const item = this.index.get(this.context.planetId);
        if (!item || item.kind !== "planet")
            throw new Error("Pianeta corrente non valido");
        return item;
    }
}
