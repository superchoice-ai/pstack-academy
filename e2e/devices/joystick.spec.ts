import type { Page } from "@playwright/test";
import {
  arenaState,
  dropped,
  expect,
  held,
  joyPid,
  layout,
  released,
  startArena,
  test,
} from "./fixtures";

/**
 * Regression cases for the iPad "joystick stuck in one of 8 directions" bug.
 * Touch devices only. Finger down/move/up/cancel are `real` on Chromium (CDP) and `emulated`
 * elsewhere. Dropped pointerup, touchend-only, lost capture and stale pointers are emulated
 * everywhere because no browser lets a test withhold those events.
 */
test.describe("joystick regressions", () => {
  test.skip(({ isTouch }) => !isTouch, "touch devices only");

  const isHeld = (page: Page) => async () => held(await arenaState(page));
  const isReleased = (page: Page) => async () => released(await arenaState(page));
  const pulses = (page: Page) =>
    page.evaluate(() => (window as unknown as { __pulses?: number }).__pulses ?? 0);

  test.beforeEach(async ({ page }) => {
    await startArena(page);
    await page.evaluate(() => {
      const w = window as unknown as {
        __pulses: number;
        __nbArena: { emit: (e: { type: string }) => void };
      };
      w.__pulses = 0;
      const emit = w.__nbArena.emit.bind(w.__nbArena);
      w.__nbArena.emit = (e) => {
        if (e.type === "pulse") w.__pulses += 1;
        emit(e);
      };
    });
  });

  test("single finger: down, drag, up", async ({ page, fingers }) => {
    const { joy, reach } = await layout(page);
    await fingers.start(joy(1));
    await fingers.move(joy(1, reach.dx, reach.dy));
    await expect.poll(isHeld(page)).toBe(true);
    await fingers.end(1);
    await expect.poll(isReleased(page)).toBe(true);
  });

  test("two fingers: stick down, fire down, stick up, fire up", async ({ page, fingers }) => {
    const { joy, fire, reach } = await layout(page);
    await fingers.start(joy(1));
    await fingers.move(joy(1, reach.dx, reach.dy));
    await expect.poll(isHeld(page)).toBe(true);
    await fingers.start(fire(2));
    await expect.poll(() => pulses(page)).toBe(1);
    await expect.poll(isHeld(page), "fire finger must not steal or end the stick").toBe(true);
    await fingers.end(1);
    await expect.poll(isReleased(page), "stick lifted while fire is still down").toBe(true);
    await fingers.end(2);
    await expect.poll(isReleased(page)).toBe(true);
  });

  test("two fingers: fire released first, stick keeps working", async ({ page, fingers }) => {
    const { joy, fire, reach } = await layout(page);
    await fingers.start(joy(1));
    await fingers.move(joy(1, reach.dx, reach.dy));
    await fingers.start(fire(2));
    await fingers.end(2);
    await expect.poll(isHeld(page), "stick survives the fire finger lifting").toBe(true);
    await fingers.move(joy(1, -reach.dx, reach.dy));
    await expect.poll(async () => (await arenaState(page)).joy?.x ?? 0).toBeLessThan(-0.3);
    await fingers.end(1);
    await expect.poll(isReleased(page)).toBe(true);
  });

  test("touchcancel mid-drag releases", async ({ page, fingers }) => {
    const { joy, reach } = await layout(page);
    await fingers.start(joy(1));
    await fingers.move(joy(1, reach.dx, reach.dy));
    await expect.poll(isHeld(page)).toBe(true);
    await fingers.cancel();
    await expect.poll(isReleased(page)).toBe(true);
  });

  test("dropped pointerup, touchend only (stick finger gone, fire finger remains)", async ({
    page,
    fingers,
  }) => {
    const { joy, fire, reach } = await layout(page);
    await fingers.start(joy(1));
    await fingers.move(joy(1, reach.dx, reach.dy));
    await fingers.start(fire(2));
    await expect.poll(isHeld(page)).toBe(true);
    await dropped(page).touchEndOnly(joy(1, reach.dx, reach.dy), [fire(2)]);
    await expect.poll(isReleased(page)).toBe(true);
  });

  test("lostpointercapture without pointerup releases", async ({ page, fingers }) => {
    const { joy, reach } = await layout(page);
    await fingers.start(joy(1));
    await fingers.move(joy(1, reach.dx, reach.dy));
    await expect.poll(isHeld(page)).toBe(true);
    await dropped(page).lostCapture(await joyPid(page));
    await expect.poll(isReleased(page)).toBe(true);
  });

  test("stale stick: a new finger re-grabs it and then releases", async ({ page, fingers }) => {
    const { joy, reach } = await layout(page);
    const stale = joy(0);
    // a pointer whose up/cancel never arrived
    await dropped(page).pointerOnly("pointerdown", 4242, stale);
    await dropped(page).pointerOnly("pointermove", 4242, joy(0, reach.dx, reach.dy));
    await expect.poll(isHeld(page)).toBe(true);
    const before = (await arenaState(page)).joy;
    await fingers.start(joy(3, 30, -10));
    await fingers.move(joy(3, 30 - reach.dx, -10 + reach.dy));
    await expect
      .poll(async () => (await arenaState(page)).joy?.x ?? 0, "new finger took over")
      .toBeLessThan((before?.x ?? 0) - 0.3);
    await fingers.end(3);
    await expect.poll(isReleased(page)).toBe(true);
  });
});
