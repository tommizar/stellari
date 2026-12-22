export const MAX_FLOW = 100;
export const MAX_COHERENCE = 100;
export const MAX_ENTROPY = 100;

export function newProgress() {
  return {
    coherence: 100, flow: 100, entropy: 0, exportedEntropy: 0, traces: 0,
    hull: 0, allyCoherence: 70, discovered: ["auralume"], captured: ["auralume"],
  };
}

export function restoreProgress(value) {
  if (value === undefined) return newProgress();
  if (!value || typeof value !== "object") return null;
  const bounded = (number, max) => Number.isInteger(number) && number >= 0 && number <= max;
  if (!bounded(value.coherence, 100) || !bounded(value.flow, 100) ||
      !bounded(value.entropy, 100) || !bounded(value.exportedEntropy, Number.MAX_SAFE_INTEGER) ||
      !bounded(value.traces, Number.MAX_SAFE_INTEGER) || !bounded(value.hull, 1) ||
      !bounded(value.allyCoherence, 70) ||
      !Array.isArray(value.discovered) || !Array.isArray(value.captured) ||
      value.discovered.some(id => !["auralume", "fagocrono"].includes(id)) ||
      value.captured.some(id => !value.discovered.includes(id)) ||
      !value.captured.includes("auralume")) return null;
  return { ...value, discovered: [...new Set(value.discovered)], captured: [...new Set(value.captured)] };
}

const cap = (value, max) => Math.min(max, Math.max(0, value));

function addEntropy(progress, amount) {
  const total = progress.entropy + amount;
  progress.entropy = Math.min(total, MAX_ENTROPY);
  progress.exportedEntropy = Math.min(Number.MAX_SAFE_INTEGER, progress.exportedEntropy + Math.max(0, total - MAX_ENTROPY));
}

export function startEncounter(progress) {
  if (progress.coherence === 0) return { error: "Navicella decoerente: usa Ricostruisci." };
  if (progress.allyCoherence === 0) return { error: "Auralume è disperso: usa Ricostruisci." };
  if (progress.flow < 8) return { error: "Servono 8 Flusso: usa Ricostruisci." };
  progress.flow -= 8;
  addEntropy(progress, 6);
  if (!progress.discovered.includes("fagocrono")) progress.discovered.push("fagocrono");
  return { enemyCoherence: 55, turn: 0, shield: false, finished: false, message: "Fagocrono emerge dalla schiuma. Indeboliscilo prima di ancorarlo." };
}

export function battleAction(progress, battle, action) {
  if (battle.finished) return { ok: false, message: "L'incontro è già terminato." };
  if (action === "anchor") {
    if (battle.enemyCoherence > 25) return { ok: false, message: "Indebolisci Fagocrono a 25 Coerenza o meno." };
    if (progress.flow < 8) return { ok: false, message: "Servono 8 Flusso per ancorare." };
    progress.flow -= 8;
    addEntropy(progress, 8);
    if (!progress.captured.includes("fagocrono")) progress.captured.push("fagocrono");
    progress.traces += 2;
    battle.finished = true;
    battle.message = "Vortice ancorato! Fagocrono entra nell'Atlante. Raccolte 2 tracce.";
    return { ok: true, message: battle.message };
  }
  const moves = {
    pulse: { cost: 0, damage: 14, text: "Impulso armonico infligge 14." },
    ray: { cost: 8, damage: 20, text: "Raggio coerente infligge 20." },
    heal: { cost: 6, heal: 12, text: "Sutura d'onda ricostruisce 12 Coerenza." },
    shield: { cost: 4, shield: true, text: "Guscio armonico attenua il prossimo colpo." },
  };
  const move = moves[action];
  if (!move) return { ok: false, message: "Mossa non riconosciuta." };
  if (progress.flow < move.cost) return { ok: false, message: "Flusso insufficiente per questa mossa." };
  progress.flow -= move.cost;
  battle.enemyCoherence = cap(battle.enemyCoherence - (move.damage || 0), 55);
  progress.allyCoherence = cap(progress.allyCoherence + (move.heal || 0), 70);
  if (move.shield) battle.shield = true;
  addEntropy(progress, 2);
  if (battle.enemyCoherence === 0) {
    progress.traces += 1;
    battle.finished = true;
    battle.message = `${move.text} Fagocrono si disperde nel campo. Raccolta 1 traccia.`;
    return { ok: true, message: battle.message };
  }
  const baseDamage = progress.entropy >= 80 ? 15 : 10;
  const damage = battle.shield ? Math.ceil(baseDamage / 2) : baseDamage;
  battle.shield = false;
  progress.allyCoherence = cap(progress.allyCoherence - damage, 70);
  battle.turn += 1;
  battle.message = `${move.text} Fagocrono usa Scissione di Fase: ${damage} danni.`;
  if (progress.allyCoherence === 0) {
    const shipDamage = progress.hull ? 10 : 20;
    progress.coherence = cap(progress.coherence - shipDamage, MAX_COHERENCE);
    addEntropy(progress, 10);
    battle.finished = true;
    battle.message += ` Auralume si disperde; la navicella perde ${shipDamage} Coerenza.`;
  }
  return { ok: true, message: battle.message };
}

export function rebuild(progress) {
  progress.flow = cap(progress.flow + 40, MAX_FLOW);
  progress.coherence = cap(progress.coherence + 25, MAX_COHERENCE);
  progress.allyCoherence = cap(progress.allyCoherence + 35, 70);
  addEntropy(progress, 12);
  return "Ricostruzione completata: fino a +40 Flusso, +25 Coerenza nave, +35 Auralume; +12 Entropia prodotta.";
}

export function ventEntropy(progress) {
  if (progress.entropy === 0) return { ok: false, message: "Non c'è Entropia locale da trasferire." };
  if (progress.flow < 10) return { ok: false, message: "Servono 10 Flusso per trasferire Entropia." };
  const amount = Math.min(20, progress.entropy, Number.MAX_SAFE_INTEGER - progress.exportedEntropy);
  if (amount === 0) return { ok: false, message: "Il contatore delle scie esterne è pieno." };
  progress.flow -= 10;
  progress.entropy -= amount;
  progress.exportedEntropy += amount;
  return { ok: true, message: `${amount} Entropia trasferita fuori dal settore, non cancellata.` };
}

export function upgradeHull(progress) {
  if (progress.hull) return { ok: false, message: "Scafo armonico già installato." };
  if (progress.traces < 2) return { ok: false, message: "Servono 2 tracce per lo scafo armonico." };
  progress.traces -= 2;
  progress.hull = 1;
  return { ok: true, message: "Scafo armonico installato: dimezza il danno alla nave dopo una sconfitta." };
}
