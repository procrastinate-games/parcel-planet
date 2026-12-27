import { STOPS, SECONDS, SPEED, ZONE, PERFECT } from "../core/Constants.js";
export const wrap = (n) => ((n % STOPS) + STOPS) % STOPS;
export const delta = (pos, target) =>
  wrap(target - pos + STOPS / 2) - STOPS / 2;
export class Shift {
  constructor() {
    this.reset();
  }
  reset() {
    Object.assign(this, {
      phase: "menu",
      left: SECONDS,
      pos: 8.23,
      direction: 1,
      cargo: null,
      count: 0,
      score: 0,
      route: [],
      rolling: false,
      hint: "",
      flash: 0,
    });
  }
  start() {
    this.reset();
    this.phase = "play";
  }
  pause() {
    if (this.phase === "play") this.phase = "paused";
    else if (this.phase === "paused") this.phase = "play";
  }
  get target() {
    return this.cargo ?? wrap(Math.round(this.pos / 3) * 3);
  }
  get distance() {
    return delta(this.pos, this.target);
  }
  get near() {
    return Math.abs(this.distance) <= ZONE;
  }
  draw() {
    if (!this.route.length) {
      this.route = [1, 2, 4, 5, 7, 8];
      for (let i = 5; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [this.route[i], this.route[j]] = [this.route[j], this.route[i]];
      }
    }
    return this.route.pop();
  }
  tick(seconds, input) {
    if (this.phase !== "play") return;
    this.left = Math.max(0, this.left - seconds);
    this.flash = Math.max(0, this.flash - seconds);
    if (!this.left) {
      this.phase = "end";
      this.rolling = false;
      return "end";
    }
    if (input) {
      this.direction = input;
      this.rolling = true;
      // Ease into a marked stop to leave room for a thumb release.
      let t = Math.min(seconds, 0.25);
      while (t > 0) {
        const dt = Math.min(0.025, t);
        this.pos = wrap(this.pos + dt * input * SPEED * (this.near ? 0.58 : 1));
        t -= dt;
      }
      return;
    }
    const wasRolling = this.rolling;
    this.rolling = false;
    if (!this.near) {
      if (
        wasRolling &&
        this.cargo &&
        Math.abs(delta(this.pos, Math.round(this.pos))) < ZONE
      ) {
        this.flash = 0.8;
        this.hint = "wrong";
      }
      return;
    }
    const perfect = Math.abs(this.distance) <= PERFECT;
    this.pos = this.target;
    this.flash = 1.25;
    if (!this.cargo) {
      this.cargo = this.draw();
      this.hint = "loaded";
    } else {
      this.cargo = null;
      this.count++;
      this.score += perfect ? 125 : 100;
      this.hint = perfect ? "perfect" : "delivered";
    }
    return this.hint;
  }
}
