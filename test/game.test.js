import test from "node:test";
import assert from "node:assert/strict";
import { SPACE, SHIP, actionHint, canWalk, interact, move, newGame, restoreGame } from "../game.js";

test("Urania is reachable and entering and leaving it preserves the journey", () => {
  const state = newGame();
  assert.equal(interact(state), false);
  state.space.x = SPACE.planet.x - SPACE.planet.radius - 20;
  assert.match(actionHint(state), /atterrare/);
  assert.equal(interact(state), true);
  assert.equal(state.scene, "planet");
  assert.equal(canWalk(state.player.x, state.player.y), true);
  state.player.x = SHIP.x + 100;
  assert.equal(interact(state), false);
  state.player = { ...SHIP };
  assert.equal(interact(state), true);
  assert.equal(state.scene, "space");
  assert.match(actionHint(state), /atterrare/);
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
