export function validateVariants(variants) {
    const ids = new Set();
    const names = new Set();
    const templates = new Set();
    for (const variant of variants) {
        const name = variant.variantName.trim().toLocaleLowerCase("it");
        if (!variant.id || ids.has(variant.id))
            throw new Error(`ID variante duplicato o vuoto: ${variant.id}`);
        if (!name || names.has(name))
            throw new Error(`Nome variante duplicato o vuoto: ${variant.variantName}`);
        if (!variant.archetypeId || !variant.anatomy || !variant.material || !variant.pose ||
            !variant.encounterBehavior || !variant.universeId || !variant.planetId || !variant.biome ||
            !variant.atlasTags.length || !Number.isFinite(variant.weight) || variant.weight <= 0) {
            throw new Error(`Variante incompleta: ${variant.id}`);
        }
        ids.add(variant.id);
        names.add(name);
        if (variant.visual) {
            const { templateId, paletteId } = variant.visual;
            if (!templateId.trim() || !paletteId.trim())
                throw new Error(`Identità visiva incompleta: ${variant.id}`);
            if (templates.has(templateId))
                throw new Error(`Sagoma riutilizzata: ${templateId}`);
            templates.add(templateId);
        }
    }
}
