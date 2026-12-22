import { SPACE, TILE, MAP, SHIP, actionHint, interact, move, newGame, restoreGame } from "./game.js";
import { playerName } from "./identity.js";

const loginScreen = document.querySelector("#login-screen");
const loginForm = document.querySelector("#login-form");
const loginError = document.querySelector("#login-error");
const gameShell = document.querySelector(".game-shell");
const playerLabel = document.querySelector("#player-name");
const nameForm = document.querySelector("#name-form");
const nameInput = document.querySelector("#name-override");
const profileStatus = document.querySelector("#profile-status");
const sessionKey = "stellari-session-v1";
const namesKey = "stellari-player-names-v1";
let session = null;
let names = Object.create(null);
let gameRunning = false;

try {
  const savedNames = JSON.parse(localStorage.getItem(namesKey) || "{}");
  if (!savedNames || typeof savedNames !== "object" || Array.isArray(savedNames)) throw new Error("Nomi non validi");
  names = Object.assign(Object.create(null), savedNames);
} catch (error) {
  profileStatus.textContent = "Impossibile leggere i nomi salvati.";
  console.error("Impossibile leggere i nomi salvati", error);
}

function showGame(profile) {
  session = profile;
  playerLabel.textContent = playerName(profile.email, names[profile.email]);
  nameInput.value = typeof names[profile.email] === "string" ? names[profile.email] : "";
  loginError.textContent = "";
  loginScreen.hidden = true;
  gameShell.hidden = false;
  if (!gameRunning) {
    gameRunning = true;
    requestAnimationFrame(frame);
  }
}

function showLogin(message = "") {
  session = null;
  gameShell.hidden = true;
  loginScreen.hidden = false;
  loginError.textContent = message;
}

loginForm.addEventListener("submit", async event => {
  event.preventDefault();
  const button = loginForm.querySelector("button");
  button.disabled = true;
  loginError.textContent = "";
  try {
    const response = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: document.querySelector("#email").value, password: document.querySelector("#password").value }),
    });
    const result = await response.json();
    if (!response.ok) {
      loginError.textContent = result.error || "Accesso non disponibile.";
      return;
    }
    document.querySelector("#password").value = "";
    try {
      localStorage.setItem(sessionKey, JSON.stringify(result));
    } catch (error) {
      profileStatus.textContent = "Sessione non salvata: dovrai accedere di nuovo.";
      console.error("Impossibile salvare la sessione", error);
    }
    showGame(result);
  } catch (error) {
    loginError.textContent = "Impossibile contattare il server. Riprova.";
    console.error("Accesso non disponibile", error);
  } finally {
    button.disabled = false;
  }
});

nameForm.addEventListener("submit", event => {
  event.preventDefault();
  const override = nameInput.value.trim();
  const updated = { ...names };
  if (override) updated[session.email] = override;
  else delete updated[session.email];
  try {
    localStorage.setItem(namesKey, JSON.stringify(updated));
    names = Object.assign(Object.create(null), updated);
    playerLabel.textContent = playerName(session.email, override);
    profileStatus.textContent = "Nome salvato su questo dispositivo.";
  } catch (error) {
    profileStatus.textContent = "Impossibile salvare il nome.";
    console.error("Impossibile salvare il nome", error);
  }
});

document.querySelector("#logout").addEventListener("click", () => {
  try {
    localStorage.removeItem(sessionKey);
  } catch (error) {
    profileStatus.textContent = "Impossibile disconnettersi su questo dispositivo.";
    console.error("Impossibile rimuovere la sessione", error);
    return;
  }
  keys.clear();
  releaseStick();
  save();
  document.querySelector(".settings").open = false;
  showLogin();
});

async function restoreSession() {
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(sessionKey) || "null");
  } catch (error) {
    console.error("Impossibile leggere la sessione", error);
    showLogin("Impossibile leggere la sessione salvata.");
    return;
  }
  if (!saved?.isAuthenticated || typeof saved.token !== "string") {
    showLogin();
    return;
  }
  try {
    const response = await fetch("/api/session", { headers: { Authorization: `Bearer ${saved.token}` } });
    if (response.status === 401) {
      localStorage.removeItem(sessionKey);
      showLogin("Sessione scaduta o non valida. Accedi di nuovo.");
    } else if (!response.ok) {
      showLogin("Impossibile verificare la sessione. Riprova.");
    } else {
      const profile = await response.json();
      showGame({ ...profile, token: saved.token });
    }
  } catch (error) {
    console.error("Impossibile verificare la sessione", error);
    showLogin("Impossibile verificare la sessione. Riprova.");
  }
}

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
const saveKey = "stellari-prototipo-v1";
let state = newGame();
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
  if (gameShell.hidden || event.target.closest("input, button, summary, textarea, select")) return;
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
}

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

function frame(timestamp) {
  if (gameShell.hidden) {
    gameRunning = false;
    lastFrame = undefined;
    return;
  }
  const seconds = lastFrame === undefined ? 0 : (timestamp - lastFrame) / 1000;
  lastFrame = timestamp;
  const keyInput = {
    x: Number(keys.has("arrowright") || keys.has("d")) - Number(keys.has("arrowleft") || keys.has("a")),
    y: Number(keys.has("arrowdown") || keys.has("s")) - Number(keys.has("arrowup") || keys.has("w")),
  };
  const direction = input.x || input.y ? input : keyInput;
  if (move(state, direction, seconds)) markChanged();
  resizeCanvas();
  updateLabels();
  if (state.scene === "space") drawSpace();
  else drawPlanet();
  requestAnimationFrame(frame);
}

updateLabels();
restoreSession();
