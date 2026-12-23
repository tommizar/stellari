import { SPACE, TILE, MAP, SHIP, actionHint, findLocation, getPlanetVisual, getPlanetEnvironment, getUniverseVisual, inspectNearby, interact, move, newGame, restoreGame } from "./game.js";
import { createGamepadInput, gamepadDirection } from "./input/gamepad.js";
import { SHIP_MODULES, asteroidsForUniverse, fireAtAsteroid, installModule, shipStats, upgradeAntigravity } from "./world/space.js";
import { applyGravity, counterGravity, universeObjects, universeSurveyPercent } from "./world/universe.js";
import { createDialogue } from "./ui/dialogue.js";
import { createStartMenu } from "./ui/start-menu.js";
import { createAtlas } from "./ui/atlas.js";
import { ContextMinimap } from "./ui/ContextMinimap.js";
import { MultiverseMapOverlay } from "./ui/MultiverseMapOverlay.js";
import { NavigationStore, explorationPercent } from "./world/generated/navigation.js";
import { AudioDirector, trackForMood } from "./audio/generated/playlist.js";
import { AudioController } from "./audio/generated/AudioController.js";
import { AutoMusic } from "./audio/generated/autoMusic.js";

const canvas = document.querySelector("#game");
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;
const locationLabel = document.querySelector("#location");
const viewLabel = document.querySelector("#view-label");
const hint = document.querySelector("#hint");
const saveStatus = document.querySelector("#save-status");
const joystick = document.querySelector("#joystick");
const stick = document.querySelector("#stick");
const actionButton = document.querySelector("#action");
const dialogue = createDialogue(document.querySelector("#dialogue"));
const musicControls = document.querySelector("#music-controls");
const musicTrack = document.querySelector("#music-track");
const musicToggle = document.querySelector("#music-toggle");
const musicStatus = document.querySelector("#music-status");
const interactionControls = document.querySelector("#interaction-controls");
const interactionTone = document.querySelector("#interaction-tone");
const atlasControls = document.querySelector("#atlas-controls");
const mapControls = document.querySelector("#map-controls");
const shipControls = document.querySelector("#ship-controls");
const shipGrid = document.querySelector("#ship-grid");
const shipTelemetry = document.querySelector("#ship-telemetry");
const shipInventory = document.querySelector("#ship-inventory");
const shipUpgrade = document.querySelector("#ship-upgrade");
const surveyStatus = document.querySelector("#survey-status");
const menuTabs = document.querySelector(".menu-tabs");
let atlas = null;
const saveKey = "stellari-prototipo-v1";
let state = newGame();
let storageAvailable = true;
let dirty = false;
let musicState = "disabled";
let musicError = null;
let audioWarning = "";
let asteroidFlash = null;
let shotFlash = 0;
let visualDirty = true;
let mapOnly = false;
const materialNames = {
  field_shards: "Frammenti di campo",
  entropy_cores: "Nuclei entropici",
  phase_coils: "Bobine di fase",
  bio_flux: "Bioflusso",
};
const audioPlayer = new AudioController((message, error) => {
  console.warn(message, error);
  audioWarning = message;
  updateMusicStatus();
});

function audioError(error) {
  console.error("Errore audio", error);
  musicStatus.textContent = `Errore audio: ${error.message}`;
}

function updateMusicStatus() {
  musicToggle.textContent = musicState === "disabled" || musicState === "error" ? "Attiva musica" : "Disattiva musica";
  if (musicState === "waiting") {
    musicStatus.textContent = "Avvio della musica: se il browser la blocca, tocca lo schermo o premi un tasto.";
  } else if (musicState === "error") {
    musicStatus.textContent = `Errore audio: ${musicError instanceof Error ? musicError.message : String(musicError)}`;
  } else {
    musicStatus.textContent = musicState === "playing"
      ? `In riproduzione: ${trackForMood(audioDirector.mood).title}${audioWarning ? ` — ${audioWarning}` : ""}`
      : "Musica disattivata.";
  }
}

function storageError(message, error) {
  storageAvailable = false;
  saveStatus.textContent = message;
  saveStatus.classList.add("error");
  console.error(message, error);
}

