import test from "node:test";
import assert from "node:assert/strict";
import { interact, newGame, restoreGame } from "../game.js";
import { MULTIVERSE } from "../world/generated/navigationData.js";
import { applyGravity, counterGravity, scanSpace, universeObjects, universeSurveyPercent } from "../world/universe.js";
import { asteroidsForUniverse, fireAtAsteroid, installModule, upgradeAntigravity } from "../world/space.js";
import { spaceReading } from "../world/scanner.js";
import { createDialogue } from "../ui/dialogue.js";

test("ogni universo contiene i suoi pianeti raggiungibili e varchi bidirezionali", () => {
  for (const universe of MULTIVERSE.universes) {
    const objects = universeObjects(universe.id);
    const planets = universe.systems.flatMap(system => system.planets);
    assert.deepEqual(objects.filter(item => item.kind === "planet").map(item => item.id), planets.map(item => item.id));
    for (const kind of ["station", "nebula", "anomaly", "echo", "field", "black-hole"]) {
      assert.ok(objects.some(item => item.kind === kind), `${universe.id}: ${kind}`);
    }
    const state = newGame();
    const firstSystem = universe.systems[0];
    state.location = { universeId: universe.id, systemId: firstSystem.id, planetId: firstSystem.planets[0].id };
    for (const body of objects.filter(item => item.kind === "planet")) {
      state.scene = "space";
      state.space = { x: body.x - body.radius - 20, y: body.y };
      assert.equal(interact(state), true, body.id);
      assert.equal(state.scene, "planet");
      assert.equal(state.location.planetId, body.id);
    }
    state.scene = "space";
    const gate = objects.find(item => item.kind === "wormhole" && item.id.endsWith(":east"));
    state.space = { x: gate.x, y: gate.y };
    assert.equal(interact(state), true);
    assert.equal(state.location.universeId, gate.destination);
    const returnGate = universeObjects(gate.destination).find(item => item.kind === "wormhole" && item.destination === universe.id);
    state.space = { x: returnGate.x, y: returnGate.y };
    assert.equal(interact(state), true);
    assert.equal(state.location.universeId, universe.id);
  }
});

test("il vecchio salvataggio conserva posizione relativa, progressi e moduli", () => {
  const state = newGame();
  state.location = { universeId: "ambra", systemId: "sistema-kepler", planetId: "kepler-186f" };
  state.space = { x: 650, y: 500 };
  state.progression.modules = ["coherence"];
  state.progression.inventory.field_shards = 7;
  state.progression.asteroidDamage["field-1"] = 2;
  const old = JSON.parse(JSON.stringify(state));
  delete old.spaceProgress;
  delete old.spaceVersion;
  delete old.progression.antigravityLevel;
  const restored = restoreGame(old);
  const body = universeObjects("ambra").find(item => item.id === "kepler-186f");
  assert.deepEqual(restored.space, { x: body.x - 150, y: body.y });
  assert.equal(restored.progression.antigravityLevel, 1);
  assert.equal(restored.progression.inventory.field_shards, 7);
  assert.equal(restored.progression.asteroidDamage["field-1"], 2);
  assert.deepEqual(restoreGame(JSON.parse(JSON.stringify(restored))), restored);
  restored.spaceProgress.blackHoles["primaria:black-hole"] = 4;
  assert.equal(restoreGame(restored), null);
});

test("scanner, gravità e collasso salvano la progressione e non duplicano i drop", () => {
  const state = newGame();
  const hole = universeObjects("primaria").find(item => item.kind === "black-hole");
  state.space = { x: hole.x - 100, y: hole.y };
  const before = state.space.x;
  assert.equal(applyGravity(state, .05), true);
  assert.ok(state.space.x > before);
  assert.equal(counterGravity(state), null);
  assert.equal(scanSpace(state).id, hole.id);
  assert.ok(universeSurveyPercent(state) > 0);
  assert.equal(spaceReading(hole, "sci-fi-philosophical").pages.length, 2);
  assert.notEqual(spaceReading(hole).pages[0], spaceReading(hole, "sci-fi-philosophical").pages[0]);
  state.progression.inventory.field_shards = 2;
  assert.equal(installModule(state.progression, "coherence"), true);
  assert.equal(counterGravity(state).hits, 1);
  assert.equal(counterGravity(state).hits, 2);
  const previous = universeSurveyPercent(state);
  assert.equal(counterGravity(state).destroyed, true);
  assert.ok(universeSurveyPercent(state) > previous);
  assert.equal(state.progression.inventory.entropy_cores, 2);
  assert.equal(counterGravity(state), null);
  assert.equal(applyGravity(state, .05), false);
  assert.equal(restoreGame(JSON.parse(JSON.stringify(state))).spaceProgress.blackHoles[hole.id], 3);
});

test("potenziamento e asteroidi restano separati tra universi", () => {
  const state = newGame();
  state.progression.inventory = { field_shards: 2, entropy_cores: 1, phase_coils: 2, bio_flux: 0 };
  assert.equal(installModule(state.progression, "coherence"), true);
  assert.equal(upgradeAntigravity(state.progression), true);
  const hole = universeObjects("primaria").find(item => item.kind === "black-hole");
  state.space = { x: hole.x - 100, y: hole.y };
  assert.equal(counterGravity(state).hits, 2);
  assert.equal(counterGravity(state).destroyed, true);
  const asteroid = asteroidsForUniverse("primaria")[0];
  state.space = { x: asteroid.x + 100, y: asteroid.y };
  state.facing = { x: -1, y: 0 };
  fireAtAsteroid(state); fireAtAsteroid(state);
  const other = asteroidsForUniverse("ambra")[0];
  state.location = { universeId: "ambra", systemId: "sistema-kepler", planetId: "kepler-22b" };
  state.space = { x: other.x - 100, y: other.y };
  state.facing = { x: 1, y: 0 };
  assert.equal(fireAtAsteroid(state).destroyed, false);
  assert.equal(state.progression.asteroidDamage[other.damageId], 1);
  assert.ok(restoreGame(JSON.parse(JSON.stringify(state))));
});

test("il dialogo avanza solo con A e può essere chiuso senza interazioni ulteriori", () => {
  const tag = {}, text = {}, indicator = {};
  const root = { hidden: true, dataset: {}, querySelector: key => ({
    "[data-dialogue-tag]": tag, "[data-dialogue-text]": text, "[data-dialogue-indicator]": indicator,
  })[key] };
  const dialogue = createDialogue(root);
  dialogue.open("SCAN", ["prima", "seconda"]);
  assert.equal(tag.textContent, "[SCAN]");
  assert.equal(text.textContent, "prima");
  assert.equal(dialogue.advance(), true);
  assert.equal(text.textContent, "seconda");
  dialogue.close();
  assert.equal(dialogue.advance(), false);
  dialogue.open("ECHO", ["ultima"]);
  dialogue.advance();
  assert.equal(dialogue.isOpen(), false);
});
