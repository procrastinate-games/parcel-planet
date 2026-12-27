import { chromium } from "playwright-core";
import { preview } from "vite";
import { mkdirSync } from "node:fs";
import assert from "node:assert/strict";
const server = await preview({
  preview: { host: "127.0.0.1", port: 4198, strictPort: true },
});
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
mkdirSync("test-results", { recursive: true });
try {
  for (const [width, height] of [
    [1200, 750],
    [360, 640],
    [640, 360],
  ]) {
    const touch = width < 700;
    const page = await browser.newPage({
      viewport: { width, height },
      locale: "ru-RU",
      hasTouch: touch,
      isMobile: touch,
    });
    const failures = [];
    page.on("pageerror", (e) => failures.push(e.message));
    const snap = async (name) =>
      page.screenshot({ path: "test-results/" + width + "-" + name + ".png" });
    const click = (sel) => (touch ? page.tap(sel) : page.click(sel));
    const state = () =>
      page.evaluate(() => JSON.parse(window.render_game_to_text()));
    await page.goto("http://127.0.0.1:4198/");
    await page.waitForFunction(() => window.render_game_to_text != null, null, {
      timeout: 5000,
    });
    assert.equal((await state()).locale, "en");
    await snap("menu");
    await click("#lang");
    await snap("globe");
    await click("#ru");
    await page.reload();
    await page.waitForSelector("#start");
    assert.equal((await state()).locale, "ru");
    await snap("ru");
    assert.ok(
      await page.evaluate(
        () =>
          document.querySelector("h1").getBoundingClientRect().right <
            document.querySelector("#audio").getBoundingClientRect().left ||
          document.querySelector("h1").getBoundingClientRect().top >
            document.querySelector("#audio").getBoundingClientRect().bottom,
      ),
    );
    await click("#start");
    await snap("drive");
    const session = await page.context().newCDPSession(page);
    async function drive() {
      const s = await state(),
        right = s.distance > 0;
      const key = right ? "ArrowRight" : "ArrowLeft";
      const b = await page.locator(right ? "#right" : "#left").boundingBox();
      if (touch)
        await session.send("Input.dispatchTouchEvent", {
          type: "touchStart",
          touchPoints: [{ x: b.x + b.width / 2, y: b.y + b.height / 2 }],
        });
      else await page.keyboard.down(key);
      await page.waitForFunction(
        () =>
          Math.abs(JSON.parse(window.render_game_to_text()).distance) < 0.245,
        null,
        { timeout: 8500, polling: 25 },
      );
      if (touch)
        await session.send("Input.dispatchTouchEvent", {
          type: "touchEnd",
          touchPoints: [],
        });
      else await page.keyboard.up(key);
      await page.waitForFunction(
        (prev) => JSON.parse(window.render_game_to_text()).cargo !== prev,
        s.cargo,
        { timeout: 2000 },
      );
    }
    await drive();
    await snap("cargo");
    if (touch) await click("#pause");
    else await page.keyboard.press("Escape");
    let paused = await state();
    assert.equal(paused.phase, "paused");
    await snap("pause");
    await click("#lang");
    await click("#en");
    assert.deepEqual(await state(), { ...paused, locale: "en" });
    await click("#resume");
    await drive();
    assert.equal((await state()).count, 1);
    await snap("point");
    for (let i = 0; i < 10; i++) await drive();
    assert.equal((await state()).count, 6);
    await snap("goal");
    await page.evaluate(() => window.advanceTime(120000));
    assert.equal((await state()).phase, "end");
    await snap("end");
    const score = (await state()).score;
    await click("#start");
    assert.equal((await state()).score, 0);
    await page.reload();
    await page.waitForSelector("#start");
    assert.equal((await state()).best, score);
    assert.deepEqual(failures, []);
    console.log(width, score, "pass");
    await page.close();
  }
  const unavailable = await browser.newPage({
    viewport: { width: 640, height: 360 },
  });
  await unavailable.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw Error("Storage disabled");
      },
    }),
  );
  await unavailable.goto("http://127.0.0.1:4198/");
  await unavailable.waitForSelector("#start");
  await unavailable.focus("#lang");
  await unavailable.keyboard.press("Enter");
  await unavailable.focus("#ru");
  await unavailable.keyboard.press("Space");
  await unavailable.click("#start");
  await unavailable.keyboard.press("KeyP");
  await unavailable.click("#restart");
  await unavailable.click("#audio");
  const current = () =>
    unavailable.evaluate(() => JSON.parse(window.render_game_to_text()));
  assert.equal((await current()).locale, "ru");
  assert.equal((await current()).phase, "play");
  assert.equal((await current()).muted, true);
  await unavailable.evaluate(() => window.advanceTime(120000));
  assert.equal((await current()).score, 0);
  await unavailable.screenshot({ path: "test-results/640-timeout.png" });
  await unavailable.close();
  console.log(
    "storage blocked, keyboard locale, mute, pause restart, idle loss pass",
  );
} finally {
  await browser.close();
  await server.close();
}
