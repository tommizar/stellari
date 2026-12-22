import { SPACE, TILE, MAP, SHIP, actionHint, interact, move, newGame, restoreGame } from "./game.js";
import { CREATURES } from "./creatures.js";
import { battleAction, rebuild, startEncounter, upgradeHull, ventEntropy } from "./systems.js";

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
const panel = document.querySelector("#panel");
const panelTitle = document.querySelector("#panel-title");
const panelMessage = document.querySelector("#panel-message");
const closePanel = document.querySelector("#close-panel");
const systemsView = document.querySelector("#systems-view");
const battleView = document.querySelector("#battle-view");
const atlasView = document.querySelector("#atlas-view");
const shipStatus = document.querySelector("#ship-status");
const systemsStatus = document.querySelector("#systems-status");
const battleStatus = document.querySelector("#battle-status");
const atlasList = document.querySelector("#atlas-list");
const saveKey = "stellari-prototipo-v1";
let state = newGame();
let battle = null;
let storageAvailable = true;
let dirty = false;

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
  if (!storageAvailable) return;
  if (!dirty) {
    dirty = true;
    saveStatus.textContent = "Salvataggio in corso...";
    setTimeout(save, 800);
  }
}

const input = { x: 0, y: 0 };
const keys = new Set();
let pointerId = null;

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
}

function releaseStick() {
  pointerId = null;
  input.x = 0;
  input.y = 0;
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
  if (interact(state)) {
    markChanged();
    updateLabels();
  }
}
actionButton.addEventListener("click", doAction);

const movementKeys = new Set(["arrowleft", "arrowright", "arrowup", "arrowdown", "w", "a", "s", "d"]);
window.addEventListener("keydown", event => {
  if (panel.open) return;
  const key = event.key.toLowerCase();
  if (movementKeys.has(key)) {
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
  locationLabel.textContent = state.scene === "space" ? "Spazio" : "Urania";
  viewLabel.textContent = state.scene === "space" ? "SETTORE URANIA" : "URANIA · SUPERFICIE";
  const text = actionHint(state);
  if (hint.textContent !== text) hint.textContent = text;
  const p = state.progress;
  const status = `COERENZA ${p.coherence}/100 · FLUSSO ${p.flow}/100 · ENTROPIA ${p.entropy}/100`;
  if (shipStatus.textContent !== status) shipStatus.textContent = status;
}

function updatePanel() {
  const p = state.progress;
  systemsStatus.textContent = `Auralume: ${p.allyCoherence}/70 Coerenza · Tracce: ${p.traces} · Scafo: ${p.hull ? "armonico" : "base"} · Scia esterna: ${p.exportedEntropy}`;
  if (battle) {
    battleStatus.textContent = `Auralume ${p.allyCoherence}/70 · Fagocrono ${battle.enemyCoherence}/55 · Flusso ${p.flow}/100 · Entropia ${p.entropy}/100`;
    battleView.querySelectorAll("[data-move]").forEach(button => { button.disabled = battle.finished; });
    document.querySelector("#leave-battle").textContent = battle.finished ? "Torna alla nave" : "Ritirati";
  }
  updateLabels();
}

function showPanel(view) {
  keys.clear();
  releaseStick();
  systemsView.hidden = view !== "systems";
  battleView.hidden = view !== "battle";
  atlasView.hidden = view !== "atlas";
  closePanel.hidden = view === "battle";
  panelTitle.textContent = view === "atlas" ? "Atlante delle Creature" : view === "battle" ? "Incontro nella schiuma" : "Campo e nave";
  panelMessage.textContent = view === "battle" ? battle.message : "";
  if (view === "atlas") renderAtlas();
  updatePanel();
  if (!panel.open) panel.showModal();
}

function renderAtlas() {
  atlasList.replaceChildren();
  for (const creature of CREATURES) {
    const details = document.createElement("details");
    const summary = document.createElement("summary");
    const status = state.progress.captured.includes(creature.id) ? "ancorata"
      : state.progress.discovered.includes(creature.id) ? "scoperta" : "in progetto";
    summary.textContent = `${creature.name} · ${status}`;
    const info = document.createElement("p");
    info.textContent = `${creature.field} · ${creature.scale} · ${creature.habitat} · Coerenza ${creature.coherence} · Entropia ${creature.entropy}. ${creature.description}`;
    const moves = document.createElement("ul");
    creature.moves.forEach(text => {
      const item = document.createElement("li");
      item.textContent = text;
      moves.append(item);
    });
    details.append(summary, info, moves);
    atlasList.append(details);
  }
}

document.querySelector("#open-systems").addEventListener("click", () => showPanel("systems"));
document.querySelector("#open-atlas").addEventListener("click", () => showPanel("atlas"));
closePanel.addEventListener("click", () => panel.close());
panel.addEventListener("cancel", event => {
  if (battle && !battle.finished) event.preventDefault();
});
document.querySelector("#scan").addEventListener("click", () => {
  const result = startEncounter(state.progress);
  if (result.error) {
    panelMessage.textContent = result.error;
    return;
  }
  battle = result;
  markChanged();
  showPanel("battle");
});
document.querySelector("#rebuild").addEventListener("click", () => {
  panelMessage.textContent = rebuild(state.progress);
  markChanged();
  updatePanel();
});
document.querySelector("#vent").addEventListener("click", () => {
  const result = ventEntropy(state.progress);
  panelMessage.textContent = result.message;
  if (result.ok) markChanged();
  updatePanel();
});
document.querySelector("#upgrade").addEventListener("click", () => {
  const result = upgradeHull(state.progress);
  panelMessage.textContent = result.message;
  if (result.ok) markChanged();
  updatePanel();
});
battleView.querySelectorAll("[data-move]").forEach(button => {
  button.addEventListener("click", () => {
    const result = battleAction(state.progress, battle, button.dataset.move);
    panelMessage.textContent = result.message;
    if (result.ok) markChanged();
    updatePanel();
  });
});
document.querySelector("#leave-battle").addEventListener("click", () => {
  battle = null;
  showPanel("systems");
});
panel.addEventListener("close", () => { battle = null; });

function pixelRect(x, y, width, height, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), width, height);
}

