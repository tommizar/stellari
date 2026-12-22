import { WIDTH, HEIGHT, GALAXIES, PLANETS, CREATURES, BUILDINGS, SIGNS, UPGRADES, maxHP, makeCreature, completion, planetById, galaxyById, newGame, tileAt, movePlayer, nearby, land, award, train, capture, heal, upgrade, restoreGame } from "./game.js";
import { resolvePlayerName, validEmail } from "./identity.js";

const $ = selector => document.querySelector(selector);
const canvas = $("#game"), ctx = canvas.getContext("2d");
const mini = $("#minimap"), mctx = mini.getContext("2d");
mctx.imageSmoothingEnabled = false;
const worldView = { width: 640, height: 384 };
const overlay = $("#overlay"), content = $("#dialog-content");
const saveKey = "stellari-campo-profondo-v3", legacySaveKey = "stellari-campo-profondo-v2";
let sourceKey = saveKey;
let state = newGame(), storageAvailable = true, saveTimer, battle = null, currentPanel = "", mapGalaxy = null;
let message = "Esplora Urania. Avvicinati a una struttura e premi A.";
let roam = [], ticks = 0;

function storageError(text, error) {
  storageAvailable = false;
  $("#save-status").textContent = text;
  $("#save-status").classList.add("error");
  console.error(text, error);
}
try {
  let saved = localStorage.getItem(saveKey);
  if (saved === null) {
    saved = localStorage.getItem(legacySaveKey);
    if (saved !== null) sourceKey = legacySaveKey;
  }
  if (saved !== null) {
    const restored = restoreGame(JSON.parse(saved));
    if (!restored) throw new Error("Dati non validi: il salvataggio originale è stato conservato.");
    state = restored;
    if (sourceKey === legacySaveKey) {
      localStorage.setItem(saveKey, JSON.stringify(state));
      sourceKey = saveKey;
    }
  }
} catch (error) {
  storageError("SALVATAGGIO NON DISPONIBILE", error);
  message = "Salvataggio non leggibile. Importa una copia o esporta i dati originali dalle impostazioni.";
}
function save() {
  clearTimeout(saveTimer);
  if (!storageAvailable) return;
  try {
    localStorage.setItem(saveKey, JSON.stringify(state));
    sourceKey = saveKey;
    $("#save-status").textContent = "SALVATO SUL DISPOSITIVO";
  } catch (error) { storageError("ERRORE DI SALVATAGGIO", error); }
}
function changed() {
  if (storageAvailable) {
    $("#save-status").textContent = "SALVATAGGIO...";
    clearTimeout(saveTimer);
    saveTimer = setTimeout(save, 400);
  }
  updateHUD();
}
function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}
function button(text, fn, disabled = false) {
  const b = el("button", text);
  b.type = "button";
  b.disabled = disabled;
  b.addEventListener("click", fn);
  return b;
}
function show(title, panel) {
  clearInterval(repeatTimer);
  currentPanel = panel;
  $("#dialog-title").textContent = title;
  content.replaceChildren();
  overlay.hidden = false;
}
function closePanel() {
  if (battle) return;
  overlay.hidden = true;
  currentPanel = "";
}
function notify(text) { message = text; updateHUD(); }
function updateHUD() {
  const planet = planetById(state.planet);
  $("#player-name").textContent = resolvePlayerName(state.identity);
  $("#location").textContent = `${planet.name.toUpperCase()} / SUPERFICIE`;
  $("#planet-label").textContent = planet.name.toUpperCase();
  $("#route-label").textContent = planet.terrain.toUpperCase();
  $("#completion").textContent = `${completion(state, state.planet)}% ESPLORATO`;
  $("#hint").textContent = message;
}