try {
  const saved = localStorage.getItem(saveKey);
  if (saved) {
    const restored = restoreGame(JSON.parse(saved));
    if (restored) state = restored;
    else storageError("Salvataggio non valido: progressi non ripristinati", new Error("Dati di salvataggio non validi"));
  }
} catch (error) {
  storageError("Salvataggio locale non disponibile", error);
}
const audioDirector = new AudioDirector(audioPlayer, state.scene);
const autoMusic = new AutoMusic(audioDirector, (nextState, error) => {
  musicState = nextState;
  musicError = error;
  if (nextState === "error") console.error("Errore di avvio audio", error);
  updateMusicStatus();
});

musicTrack.addEventListener("change", () => {
  audioWarning = "";
  audioDirector.setOverride(musicTrack.value === "auto" ? null : musicTrack.value)
    .then(updateMusicStatus).catch(audioError);
});
musicToggle.addEventListener("click", () => {
  if (musicState === "disabled" || musicState === "error") {
    audioWarning = "";
    autoMusic.enable();
  } else {
    autoMusic.disable();
  }
});
function unlockMusic(event) {
  if (!event.isTrusted || (event.target instanceof Element && event.target.closest("#music-toggle"))) return;
  autoMusic.retryOnGesture();
}
document.addEventListener("pointerdown", unlockMusic, true);
document.addEventListener("keydown", unlockMusic, true);
autoMusic.enable();

function save() {
  if (!dirty || !storageAvailable) return;
  try {
    localStorage.setItem(saveKey, JSON.stringify(state));
    dirty = false;
    saveStatus.textContent = "Salvato su questo dispositivo";
  } catch (error) {
    storageError("Impossibile salvare su questo dispositivo", error);
  }
}

function markChanged() {
  visualDirty = true;
  if (!storageAvailable) return;
  if (!dirty) {
    dirty = true;
    saveStatus.textContent = "Salvataggio in corso...";
    setTimeout(save, 800);
  }
}

const navigation = new NavigationStore(state.navigation);
const minimapMode = document.querySelector("#minimap-mode");
minimapMode.value = navigation.data.minimap;
minimapMode.addEventListener("change", () => navigation.setMinimap(minimapMode.value));
const minimap = new ContextMinimap({ root: document.querySelector("#context-minimap"), store: navigation });
new MultiverseMapOverlay({ root: mapControls, store: navigation });
navigation.subscribe(markChanged);

function updateNavigation() {
  const planet = state.scene === "planet";
  const location = findLocation(state.location?.universeId, state.location?.systemId, state.location?.planetId);
  const planetId = location?.planet.id ?? "urania";
  const universeId = location?.universe.id ?? "primaria";
  const systemId = location?.system.id ?? "sistema-urania";
  const position = planet
    ? { x: state.player.x / (MAP[0].length * TILE), y: state.player.y / (MAP.length * TILE) }
    : { x: state.space.x / SPACE.width, y: state.space.y / SPACE.height };
  navigation.setContext({
    scale: planet ? "planet" : "universe",
    universeId,
    systemId,
    planetId,
    position,
  });
  if (planet) navigation.markPlanet(planetId, "visited");
}

updateNavigation();

const input = { x: 0, y: 0 };
const keys = new Set();
let pointerId = null;
let menuDirection = "";

function updateStick(event) {
  const rect = joystick.getBoundingClientRect();
  const dx = event.clientX - (rect.left + rect.width / 2);
  const dy = event.clientY - (rect.top + rect.height / 2);
  const max = rect.width * 0.3;
  const length = Math.hypot(dx, dy);
  const factor = length > max ? max / length : 1;
  const x = dx * factor;
  const y = dy * factor;
  input.x = x / max;
  input.y = y / max;
  stick.style.transform = `translate(${x}px, ${y}px)`;
  if (menu.isOpen()) updateMenuDirection(input);
}

function releaseStick() {
  pointerId = null;
  input.x = 0;
  input.y = 0;
  menuDirection = "";
  stick.style.transform = "";
}

joystick.addEventListener("pointerdown", event => {
  if (pointerId !== null) return;
  pointerId = event.pointerId;
  joystick.setPointerCapture(pointerId);
  updateStick(event);
});
joystick.addEventListener("pointermove", event => {
  if (event.pointerId === pointerId) updateStick(event);
});
joystick.addEventListener("pointerup", event => {
  if (event.pointerId === pointerId) releaseStick();
});
joystick.addEventListener("pointercancel", event => {
  if (event.pointerId === pointerId) releaseStick();
});
joystick.addEventListener("lostpointercapture", event => {
  if (event.pointerId === pointerId) releaseStick();
});

