import { emit, events } from "../core/EventBus.js";
import { state } from "../core/GameState.js";
export function controls() {
  const keys = new Map();
  function drive(id, value) {
    if (value && state.phase === "play") keys.set(id, value);
    else keys.delete(id);
    const dir = [...keys.values()].at(-1) || 0;
    for (const [i, name] of ["left", "right"].entries())
      document.getElementById(name).classList.toggle("down", dir === i * 2 - 1);
    emit(events.input, dir);
  }
  for (const [i, name] of ["left", "right"].entries()) {
    const b = document.getElementById(name);
    b.onpointerdown = (e) => {
      e.preventDefault();
      b.setPointerCapture(e.pointerId);
      drive(e.pointerId, 2 * i - 1);
    };
    b.onlostpointercapture =
      b.onpointercancel =
      b.onpointerup =
        (e) => drive(e.pointerId, 0);
    b.oncontextmenu = (e) => e.preventDefault();
  }
  const arrows = { ArrowLeft: -1, ArrowRight: 1, KeyA: -1, KeyD: 1 };
  window.addEventListener("keydown", (e) => {
    if (e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
    if (arrows[e.code]) {
      e.preventDefault();
      drive(e.code, arrows[e.code]);
    } else if (e.code === "Escape" || e.code === "KeyP")
      emit(events.phase, "pause");
    else if (e.code === "KeyR" && state.phase !== "menu")
      emit(events.phase, "start");
    else if (
      (e.code === "Enter" || e.code === "Space") &&
      e.target.tagName !== "BUTTON" &&
      state.phase !== "play"
    ) {
      e.preventDefault();
      emit(events.phase, state.phase === "paused" ? "pause" : "start");
    }
  });
  window.addEventListener("keyup", (e) => drive(e.code, 0));
  const blur = () => {
    if (state.phase === "play") emit(events.phase, "pause");
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) blur();
  });
  window.addEventListener("blur", blur);
  return () => {
    keys.clear();
    drive(null, 0);
  };
}
