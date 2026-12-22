import test from "node:test";
import assert from "node:assert/strict";
import { BUILDINGS, CREATURES, GALAXIES, PLANETS, newGame, movePlayer, walkable, completion, land, makeCreature, capture, heal, maxHP, train, upgrade, restoreGame } from "../game.js";

test("nuova partita, movimento, collisioni e nebbia persistente", () => {
  const s = newGame();
  assert.deepEqual(s.identity, { email: "", nickname: "" });
  assert.equal(s.planet, "urania");
  const initial = completion(s, "urania");
  for (let i = 0; i < 5; i++) assert.equal(movePlayer(s, 1, 0), true);
  assert.ok(completion(s, "urania") > initial);
  s.player = { x: 1, y: 1 };
  assert.equal(movePlayer(s, -1, 0), false);
  assert.equal(movePlayer(s, 1, 1), false);
  assert.deepEqual(restoreGame(JSON.parse(JSON.stringify(s))), s);
});

test("viaggi e sblocco galassie richiedono progressione e reliquie", () => {
  const s = newGame();
  assert.equal(land(s, "nivea"), false);
  s.command = 10;
  assert.match(upgrade(s, "drive"), /livello 1/);
  assert.equal(land(s, "nivea"), true);
  assert.match(upgrade(s, "drive"), /reliquia/);
  s.relics.push("urania");
  assert.match(upgrade(s, "drive"), /livello 2/);
  assert.equal(land(s, "ombra"), true);
  assert.equal(s.visited.length, 3);
  assert.equal(GALAXIES.length, 3);
  assert.equal(PLANETS.length, 6);
});

test("tutti gli ingressi sono raggiungibili dalla zona di attracco", () => {
  const queue = [[7, 9]], visited = new Set(["7,9"]);
  for (let i = 0; i < queue.length; i++) {
    const [x, y] = queue[i];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, key = `${nx},${ny}`;
      if (walkable(nx, ny) && !visited.has(key)) { visited.add(key); queue.push([nx, ny]); }
    }
  }
  for (const building of BUILDINGS) assert.ok(visited.has(`${building.x},${building.y + 1}`), building.name);
});

test("aggancio, stasi, cura e progressione fino al livello 100", () => {
  const s = newGame();
  for (let id = 1; id <= 6; id++) capture(s, makeCreature(id));
  assert.equal(s.squad.length, 6);
  assert.equal(s.stasis.length, 1);
  assert.equal(s.stasis[0].id, 6);
  s.stasis[0].hp = 1;
  heal(s);
  assert.equal(s.stasis[0].hp, maxHP(s.stasis[0]));
  const c = makeCreature(1, 99);
  train(c, 100000);
  assert.equal(c.level, 100);
  assert.equal(c.resonance, 0);
  assert.equal(c.hp, maxHP(c));
  assert.equal(CREATURES.length, 50);
  assert.ok(restoreGame(s));
});

test("importazione respinge dati errati senza accettare posizioni o creature impossibili", () => {
  assert.equal(restoreGame(null), null);
  const s = newGame();
  s.player = { x: -1, y: 2 };
  assert.equal(restoreGame(s), null);
  s.player = { x: 15, y: 13 };
  s.squad[0].hp = 9999;
  assert.equal(restoreGame(s), null);
  s.squad[0].hp = maxHP(s.squad[0]);
  s.fog.urania.push(-1);
  assert.equal(restoreGame(s), null);
});