function doAction() {
  if (menu.isOpen()) {
    activateMenuItem();
    return;
  }
  if (dialogue.advance()) return;
  if (state.scene === "space") doPulse();
  else doScan();
}
actionButton.addEventListener("click", doAction);

function doScan() {
  if (menu.isOpen() || dialogue.isOpen() || state.scene !== "planet") return;
  const location = findLocation(state.location.universeId, state.location.systemId, state.location.planetId);
  navigation.markPlanet(location.planet.id, "scanned");
  if (inspectNearby(state, interactionTone.value)) {
    const reading = state.lastInteraction;
    dialogue.open(reading.nodeId?.includes("sign") ? "CARTELLO" : "SCAN", [reading.line, reading.technicalNote]);
  } else {
    dialogue.open("SCAN", [`${location.planet.name}: ${location.planet.biome}. Nessun oggetto nelle vicinanze.`]);
  }
  markChanged();
}

function doPulse() {
  if (menu.isOpen() || dialogue.isOpen() || state.scene !== "space") return;
  shotFlash = performance.now() + 180;
  visualDirty = true;
  const result = counterGravity(state);
  if (result) {
    dialogue.open("LOG", [result.destroyed
      ? "Curvatura annullata. Recuperati 2 nuclei entropici."
      : `Curvatura ridotta: ${3 - result.hits} impulsi rimanenti.`]);
    markChanged();
    return;
  }
  const hole = universeObjects(state.location.universeId).find(item => item.kind === "black-hole");
  if (Math.hypot(state.space.x - hole.x, state.space.y - hole.y) <= 250 &&
      (state.spaceProgress.blackHoles[hole.id] ?? 0) < 3 &&
      !state.progression.modules.includes("coherence")) {
    dialogue.open("LOG", ["Serve l'Iniettore di Antigravità, installabile nelle Modifiche Navicella."]);
    return;
  }
  const hit = fireAtAsteroid(state);
  if (hit) {
    asteroidFlash = { id: hit.asteroid.id, until: performance.now() + 250 };
    dialogue.open("LOG", [hit.destroyed ? `Raccolto: ${materialNames[hit.asteroid.material]}` : "Impatto: il minerale si sta fratturando."]);
    markChanged();
  }
}
function renderShip() {
  const stats = shipStats(state.progression);
  shipTelemetry.textContent = Object.entries(stats).map(([name, value]) => `${name}: ${value}`).join(" · ");
  shipInventory.textContent = Object.entries(state.progression.inventory)
    .map(([id, count]) => `${materialNames[id]}: ${count}`).join(" · ");
  const items = SHIP_MODULES.map(module => {
    const button = document.createElement("button");
    const installed = state.progression.modules.includes(module.id);
    button.type = "button";
    button.textContent = `${module.name} · ${module.stat} ${module.delta > 0 ? "+" : ""}${module.delta} · ${installed ? "installato" : `${module.cost} ${materialNames[module.material]}`}`;
    button.disabled = installed || state.progression.inventory[module.material] < module.cost;
    button.addEventListener("click", () => {
      if (!installModule(state.progression, module.id)) return;
      markChanged();
      renderShip();
    });
    return button;
  });
  const center = document.createElement("div");
  center.className = "ship-center";
  center.textContent = "NAVICELLA";
  items.splice(4, 0, center);
  shipGrid.replaceChildren(...items);
  const level = state.progression.antigravityLevel;
  shipUpgrade.textContent = level === 2 ? "Iniettore antigravità · livello 2" : "Iniettore livello 2 · 2 bobine di fase + 1 nucleo entropico";
  shipUpgrade.disabled = level !== 1 || state.progression.inventory.phase_coils < 2 || state.progression.inventory.entropy_cores < 1;
}
shipUpgrade.addEventListener("click", () => {
  if (!upgradeAntigravity(state.progression)) return;
  markChanged();
  renderShip();
});

