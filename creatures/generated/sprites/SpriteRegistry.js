import { CREATURES } from "../catalog.js";
import { generatePixelArt, SPRITE_DIMENSIONS } from "./pixelArtGenerator.js";
// Aggiungere qui i file disegnati a mano; le viste non registrate usano il generatore.
export const SPRITE_ASSETS = {};
export class SpriteRegistry {
    constructor(creatures = CREATURES, assets = SPRITE_ASSETS) {
        this.assets = assets;
        this.creatures = new Map();
        this.images = new Map();
        this.revisions = new WeakMap();
        this.reportedErrors = new Set();
        for (const creature of creatures) {
            if (this.creatures.has(creature.id))
                throw new Error(`ID creatura duplicato: ${creature.id}`);
            this.creatures.set(creature.id, creature);
        }
        for (const id of Object.keys(assets)) {
            if (!this.creatures.has(id))
                throw new Error(`Sprite registrato per creatura sconosciuta: ${id}`);
        }
    }
    resolve(id, request) {
        const creature = this.creatures.get(id);
        if (!creature)
            throw new Error(`Creatura sconosciuta: ${id}`);
        return { creature, sheet: this.assets[id]?.[request.view]?.[request.animation ?? "idle"] ?? null };
    }
    load(sheet) {
        if (!this.images.has(sheet.src)) {
            const image = new Image();
            const promise = new Promise((resolve, reject) => {
                image.onload = () => resolve(image);
                image.onerror = () => reject(new Error(`Impossibile caricare lo sprite: ${sheet.src}`));
            });
            image.src = sheet.src;
            this.images.set(sheet.src, promise);
        }
        return this.images.get(sheet.src);
    }
    async draw(canvas, id, request) {
        const { creature, sheet } = this.resolve(id, request);
        const size = SPRITE_DIMENSIONS[request.view];
        if (!size)
            throw new Error(`Vista sprite sconosciuta: ${request.view}`);
        const revision = (this.revisions.get(canvas) ?? 0) + 1;
        this.revisions.set(canvas, revision);
        canvas.width = size;
        canvas.height = size;
        const context = canvas.getContext("2d");
        if (!context)
            throw new Error("Canvas 2D non disponibile per gli sprite");
        context.imageSmoothingEnabled = false;
        const generated = generatePixelArt(creature, request);
        const pixels = context.createImageData(size, size);
        pixels.data.set(generated.pixels);
        context.putImageData(pixels, 0, 0);
        if (!sheet)
            return;
        try {
            const { frameWidth, frameHeight, frames, columns } = sheet;
            if (![frameWidth, frameHeight, frames, columns].every(value => Number.isInteger(value) && value > 0) || !sheet.src) {
                throw new Error(`Configurazione sprite non valida per ${id}`);
            }
            const image = await this.load(sheet);
            if (image.naturalWidth < frameWidth * Math.min(columns, frames) ||
                image.naturalHeight < frameHeight * Math.ceil(frames / columns)) {
                throw new Error(`Sprite-sheet troppo piccolo: ${sheet.src}`);
            }
            if (this.revisions.get(canvas) !== revision)
                return;
            const frame = ((Math.floor(request.frame ?? 0) % frames) + frames) % frames;
            context.clearRect(0, 0, size, size);
            context.drawImage(image, (frame % columns) * frameWidth, Math.floor(frame / columns) * frameHeight, frameWidth, frameHeight, 0, 0, size, size);
        }
        catch (error) {
            const key = `${id}:${request.view}:${request.animation ?? "idle"}:${sheet.src}`;
            if (!this.reportedErrors.has(key)) {
                this.reportedErrors.add(key);
                console.warn(`Uso dello sprite procedurale per ${id}:`, error);
            }
        }
    }
}
