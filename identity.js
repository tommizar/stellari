// Modifica questa tabella per autorizzare i giocatori.
export const EMAIL_TO_NAME = Object.freeze({
  "tommaso.zarpellon@gmail.com": "Tommi",
  "luigi@gmail.com": "Luigi",
});

export function normalizeEmail(email) {
  return typeof email === "string" ? email.trim().toLowerCase() : "";
}

export function mappedName(email) {
  return Object.hasOwn(EMAIL_TO_NAME, normalizeEmail(email))
    ? EMAIL_TO_NAME[normalizeEmail(email)] : null;
}

export function playerName(email, override) {
  return (typeof override === "string" && override.trim()) ||
    mappedName(email) || normalizeEmail(email).split("@")[0] || "Esploratore";
}
