import { copyFileSync, mkdirSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const output = resolve(root, "dist");
const files = ["index.html", "style.css", "app.js", "game.js", "identity.js", "player-names.js"];
const assets = ["PressStart2P-Regular.ttf", "OFL.txt"];

mkdirSync(resolve(output, "assets"), { recursive: true });
for (const [directory, allowed] of [[output, [...files, "assets"]], [resolve(output, "assets"), assets]]) {
  const unexpected = readdirSync(directory).filter(name => !allowed.includes(name));
  if (unexpected.length) throw new Error(`File inattesi in ${directory}: ${unexpected.join(", ")}. Rimuovili prima della build.`);
}
for (const file of files) copyFileSync(resolve(root, file), resolve(output, file));
for (const file of assets) copyFileSync(resolve(root, "assets", file), resolve(output, "assets", file));
console.log("Build statica pronta in dist/.");
