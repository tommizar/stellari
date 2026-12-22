const PALETTES = {
    Quantum: { outline: "#25294b", shadow: "#475a91", base: "#779bd0", light: "#c5e0e6", accent: "#fcdf93" },
    Entropy: { outline: "#3d293d", shadow: "#76505c", base: "#bd7b76", light: "#e5b6a0", accent: "#f4d184" },
    Gravity: { outline: "#292b3e", shadow: "#4b526b", base: "#818c98", light: "#c4c6bd", accent: "#e8c67d" },
    "Bio-Field": { outline: "#1d3b39", shadow: "#3d6953", base: "#75a66a", light: "#b7d99a", accent: "#f0ca82" },
    Thermal: { outline: "#4c2b39", shadow: "#9b4d4a", base: "#de825b", light: "#f6c184", accent: "#fce89f" },
    Harmonic: { outline: "#302747", shadow: "#66558a", base: "#a08ac0", light: "#d8bee1", accent: "#f3d996" },
    Void: { outline: "#171e34", shadow: "#34385e", base: "#66608e", light: "#aaa2c2", accent: "#e2d38c" },
    Spectral: { outline: "#20374c", shadow: "#426d7f", base: "#70aaa9", light: "#b9dcd0", accent: "#f1d9a1" },
};
const BIOME_ACCENTS = [
    [/ghiacc|crosta|oceano/i, "#d4f1ef"],
    [/foresta|bosco|radici|spore/i, "#d3e795"],
    [/deserto|dune|cenere|ferrica/i, "#f1cf82"],
    [/nebbia|ambra|specchi/i, "#f7e0ad"],
    [/mare/i, "#a9e3da"],
    [/corona|plasma/i, "#ffde8a"],
];
export const SPRITE_DIMENSIONS = {
    thumbnail: 64, portrait: 128, "battle-enemy": 128, "battle-player": 128, overworld: 32,
};
export function spriteArchetype(creature) {
    const choice = hash(creature.id) % 3;
    if (creature.scale === "micro")
        return ["microbe", "bacillus", "spore"][choice];
    if (creature.scale === "cosmic")
        return choice === 0 ? "astral" : "leviathan";
    if (creature.scale === "macro") {
        if (/drago|chimera/i.test(creature.name))
            return "dragon";
        return ["dragon", "shelled", "serpent"][choice];
    }
    return ["quadruped", "avian", "insect"][choice];
}
function hash(value) {
    let result = 2166136261;
    for (let i = 0; i < value.length; i++)
        result = Math.imul(result ^ value.charCodeAt(i), 16777619);
    return result >>> 0;
}
function color(hex) {
    return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}
