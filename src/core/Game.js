import { state as s, save } from "./GameState.js";
import { on, events, emit } from "./EventBus.js";
import { World } from "../level/LevelBuilder.js";
import { controls } from "../systems/InputSystem.js";
import { sync } from "../systems/Sound.js";
import { setup, screen, update, celebrate } from "../ui/Hud.js";
import { copy } from "../ui/copy.js";
export class Game {
  init() {
    let world;
    try {
      world = new World();
    } catch (e) {
      document.getElementById("app").textContent = copy[s.locale].unsupported;
      throw e;
    }
    const reset = controls();
    let direction = 0,
      last = performance.now();
    on(events.input, (d) => (direction = d));
    on(events.phase, (action) => {
      reset();
      if (action === "start") s.start();
      else s.pause();
      last = performance.now();
      document.activeElement?.blur();
      sync();
      screen();
    });
    setup();
    function step(dt) {
      const signal = s.tick(dt, direction);
      if (signal) {
        emit(events.stop, signal);
        celebrate(signal);
        if (s.score > s.best) {
          s.best = s.score;
          save("best", s.best);
        }
        if (signal === "end") {
          sync();
          reset();
          screen();
        }
      }
      update();
    }
    world.renderer.setAnimationLoop(() => {
      const now = performance.now();
      step((now - last) / 1000);
      last = now;
      world.render(s, now / 1000);
    });
    window.render_game_to_text = () =>
      JSON.stringify({
        ...s,
        route: undefined,
        distance: s.distance,
        target: s.target,
        coordinates: "0..9 wrapped, positive right",
      });
    if (import.meta.env.DEV || navigator.webdriver)
      window.advanceTime = (ms) => {
        step(ms / 1000);
        world.render(s, performance.now() / 1000);
      };
  }
}
