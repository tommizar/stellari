import test from "node:test";
import assert from "node:assert/strict";
import { SPACE, SHIP, actionHint, canWalk, findLocation, getPlanetEnvironment, getPlanetVisual, getUniverseVisual, interact, inspectNearby, move, newGame, restoreGame, setDestination } from "../game.js";
import { INTERACTABLE_NODES, createInteractionResolver } from "../world/generated/interactions.js";
import { MULTIVERSE } from "../world/generated/navigationData.js";
import { ASTEROIDS, fireAtAsteroid, installModule, shipStats } from "../world/space.js";

test("Urania is reachable and entering and leaving it preserves the journey", () => {
  const state = newGame();
  assert.equal(interact(state), false);
  state.space.x = SPACE.planet.x - SPACE.planet.radius - 20;
  assert.match(actionHint(state), /B: atterra/);
  assert.equal(interact(state), true);
  assert.equal(state.scene, "planet");
  assert.equal(canWalk(state.player.x, state.player.y), true);
  state.player.x = SHIP.x + 200;
  assert.equal(interact(state), false);
  state.player = { ...SHIP };
  assert.equal(interact(state), true);
  assert.equal(state.scene, "space");
  assert.match(actionHint(state), /B: atterra/);
});

test("all registered destinations can be reached and have distinct visual profiles", () => {
  const state = newGame();
  const palettes = new Set();
  const destinations = [];
  for (const universe of MULTIVERSE.universes) {
    for (const system of universe.systems) for (const planet of system.planets) {
      destinations.push({ universe, system, planet });
      assert.equal(setDestination(state, { universeId: universe.id, systemId: system.id, planetId: planet.id }), true);
      assert.equal(state.location.planetId, planet.id);
      assert.equal(state.scene, "space");
      const visual = getPlanetVisual(planet.id);
      palettes.add(`${visual.hue}-${visual.complement}`);
    }
  }
  assert.ok(destinations.length >= 24);
  assert.equal(palettes.size, destinations.length);
  assert.equal(getUniverseVisual("noctis").anomaly, "black-hole");
  assert.ok(new Set(destinations.map(({ planet }) => getPlanetEnvironment(planet.id).type)).size >= 4);
});

test("movement is bounded, normalized and respects obstacles", () => {
  const state = newGame();
  state.space = { x: 12, y: 12 };
  move(state, { x: -1, y: -1 }, 1);
  assert.deepEqual(state.space, { x: 12, y: 12 });
  state.scene = "planet";
  state.player = { x: 40, y: 48 };
  move(state, { x: -1, y: 0 }, 1);
  assert.equal(state.player.x, 40);
  state.player = { x: 400, y: 300 };
  const start = { ...state.player };
  move(state, { x: 1, y: 1 }, 0.05);
  assert.ok(Math.abs(Math.hypot(state.player.x - start.x, state.player.y - start.y) - 5) < 0.001);
});

test("restores valid progress and rejects invalid locations", () => {
  const state = newGame();
  state.scene = "planet";
  assert.deepEqual(restoreGame(JSON.parse(JSON.stringify(state))), state);
  state.player = { x: -10, y: -10 };
  assert.equal(restoreGame(state), null);
  assert.equal(restoreGame(null), null);
});

test("legacy saves gain empty progression without losing navigation, while corrupted progress is rejected", () => {
  const state = newGame();
  state.navigation.progress.urania = { scanned: true, visited: true, creaturesDiscovered: false, anomaliesAnalyzed: false };
  const old = JSON.parse(JSON.stringify(state));
  delete old.progression;
  const restored = restoreGame(old);
  assert.deepEqual(restored.navigation, state.navigation);
  assert.deepEqual(restored.progression, state.progression);
  assert.equal(Object.hasOwn(old, "progression"), false);
  restored.progression.inventory.field_shards = -1;
  assert.equal(restoreGame(restored), null);
});

test("asteroids require two aimed hits, reward only once and fund modules", () => {
  const state = newGame();
  const asteroid = ASTEROIDS[0];
  state.space = { x: asteroid.x + 100, y: asteroid.y };
  state.facing = { x: -1, y: 0 };
  assert.equal(fireAtAsteroid(state).destroyed, false);
  assert.equal(state.progression.inventory.field_shards, 0);
  assert.equal(fireAtAsteroid(state).destroyed, true);
  assert.equal(state.progression.inventory.field_shards, 1);
  assert.equal(fireAtAsteroid(state), null);
  assert.equal(installModule(state.progression, "coherence"), false);
  state.progression.inventory.field_shards++;
  assert.equal(installModule(state.progression, "coherence"), true);
  assert.equal(shipStats(state.progression).Coerenza, 110);
  assert.equal(installModule(state.progression, "coherence"), false);
  assert.deepEqual(restoreGame(JSON.parse(JSON.stringify(state))).progression, state.progression);
});

test("interaction resolver filters crude lines and avoids repeating a variant", () => {
  const node = INTERACTABLE_NODES.find(item => item.id === "urania-red-quantum-sea-sign");
  const resolve = createInteractionResolver(() => 0);
  const fullSpectrum = resolve(node, "full-spectrum");
  const filtered = resolve(node, "sci-fi-philosophical");
  const next = resolve(node, "full-spectrum");
  assert.equal(fullSpectrum.tone, "adult_crude");
  assert.equal(filtered.tone, "philosophical");
  assert.notEqual(next.line, fullSpectrum.line);
  assert.equal(fullSpectrum.technicalNote, node.technicalNote);
});

test("vast biomes prefer philosophical readings and nearby objects use Select/A inspection", () => {
  const resolver = createInteractionResolver(() => 0);
  const desert = INTERACTABLE_NODES.find(item => item.id === "urania-endless-glass-desert");
  assert.equal(resolver(desert).tone, "philosophical");
  const state = newGame();
  state.scene = "planet";
  state.player = { x: 450, y: 310 };
  assert.equal(inspectNearby(state, "sci-fi-philosophical"), true);
  assert.equal(state.lastInteraction.tone, "philosophical");
  assert.equal(interact(state, "full-spectrum"), true);
  assert.equal(state.lastInteraction.tone, "adult_crude");
});
