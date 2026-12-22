import test from "node:test";
import assert from "node:assert/strict";
import { mappedName, normalizeEmail, playerName } from "../identity.js";
import { createAppServer } from "../server.js";

test("resolves normalized emails, overrides and neutral fallbacks", () => {
  assert.equal(normalizeEmail("  TOMMASO.ZARPELLON@GMAIL.COM "), "tommaso.zarpellon@gmail.com");
  assert.equal(mappedName("  TOMMASO.ZARPELLON@GMAIL.COM "), "Tommi");
  assert.equal(mappedName("nobody@example.com"), null);
  assert.equal(mappedName("constructor"), null);
  assert.equal(playerName("luigi@gmail.com", "  Capitano  "), "Capitano");
  assert.equal(playerName("other@example.com", ""), "other");
  assert.equal(playerName("", ""), "Esploratore");
});

test("validates credentials and verifies saved sessions on the server", async t => {
  const server = createAppServer("test-password", "a".repeat(32));
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;
  const login = (email, password) => fetch(`${base}/api/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  assert.equal((await login("luigi@gmail.com", "wrong")).status, 401);
  assert.equal((await login("other@example.com", "test-password")).status, 401);
  const response = await login("  LUIGI@GMAIL.COM ", "test-password");
  assert.equal(response.status, 200);
  const profile = await response.json();
  assert.equal(profile.isAuthenticated, true);
  assert.equal(profile.email, "luigi@gmail.com");
  assert.equal(profile.name, "Luigi");
  const verify = token => fetch(`${base}/api/session`, { headers: { Authorization: `Bearer ${token}` } });
  const restored = await verify(profile.token);
  assert.deepEqual(await restored.json(), { isAuthenticated: true, email: "luigi@gmail.com", name: "Luigi" });
  assert.equal((await verify(`${profile.token}x`)).status, 401);
  assert.equal((await verify("invalid")).status, 401);
});
