export const events = {
  stop: "route:stop",
  input: "van:drive",
  phase: "shift:phase",
};
const bus = new EventTarget();
export function emit(key, detail) {
  bus.dispatchEvent(new CustomEvent(key, { detail }));
}
export function on(key, fn) {
  bus.addEventListener(key, (e) => fn(e.detail));
}