const menu = createStartMenu({
  root: document.querySelector("#start-menu"),
  tabs: [...document.querySelectorAll('[role="tab"]')],
  panel: document.querySelector("#menu-panel"),
  heading: document.querySelector("#menu-section"),
  closeButton: document.querySelector("#menu-close"),
  document,
  onSelect(index) {
    mapControls.hidden = index !== 0;
    atlasControls.hidden = index !== 1;
    musicControls.hidden = index !== 3;
    interactionControls.hidden = index !== 4;
    shipControls.hidden = index !== 2;
    document.querySelector("#menu-placeholder").hidden = true;
    if (index === 2) renderShip();
    if (index === 1) {
      atlas ??= createAtlas({ document, root: atlasControls });
      surveyStatus.textContent = `Rilievo ${navigation.universe().name}: ${universeSurveyPercent(state)}% · include l'annullamento del buco nero.`;
    }
  },
  onOpen() {
    keys.clear();
    releaseStick();
    dialogue.close();
  },
});

function activateMenuItem() {
  const active = document.activeElement;
  if (!active || !document.querySelector("#start-menu").contains(active)) return;
  if (active.hasAttribute("data-map-navigation")) {
    active.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
  } else if (active.tagName !== "SELECT") {
    active.click();
  }
}

function updateMenuDirection(direction) {
  const x = direction.x, y = direction.y;
  const next = Math.max(Math.abs(x), Math.abs(y)) < 0.5 ? ""
    : Math.abs(x) > Math.abs(y) ? (x > 0 ? "ArrowRight" : "ArrowLeft")
      : (y > 0 ? "ArrowDown" : "ArrowUp");
  if (next === menuDirection) return;
  menuDirection = next;
  if (!next) return;
  const active = document.activeElement;
  if (active?.hasAttribute("data-map-navigation") && (next === "ArrowLeft" || next === "ArrowRight")) {
    active.dispatchEvent(new KeyboardEvent("keydown", { key: next, bubbles: true }));
    return;
  }
  if (active?.getAttribute("role") === "tab" && (next === "ArrowLeft" || next === "ArrowRight")) {
    menu.navigate(next === "ArrowLeft" ? -1 : 1);
    return;
  }
  if (active?.tagName === "SELECT" && (next === "ArrowLeft" || next === "ArrowRight")) {
    const index = Math.max(0, Math.min(active.options.length - 1, active.selectedIndex + (next === "ArrowLeft" ? -1 : 1)));
    if (index !== active.selectedIndex) {
      active.selectedIndex = index;
      active.dispatchEvent(new Event("change", { bubbles: true }));
    }
    return;
  }
  const root = document.querySelector("#start-menu");
  const items = [...root.querySelectorAll("button, select, [data-map-navigation]")]
    .filter(item => !item.disabled && item.tabIndex >= 0 && !item.closest("[hidden]"));
  if (!items.length) return;
  const step = next === "ArrowLeft" || next === "ArrowUp" ? -1 : 1;
  const index = items.indexOf(active);
  items[(index < 0 ? 0 : (index + step + items.length) % items.length)].focus();
}

function toggleOS() {
  if (menu.isOpen() && !mapOnly) {
    menu.close();
    return;
  }
  if (menu.isOpen()) menu.close();
  mapOnly = false;
  menuTabs.hidden = false;
  menu.toggle();
}

function toggleMap() {
  if (menu.isOpen() && mapOnly) {
    menu.close();
    mapOnly = false;
    menuTabs.hidden = false;
    return;
  }
  if (menu.isOpen()) menu.close();
  mapOnly = true;
  menuTabs.hidden = true;
  menu.openSection(0);
  mapControls.querySelector("[data-map-id]")?.focus();
}

function goBack() {
  if (dialogue.isOpen()) dialogue.close();
  else if (menu.isOpen()) {
    const back = document.querySelector("#map-back");
    if (!mapControls.hidden && !back.disabled) {
      back.click();
      mapControls.querySelector("[data-map-id]")?.focus();
    }
    else {
      menu.close();
      mapOnly = false;
      menuTabs.hidden = false;
    }
  } else if (state.scene === "space" || Math.hypot(state.player.x - SHIP.x, state.player.y - SHIP.y) <= 55) {
    if (!interact(state, interactionTone.value)) return;
    if (state.lastInteraction) {
      dialogue.open("LOG", [state.lastInteraction.line, state.lastInteraction.technicalNote]);
    }
    updateNavigation();
    markChanged();
    updateLabels();
    audioDirector.setContext(state.scene).then(updateMusicStatus).catch(audioError);
  }
}

