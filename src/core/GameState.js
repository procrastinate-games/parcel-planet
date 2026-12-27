import { Shift } from "../gameplay/Shift.js";
import { prefix } from "./Constants.js";
export function read(k) {
  try {
    return localStorage.getItem(prefix + k);
  } catch {
    return null;
  }
}
export function save(k, v) {
  try {
    localStorage.setItem(prefix + k, v);
  } catch {
    /* Session remains playable without storage. */
  }
}
export const state = new Shift();
state.best = Math.max(0, Number(read("best")) || 0);
state.locale = read("locale") === "ru" ? "ru" : "en";
state.muted = read("muted") === "true";
