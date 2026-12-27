import { copy } from "./copy.js";
import { colors, signs, icons, GOAL } from "../core/Constants.js";
import { events, emit } from "../core/EventBus.js";
import { state as s, save } from "../core/GameState.js";
import { sync } from "../systems/Sound.js";
const $ = (id) => document.getElementById(id);
const show = (id, b) => ($(id).hidden = !b);
const put = (id, t) => {
  if ($(id).textContent !== t) $(id).textContent = t;
};
const label = (id, t) => $(id).setAttribute("aria-label", t);
const guide = (c) => (navigator.maxTouchPoints ? c.guideTouch : c.guide);
function choices(open) {
  show("choices", open);
  $("lang").setAttribute("aria-expanded", open);
}
export function setup() {
  for (const id of ["start", "restart", "resume", "pause"])
    $(id).onclick = () =>
      emit(events.phase, ["start", "restart"].includes(id) ? "start" : "pause");
  $("lang").onclick = () => choices($("choices").hidden);
  document.addEventListener("pointerdown", (e) => {
    if (!e.target.closest("#tools")) choices(false);
  });
  for (const id of ["en", "ru"])
    $(id).onclick = () => {
      s.locale = id;
      save("locale", id);
      screen();
      $("lang").focus();
    };
  $("audio").onclick = () => {
    s.muted = !s.muted;
    save("muted", s.muted);
    sync();
    screen();
  };
  put("version", "v" + (import.meta.env.VITE_GAME_VERSION || __VERSION__));
  screen();
}
export function screen() {
  const c = copy[s.locale],
    menu = s.phase === "menu",
    end = s.phase === "end",
    play = s.phase === "play";
  document.documentElement.lang = s.locale;
  document.body.dataset.phase = s.phase;
  choices(false);
  $("lang").querySelector("span").textContent = s.locale.toUpperCase();
  for (const id of ["en", "ru"])
    $(id).setAttribute("aria-pressed", s.locale === id);
  show("lang", !play);
  show("pause", play);
  show("menu", menu || end);
  show("version", menu);
  show("play", play);
  show("break", s.phase === "paused");
  $("audio").innerHTML =
    '<svg viewBox="0 0 24 24"><path d="M3 9H7L13 4V20L7 15H3Z M16 9Q19 12 16 15 M19 6Q25 12 19 18"/>' +
    (s.muted ? '<path d="M2 2L22 22"/>' : "") +
    "</svg>";
  label("audio", s.muted ? c.sound : c.mute);
  for (const id of ["left", "right", "pause"]) label(id, c[id]);
  const title = end ? (s.count >= GOAL ? c.won : c.end) : c.title;
  $("brand").querySelector("h1").innerHTML = end
    ? title
    : title.replace(" ", " <span>") + "</span>";
  put("goal", end ? c.count + " · " + s.count + " / " + GOAL : c.goal);
  put(
    "guide",
    end
      ? c.score + " " + s.score + "   •   " + c.best + " " + s.best
      : guide(c),
  );
  put("start", end ? c.again : c.start);
  $("break").querySelector("h2").textContent = c.paused;
  put("record", c.score + " " + s.score + "   •   " + c.best + " " + s.best);
  put("resume", c.resume);
  put("restart", c.restart);
  update();
}
export function update() {
  if (s.phase !== "play") return;
  const c = copy[s.locale],
    sec = Math.ceil(s.left),
    sign = signs[s.target];
  put("timer", Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0"));
  $("timer").style.color = sec <= 10 ? "#ff8b76" : "";
  put("count", s.count + " / " + GOAL);
  label("count", c.count + " " + s.count);
  put("score", "★ " + s.score);
  label("score", c.score + " " + s.score);
  put("mission", s.near ? c.brake : s.cargo ? c.deliver : c.pickup);
  $("target").classList.toggle("brake", s.near);
  if ($("icon").dataset.icon !== sign) {
    $("icon").dataset.icon = sign;
    $("icon").style.background = colors[s.target];
    $("icon").innerHTML =
      '<svg viewBox="0 0 24 24"><path d="' + icons[sign] + '"/></svg>';
  }
  label("icon", c[sign]);
  put("dir", s.near ? "✦" : s.distance > 0 ? "→" : "←");
  put(
    "toast",
    s.flash > 0 ? (s.count === GOAL && !s.cargo ? c.bonus : c[s.hint]) : "",
  );
  put("help", !s.count && !s.cargo ? guide(c) : "");
}

export function celebrate(signal) {
  if (
    !["perfect", "delivered"].includes(signal) ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;
  const center = $("burst");
  for (let i = 0; i < 20; i++) {
    const bit = document.createElement("i");
    bit.style.background = ["#ffc632", "#fffbe1", "#e94a56", "#4aead5"][i % 4];
    center.appendChild(bit);
    const x = (Math.random() - 0.5) * Math.min(390, innerWidth);
    const y = Math.random() * 80 + 55;
    bit.animate(
      [
        { transform: "scale(.5)" },
        {
          transform: "translate(" + x + "px,-" + y + "px) rotate(230deg)",
          offset: 0.52,
        },
        {
          transform: "translate(" + 1.25 * x + "px,45px) rotate(510deg)",
          opacity: 0,
        },
      ],
      { duration: 720 + Math.random() * 240, easing: "ease-out" },
    ).onfinish = () => bit.remove();
  }
}