document.querySelectorAll(".controls button").forEach(button => button.addEventListener("pointerdown", event => {
  if (menu.isOpen()) event.preventDefault();
}));
document.querySelector("#start").addEventListener("click", toggleOS);
document.querySelector("#select").addEventListener("click", toggleMap);
document.querySelector("#back").addEventListener("click", goBack);
interactionTone.addEventListener("change", () => {
  try {
    localStorage.setItem("stellari-interaction-tone", interactionTone.value);
  } catch (error) {
    storageError("Impossibile salvare le opzioni su questo dispositivo", error);
  }
});
try {
  const savedTone = localStorage.getItem("stellari-interaction-tone");
  if (savedTone === "full-spectrum" || savedTone === "sci-fi-philosophical") {
    interactionTone.value = savedTone;
  }
} catch (error) {
  storageError("Opzioni locali non disponibili", error);
}
const gamepadInput = createGamepadInput();

const movementKeys = new Set(["arrowleft", "arrowright", "arrowup", "arrowdown", "w", "a", "s", "d"]);
window.addEventListener("keydown", event => {
  const key = event.key.toLowerCase();
  if (key === "p") {
    event.preventDefault();
    if (!event.repeat) toggleOS();
  } else if (key === "escape" || key === "backspace" || key === "b") {
    event.preventDefault();
    if (!event.repeat) goBack();
  } else if (key === "q") {
    event.preventDefault();
    if (!event.repeat) toggleMap();
  } else if (menu.isOpen()) {
    menu.handleKey(event, { allowTabNavigation: !mapOnly });
  } else if (movementKeys.has(key)) {
    event.preventDefault();
    keys.add(key);
  } else if (key === "enter" || key === " ") {
    event.preventDefault();
    if (!event.repeat) doAction();
  }
});
window.addEventListener("keyup", event => keys.delete(event.key.toLowerCase()));
window.addEventListener("blur", () => {
  keys.clear();
  releaseStick();
  save();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    keys.clear();
    releaseStick();
    save();
  }
});
window.addEventListener("pagehide", save);

function updateLabels() {
  const location = findLocation(state.location?.universeId, state.location?.systemId, state.location?.planetId);
  const planetName = location?.planet.name ?? "Urania";
  const systemName = location?.system.name ?? "Sistema Urania";
  const universeName = location?.universe.name ?? "Cintura Primaria";
  locationLabel.textContent = state.scene === "space" ? `${universeName} · ${systemName}` : `${planetName} · Superficie`;
  viewLabel.textContent = state.scene === "space" ? `SETTORE ${planetName.toUpperCase()}` : `${planetName.toUpperCase()} · ${location?.planet.biome.toUpperCase() ?? "SUPERFICIE"}`;
  const text = actionHint(state);
  if (hint.textContent !== text) hint.textContent = text;
}

function pixelRect(x, y, width, height, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), width, height);
}

function camera(position, width, height, zoom = 1) {
  const axis = (coordinate, worldSize, viewSize) => worldSize < viewSize
    ? (worldSize - viewSize) / 2
    : Math.max(0, Math.min(worldSize - viewSize, coordinate - viewSize / 2));
  return {
    x: axis(position.x, width, canvas.width / zoom),
    y: axis(position.y, height, canvas.height / zoom),
  };
}

function drawShip(x, y, facing = { x: 0, y: -1 }) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.rotate(Math.atan2(facing.y, facing.x) + Math.PI / 2);
  pixelRect(-4, 8, 8, 7, "#f5a45b");
  pixelRect(-13, 0, 26, 7, "#87b8b2");
  pixelRect(-8, -8, 16, 20, "#d5ead3");
  pixelRect(-4, -13, 8, 7, "#d5ead3");
  pixelRect(-3, -6, 6, 6, "#496b8c");
  ctx.restore();
}

