import { validateVariants } from "./validators.js";
export function selectEncounter(variants, location, previousTemplateId = null, random = Math.random) {
    validateVariants(variants);
    const candidates = variants.filter(variant => variant.universeId === location.universeId &&
        variant.planetId === location.planetId &&
        variant.biome === location.biome &&
        variant.visual !== null &&
        variant.visual.templateId !== previousTemplateId);
    if (!candidates.length)
        return null;
    const roll = random();
    if (!Number.isFinite(roll) || roll < 0 || roll >= 1)
        throw new Error("Valore casuale per incontro non valido");
    const total = candidates.reduce((sum, candidate) => sum + candidate.weight, 0);
    if (!Number.isFinite(total))
        throw new Error("Peso totale degli incontri non valido");
    let threshold = roll * total;
    for (const candidate of candidates) {
        threshold -= candidate.weight;
        if (threshold < 0)
            return candidate;
    }
    throw new Error("Selezione incontro non riuscita");
}