function animationPose(animation, frame) {
    const f = ((Math.floor(frame) % 4) + 4) % 4;
    if (animation === "attack")
        return { x: [0, 2, 4, 1][f], y: [0, -1, 0, 0][f], flap: f % 2, flash: false, shrink: 0 };
    if (animation === "damage")
        return { x: [0, -2, 1, 0][f], y: 0, flap: 0, flash: f === 1, shrink: 0 };
    if (animation === "capture")
        return { x: 0, y: 0, flap: 0, flash: f === 1, shrink: [0, 2, 5, 9][f] };
    if (animation === "move")
        return { x: 0, y: [0, -1, 0, -1][f], flap: f % 2, flash: false, shrink: 0 };
    return { x: 0, y: [0, 0, -1, 0][f], flap: f % 2, flash: false, shrink: 0 };
}
/** Crea pixel RGBA deterministici, senza DOM, canvas o numeri casuali globali. */
export function generatePixelArt(creature, request) {
    const size = SPRITE_DIMENSIONS[request.view];
    if (!size)
        throw new Error(`Vista sprite sconosciuta: ${request.view}`);
    const archetype = spriteArchetype(creature);
    const seed = hash(`${creature.id}:${creature.name}:${creature.habitatBiome}`);
    const pose = animationPose(request.animation ?? "idle", request.frame ?? 0);
    const back = request.view === "battle-player";
    const mask = new Uint8Array(32 * 32);
    const details = new Uint8Array(32 * 32);
    const palette = PALETTES[creature.type];
    const accent = BIOME_ACCENTS.find(([pattern]) => pattern.test(creature.habitatBiome))?.[1] ?? palette.accent;
    const colors = [null, palette.outline, palette.shadow, palette.base, palette.light, accent, "#f7f0d7"].map(c => c ? color(c) : null);
    const set = (layer, x, y, value) => {
        x = Math.round(x);
        y = Math.round(y);
        if (x >= 0 && x < 32 && y >= 0 && y < 32)
            layer[y * 32 + x] = value;
    };
    const rect = (layer, x, y, w, h, value) => {
        for (let py = y; py < y + h; py++)
            for (let px = x; px < x + w; px++)
                set(layer, px, py, value);
    };
    const ellipse = (layer, cx, cy, rx, ry, value) => {
        for (let y = -ry; y <= ry; y++)
            for (let x = -rx; x <= rx; x++) {
                if (x * x / (rx * rx) + y * y / (ry * ry) <= 1)
                    set(layer, cx + x, cy + y, value);
            }
    };
    const triangle = (layer, ax, ay, bx, by, cx, cy, value) => {
        const edge = (x, y, x1, y1, x2, y2) => (x - x1) * (y2 - y1) - (y - y1) * (x2 - x1);
        for (let y = Math.min(ay, by, cy); y <= Math.max(ay, by, cy); y++) {
            for (let x = Math.min(ax, bx, cx); x <= Math.max(ax, bx, cx); x++) {
                const a = edge(x, y, ax, ay, bx, by), b = edge(x, y, bx, by, cx, cy), c = edge(x, y, cx, cy, ax, ay);
                if ((a >= 0 && b >= 0 && c >= 0) || (a <= 0 && b <= 0 && c <= 0))
                    set(layer, x, y, value);
            }
        }
    };
    const shift = pose.flap;
    if (archetype === "microbe") {
        for (let i = 0; i < 6; i++) {
            const positions = [[7, 9], [24, 9], [4, 17], [27, 17], [8, 24], [23, 24]];
            const [x, y] = positions[i];
            rect(mask, x, y + (i % 2 ? shift : -shift), 2, 4, 1);
        }
        ellipse(mask, 16, 16, 11, 9, 1);
    }
    else if (archetype === "bacillus") {
        for (let x = 7; x <= 25; x += 6) {
            rect(mask, x, 9 - shift, 2, 4, 1);
            rect(mask, x + 1, 21, 2, 4 + shift, 1);
        }
        ellipse(mask, 16, 17, 12, 6, 1);
    }
    else if (archetype === "spore") {
        triangle(mask, 9, 12, 8, 3, 14, 10, 1);
        triangle(mask, 18, 10, 23, 3 + shift, 23, 13, 1);
        rect(mask, 11, 23, 3, 5, 1);
        rect(mask, 20, 23, 3, 5, 1);
        ellipse(mask, 16, 17, 9, 10, 1);
    }
    else if (archetype === "quadruped") {
        triangle(mask, 9, 17, 3, 11 + shift, 6, 22, 1);
        rect(mask, 9, 22, 4, 6, 1);
        rect(mask, 19, 22, 4, 6, 1);
        ellipse(mask, 15, 19, 10, 7, 1);
        triangle(mask, 16, 11, 17, 3 + (seed % 3), 21, 12, 1);
        triangle(mask, 22, 11, 26, 4, 27, 14, 1);
        ellipse(mask, 22, 14, 6, 6, 1);
    }
    else if (archetype === "avian") {
        triangle(mask, 12, 16, 3, 8 + shift, 7, 23, 1);
        triangle(mask, 19, 16, 28, 8 + shift, 25, 23, 1);
        rect(mask, 11, 24, 3, 4, 1);
        rect(mask, 19, 24, 3, 4, 1);
        ellipse(mask, 16, 19, 7, 8, 1);
        ellipse(mask, 16, 10, 6, 6, 1);
        triangle(mask, 14, 5, 16, 1, 19, 6, 1);
    }
    else if (archetype === "insect") {
        for (let y = 16; y <= 24; y += 4) {
            rect(mask, 4, y + shift, 7, 2, 1);
            rect(mask, 21, y + shift, 7, 2, 1);
        }
        triangle(mask, 12, 11, 8, 3, 14, 8, 1);
        triangle(mask, 20, 11, 24, 3, 18, 8, 1);
        ellipse(mask, 16, 20, 8, 8, 1);
        ellipse(mask, 16, 10, 6, 6, 1);
    }
    else if (archetype === "dragon") {
        triangle(mask, 11, 18, 2, 6 + shift, 4, 24, 1);
        triangle(mask, 20, 18, 29, 6 + shift, 27, 24, 1);
        triangle(mask, 12, 23, 3, 28, 15, 27, 1);
        rect(mask, 10, 23, 4, 5, 1);
        rect(mask, 20, 23, 4, 5, 1);
        ellipse(mask, 16, 19, 8, 8, 1);
        triangle(mask, 11, 10, 10, 2, 16, 8, 1);
        triangle(mask, 20, 10, 22, 2, 23, 12, 1);
        ellipse(mask, 17, 11, 7, 6, 1);
    }
    else if (archetype === "shelled") {
        rect(mask, 7, 22, 5, 6, 1);
        rect(mask, 20, 22, 5, 6, 1);
        triangle(mask, 8, 19, 2, 16 - shift, 8, 24, 1);
        ellipse(mask, 15, 17, 10, 9, 1);
        ellipse(mask, 24, 19, 5, 4, 1);
        triangle(mask, 11, 10, 13, 3, 16, 9, 1);
        triangle(mask, 17, 9, 20, 4 + shift, 22, 12, 1);
    }
    else if (archetype === "serpent") {
        triangle(mask, 7, 20, 1, 17 + shift, 7, 25, 1);
        triangle(mask, 11, 17, 16, 6, 19, 17, 1);
        ellipse(mask, 14, 21, 11, 5, 1);
        ellipse(mask, 23, 16, 5, 8, 1);
        ellipse(mask, 24, 9, 5, 4, 1);
        triangle(mask, 22, 7, 21, 2, 25, 6, 1);
    }
    else if (archetype === "astral") {
        triangle(mask, 11, 15, 16, 1, 20, 15, 1);
        triangle(mask, 11, 19, 16, 30, 20, 19, 1);
        triangle(mask, 13, 12, 2, 9 + shift, 10, 20, 1);
        triangle(mask, 20, 12, 30, 9 + shift, 22, 20, 1);
        triangle(mask, 11, 20, 7, 28, 17, 23, 1);
        triangle(mask, 21, 20, 25, 28, 15, 23, 1);
        ellipse(mask, 16, 16, 8, 7, 1);
    }
    else {
        triangle(mask, 7, 17, 1, 9 + shift, 3, 24, 1);
        triangle(mask, 13, 12, 16, 3, 20, 12, 1);
        triangle(mask, 13, 22, 18, 28, 21, 22, 1);
        ellipse(mask, 17, 17, 11, 7, 1);
        ellipse(mask, 25, 16, 4, 5, 1);
    }
    const at = (x, y) => x >= 0 && x < 32 && y >= 0 && y < 32 ? mask[y * 32 + x] : 0;
    for (let y = 0; y < 32; y++)
        for (let x = 0; x < 32; x++) {
            if (!at(x, y))
                continue;
            const border = !at(x - 1, y) || !at(x + 1, y) || !at(x, y - 1) || !at(x, y + 1);
            const shadowLine = archetype === "microbe" ? 19 : 21;
            const lower = y > shadowLine + 1 || (y >= shadowLine && ((x + y) & 1) === 0);
            const light = y < 12 && x < 17 || (y === 12 && x < 17 && ((x + y) & 1) === 0);
            const dither = ((x + y + (seed & 1)) & 1) === 0;
            details[y * 32 + x] = border ? 1 : lower ? 2 : light ? 4 : dither && y === shadowLine - 1 ? 2 : 3;
        }
    const eye = (x, y) => {
        rect(details, x, y, 3, 3, 1);
        set(details, x, y, 6);
    };
    if (archetype === "microbe") {
        ellipse(details, 13, 15, 3, 3, 2);
        ellipse(details, 20, 19, 2, 2, 5);
        rect(details, 18, 11, 3, 2, 4);
        if (!back)
            eye(13, 14);
    }
    else if (archetype === "bacillus") {
        rect(details, 9, 14, 2, 7, 2);
        rect(details, 14, 14, 2, 7, 5);
        rect(details, 19, 14, 2, 7, 2);
        if (!back)
            eye(22, 15);
    }
    else if (archetype === "spore") {
        rect(details, 12, 12, 8, 2, 5);
        rect(details, 11, 21, 10, 2, 2);
        if (!back) {
            eye(12, 15);
            eye(18, 15);
        }
        else
            rect(details, 13, 16, 6, 3, 4);
    }
    else if (archetype === "quadruped") {
        if (!back) {
            eye(23, 13);
            rect(details, 26, 17, 2, 1, 1);
        }
        else {
            rect(details, 19, 11, 5, 2, 5);
            rect(details, 20, 15, 5, 2, 2);
        }
        rect(details, 9, 18, 5, 2, 5);
        rect(details, 12, 21, 4, 1, 4);
    }
    else if (archetype === "avian") {
        if (!back) {
            eye(12, 9);
            eye(18, 9);
            triangle(details, 14, 13, 18, 13, 16, 16, 5);
        }
        else {
            rect(details, 13, 8, 7, 2, 5);
            rect(details, 14, 12, 5, 2, 2);
        }
        rect(details, 12, 19, 8, 2, 5);
    }
    else if (archetype === "insect") {
        if (!back) {
            eye(11, 9);
            eye(19, 9);
        }
        else
            rect(details, 13, 9, 7, 2, 5);
        rect(details, 15, 15, 2, 11, 1);
        rect(details, 10, 19, 4, 2, 5);
        rect(details, 18, 19, 4, 2, 5);
    }
    else if (archetype === "dragon") {
        if (!back) {
            eye(13, 10);
            eye(20, 10);
            rect(details, 15, 15, 5, 2, 5);
        }
        else {
            rect(details, 14, 9, 7, 2, 5);
            rect(details, 15, 13, 5, 2, 2);
        }
        rect(details, 14, 20, 5, 3, 5);
        rect(details, 15, 24, 3, 2, 4);
    }
    else if (archetype === "shelled") {
        rect(details, 10, 14, 10, 2, 5);
        rect(details, 8, 18, 14, 2, 2);
        rect(details, 12, 21, 8, 2, 5);
        if (!back)
            eye(24, 17);
        else
            rect(details, 22, 17, 4, 2, 4);
    }
    else if (archetype === "serpent") {
        rect(details, 8, 20, 11, 2, 5);
        rect(details, 18, 17, 3, 5, 2);
        if (!back)
            eye(24, 8);
        else
            rect(details, 22, 8, 4, 2, 5);
    }
    else if (archetype === "astral") {
        ellipse(details, 16, 16, 4, 4, 5);
        if (!back)
            eye(15, 15);
        else
            rect(details, 14, 15, 5, 3, 2);
        rect(details, 15, 7, 2, 3, 4);
        rect(details, 15, 23, 2, 3, 4);
    }
    else {
        if (!back)
            eye(24, 15);
        else
            rect(details, 22, 14, 4, 2, 5);
        for (let x = 9; x < 22; x += 4)
            rect(details, x, 17 + (x % 3), 2, 2, 5);
    }
    // Le marcature variano per specie e restano all'interno della silhouette.
    for (let i = 0; i < 3; i++) {
        const x = 10 + ((seed >>> (i * 4)) % 12), y = 19 + ((seed >>> (i * 3 + 2)) % 4);
        if (at(x, y) && details[y * 32 + x] === 3)
            details[y * 32 + x] = 4;
    }
    const output = new Uint8ClampedArray(size * size * 4);
    const visible = 32 - pose.shrink * 2;
    for (let y = 0; y < size; y++)
        for (let x = 0; x < size; x++) {
            const px = Math.floor(x * 32 / size) - pose.x;
            const py = Math.floor(y * 32 / size) - pose.y;
            if (px < pose.shrink || px >= 32 - pose.shrink || py < pose.shrink || py >= 32 - pose.shrink)
                continue;
            const sx = Math.floor((px - pose.shrink) * 32 / visible);
            const sy = Math.floor((py - pose.shrink) * 32 / visible);
            const index = details[sy * 32 + sx];
            if (!index)
                continue;
            const rgb = colors[pose.flash && index !== 1 ? 6 : index];
            if (!rgb)
                continue;
            const offset = (y * size + x) * 4;
            output[offset] = rgb[0];
            output[offset + 1] = rgb[1];
            output[offset + 2] = rgb[2];
            output[offset + 3] = 255;
        }
    return { width: size, height: size, pixels: output };
}
