import { PLAYER_NAMES } from "./player-names.js";

export function validEmail(email) {
  return typeof email === "string" && email.length <= 254 &&
    (email === "" || /^[^\s@]+@[^\s@]+$/.test(email));
}

export function resolvePlayerName(identity, names = PLAYER_NAMES) {
  const nickname = identity.nickname.trim();
  if (nickname) return nickname;
  const email = identity.email.trim();
  if (!email) return "Esploratore";
  const entry = Object.entries(names).find(([address]) => address.trim().toLowerCase() === email.toLowerCase());
  if (entry && typeof entry[1] === "string" && entry[1].trim()) return entry[1].trim().slice(0, 20);
  return email.split("@")[0].slice(0, 20) || "Esploratore";
}
