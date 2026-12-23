import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

test("the published site contains the complete module graph", () => {
  const site = mkdtempSync(join(tmpdir(), "stellari-site-"));
  try {
    execFileSync("sh", ["scripts/prepare-site.sh", site]);
    const visited = new Set();
    function checkModule(file) {
      if (visited.has(file)) return;
      visited.add(file);
      const source = readFileSync(file, "utf8");
      for (const match of source.matchAll(/(?:import|export)\s+(?:[^"']*?\s+from\s+)?["'](\.[^"']+)["']/g)) {
        checkModule(resolve(dirname(file), match[1]));
      }
    }
    const html = readFileSync(join(site, "index.html"), "utf8");
    const script = html.match(/<script\s+type="module"\s+src="([^"]+)"/);
    assert.ok(script, "Missing entry module");
    checkModule(resolve(site, script[1]));
    assert.ok(visited.has(join(site, "audio/generated/playlist.js")));
    assert.ok(visited.has(join(site, "world/generated/interactions.js")));
    assert.ok(readFileSync(join(site, "favicon.svg"), "utf8").includes("viewBox"));
    assert.ok(readFileSync(join(site, "creatures/generated/variants.js"), "utf8").includes("Oculite del Faro"));
    assert.ok(readFileSync(join(site, "creatures/generated/spawnPool.js"), "utf8").includes("selectEncounter"));
  } finally {
    rmSync(site, { recursive: true, force: true });
  }
});