// Each track is an endless, procedurally varied arrangement rather than a short audio file.
const tracks = [
  ["SORGENTE", [0, 3, 7, 10]], ["ORBITE", [0, 5, 7, 12]], ["RISONANZA", [0, 2, 7, 9]],
  ["NEBULOSE", [0, 3, 5, 10]], ["MAREA", [0, 5, 8, 10]], ["LUCE FREDDA", [0, 2, 5, 9]],
  ["CAMPO PROFONDO", [0, 3, 7, 8]], ["ECO", [0, 5, 7, 11]], ["COERENZA", [0, 4, 7, 9]], ["RITORNO", [0, 3, 8, 10]],
];
const battleTracks = [[0, 3, 7, 10, 7, 3, 12, 10], [0, 5, 8, 12, 10, 8, 5, 3]];
let audio, audioTimer, track = 0, step = 0, playing = false;
function tone(freq, duration, type, volume, when) {
  if (!audio || !volume) return;
  const osc = audio.createOscillator(), gain = audio.createGain();
  osc.type = type; osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume, when);
  gain.gain.exponentialRampToValueAtTime(0.001, when + duration);
  osc.connect(gain); gain.connect(audio.destination);
  osc.start(when); osc.stop(when + duration);
}
function scheduleMusic() {
  if (!playing) return;
  const entropy = planetById(state.planet).entropy;
  const bpm = battle ? 156 : 136 + Math.round(entropy / 20);
  const interval = 60 / bpm / 2;
  const chord = battle ? battleTracks[track % battleTracks.length] : tracks[track][1];
  const phrase = Math.floor(step / 32);
  const note = chord[(step + Math.floor(step / 8) + phrase) % chord.length] + (step % 16 > 11 ? 12 : 0);
  const when = audio.currentTime + 0.02;
  const vol = state.musicVolume * 0.055;
  tone(110 * 2 ** (note / 12), interval * .8, "square", vol, when);
  if (step % 2 === 0) tone(55 * 2 ** (chord[Math.floor(step / 8) % chord.length] / 12), interval * 1.5, "triangle", vol * 1.5, when);
  if ((battle || entropy > 45) && step % 4 === 2) tone(220 * 2 ** (chord[(step + phrase) % 4] / 12), interval * .45, "sawtooth", vol * .35, when);
  step++;
  audioTimer = setTimeout(scheduleMusic, interval * 1000);
}
function toggleMusic() {
  if (playing) { playing = false; clearTimeout(audioTimer); }
  else {
    try {
      audio ||= new AudioContext();
      audio.resume().catch(error => { console.error(error); notify("Audio non disponibile nel browser."); });
      playing = true; scheduleMusic();
    } catch (error) { console.error(error); notify("Audio non disponibile nel browser."); }
  }
  $("#play").setAttribute("aria-label", playing ? "Metti in pausa" : "Riproduci");
  $("#play").textContent = playing ? "||" : ">||";
}
function sfx(freq = 440) {
  try {
    audio ||= new AudioContext();
    if (audio.state !== "running") audio.resume().catch(error => console.error("Audio SFX non disponibile", error));
  } catch (error) { console.error("Audio SFX non disponibile", error); return; }
  tone(freq, .08, "square", state.sfxVolume * .04, audio.currentTime);
}
$("#play").onclick = toggleMusic;
$("#previous").onclick = () => { track = (track + tracks.length - 1) % tracks.length; notify(`BRANO ${track + 1}/10: ${tracks[track][0]}`); };
$("#next").onclick = () => { track = (track + 1) % tracks.length; notify(`BRANO ${track + 1}/10: ${tracks[track][0]}`); };