function drawSpace() {
  const location = findLocation(state.location?.universeId, state.location?.systemId, state.location?.planetId);
  const visual = getPlanetVisual(location?.planet.id ?? "urania");
  const universeVisual = getUniverseVisual(location?.universe.id ?? "primaria");
  pixelRect(0, 0, canvas.width, canvas.height, `hsl(${universeVisual.hue} 38% 8%)`);
  const objects = universeObjects(state.location.universeId);
  const closestPlanet = Math.min(...objects.filter(item => item.kind === "planet")
    .map(item => Math.hypot(item.x - state.space.x, item.y - state.space.y)));
  const zoom = Math.max(.85, Math.min(1.12, 1.12 - Math.max(0, closestPlanet - 100) / 1100));
  const cam = camera(state.space, SPACE.width, SPACE.height, zoom);
  const viewWidth = canvas.width / zoom, viewHeight = canvas.height / zoom;
  const visible = (x, y, margin) => x >= -margin && x <= viewWidth + margin && y >= -margin && y <= viewHeight + margin;
  ctx.save();
  ctx.scale(zoom, zoom);
  ctx.save();
  ctx.globalAlpha = .14;
  ctx.fillStyle = universeVisual.nebula;
  ctx.beginPath();
  ctx.ellipse(220 - cam.x * .18, 170 - cam.y * .18, 210, 78, -.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = universeVisual.accent;
  ctx.beginPath();
  ctx.ellipse(1180 - cam.x * .12, 760 - cam.y * .12, 280, 92, .42, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  for (let i = 0; i < 260; i++) {
    const x = (i * 197 + 71) % SPACE.width - cam.x;
    const y = (i * 317 + (i % 7) * 67) % SPACE.height - cam.y;
    if (!visible(x, y, 3)) continue;
    pixelRect(x, y, i % 9 === 0 ? 3 : 2, i % 9 === 0 ? 3 : 2, i % 4 === 0 ? visual.spaceLight : `hsl(${visual.complement} 28% 40%)`);
  }
  for (const asteroid of asteroidsForUniverse(state.location.universeId)) {
    if ((state.progression.asteroidDamage[asteroid.damageId] ?? 0) >= 2) continue;
    const x = asteroid.x - cam.x, y = asteroid.y - cam.y;
    if (!visible(x, y, asteroid.radius + 3)) continue;
    ctx.fillStyle = asteroidFlash?.id === asteroid.id && performance.now() < asteroidFlash.until ? "#fff3c0" : "#786d80";
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const angle = i * Math.PI / 4;
      const radius = asteroid.radius * (i % 2 ? .82 : 1);
      if (i === 0) ctx.moveTo(x + radius, y);
      else ctx.lineTo(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#c8b7ae";
    ctx.fillRect(x - 5, y - 4, 5, 5);
  }
  for (let i = 0; i < 7; i++) {
    const ax = ((i * 233 + visual.hue * 3) % 1500) - cam.x * .55;
    const ay = ((i * 149 + 120) % 850) - cam.y * .55;
    ctx.fillStyle = i % 3 === 0 ? universeVisual.accent : "#b9c6c8";
    ctx.beginPath();
    ctx.arc(ax, ay, 3 + i % 4, 0, Math.PI * 2);
    ctx.fill();
    if (i % 2 === 0) {
      ctx.strokeStyle = `${universeVisual.accent}88`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(ax, ay, 12 + i * 4, 5 + i * 2, i * .7, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.save();
  ctx.translate(250 - cam.x * .3, 760 - cam.y * .3);
  ctx.rotate(.3);
  ctx.strokeStyle = universeVisual.accent;
  ctx.lineWidth = 3;
  ctx.globalAlpha = .55;
  ctx.beginPath();
  ctx.ellipse(0, 0, 74, 23, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  for (const object of objects) {
    const x = object.x - cam.x, y = object.y - cam.y;
    if (!visible(x, y, 180)) continue;
    if (object.kind === "planet") {
      const palette = getPlanetVisual(object.id);
      ctx.fillStyle = palette.space;
      ctx.beginPath(); ctx.arc(x, y, object.radius + 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = palette.spaceLight;
      ctx.beginPath(); ctx.arc(x, y, object.radius, 0, Math.PI * 2); ctx.fill();
      ctx.save();
      ctx.beginPath(); ctx.arc(x, y, object.radius - 3, 0, Math.PI * 2); ctx.clip();
      pixelRect(x - 54, y - 25, 45, 13, palette.land);
      pixelRect(x - 32, y - 38, 42, 18, palette.land);
      pixelRect(x + 12, y - 7, 45, 22, palette.land);
      pixelRect(x - 22, y + 20, 50, 16, palette.land);
      ctx.restore();
      const planet = navigation.index.get(object.id);
      const percent = explorationPercent(planet, state.navigation);
      ctx.fillStyle = "#e9f5df";
      ctx.font = "bold 12px monospace";
      ctx.textAlign = "center";
      ctx.fillText(`${object.name.toUpperCase()} · ${percent}% · ${object.biome}`, x, y - 78);
      continue;
    }
    if (object.kind === "black-hole") {
      const hits = state.spaceProgress.blackHoles[object.id] ?? 0;
      ctx.strokeStyle = hits >= 3 ? "#91d7c7" : "#b58bda";
      ctx.globalAlpha = hits >= 3 ? .35 : .65;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, hits >= 3 ? 15 : 90 - hits * 20, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillStyle = hits >= 3 ? "#527e7f" : "#050711";
      ctx.beginPath(); ctx.arc(x, y, hits >= 3 ? 8 : object.radius - hits * 6, 0, Math.PI * 2); ctx.fill();
    } else if (object.kind === "wormhole") {
      ctx.strokeStyle = "#c2aaff";
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(x, y, 34, 22, -.4, 0, Math.PI * 2); ctx.stroke();
    } else if (object.kind === "nebula" || object.kind === "field") {
      ctx.fillStyle = object.kind === "nebula" ? universeVisual.nebula : universeVisual.accent;
      ctx.globalAlpha = .25;
      ctx.beginPath(); ctx.ellipse(x, y, object.radius * 1.4, object.radius * .7, -.3, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = object.kind === "station" ? "#f5cf88" : object.kind === "echo" ? "#a4dbef" : "#ff9ba5";
      ctx.beginPath();
      ctx.moveTo(x, y - 16); ctx.lineTo(x + 16, y); ctx.lineTo(x, y + 16); ctx.lineTo(x - 16, y); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = "#edf4dd";
    ctx.font = "11px monospace";
    ctx.textAlign = "center";
    ctx.fillText(object.kind === "wormhole" ? `${object.name} · ATTIVO` : object.name, x, y - object.radius - 8);
  }
  if (performance.now() < shotFlash) {
    ctx.strokeStyle = "#a9f7f0";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(state.space.x - cam.x, state.space.y - cam.y);
    ctx.lineTo(state.space.x - cam.x + state.facing.x * 190, state.space.y - cam.y + state.facing.y * 190);
    ctx.stroke();
  }
  drawShip(state.space.x - cam.x, state.space.y - cam.y, state.facing);
  ctx.restore();
}

function drawPlanet() {
  const location = findLocation(state.location?.universeId, state.location?.systemId, state.location?.planetId);
  const visual = getPlanetVisual(location?.planet.id ?? "urania");
  const environment = getPlanetEnvironment(location?.planet.id ?? "urania");
  pixelRect(0, 0, canvas.width, canvas.height, visual.surface);
  const cam = camera(state.player, MAP[0].length * TILE, MAP.length * TILE);
  MAP.forEach((row, rowIndex) => {
    [...row].forEach((tile, col) => {
      const x = col * TILE - cam.x;
      const y = rowIndex * TILE - cam.y;
      if (x < -TILE || x > canvas.width || y < -TILE || y > canvas.height) return;
      pixelRect(x, y, TILE, TILE, visual.surface);
      if ((rowIndex * 17 + col * 31 + environment.seed) % 5 === 0) pixelRect(x + 4, y + 21, 3, 3, visual.land);
      if (tile === "~") {
        pixelRect(x, y, TILE, TILE, `hsl(${visual.complement} 45% 34%)`);
        pixelRect(x + 5, y + 9, 12, 2, visual.spaceLight);
        pixelRect(x + 17, y + 22, 9, 2, visual.spaceLight);
      } else if (tile === "T" || tile === "#") {
        pixelRect(x + 12, y + 18, 8, 12, "#725642");
        pixelRect(x + 4, y + 8, 24, 16, visual.land);
        pixelRect(x + 8, y + 3, 16, 8, visual.accent);
        pixelRect(x + 7, y + 10, 7, 4, visual.surfaceAlt);
      }
    });
  });
  const terrainCamX = cam.x;
  const terrainCamY = cam.y;
  for (let i = 0; i < 18; i++) {
    const worldX = (environment.seed * (i + 3) * 37) % (MAP[0].length * TILE);
    const worldY = (environment.seed * (i + 7) * 29) % (MAP.length * TILE);
    const x = worldX - terrainCamX;
    const y = worldY - terrainCamY;
    if (x < -30 || x > canvas.width + 30 || y < -30 || y > canvas.height + 30) continue;
    if (environment.type === "crystalline") {
      ctx.fillStyle = visual.accent;
      ctx.beginPath();
      ctx.moveTo(x, y + 18); ctx.lineTo(x + 7, y - 12); ctx.lineTo(x + 14, y + 18); ctx.closePath(); ctx.fill();
    } else if (environment.type === "dunes") {
      ctx.strokeStyle = visual.accent;
      ctx.beginPath();
      ctx.moveTo(x - 14, y + 8); ctx.quadraticCurveTo(x, y - 8, x + 16, y + 7); ctx.stroke();
    } else if (environment.type === "forest") {
      pixelRect(x - 8, y - 4, 16, 24, "#584a3d");
      ctx.fillStyle = visual.accent;
      ctx.beginPath();
      ctx.arc(x, y - 8, 13, 0, Math.PI * 2); ctx.fill();
    } else if (environment.type === "volcanic") {
      ctx.fillStyle = "#49353c";
      ctx.fillRect(x - 10, y - 18, 20, 36);
      ctx.fillStyle = visual.accent;
      ctx.fillRect(x - 3, y - 22, 6, 8);
    } else if (environment.type === "frozen") {
      ctx.strokeStyle = visual.accent;
      ctx.lineWidth = 2;
      ctx.strokeRect(x - 9, y - 9, 18, 18);
    } else {
      ctx.fillStyle = visual.accent;
      ctx.beginPath();
      ctx.ellipse(x, y, 13, 7, i * .6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  pixelRect(SHIP.x - cam.x - 26, SHIP.y - cam.y - 20, 52, 40, "#9aa58d");
  pixelRect(SHIP.x - cam.x - 22, SHIP.y - cam.y - 16, 44, 32, "#c7c6a5");
  drawShip(SHIP.x - cam.x, SHIP.y - cam.y);
  const x = state.player.x - cam.x;
  const y = state.player.y - cam.y;
  pixelRect(x - 7, y - 11, 14, 10, "#e5bd93");
  pixelRect(x - 8, y - 13, 16, 5, "#4b3b44");
  pixelRect(x - 8, y, 16, 10, "#d1e2c1");
  pixelRect(x - 6, y + 10, 5, 5, "#34475b");
  pixelRect(x + 1, y + 10, 5, 5, "#34475b");
}

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const height = Math.round(640 * rect.height / rect.width);
  if (canvas.width === 640 && canvas.height === height) return;
  canvas.width = 640;
  canvas.height = height;
  ctx.imageSmoothingEnabled = false;
  visualDirty = true;
}

new ResizeObserver(resizeCanvas).observe(canvas);
resizeCanvas();

let lastFrame;
let wasFlashing = false;
function frame(timestamp) {
  const seconds = lastFrame === undefined ? 0 : (timestamp - lastFrame) / 1000;
  lastFrame = timestamp;
  if (menu.isOpen()) atlas?.tick(timestamp);
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  const gamepadButtons = gamepadInput(pads);
  if (gamepadButtons.has(9)) toggleOS();
  else if (gamepadButtons.has(8)) toggleMap();
  else if (menu.isOpen()) {
    if (gamepadButtons.has(1)) goBack();
    else if (gamepadButtons.has(0)) activateMenuItem();
  } else if (gamepadButtons.has(0)) doAction();
  else if (gamepadButtons.has(1)) goBack();
  const keyInput = {
    x: Number(keys.has("arrowright") || keys.has("d")) - Number(keys.has("arrowleft") || keys.has("a")),
    y: Number(keys.has("arrowdown") || keys.has("s")) - Number(keys.has("arrowup") || keys.has("w")),
  };
  const padInput = gamepadDirection(pads);
  if (menu.isOpen() && pointerId === null) updateMenuDirection(padInput);
  const direction = input.x || input.y ? input : keyInput.x || keyInput.y ? keyInput : padInput;
  let changedPosition = false;
  if (!menu.isOpen() && !dialogue.isOpen()) {
    const moved = move(state, direction, seconds);
    const pulled = applyGravity(state, seconds);
    changedPosition = moved || pulled;
    if (changedPosition) markChanged();
  }
  if (changedPosition) updateNavigation();
  minimap.tick(timestamp);
  const flashing = timestamp < shotFlash || timestamp < (asteroidFlash?.until ?? 0);
  if (visualDirty || flashing || wasFlashing) {
    updateLabels();
    if (state.scene === "space") drawSpace();
    else drawPlanet();
    visualDirty = false;
  }
  wasFlashing = flashing;
  requestAnimationFrame(frame);
}

updateLabels();
requestAnimationFrame(frame);
