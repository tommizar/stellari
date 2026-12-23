import test from "node:test";
import assert from "node:assert/strict";
import { AudioDirector, CONTEXT_MOOD, PLAYLIST } from "../audio/generated/playlist.js";
import { composeTrack } from "../audio/generated/harmonicEngine.js";
import { AudioController } from "../audio/generated/AudioController.js";
import { AutoMusic } from "../audio/generated/autoMusic.js";

const settle = () => new Promise(resolve => setImmediate(resolve));

test("autoplay begins without a gesture when the browser permits it", async () => {
  const states = [];
  let starts = 0;
  const auto = new AutoMusic({
    async enable() { starts++; },
    disable() {},
  }, state => states.push(state));
  auto.enable();
  await settle();
  assert.equal(starts, 1);
  assert.deepEqual(states, ["waiting", "playing"]);
});

test("autoplay starts immediately and retries a pending browser unlock on a gesture", async () => {
  const pending = [];
  const states = [];
  const auto = new AutoMusic({
    enable: () => new Promise((resolve, reject) => pending.push({ resolve, reject })),
    disable() {},
  }, state => states.push(state));
  auto.enable();
  assert.deepEqual(states, ["waiting"]);
  assert.equal(pending.length, 1);
  auto.retryOnGesture();
  assert.equal(pending.length, 2);
  pending[1].resolve();
  await settle();
  assert.equal(states.at(-1), "playing");
  pending[0].reject(new Error("stale failure"));
  await settle();
  assert.equal(states.at(-1), "playing");
  auto.retryOnGesture();
  assert.equal(pending.length, 2);
});

test("blocked autoplay can retry; explicit disable cancels pending starts", async () => {
  const pending = [];
  const states = [];
  let stops = 0;
  const auto = new AutoMusic({
    enable: () => new Promise((resolve, reject) => pending.push({ resolve, reject })),
    disable() { stops++; },
  }, (state, error) => states.push({ state, error }));
  auto.enable();
  const blocked = new Error("autoplay bloccato");
  blocked.name = "NotAllowedError";
  pending[0].reject(blocked);
  await settle();
  assert.equal(states.at(-1).state, "waiting");
  assert.equal(states.at(-1).error, blocked);
  auto.retryOnGesture();
  auto.disable();
  pending[1].resolve();
  await settle();
  assert.equal(stops, 1);
  assert.equal(states.at(-1).state, "disabled");
  auto.retryOnGesture();
  assert.equal(pending.length, 2);
  auto.enable();
  pending[2].reject(new Error("dispositivo non disponibile"));
  await settle();
  assert.equal(states.at(-1).state, "error");
  assert.match(states.at(-1).error.message, /dispositivo/);
  assert.equal(stops, 2);
});

test("director follows context, holds override and resumes the latest context", async () => {
  const played = [];
  let stops = 0;
  const director = new AudioDirector({
    async enable() {},
    async play(track) { played.push(track.id); },
    stop() { stops++; },
  }, "space");
  await director.setContext("planet");
  assert.deepEqual(played, []);
  await director.enable();
  await director.setContext("orbit");
  await director.setContext("wormhole");
  await director.setOverride("fast");
  await director.setContext("battle");
  await director.setOverride(null);
  assert.deepEqual(played, ["calm", "exploratory", "fast", "aggressive"]);
  director.disable();
  await director.setContext("chase");
  assert.equal(stops, 1);
  await director.enable();
  assert.deepEqual(played, ["calm", "exploratory", "fast", "aggressive", "fast"]);
  assert.equal(CONTEXT_MOOD.multiverse, "exploratory");
  assert.equal(CONTEXT_MOOD["high-entropy"], "fast");
});

test("disabling while audio activation is pending prevents playback", async () => {
  let resume;
  const played = [];
  const director = new AudioDirector({
    enable: () => new Promise(resolve => { resume = resolve; }),
    async play(track) { played.push(track.id); },
    stop() {},
  }, "space");
  const enabling = director.enable();
  director.disable();
  resume();
  await enabling;
  assert.deepEqual(played, []);
});

test("each composition lasts 180 seconds and develops across sections and variations", () => {
  assert.equal(PLAYLIST.length, 10);
  assert.ok(PLAYLIST.some(track => track.id === "psy_trance"));
  for (const track of PLAYLIST) {
    const duration = track.bars * 4 * 60 / track.bpm;
    assert.equal(duration, 180);
    const notes = composeTrack(track);
    assert.deepEqual([...new Set(notes.map(note => note.section))], ["A", "B", "C", "bridge"]);
    assert.ok(notes.every(note => note.time >= 0 && note.time + note.duration <= duration + 1e-8));
    assert.notDeepEqual(notes, composeTrack(track, 1));
    const padRoots = ["A", "B", "C", "bridge"].map(section => notes.find(note => note.section === section && note.instrument === "pad").midi);
    assert.ok(new Set(padRoots).size > 1);
  }
});

test("controller crossfades external tracks and ignores a stale load", async () => {
  const originalContext = globalThis.AudioContext;
  const originalFetch = globalThis.fetch;
  const sources = [];
  const gains = [];
  class Param {
    value = 0;
    ramps = [];
    setValueAtTime(value) { this.value = value; }
    linearRampToValueAtTime(value, time) { this.ramps.push([value, time]); }
    cancelScheduledValues() {}
  }
  class Context {
    state = "running";
    currentTime = 10;
    destination = {};
    async resume() {}
    async decodeAudioData(data) { return data; }
    createGain() {
      const gain = { gain: new Param(), connect: () => this.destination, disconnect() {} };
      gains.push(gain);
      return gain;
    }
    createBufferSource() {
      const source = { connect: node => node, disconnect() {}, start() {}, stop(time) { this.stoppedAt = time; } };
      sources.push(source);
      return source;
    }
  }
  let finishSlow;
  globalThis.AudioContext = Context;
  globalThis.fetch = url => url === "slow.ogg"
    ? new Promise(resolve => { finishSlow = resolve; })
    : Promise.resolve({ ok: true, arrayBuffer: async () => new ArrayBuffer(1) });
  try {
    const controller = new AudioController();
    await controller.enable();
    await controller.play({ ...PLAYLIST[0], url: "first.ogg" });
    const slow = controller.play({ ...PLAYLIST[1], url: "slow.ogg" });
    await controller.play({ ...PLAYLIST[2], url: "last.ogg" });
    finishSlow({ ok: true, arrayBuffer: async () => new ArrayBuffer(1) });
    await slow;
    assert.equal(sources.length, 2);
    assert.deepEqual(gains[0].gain.ramps.at(-1), [0, 11.5]);
    assert.deepEqual(gains[1].gain.ramps[0], [1, 11.5]);
    assert.equal(sources[0].stoppedAt, 11.52);
    controller.stop();
    assert.equal(sources[1].stoppedAt, 11.52);
  } finally {
    globalThis.AudioContext = originalContext;
    globalThis.fetch = originalFetch;
  }
});

test("sequencer startup yields and a stop cancels the pending start", async () => {
  const originalContext = globalThis.AudioContext;
  let createdNodes = 0;
  globalThis.AudioContext = class {
    state = "running";
    async resume() {}
    createGain() { createdNodes++; throw new Error("Non deve avviarsi dopo stop"); }
  };
  try {
    const controller = new AudioController();
    await controller.enable();
    const pending = controller.play(PLAYLIST[0]);
    assert.equal(createdNodes, 0);
    controller.stop();
    await pending;
    assert.equal(createdNodes, 0);
  } finally {
    globalThis.AudioContext = originalContext;
  }
});
