import test from "node:test";
import assert from "node:assert/strict";
import { resolvePlayerName, validEmail } from "../identity.js";
import { newGame, restoreGame } from "../game.js";

test("risolve la mappatura senza distinzione di maiuscole e permette un override", () => {
  const names = { "player@example.com": "Pilota" };
  assert.equal(resolvePlayerName({ email: "Player@Example.com", nickname: "" }, names), "Pilota");
  assert.equal(resolvePlayerName({ email: "player@example.com", nickname: "Comandante" }, names), "Comandante");
  assert.equal(resolvePlayerName({ email: "altro@example.com", nickname: "" }, names), "altro");
  assert.equal(resolvePlayerName({ email: "", nickname: "" }, names), "Esploratore");
  assert.equal(resolvePlayerName({ email: "abcdefghijklmnopqrstuv@example.com", nickname: "" }, names), "abcdefghijklmnopqrst");
});

test("controlla gli indirizzi facoltativi", () => {
  assert.equal(validEmail(""), true);
  assert.equal(validEmail("player@example.com"), true);
  assert.equal(validEmail("non-valida"), false);
  assert.equal(validEmail("a@@b"), false);
  assert.equal(validEmail("a b@example.com"), false);
});

test("migra il salvataggio precedente senza perdere il nickname o i progressi", () => {
  const current = newGame();
  const previous = { ...current, version: 2, name: "Pilota", command: 4 };
  delete previous.identity;
  const restored = restoreGame(previous);
  assert.equal(restored.version, 3);
  assert.deepEqual(restored.identity, { email: "", nickname: "Pilota" });
  assert.equal(restored.command, 4);
  assert.equal(previous.version, 2);
  assert.equal(previous.name, "Pilota");
  assert.equal(restoreGame({ ...previous, name: "" }), null);
});

test("rifiuta identità corrotte nei salvataggi importati", () => {
  const state = newGame();
  state.identity.email = "non-valida";
  assert.equal(restoreGame(state), null);
  state.identity.email = "";
  state.identity.nickname = " ".repeat(21);
  assert.equal(restoreGame(state), null);
});
