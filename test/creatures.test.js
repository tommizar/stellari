import test from "node:test";
import assert from "node:assert/strict";
import { CREATURES } from "../creatures/generated/catalog.js";

const types = ["Quantum", "Entropy", "Gravity", "Bio-Field", "Thermal", "Harmonic", "Void", "Spectral"];
const scales = ["micro", "meso", "macro", "cosmic"];
const stats = ["coherence", "flux", "entropyRes", "speed", "attack", "defense"];
const rarities = ["common", "uncommon", "rare", "legendary"];

test("catalogo unico, completo e distribuito tra scale, tipi e luoghi", () => {
  assert.ok(CREATURES.length >= 150);
  assert.equal(new Set(CREATURES.map(creature => creature.id)).size, CREATURES.length);
  assert.equal(new Set(CREATURES.map(creature => creature.name.toLocaleLowerCase("it"))).size, CREATURES.length);
  const ids = new Set(CREATURES.map(creature => creature.id));
  for (let i = 1; i <= 150; i++) assert.ok(ids.has(`#${String(i).padStart(3, "0")}`));
  for (const id of ids) assert.match(id, /^#(?:[0-9]{3}|[1-9][0-9]{3,})$/);
  assert.ok(new Set(CREATURES.map(creature => creature.originUniverse)).size >= 4);
  assert.ok(new Set(CREATURES.map(creature => creature.originPlanet)).size >= 8);
  assert.ok(new Set(CREATURES.map(creature => creature.habitatBiome)).size >= 10);
  for (const scale of scales) {
    const group = CREATURES.filter(creature => creature.scale === scale);
    assert.ok(group.length >= 30, `${scale}: ${group.length}`);
    for (const type of types) assert.ok(group.some(creature => creature.type === type), `${scale}: ${type}`);
  }
});

test("ogni creatura ha statistiche, mosse e progressi iniziali validi", () => {
  for (const creature of CREATURES) {
    assert.ok(scales.includes(creature.scale), creature.id);
    assert.ok(types.includes(creature.type), creature.id);
    assert.ok(rarities.includes(creature.rarity), creature.id);
    assert.ok(creature.name && creature.originUniverse && creature.originPlanet && creature.habitatBiome);
    assert.ok(creature.description.includes(creature.name) && creature.description.length > 100, creature.id);
    assert.equal(creature.discovered, false);
    assert.equal(creature.captured, false);
    assert.equal(creature.levelRange.length, 2);
    assert.ok(Number.isInteger(creature.levelRange[0]) && Number.isInteger(creature.levelRange[1]));
    assert.ok(creature.levelRange[0] >= 1 && creature.levelRange[0] <= creature.levelRange[1]);
    assert.deepEqual(Object.keys(creature.baseStats).sort(), [...stats].sort());
    for (const stat of stats) assert.ok(Number.isInteger(creature.baseStats[stat]) && creature.baseStats[stat] >= 35 && creature.baseStats[stat] <= 80, `${creature.id}: ${stat}`);
    assert.equal(creature.moves.length, 4, creature.id);
    assert.equal(new Set(creature.moves.map(move => move.name)).size, 4, creature.id);
    for (const move of creature.moves) {
      assert.ok(move.name && move.effect && types.includes(move.type), creature.id);
      assert.ok(Number.isInteger(move.damage) && move.damage > 0 && move.damage <= 40, creature.id);
      assert.ok(Number.isInteger(move.energyCost) && move.energyCost > 0 && move.energyCost <= 20, creature.id);
    }
    assert.ok(creature.moves.some(move => move.type === creature.type), creature.id);
  }
});

test("statistiche confrontabili fra scale e seed deterministico", async () => {
  const averages = scales.map(scale => {
    const group = CREATURES.filter(creature => creature.scale === scale);
    return group.reduce((sum, creature) => sum + stats.reduce((total, stat) => total + creature.baseStats[stat], 0), 0) / group.length;
  });
  assert.ok(Math.max(...averages) - Math.min(...averages) < 10);
  const reloaded = await import("../creatures/generated/catalog.js?second-load");
  assert.deepEqual(reloaded.CREATURES, CREATURES);
});
