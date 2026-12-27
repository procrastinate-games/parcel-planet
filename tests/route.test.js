import test from "node:test";
import assert from "node:assert/strict";
import { Shift, delta, wrap } from "../src/gameplay/Shift.js";
import { copy } from "../src/ui/copy.js";
test("nine stops wrap across zero and choose the shorter direction", () => {
  assert.equal(wrap(-1), 8);
  assert.equal(delta(8, 1), 2);
  assert.equal(delta(0, 8), -1);
  for (let i = -500; i < 500; i++) {
    let p = wrap(i / 7);
    assert.ok(p >= 0 && p < 9);
    assert.ok(Math.abs(delta(p, 3)) <= 4.5);
  }
});
test("real clock, idle timeout, pause and restart", () => {
  const s = new Shift();
  s.start();
  s.tick(2, 0);
  s.pause();
  s.tick(99, 1);
  assert.equal(s.left, 118);
  s.pause();
  s.tick(118, 0);
  assert.equal(s.phase, "end");
  assert.equal(s.score, 0);
  s.start();
  assert.equal(s.left, 120);
});
test("no pickup driving through, no delivery at a wrong stop or repeated braking", () => {
  const s = new Shift();
  s.start();
  s.tick(2, 1);
  assert.equal(s.cargo, null);
  s.pos = 0;
  s.tick(0.01, 0);
  assert.ok(s.cargo);
  s.pos = s.cargo === 1 ? 2 : 1;
  s.tick(0.2, 0);
  assert.equal(s.count, 0);
  s.pos = s.cargo;
  s.tick(0.5, 0);
  assert.equal(s.count, 1);
  assert.equal(s.score, 125);
});
test("can stop at all six symbols and continue on another route", () => {
  for (let i = 0; i < 32; i++) {
    const s = new Shift();
    s.start();
    const visited = new Set();
    for (let n = 0; n < 14; n++) {
      let frames = 0;
      while (Math.abs(s.distance) > 0.12 && frames++ < 420)
        s.tick(1 / 30, Math.sign(s.distance));
      s.tick(0.35, 0);
      if (s.cargo && n < 12) visited.add(s.cargo);
    }
    assert.equal(visited.size, 6);
    assert.equal(s.count, 7);
    assert.ok(s.left > 0);
  }
});
test("all translations including parameters correspond", () => {
  assert.deepEqual(Object.keys(copy.en).sort(), Object.keys(copy.ru).sort());
  for (const k in copy.en) {
    assert.ok(copy.ru[k]);
    assert.deepEqual(
      copy.en[k].match(/\{\w+\}/g),
      copy.ru[k].match(/\{\w+\}/g),
    );
  }
});
test("precision bonus only applies to centered stops, the shift is terminal", () => {
  const s = new Shift();
  s.start();
  s.pos = 0.2;
  s.tick(0.01, 0);
  s.pos = s.cargo + 0.26;
  s.tick(0.01, 0);
  assert.equal(s.score, 100);
  s.tick(120, 1);
  const snapshot = JSON.stringify(s);
  s.tick(1, -1);
  assert.equal(JSON.stringify(s), snapshot);
});
test("invalid saved language and best fall back safely", async () => {
  global.localStorage = { getItem: () => "unsupported" };
  const { state } = await import("../src/core/GameState.js");
  assert.equal(state.locale, "en");
  assert.equal(state.best, 0);
  delete global.localStorage;
});
test("van stays radially grounded and upright in either direction", async () => {
  const { Object3D, Vector3 } = await import("three");
  const { pose } = await import("../src/level/LevelBuilder.js");
  const { LAT, R } = await import("../src/core/Constants.js");
  const object = new Object3D();
  for (const d of [1, -1, 1, -1]) {
    pose(object, d, false, false, 0);
    const up = new Vector3(0, 1, 0).applyQuaternion(object.quaternion);
    const forward = new Vector3(1, 0, 0).applyQuaternion(object.quaternion);
    assert.ok(up.dot(new Vector3(0, Math.sin(LAT), Math.cos(LAT))) > 0.999);
    assert.equal(Math.sign(forward.x), d);
    assert.ok(
      object.position.length() > R && object.position.length() < R + 0.2,
    );
  }
});