function camera(position, width, height) {
  const axis = (coordinate, worldSize, viewSize) => worldSize < viewSize
    ? (worldSize - viewSize) / 2
    : Math.max(0, Math.min(worldSize - viewSize, coordinate - viewSize / 2));
  return {
    x: axis(position.x, width, canvas.width),
    y: axis(position.y, height, canvas.height),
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
  pixelRect(0, 0, canvas.width, canvas.height, "#10182d");
  const cam = camera(state.space, SPACE.width, SPACE.height);
  ctx.strokeStyle = "#34515c";
  ctx.lineWidth = 1;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    for (let x = 0; x <= canvas.width; x += 8) {
      const y = 55 + i * 70 + 12 * Math.sin((x + cam.x + i * 55) / 75) - cam.y * 0.05;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  for (let i = 0; i < 260; i++) {
    const x = (i * 197 + 71) % SPACE.width - cam.x;
    const y = (i * 317 + (i % 7) * 67) % SPACE.height - cam.y;
    pixelRect(x, y, i % 9 === 0 ? 3 : 2, i % 9 === 0 ? 3 : 2, i % 4 === 0 ? "#a3d8c6" : "#596b84");
  }
  const x = SPACE.planet.x - cam.x;
  const y = SPACE.planet.y - cam.y;
  ctx.fillStyle = "#345d75";
  ctx.beginPath();
  ctx.arc(x, y, SPACE.planet.radius + 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#507f91";
  ctx.beginPath();
  ctx.arc(x, y, SPACE.planet.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, SPACE.planet.radius - 3, 0, Math.PI * 2);
  ctx.clip();
  pixelRect(x - 54, y - 25, 45, 13, "#8bc394");
  pixelRect(x - 32, y - 38, 42, 18, "#8bc394");
  pixelRect(x + 12, y - 7, 45, 22, "#8bc394");
  pixelRect(x - 22, y + 20, 50, 16, "#8bc394");
  pixelRect(x - 42, y + 14, 22, 12, "#8bc394");
  ctx.restore();
  ctx.fillStyle = "#d8efd1";
  ctx.font = "bold 12px monospace";
  ctx.textAlign = "center";
  ctx.fillText("URANIA", x, y - 78);
  drawShip(state.space.x - cam.x, state.space.y - cam.y, state.facing);
}

function drawPlanet() {
  pixelRect(0, 0, canvas.width, canvas.height, "#497a62");
  const cam = camera(state.player, MAP[0].length * TILE, MAP.length * TILE);
  MAP.forEach((row, rowIndex) => {
    [...row].forEach((tile, col) => {
      const x = col * TILE - cam.x;
      const y = rowIndex * TILE - cam.y;
      if (x < -TILE || x > canvas.width || y < -TILE || y > canvas.height) return;
      pixelRect(x, y, TILE, TILE, (rowIndex + col) % 2 ? "#79a970" : "#80b477");
      pixelRect(x + 4, y + 21, 3, 3, "#699b68");
      if (tile === "~") {
        pixelRect(x, y, TILE, TILE, "#4e8d9c");
        pixelRect(x + 5, y + 9, 12, 2, "#83c2bd");
        pixelRect(x + 17, y + 22, 9, 2, "#83c2bd");
      } else if (tile === "T" || tile === "#") {
        pixelRect(x + 12, y + 18, 8, 12, "#725642");
        pixelRect(x + 4, y + 8, 24, 16, "#346d58");
        pixelRect(x + 8, y + 3, 16, 8, "#4b8a62");
        pixelRect(x + 7, y + 10, 7, 4, "#6aa471");
      }
    });
  });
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

let lastFrame;
const resizeCanvas = () => {
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const height = Math.round(640 * rect.height / rect.width);
  if (canvas.width === 640 && canvas.height === height) return;
  canvas.width = 640;
  canvas.height = height;
  ctx.imageSmoothingEnabled = false;
};
new ResizeObserver(resizeCanvas).observe(canvas);
resizeCanvas();
function frame(timestamp) {
  const seconds = lastFrame === undefined ? 0 : (timestamp - lastFrame) / 1000;
  lastFrame = timestamp;
  const keyInput = {
    x: Number(keys.has("arrowright") || keys.has("d")) - Number(keys.has("arrowleft") || keys.has("a")),
    y: Number(keys.has("arrowdown") || keys.has("s")) - Number(keys.has("arrowup") || keys.has("w")),
  };
  const direction = input.x || input.y ? input : keyInput;
  if (!panel.open && move(state, direction, seconds)) markChanged();
  updateLabels();
  if (state.scene === "space") drawSpace();
  else drawPlanet();
  requestAnimationFrame(frame);
}

updateLabels();
requestAnimationFrame(frame);
