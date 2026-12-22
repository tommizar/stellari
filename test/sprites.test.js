import test from "node:test";
import assert from "node:assert/strict";
import { CREATURES } from "../creatures/generated/catalog.js";
import { SpriteRegistry } from "../creatures/generated/sprites/SpriteRegistry.js";
import { generatePixelArt, spriteArchetype } from "../creatures/generated/sprites/pixelArtGenerator.js";

test("ogni creatura produce una miniatura deterministica, colorata e distinta", () => {
  const hashes = new Set();
  for (const creature of CREATURES) {
    const first = generatePixelArt(creature, { view: "thumbnail" });
    const second = generatePixelArt(creature, { view: "thumbnail" });
    assert.equal(first.width, 64);
    assert.equal(first.height, 64);
    assert.deepEqual(first.pixels, second.pixels);
    const opaque = [];
    const colors = new Set();
    for (let i = 0; i < first.pixels.length; i += 4) {
      if (first.pixels[i + 3]) {
        opaque.push(i);
        colors.add(first.pixels.slice(i, i + 3).join(","));
      }
    }
    assert.ok(opaque.length > 300 && opaque.length < 3000, creature.id);
    assert.ok(colors.size >= 5, creature.id);
    let hash = 2166136261;
    for (const pixel of first.pixels) hash = Math.imul(hash ^ pixel, 16777619) >>> 0;
    hashes.add(hash);
  }
  assert.ok(hashes.size >= 150, `Solo ${hashes.size} miniature distinte`);
  assert.deepEqual(new Set(CREATURES.map(spriteArchetype)),
    new Set(["microbe", "bacillus", "spore", "quadruped", "avian", "insect", "dragon", "shelled", "serpent", "leviathan", "astral"]));
});

test("viste e animazioni producono fotogrammi coerenti e non interpolati", () => {
  const creature = CREATURES.find(item => spriteArchetype(item) === "dragon");
  const sizes = { thumbnail: 64, portrait: 128, "battle-enemy": 128, "battle-player": 128, overworld: 32 };
  for (const [view, size] of Object.entries(sizes)) {
    for (const animation of ["idle", "attack", "damage", "capture", "move"]) {
      for (let frame = 0; frame < 4; frame++) {
        const sprite = generatePixelArt(creature, { view, animation, frame });
        assert.equal(sprite.width, size);
        assert.equal(sprite.height, size);
        assert.equal(sprite.pixels.length, size * size * 4);
        for (let i = 3; i < sprite.pixels.length; i += 4) assert.ok(sprite.pixels[i] === 0 || sprite.pixels[i] === 255);
      }
    }
  }
  const image = (view, animation, frame) => generatePixelArt(creature, { view, animation, frame }).pixels;
  assert.notDeepEqual(image("battle-enemy", "idle", 0), image("battle-player", "idle", 0));
  for (const animation of ["idle", "attack", "damage", "capture", "move"]) {
    assert.notDeepEqual(image("battle-enemy", animation, 0), image("battle-enemy", animation, animation === "idle" ? 2 : 1), animation);
  }
  const occupied = pixels => pixels.filter((_, i) => i % 4 === 3 && pixels[i] !== 0).length;
  assert.ok(occupied(image("battle-enemy", "capture", 3)) < occupied(image("battle-enemy", "capture", 0)));
});

test("registro usa sprite-sheet e ripiega sul generatore in caso di errore", async () => {
  const creature = CREATURES[0];
  const originalImage = globalThis.Image;
  const originalWarn = console.warn;
  const warnings = [];
  const calls = [];
  const context = {
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    putImageData: () => calls.push("fallback"),
    clearRect: () => {},
    drawImage: (...args) => calls.push(args.slice(1, 5)),
  };
  const canvas = { width: 0, height: 0, getContext: () => context };
  class FakeImage {
    naturalWidth = 64;
    naturalHeight = 64;
    set src(value) { queueMicrotask(() => value === "missing.png" ? this.onerror() : this.onload()); }
  }
  try {
    globalThis.Image = FakeImage;
    console.warn = (...args) => warnings.push(args);
    const sheet = { src: "valid.png", frameWidth: 32, frameHeight: 32, frames: 4, columns: 2 };
    const registry = new SpriteRegistry([creature], {
      [creature.id]: { "battle-enemy": { idle: sheet, damage: { ...sheet, src: "missing.png" } } },
    });
    assert.equal(registry.resolve(creature.id, { view: "battle-enemy" }).sheet, sheet);
    assert.equal(registry.resolve(creature.id, { view: "overworld" }).sheet, null);
    assert.throws(() => registry.resolve("#999", { view: "portrait" }), /sconosciuta/);
    await registry.draw(canvas, creature.id, { view: "battle-enemy", frame: 3 });
    assert.deepEqual(calls, ["fallback", [32, 32, 32, 32]]);
    calls.length = 0;
    await registry.draw(canvas, creature.id, { view: "battle-enemy", animation: "damage" });
    assert.deepEqual(calls, ["fallback"]);
    assert.equal(warnings.length, 1);
    await registry.draw(canvas, creature.id, { view: "battle-enemy", animation: "damage", frame: 1 });
    assert.equal(warnings.length, 1);
  } finally {
    globalThis.Image = originalImage;
    console.warn = originalWarn;
  }
});
