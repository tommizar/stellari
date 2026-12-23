import test from "node:test";
import assert from "node:assert/strict";
import { ARCHETYPES } from "../creatures/generated/archetypes.js";
import { VARIANTS } from "../creatures/generated/variants.js";
import { validateVariants } from "../creatures/generated/validators.js";
import { selectEncounter } from "../creatures/generated/spawnPool.js";
import { MULTIVERSE } from "../world/generated/navigationData.js";
import { CREATURES } from "../creatures/generated/catalog.js";

test("i 150 profili mantengono caratteristiche e famiglie, senza cambiare il catalogo esistente", () => {
  assert.equal(VARIANTS.length, 150);
  assert.equal(CREATURES.length, 160);
  const legacyNames = new Set(CREATURES.map(item => item.name.toLocaleLowerCase("it")));
  assert.ok(VARIANTS.every(item => !legacyNames.has(item.variantName.toLocaleLowerCase("it"))));
  assert.doesNotThrow(() => validateVariants(VARIANTS));
  assert.deepEqual(ARCHETYPES.map(family => VARIANTS.filter(item => item.archetypeId === family.id).length),
    [20, 20, 20, 20, 20, 20, 15, 15]);
  for (const [index, name] of [[0, "Oculite del Faro"], [20, "Menir Incesso"], [40, "Metronomo di Ossa"],
    [60, "Risonante di Marea"], [80, "Calco di Cenere"], [149, "Architetto-Sogno"]]) {
    assert.equal(VARIANTS[index].variantName, name);
  }
  for (const variant of VARIANTS) {
    const universe = MULTIVERSE.universes.find(item => item.id === variant.universeId);
    const planet = universe?.systems.flatMap(system => system.planets).find(item => item.id === variant.planetId);
    assert.equal(planet?.biome, variant.biome, variant.id);
    assert.equal(variant.visual, null);
    assert.ok(variant.anatomy && variant.material && variant.pose && variant.encounterBehavior);
  }
});

test("la convalida rifiuta sagome riutilizzate anche con palette diverse", () => {
  const first = { ...VARIANTS[0], visual: { templateId: "tripode", paletteId: "ottone" } };
  const recolor = { ...VARIANTS[1], visual: { templateId: "tripode", paletteId: "blu" } };
  assert.throws(() => validateVariants([first, recolor]), /Sagoma riutilizzata/);
  assert.throws(() => validateVariants([first, { ...recolor, id: first.id }]), /ID variante/);
});

test("gli incontri richiedono un visual e scelgono per habitat e peso senza ripetere sagome", () => {
  const location = { universeId: VARIANTS[0].universeId, planetId: VARIANTS[0].planetId, biome: VARIANTS[0].biome };
  assert.equal(selectEncounter(VARIANTS, location), null);
  const first = { ...VARIANTS[0], weight: 1, visual: { templateId: "tripode", paletteId: "ottone" } };
  const second = { ...VARIANTS[1], weight: 3, visual: { templateId: "disco", paletteId: "basalto" } };
  const pool = [first, second];
  assert.equal(selectEncounter(pool, location, null, () => .24).id, first.id);
  assert.equal(selectEncounter(pool, location, null, () => .25).id, second.id);
  assert.equal(selectEncounter(pool, location, "tripode", () => 0).id, second.id);
  assert.equal(selectEncounter([first], location, "tripode"), null);
  assert.equal(selectEncounter(pool, { ...location, planetId: "europa" }), null);
  assert.throws(() => selectEncounter(pool, location, null, () => 1), /casuale/);
});
