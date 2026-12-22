import test from "node:test";
import assert from "node:assert/strict";
import { newGame, restoreGame } from "../game.js";
import { MULTIVERSE } from "../world/generated/navigationData.js";
import { NavigationStore, createNavigationData, explorationPercent, explorationState, restoreNavigationData } from "../world/generated/navigation.js";
import { MultiverseMapOverlay } from "../ui/MultiverseMapOverlay.js";

test("gerarchia e percentuali si aggregano dalle esplorazioni dei pianeti", () => {
  const data = createNavigationData();
  const store = new NavigationStore(data);
  assert.ok(MULTIVERSE.universes.length >= 2);
  for (const universe of MULTIVERSE.universes) {
    assert.ok(universe.systems.length >= 2);
    for (const system of universe.systems) assert.ok(system.planets.length >= 3);
  }
  const universe = MULTIVERSE.universes[0];
  const system = universe.systems[0];
  const planet = system.planets[0];
  assert.equal(explorationPercent(MULTIVERSE, data), 0);
  assert.equal(explorationState(0), "unexplored");
  store.markPlanet(planet.id, "scanned");
  store.markPlanet(planet.id, "visited");
  assert.equal(explorationPercent(planet, data), 50);
  assert.equal(explorationPercent(system, data), 17);
  assert.equal(explorationPercent(universe, data), 9);
  assert.equal(explorationPercent(MULTIVERSE, data), 5);
  assert.equal(explorationState(50), "in_progress");
  for (const u of MULTIVERSE.universes) for (const s of u.systems) for (const p of s.planets) {
    for (const flag of ["scanned", "visited", "creaturesDiscovered", "anomaliesAnalyzed"]) store.markPlanet(p.id, flag);
  }
  assert.equal(explorationPercent(MULTIVERSE, data), 100);
  assert.equal(explorationState(100), "complete");
});

test("lo stesso stato notifica entrambe le viste, valida contesto e conserva waypoint", () => {
  const data = createNavigationData();
  const store = new NavigationStore(data);
  let minimapUpdates = 0, mapUpdates = 0;
  store.subscribe(() => minimapUpdates++);
  store.subscribe(() => mapUpdates++);
  assert.equal(store.setWaypoint("vortice-aurora"), true);
  assert.equal(store.setWaypoint("vortice-aurora"), false);
  assert.equal(store.setMinimap("compact"), true);
  assert.equal(store.markPlanet("urania", "scanned"), true);
  assert.equal(store.markPlanet("urania", "scanned"), false);
  assert.equal(minimapUpdates, 3);
  assert.equal(mapUpdates, 3);
  assert.throws(() => store.setWaypoint("non-esiste"), /sconosciuto/);
  for (const scale of ["universe", "system", "planet", "micro"]) {
    store.setContext({ scale, universeId: "primaria", systemId: "sistema-urania", planetId: "urania", position: { x: .2, y: .3 } });
    assert.equal(store.getContext().scale, scale);
  }
  assert.throws(() => store.setContext({ scale: "planet", universeId: "ambra", systemId: "sistema-urania", planetId: "urania", position: { x: 0, y: 0 } }), /non valido/);
  assert.deepEqual(restoreNavigationData(JSON.parse(JSON.stringify(data))), data);
});

test("i salvataggi precedenti migrano e dati di navigazione non validi sono rifiutati", () => {
  const state = newGame();
  const previous = JSON.parse(JSON.stringify(state));
  delete previous.navigation;
  assert.deepEqual(restoreGame(previous).navigation, createNavigationData());
  const store = new NavigationStore(state.navigation);
  store.markPlanet("urania", "visited");
  store.setWaypoint("wormhole-iris");
  store.setMinimap("hidden");
  assert.deepEqual(restoreGame(JSON.parse(JSON.stringify(state))).navigation, state.navigation);
  const invalid = JSON.parse(JSON.stringify(state));
  invalid.navigation.progress.urania.visited = "yes";
  assert.equal(restoreGame(invalid), null);
  invalid.navigation = { progress: {}, waypoint: "inesistente", minimap: "full" };
  assert.equal(restoreGame(invalid), null);
});

test("la navigazione da tastiera mantiene il focus dopo il drill-down e la selezione", () => {
  const previousDocument = globalThis.document;
  const document = { activeElement: null };
  class Element {
    constructor() { this.children = []; this.attributes = {}; this.listeners = {}; }
    setAttribute(name, value) { this.attributes[name] = String(value); }
    getAttribute(name) { return this.attributes[name] ?? null; }
    append(...children) { this.children.push(...children); }
    replaceChildren(...children) { this.children = children; }
    addEventListener(name, callback) { this.listeners[name] = callback; }
    focus() { document.activeElement = this; }
    querySelectorAll() {
      return this.children.flatMap(child => [
        ...(child.getAttribute("data-map-id") ? [child] : []),
        ...child.querySelectorAll(),
      ]);
    }
  }
  document.createElementNS = () => new Element();
  globalThis.document = document;
  try {
    const elements = Object.fromEntries(["#multiverse-svg", "#map-breadcrumb", "#map-details", "#map-route",
      "#map-back", "#map-set-route", "#map-clear-route"].map(id => [id, new Element()]));
    const store = new NavigationStore(createNavigationData());
    new MultiverseMapOverlay({ root: { querySelector: id => elements[id] }, store });
    const markers = () => elements["#multiverse-svg"].querySelectorAll("[data-map-id]");
    const press = key => document.activeElement.listeners.keydown({ key, preventDefault() {}, stopPropagation() {} });
    markers()[0].focus();
    press("Enter");
    assert.equal(document.activeElement.getAttribute("data-map-id"), "sistema-urania");
    press("ArrowRight");
    press("ArrowRight");
    assert.equal(document.activeElement.getAttribute("data-map-id"), "vortice-aurora");
    press("Enter");
    assert.equal(document.activeElement.getAttribute("data-map-id"), "vortice-aurora");
    elements["#map-set-route"].listeners.click();
    assert.equal(store.data.waypoint, "vortice-aurora");
  } finally {
    globalThis.document = previousDocument;
  }
});
