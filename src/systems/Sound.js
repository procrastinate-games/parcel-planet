import { state } from "../core/GameState.js";
import { on, events } from "../core/EventBus.js";
const track = new Audio("./post.mp3");
track.loop = true;
track.volume = 0.31;
let ctx;
export function sync() {
  if (state.muted || state.phase !== "play") {
    track.pause();
    return;
  }
  track.play().catch(() => {});
  if (window.AudioContext)
    try {
      ctx ??= new AudioContext();
      ctx.resume().catch(() => {});
    } catch {}
}
on(events.stop, (name) => {
  if (state.muted || !ctx) return;
  const tones =
    name === "loaded"
      ? [390, 660]
      : name === "end"
        ? [480, 350]
        : [530, 690, 950];
  tones.forEach((f, i) => {
    const osc = ctx.createOscillator(),
      gain = ctx.createGain(),
      t = ctx.currentTime + i * 0.07;
    osc.frequency.value = f;
    gain.gain.setValueAtTime(0.085, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.23);
  });
});
