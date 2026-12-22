import test from "node:test";
import assert from "node:assert/strict";
import { CREATURES } from "../creatures.js";
import { newGame, restoreGame } from "../game.js";
import { battleAction, newProgress, rebuild, startEncounter, upgradeHull, ventEntropy } from "../systems.js";

test("old position saves migrate without losing the journey; malformed progress is rejected", () => {
  const saved = newGame();
  saved.scene = "planet";
  delete saved.progress;
  const restored = restoreGame(saved);
  assert.equal(restored.scene, "planet");
  assert.deepEqual(restored.progress, newProgress());
  saved.progress = { ...newProgress(), flow: -1 };
  assert.equal(restoreGame(saved), null);
});

test("encounters require resources and capture only succeeds at the threshold", () => {
  const p = newProgress();
  p.flow = 7;
  assert.match(startEncounter(p).error, /8 Flusso/);
  assert.equal(p.flow, 7);
  p.flow = 100;
  const battle = startEncounter(p);
  assert.equal(p.flow, 92);
  assert.equal(p.entropy, 6);
  assert.equal(battleAction(p, battle, "anchor").ok, false);
  assert.equal(p.flow, 92);
  battleAction(p, battle, "pulse");
  battleAction(p, battle, "pulse");
  assert.equal(battle.enemyCoherence, 27);
  assert.equal(battleAction(p, battle, "anchor").ok, false);
  battleAction(p, battle, "pulse");
  assert.equal(battle.enemyCoherence, 13);
  battle.enemyCoherence = 25;
  assert.equal(battleAction(p, battle, "anchor").ok, true);
  assert.deepEqual(p.captured, ["auralume", "fagocrono"]);
  assert.equal(p.traces, 2);
  assert.equal(battleAction(p, battle, "anchor").ok, false);
});

test("dispersal awards traces but cannot be captured; reconstruction and hull prevent dead ends", () => {
  const p = newProgress();
  const battle = startEncounter(p);
  for (let i = 0; i < 4; i++) battleAction(p, battle, "pulse");
  assert.equal(battle.enemyCoherence, 0);
  assert.equal(p.traces, 1);
  assert.deepEqual(p.captured, ["auralume"]);
  assert.equal(battleAction(p, battle, "anchor").ok, false);
  assert.equal(upgradeHull(p).ok, false);
  p.traces = 2;
  assert.equal(upgradeHull(p).ok, true);
  assert.equal(upgradeHull(p).ok, false);
  p.allyCoherence = 10;
  p.flow = 0;
  p.coherence = 0;
  assert.ok(startEncounter(p).error);
  rebuild(p);
  assert.equal(p.coherence, 25);
  assert.equal(p.allyCoherence, 45);
  assert.equal(p.flow, 40);
  const next = startEncounter(p);
  p.allyCoherence = 1;
  battleAction(p, next, "pulse");
  assert.equal(p.coherence, 15);
});

test("entropy is transferred rather than erased and high entropy increases incoming damage", () => {
  const p = newProgress();
  p.entropy = 99;
  rebuild(p);
  assert.equal(p.entropy, 100);
  assert.equal(p.exportedEntropy, 11);
  const result = ventEntropy(p);
  assert.equal(result.ok, true);
  assert.equal(p.entropy, 80);
  assert.equal(p.exportedEntropy, 31);
  const battle = startEncounter(p);
  battleAction(p, battle, "pulse");
  assert.equal(p.allyCoherence, 55);
  p.flow = 0;
  assert.equal(ventEntropy(p).ok, false);
});

test("atlas has the requested original creatures and ten new complete profiles", () => {
  assert.equal(CREATURES.length, 13);
  assert.equal(new Set(CREATURES.map(creature => creature.id)).size, 13);
  for (const creature of CREATURES) {
    assert.ok(creature.name && creature.field && creature.scale && creature.habitat && creature.description);
    assert.equal(creature.moves.length, 4);
  }
});