function rect(x, y, w, h, color) { ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), w, h); }
function creatureArt(context, id, x, y, size, silhouette = false) {
  const c = CREATURES[id], unit = size / 16;
  const p = (a, b, w, h, color) => { context.fillStyle = silhouette ? "#111b20" : color; context.fillRect(x + a * unit, y + b * unit, w * unit, h * unit); };
  const dark = "#273a3d", color = c.color, light = "#edf1d4";
  if (c.kind === "microbo") {
    p(3, 4, 10, 9, dark); p(4, 3, 8, 10, color); p(2, 6, 2, 4, color); p(12, 6, 2, 4, color); p(5, 1, 1, 3, dark); p(10, 1, 1, 3, dark);
  } else if (c.kind === "volatile" || c.kind === "fenice") {
    p(5, 3, 7, 10, dark); p(6, 4, 5, 8, color); p(1, 4, 5, 5, color); p(0, 2, 3, 4, dark); p(11, 5, 4, 5, color); p(13, 2, 2, 4, dark); p(6, 12, 2, 3, dark); p(10, 12, 2, 3, dark);
  } else if (c.kind === "umanoide" || c.kind === "titano") {
    p(4, 2, 8, 6, dark); p(5, 3, 6, 4, color); p(3, 8, 10, 5, dark); p(4, 8, 8, 4, color); p(1, 8, 3, 5, color); p(12, 8, 3, 5, color); p(4, 12, 3, 3, dark); p(9, 12, 3, 3, dark);
  } else if (c.kind === "leviatano") {
    p(2, 5, 12, 8, dark); p(3, 5, 10, 6, color); p(0, 7, 3, 5, color); p(13, 3, 3, 5, color); p(4, 3, 2, 3, dark); p(9, 2, 2, 4, dark);
  } else {
    p(3, 4, 10, 9, dark); p(4, 4, 8, 8, color); p(2, 2, 3, 4, color); p(11, 2, 3, 4, color); p(4, 12, 3, 3, dark); p(9, 12, 3, 3, dark);
  }
  if (!silhouette) {
    if (c.kind === "ciclope") { p(6, 6, 4, 3, light); p(8, 7, 1, 2, dark); }
    else { p(5, 6, 2, 2, light); p(10, 6, 2, 2, light); p(6, 7, 1, 1, dark); p(10, 7, 1, 1, dark); }
    p(7, 10, 3, 1, dark);
  }
}
function sprite(id, silhouette = false) {
  const c = el("canvas", undefined, "sprite");
  c.width = 64; c.height = 64;
  creatureArt(c.getContext("2d"), id, 0, 0, 64, silhouette);
  return c;
}
function spawnRoam() {
  const index = PLANETS.findIndex(p => p.id === state.planet);
  roam = [{ x: 11, y: 15 }, { x: 19, y: 13 }, { x: 25, y: 19 }].map((p, i) => ({ ...p, id: (index * 8 + i + 1 + Math.floor(Math.random() * 9)) % CREATURES.length }));
}
function drawShip(x, y) {
  const tier = state.upgrades.hull + state.upgrades.drive + state.upgrades.shield;
  rect(x - 15 - tier, y - 2, 30 + tier * 2, 11, "#263d3e");
  rect(x - 11 - tier, y, 22 + tier * 2, 6, "#a9c5b3");
  rect(x - 7, y - 8 - Math.min(tier, 4), 14, 17 + Math.min(tier, 4), "#d8e4c4");
  rect(x - 4, y - 5, 8, 5, "#527e88");
  if (tier > 1) { rect(x - 17, y + 3, 5, 7, "#dbab78"); rect(x + 12, y + 3, 5, 7, "#dbab78"); }
}
function drawWorld() {
  const planet = planetById(state.planet), size = 24;
  const camX = Math.max(0, Math.min(WIDTH * size - worldView.width, state.player.x * size - worldView.width / 2 + size / 2));
  const camY = Math.max(0, Math.min(HEIGHT * size - worldView.height, state.player.y * size - worldView.height / 2 + size / 2));
  const fog = new Set(state.fog[state.planet] || []);
  rect(0, 0, worldView.width, worldView.height, "#050b0a");
  for (let y = 0; y < HEIGHT; y++) for (let x = 0; x < WIDTH; x++) {
    if (!fog.has(y * WIDTH + x)) continue;
    const sx = x * size - camX, sy = y * size - camY;
    if (sx < -size || sx > worldView.width || sy < -size || sy > worldView.height) continue;
    const tile = tileAt(x, y);
    rect(sx, sy, size, size, planet.color);
    if ((x * 7 + y * 13) % 5 === 0) rect(sx + 4, sy + 15, 3, 2, "#578f70");
    if (y === 10 || y === 16 || x === 15) { rect(sx, sy + 4, size, 16, "#c2b691"); rect(sx + 3, sy + 9, 3, 2, "#a59b7e"); }
    if (tile === "water") { rect(sx, sy, size, size, planet.water); rect(sx + 4, sy + 8, 9, 2, "#a6c5b3"); rect(sx + 13, sy + 16, 7, 2, "#a6c5b3"); }
    if (tile === "tree" || tile === "edge") {
      rect(sx + 9, sy + 13, 7, 10, "#584c3e"); rect(sx + 2, sy + 5, 20, 13, "#315d4c"); rect(sx + 5, sy + 1, 14, 12, "#498367"); rect(sx + 6, sy + 4, 5, 3, "#76ad7e");
    }
    if (tile === "sign") { rect(sx + 10, sy + 11, 4, 12, "#574b3e"); rect(sx + 3, sy + 3, 18, 11, "#493d38"); rect(sx + 5, sy + 5, 14, 6, "#d6c69a"); }
  }
  for (const b of BUILDINGS) {
    if (!fog.has((b.y + 1) * WIDTH + b.x)) continue;
    const x = b.x * size - camX, y = b.y * size - camY;
    rect(x - 24, y - 48, 72, 72, "#263c3a"); rect(x - 21, y - 36, 66, 57, "#b8caaa");
    rect(x - 24, y - 48, 72, 16, b.id === "care" ? "#bf7775" : b.id === "workshop" ? "#c39d64" : "#547e78");
    rect(x - 16, y - 43, 56, 4, "#d2dfc0"); rect(x - 14, y - 25, 12, 12, "#5e9294"); rect(x + 26, y - 25, 12, 12, "#5e9294");
    rect(x + 4, y - 5, 16, 26, "#314b4a"); rect(x + 7, y - 2, 10, 20, "#79a19a");
    if (b.id === "dock") drawShip(x + 12, y - 58);
  }
  for (const r of roam) if (fog.has(r.y * WIDTH + r.x)) creatureArt(ctx, r.id, r.x * size - camX, r.y * size - camY, size);
  for (let y = 0; y < HEIGHT; y++) for (let x = 0; x < WIDTH; x++) {
    if (!fog.has(y * WIDTH + x)) rect(x * size - camX, y * size - camY, size, size, "#050b0a");
  }
  const px = state.player.x * size - camX, py = state.player.y * size - camY;
  rect(px + 6, py + 2, 12, 10, "#29383a"); rect(px + 8, py + 4, 8, 7, "#edc59d");
  rect(px + 5, py + 11, 14, 9, "#d7e4c5"); rect(px + 7, py + 12, 10, 4, "#88bfa9");
  rect(px + 6, py + 20, 5, 4, "#29383a"); rect(px + 13, py + 20, 5, 4, "#29383a");
  mctx.fillStyle = "#050b0a"; mctx.fillRect(0, 0, mini.width, mini.height);
  for (const i of fog) { const x = i % WIDTH, y = Math.floor(i / WIDTH); mctx.fillStyle = tileAt(x, y) === "water" ? planet.water : tileAt(x, y) === "building" ? "#dfc698" : planet.color; mctx.fillRect(x * 4, y * 4, 4, 4); }
  mctx.fillStyle = "#fff4b1"; mctx.fillRect(state.player.x * 4, state.player.y * 4, 4, 4);
}
function resizeWorld() {
  const bounds = canvas.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;
  const ratio = bounds.width / bounds.height;
  if (ratio > WIDTH / HEIGHT) { worldView.width = WIDTH * 24; worldView.height = Math.max(1, Math.round(worldView.width / ratio)); }
  else { worldView.height = HEIGHT * 24; worldView.width = Math.max(1, Math.round(worldView.height * ratio)); }
  canvas.width = worldView.width;
  canvas.height = worldView.height;
  ctx.imageSmoothingEnabled = false;
  drawWorld();
}
function move(dx, dy) {
  if (!overlay.hidden) return;
  if (movePlayer(state, dx, dy)) {
    ticks++;
    if (completion(state, state.planet) >= 20) award(state, `explore-${state.planet}`, 2);
    if (ticks % 3 === 0) roam.forEach((r, i) => {
      const direction = [[1, 0], [0, 1], [-1, 0], [0, -1]][(ticks / 3 + i) % 4];
      if (tileAt(r.x + direction[0], r.y + direction[1]) === "ground" && (r.x + direction[0] !== state.player.x || r.y + direction[1] !== state.player.y)) { r.x += direction[0]; r.y += direction[1]; }
    });
    const enemy = roam.find(r => r.x === state.player.x && r.y === state.player.y);
    if (enemy) startBattle(enemy);
    else { const place = nearby(state); notify(place ? `A: ${place.name || "Leggi il cartello"}` : planetById(state.planet).terrain); }
    changed(); drawWorld();
  }
}
function travel(id) {
  const planet = planetById(id);
  const cost = id === "urania" || id === state.planet ? 0 : planet.galaxy === planetById(state.planet).galaxy ? 1 : 2;
  if (state.fuel < cost) {
    content.prepend(el("p", "Carburante insufficiente. Ritorna su Urania per il rifornimento.", "danger"));
    return;
  }
  if (!land(state, id)) return;
  state.fuel -= cost;
  award(state, `visit-${id}`);
  spawnRoam(); closePanel(); changed(); drawWorld();
  notify(`Attracco completato: ${planetById(id).name}.`);
}
function openMap(galaxy = null) {
  mapGalaxy = galaxy;
  show("MAPPA DEL MULTIVERSO", "map");
  content.append(el("p", `Il Campo Profondo non cancella: trasforma. Carburante ${state.fuel}/${6 + state.upgrades.fuel * 3}. Rotta locale: 1; intergalattica: 2; ritorno su Urania: gratuito.`, "muted"));
  if (!galaxy) {
    const map = el("div", undefined, "hd-map");
    for (const g of GALAXIES) {
      const known = state.discovered.includes(g.id);
      const b = button(known ? g.name : `${g.name} · non scoperta`, () => openMap(g.id), !known);
      b.className = "galaxy"; b.style.left = `${g.x}%`; b.style.top = `${g.y}%`; b.style.setProperty("--color", g.color);
      map.append(b);
    }
    content.append(map, el("p", "La propulsione sblocca nuove galassie. Le rotte scoperte consentono il viaggio rapido.", "muted"));
  } else {
    const g = galaxyById(galaxy), list = el("div", undefined, "planet-list");
    list.append(el("h2", g.name), el("p", "Rotte disponibili · seleziona un pianeta per l'attracco"));
    for (const id of g.planets) {
      const p = planetById(id);
      list.append(button(`${p.name} · ${completion(state, id)}% esplorato${state.visited.includes(id) ? " · visitato" : ""}`, () => travel(id)));
    }
    list.append(button("Tutte le galassie", () => openMap()));
    content.append(list);
  }
  content.append(button("RITORNA SU URANIA", () => travel("urania")));
}
function openAtlas() {
  show("ATLANTE QUANTICO", "atlas");
  const owned = new Set([...state.squad, ...state.stasis].map(c => c.id));
  content.append(el("p", `TOTALI ${CREATURES.length} · AVVISTATE ${state.seen.length} · IN POSSESSO ${owned.size} · INCOGNITE ${CREATURES.length - state.seen.length}`, "accent"));
  const cards = el("div", undefined, "cards");
  for (const c of CREATURES) {
    const seen = state.seen.includes(c.id), card = el("article", undefined, "card");
    card.append(sprite(c.id, !seen), el("h3", seen ? `N.${String(c.id + 1).padStart(2, "0")} ${c.name}` : "INCOGNITO"));
    if (seen) card.append(el("p", `${c.kind.toUpperCase()} · ${owned.has(c.id) ? "IN POSSESSO" : "AVVISTATA"}`), el("p", c.lore, "muted"));
    cards.append(card);
  }
  content.append(cards);
}
function creatureCard(c, index, where) {
  const card = el("article", undefined, "card");
  card.append(sprite(c.id), el("h3", `${CREATURES[c.id].name} · LIV ${c.level}`),
    el("p", `COERENZA ${c.hp}/${maxHP(c)} · DATI ${c.resonance}/${c.level * 5}`));
  if (where === "team") {
    card.append(button("USA RAZIONE", () => {
      if (!state.rations || c.hp === maxHP(c)) return;
      state.rations--; c.hp = Math.min(maxHP(c), c.hp + 25); changed(); openTeam();
    }, !state.rations || c.hp === maxHP(c)));
    if (index > 0) card.append(button("METTI IN TESTA", () => { [state.squad[0], state.squad[index]] = [state.squad[index], state.squad[0]]; changed(); openTeam(); }));
  } else if (where === "stasis") {
    card.append(button(state.squad.length < 6 ? "AGGIUNGI ALLA SQUADRA" : "SCAMBIA CON CAPOSQUADRA", () => {
      if (state.squad.length < 6) state.squad.push(state.stasis.splice(index, 1)[0]);
      else [state.squad[0], state.stasis[index]] = [state.stasis[index], state.squad[0]];
      changed(); openStasis();
    }));
  }
  return card;
}
function openTeam() {
  show("SQUADRA", "team");
  content.append(el("p", `SQUADRA ${state.squad.length}/6 · RAZIONI ${state.rations}`, "accent"));
  const cards = el("div", undefined, "cards");
  state.squad.forEach((c, i) => cards.append(creatureCard(c, i, "team")));
  content.append(cards);
}
function openStasis() {
  show("POZZO DI STASI", "stasis");
  content.append(el("p", `Le forme in stasi attendono su Urania. Custodite: ${state.stasis.length}.`, "muted"));
  const cards = el("div", undefined, "cards");
  state.stasis.forEach((c, i) => cards.append(creatureCard(c, i, "stasis")));
  content.append(cards);
}
function openManual() {
  show("MANUALE DI BORDO", "manual");
  content.append(el("p", `PUNTI COMANDO: ${state.command}`, "accent"));
  const objectives = [
    ["Primo attracco fuori da Urania", state.visited.length > 1, "1 punto per ogni pianeta visitato"],
    ["Esplora il 20% di un pianeta", state.completed.some(x => x.startsWith("explore-")), "2 punti per pianeta"],
    ["Effettua un Aggancio di Fase", state.completed.includes("capture"), "2 punti"],
    ["Recupera una reliquia dall'archivio", state.relics.length > 0, "2 punti per pianeta"],
    ["Vinci un duello", state.completed.includes("victory"), "2 punti"],
  ];
  objectives.forEach(([name, done, reward]) => content.append(el("p", `${done ? "[X]" : "[ ]"} ${name} — ${reward}`)));
  content.append(el("p", "Il campo muta ogni forma senza cancellarla. In caso di sconfitta la squadra ritorna su Urania.", "muted"));
  content.append(button("OFFICINA / TECH TREE", openWorkshop));
}
function openWorkshop() {
  show("OFFICINA NAVICELLA", "workshop");
  content.append(el("p", `PUNTI COMANDO ${state.command} · RELIQUIE ${state.relics.length}`, "accent"));
  const cards = el("div", undefined, "cards");
  UPGRADES.forEach(u => {
    const card = el("article", undefined, "card");
    card.append(el("h3", `${u.name.toUpperCase()} · ${state.upgrades[u.id]}/3`), el("p", u.desc),
      button(`POTENZIA · ${state.upgrades[u.id] + 1} PT`, () => {
        const result = upgrade(state, u.id); changed(); openWorkshop(); content.prepend(el("p", result, "accent")); drawWorld();
      }, state.upgrades[u.id] >= 3));
    cards.append(card);
  });
  content.append(cards, el("p", "I livelli superiori richiedono reliquie. La propulsione rivela nuove galassie.", "muted"));
}
function openArchive() {
  show("ARCHIVIO RELIQUIE", "archive");
  const found = state.relics.includes(state.planet);
  content.append(el("p", `Reliquie custodite: ${state.relics.length}. Ogni mondo conserva un frammento di campo.`, "muted"));
  content.append(button(found ? "RELIQUIA GIÀ RECUPERATA" : "RECUPERA LA RELIQUIA", () => {
    state.relics.push(state.planet); award(state, `relic-${state.planet}`, 2); changed(); openArchive();
  }, found));
  state.relics.forEach(id => content.append(el("p", `◆ FRAMMENTO DI ${planetById(id).name.toUpperCase()}`)));
}
function interact() {
  if (!overlay.hidden) return;
  const target = nearby(state);
  if (!target) { notify("Nessuna struttura vicina. Esplora il pianeta."); return; }
  sfx();
  if (!target.id) { show("TERMINALE DI BORDO", "sign"); content.append(el("p", target.text)); return; }
  if (target.id === "dock") openMap();
  if (target.id === "care") {
    heal(state); state.rations = Math.max(state.rations, 3); state.fuel = 6 + state.upgrades.fuel * 3; changed();
    show("CENTRO DI CURA", "care");
    content.append(el("p", "Squadra e Pozzo di Stasi rigenerati. Razioni ripristinate fino a 3 e carburante rifornito."));
  }
  if (target.id === "workshop") openWorkshop();
  if (target.id === "archive") openArchive();
  if (target.id === "stasis") {
    if (state.planet === "urania") openStasis();
    else { show("TERMINALE DI STASI", "stasis-terminal"); content.append(el("p", "Il Pozzo di Stasi si trova su Urania."), button("RITORNA SU URANIA", () => travel("urania"))); }
  }
}
function startBattle(roamer) {
  const active = state.squad.findIndex(c => c.hp > 0);
  if (active < 0) { defeat(); return; }
  const level = Math.min(100, 4 + PLANETS.findIndex(p => p.id === state.planet) * 3);
  battle = { enemy: makeCreature(roamer.id, level), active, roamer, log: `Una forma di ${CREATURES[roamer.id].name} emerge dal campo.` };
  if (!state.seen.includes(roamer.id)) state.seen.push(roamer.id);
  changed(); renderBattle();
}
function defeat() {
  battle = null; heal(state); land(state, "urania"); spawnRoam(); closePanel(); changed(); drawWorld();
  show("RIENTRO SU URANIA", "defeat");
  content.append(el("p", "La squadra ha perso coerenza. Il campo l'ha ricondotta al Centro di cura: nessuna forma è stata cancellata."));
}
function enemyTurn() {
  const c = state.squad[battle.active];
  c.hp = Math.max(0, c.hp - Math.max(2, 3 + Math.floor(battle.enemy.level / 3) - state.upgrades.shield));
  if (c.hp === 0) {
    const next = state.squad.findIndex(member => member.hp > 0);
    if (next < 0) { defeat(); return false; }
    battle.active = next; battle.log += ` ${CREATURES[c.id].name} è in stasi. Entra ${CREATURES[state.squad[next].id].name}.`;
  }
  changed(); return true;
}
function renderBattle() {
  show("DUELLO DI COERENZA", "battle");
  const enemy = battle.enemy, ally = state.squad[battle.active];
  const field = el("div", undefined, "battlefield");
  for (const [c, label] of [[ally, "SQUADRA"], [enemy, "CAMPO"]]) {
    const panel = el("div");
    panel.append(el("p", `${label}: ${CREATURES[c.id].name} · LIV ${c.level}`), sprite(c.id));
    const bar = el("div", undefined, "bar"), fill = el("span"); fill.style.width = `${100 * c.hp / maxHP(c)}%`; bar.append(fill);
    panel.append(bar, el("p", `COERENZA ${c.hp}/${maxHP(c)}`)); field.append(panel);
  }
  content.append(field, el("p", battle.log, "accent"));
  const actions = el("div", undefined, "row");
  actions.append(button("IMPULSO", () => {
    const damage = Math.max(3, 5 + Math.floor(ally.level / 2) + state.upgrades.anchor);
    enemy.hp = Math.max(0, enemy.hp - damage);
    battle.log = `Impulso: ${damage} coerenza.`;
    sfx(280);
    if (!enemy.hp) {
      train(ally, 15 + enemy.level * 3); award(state, "victory", 2);
      roam = roam.filter(r => r !== battle.roamer); battle = null; changed(); closePanel(); drawWorld();
      show("RISONANZA ACQUISITA", "victory"); content.append(el("p", "La creatura si trasforma e ritorna al campo. La squadra riceve Dati di Risonanza.")); return;
    }
    if (enemyTurn()) renderBattle();
  }));
  actions.append(button("AGGANCIO DI FASE", () => {
    if (enemy.hp > maxHP(enemy) * .35) { battle.log = "Coerenza ancora troppo alta: riducila sotto il 35%."; renderBattle(); return; }
    const result = state.squad.length < 6 ? "squadra" : "Pozzo di Stasi";
    capture(state, enemy);
    roam = roam.filter(r => r !== battle.roamer); battle = null; changed(); closePanel(); drawWorld();
    show("AGGANCIO COMPLETATO", "capture"); content.append(el("p", `La forma è stata stabilizzata: destinazione ${result}.`));
  }));
  actions.append(button(`RAZIONE (${state.rations})`, () => {
    state.rations--; ally.hp = Math.min(maxHP(ally), ally.hp + 25); battle.log = "Una razione ripristina la coerenza.";
    if (enemyTurn()) renderBattle();
  }, !state.rations || ally.hp === maxHP(ally)));
  actions.append(button("RITIRATA", () => { battle = null; closePanel(); notify("Ritirata completata."); }));
  content.append(actions);
  if (state.squad.length > 1) {
    content.append(el("p", "CAMBIA FORMA ATTIVA"));
    state.squad.forEach((c, i) => content.append(button(`${CREATURES[c.id].name} ${c.hp}/${maxHP(c)}`, () => {
      battle.active = i; battle.log = `Entra ${CREATURES[c.id].name}.`;
      if (enemyTurn()) renderBattle();
    }, i === battle.active || c.hp === 0)));
  }
}
function download(data, filename) {
  const url = URL.createObjectURL(new Blob([data], { type: "application/json" }));
  const a = el("a"); a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function openSettings() {
  show("IMPOSTAZIONI", "settings");
  const emailLabel = el("label", "EMAIL FACOLTATIVA ");
  const email = el("input"); email.type = "email"; email.maxLength = 254; email.value = state.identity.email; email.autocomplete = "email";
  emailLabel.append(email);
  const nameLabel = el("label", "NICKNAME FACOLTATIVO ");
  const name = el("input"); name.type = "text"; name.maxLength = 20; name.value = state.identity.nickname;
  nameLabel.append(name);
  content.append(emailLabel, el("p", "Il browser non fornisce l'email automaticamente. L'indirizzo resta su questo dispositivo e nei salvataggi esportati.", "muted"),
    nameLabel, el("p", "Lascia vuoto il nickname per usare la mappatura o la parte iniziale dell'email.", "muted"),
    button("SALVA IDENTITÀ", () => {
      const address = email.value.trim();
      if (!validEmail(address)) { content.prepend(el("p", "Indirizzo email non valido.", "danger")); return; }
      state.identity = { email: address, nickname: name.value.trim() };
      changed(); openSettings();
    }));
  for (const [label, key] of [["VOLUME MUSICA", "musicVolume"], ["VOLUME SFX", "sfxVolume"]]) {
    const line = el("p"), input = el("input");
    input.type = "range"; input.min = "0"; input.max = "1"; input.step = "0.05"; input.value = state[key];
    input.setAttribute("aria-label", label);
    input.oninput = () => { state[key] = Number(input.value); changed(); };
    line.append(el("span", `${label} `), input); content.append(line);
  }
  if (document.documentElement.requestFullscreen) {
    content.append(button(document.fullscreenElement ? "ESCI DA SCHERMO INTERO" : "SCHERMO INTERO", async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
        openSettings();
      } catch (error) {
        console.error("Schermo intero non disponibile", error);
        content.prepend(el("p", "Schermo intero non disponibile su questo browser.", "danger"));
      }
    }));
  }
  content.append(el("p", "I progressi rimangono in questo browser. Esporta una copia prima di cambiare dispositivo o cancellare i dati.", "muted"));
  content.append(button("ESPORTA JSON", () => {
    try {
      const data = storageAvailable ? JSON.stringify(state, null, 2) : localStorage.getItem(sourceKey);
      if (!data) throw new Error("Nessun salvataggio originale disponibile.");
      download(data, "stellari-salvataggio.json");
    } catch (error) { console.error(error); content.prepend(el("p", `Esportazione non riuscita: ${error.message}`, "danger")); }
  }));
  content.append(button("IMPORTA JSON", () => $("#import-file").click()));
  content.append(button("RESET ESPLICITO", () => {
    if (!confirm("Cancellare i progressi locali e iniziare una nuova partita? L'operazione non è reversibile.")) return;
    state = newGame(); battle = null; storageAvailable = true; $("#save-status").classList.remove("error");
    spawnRoam(); changed(); save(); closePanel(); drawWorld();
    notify(storageAvailable ? "Nuova partita iniziata su Urania." : "Nuova partita in memoria, salvataggio non disponibile.");
  }));
}
$("#import-file").addEventListener("change", async event => {
  const file = event.target.files[0]; event.target.value = "";
  if (!file) return;
  try {
    if (file.size > 2_000_000) throw new Error("File troppo grande.");
    const imported = restoreGame(JSON.parse(await file.text()));
    if (!imported) throw new Error("Formato o dati di gioco non validi.");
    if (!confirm("Sostituire i progressi locali con questo salvataggio?")) return;
    state = imported; battle = null; storageAvailable = true; $("#save-status").classList.remove("error");
    spawnRoam(); changed(); save(); closePanel(); drawWorld();
    notify(storageAvailable ? "Salvataggio importato." : "Importato in memoria, salvataggio non disponibile.");
  } catch (error) { console.error(error); content.prepend(el("p", `Importazione non riuscita: ${error.message}`, "danger")); }
});
$("#settings").onclick = () => { if (!battle) openSettings(); };
$("#close").onclick = closePanel;
$("#cancel").onclick = closePanel;
$("#action").onclick = interact;
$("#select").onclick = () => { if (!battle) openMap(); };
$("#start").onclick = () => { if (!battle) openManual(); };
document.querySelectorAll("[data-panel]").forEach(b => {
  b.onclick = () => {
    if (battle) return;
    ({ map: () => openMap(), atlas: openAtlas, team: openTeam, manual: openManual })[b.dataset.panel]();
  };
});
const directions = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
let repeatTimer;
document.querySelectorAll("[data-move]").forEach(b => {
  const stop = () => { clearInterval(repeatTimer); repeatTimer = undefined; };
  b.addEventListener("pointerdown", event => {
    event.preventDefault(); stop(); b.setPointerCapture(event.pointerId);
    const direction = directions[b.dataset.move]; move(...direction);
    if (overlay.hidden) repeatTimer = setInterval(() => move(...direction), 160);
  });
  b.addEventListener("pointerup", stop);
  b.addEventListener("pointercancel", stop);
  b.addEventListener("lostpointercapture", stop);
});
window.addEventListener("keydown", event => {
  if (event.target instanceof HTMLInputElement) return;
  const key = event.key.toLowerCase();
  const direction = { arrowup: "up", w: "up", arrowdown: "down", s: "down", arrowleft: "left", a: "left", arrowright: "right", d: "right" }[key];
  if (direction) { event.preventDefault(); move(...directions[direction]); }
  else if (key === "enter" || key === " ") { event.preventDefault(); if (!event.repeat) interact(); }
  else if (key === "escape" || key === "backspace") { event.preventDefault(); closePanel(); }
});
window.addEventListener("blur", () => { clearInterval(repeatTimer); save(); });
document.addEventListener("visibilitychange", () => { if (document.hidden) { clearInterval(repeatTimer); save(); } });
window.addEventListener("pagehide", save);
spawnRoam(); updateHUD(); resizeWorld();
new ResizeObserver(resizeWorld).observe(canvas);
