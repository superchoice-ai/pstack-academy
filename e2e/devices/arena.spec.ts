import type { Page } from "@playwright/test";
import { arenaState, expect, held, layout, released, startArena, test } from "./fixtures";

/** Count `pulse` events by wrapping the engine's emit (deterministic, unlike reading the cooldown). */
async function watchPulses(page: Page) {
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
}
const pulses = (page: Page) =>
  page.evaluate(() => (window as unknown as { __pulses: number }).__pulses);

function distance(a: { x: number; z: number } | null, b: { x: number; z: number } | null) {
  return a && b ? Math.hypot(a.x - b.x, a.z - b.z) : 0;
}

test.describe("arena", () => {
  test("starts: WebGL canvas renders and the mission begins", async ({ page }) => {
    await startArena(page);
    const gl = await page.evaluate(() => {
      const c = document.querySelector<HTMLCanvasElement>("canvas.arena-canvas")!;
      return { w: c.width, h: c.height };
    });
    expect(gl.w).toBeGreaterThan(100);
    expect(gl.h).toBeGreaterThan(100);
    await expect(page.locator(".arena-obj")).toBeVisible();
  });

  test("keyboard: arrows and WASD move, Space fires", async ({ page }) => {
    await startArena(page);
    await watchPulses(page);
    const x0 = (await arenaState(page)).player;
    await page.keyboard.down("ArrowRight");
    await expect
      .poll(async () => distance(x0, (await arenaState(page)).player), { timeout: 8000 })
      .toBeGreaterThan(0.2);
    await page.keyboard.up("ArrowRight");
    const x1 = (await arenaState(page)).player;
    await page.keyboard.down("w");
    await expect
      .poll(async () => distance(x1, (await arenaState(page)).player), { timeout: 8000 })
      .toBeGreaterThan(0.2);
    await page.keyboard.up("w");
    await page.keyboard.press("Space");
    await expect.poll(() => pulses(page)).toBe(1);
  });

  test("fire button pulses", async ({ page, isTouch, fingers }) => {
    await startArena(page);
    await watchPulses(page);
    const { fire } = await layout(page);
    if (isTouch) {
      await fingers.start(fire(1));
      await fingers.end(1);
    } else await page.getByTestId("arena-pulse").click();
    await expect.poll(() => pulses(page)).toBe(1);
  });

  test("touch joystick moves the player and lets go", async ({ page, isTouch, fingers }) => {
    test.skip(!isTouch, "touch devices only");
    await startArena(page);
    const { joy, reach } = await layout(page);
    const p0 = (await arenaState(page)).player;
    await fingers.start(joy(1));
    await fingers.move(joy(1, reach.dx, reach.dy));
    await expect.poll(async () => held(await arenaState(page))).toBe(true);
    await expect
      .poll(async () => distance(p0, (await arenaState(page)).player), { timeout: 8000 })
      .toBeGreaterThan(0.2);
    await fingers.end(1);
    await expect.poll(async () => released(await arenaState(page))).toBe(true);
  });

  test("mouse drag on the joystick moves the player and lets go", async ({ page, isTouch }) => {
    test.skip(isTouch, "pointer devices only");
    await startArena(page);
    const { joy, reach } = await layout(page);
    const a = joy(0);
    const p0 = (await arenaState(page)).player;
    await page.mouse.move(a.x, a.y);
    await page.mouse.down();
    await page.mouse.move(a.x + reach.dx, a.y + reach.dy, { steps: 5 });
    await expect.poll(async () => held(await arenaState(page))).toBe(true);
    await expect
      .poll(async () => distance(p0, (await arenaState(page)).player), { timeout: 8000 })
      .toBeGreaterThan(0.2);
    await page.mouse.up();
    await expect.poll(async () => released(await arenaState(page))).toBe(true);
  });
});
