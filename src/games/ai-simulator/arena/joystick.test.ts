import { describe, expect, it } from "vitest";
import { JoystickSession, isJoyZone, touchGone } from "./joystick.ts";

const ZONE = { w: 1024, h: 768 };
const JOY = { x: 200, y: 600 };
const MOVED = { x: 240, y: 572 };
const FIRE = { x: 960, y: 700 };

describe("isJoyZone", () => {
  it("is the lower-left half of the overlay", () => {
    expect(isJoyZone(JOY.x, JOY.y, ZONE.w, ZONE.h)).toBe(true);
    expect(isJoyZone(FIRE.x, FIRE.y, ZONE.w, ZONE.h)).toBe(false);
    expect(isJoyZone(200, 100, ZONE.w, ZONE.h)).toBe(false);
  });
});

describe("JoystickSession multi-touch", () => {
  it("joy down, fire down, joy up, fire up: releases on the joystick pointer only", () => {
    const j = new JoystickSession();
    expect(j.down(3, JOY.x, JOY.y, ZONE, 0).action).toBe("grab");
    expect(j.move(3, MOVED.x, MOVED.y)).toBe(true);
    expect(j.value.x).toBeGreaterThan(0.5);
    expect(j.down(4, FIRE.x, FIRE.y, ZONE, 1).action).toBe("fire");
    expect(j.active).toBe(true);
    expect(j.up(4)).toBe(false); // fire up must not end the stick
    expect(j.active).toBe(true);
    expect(j.up(3)).toBe(true);
    expect(j.active).toBe(false);
    expect(j.value).toEqual({ x: 0, y: 0 });
    expect(j.up(4)).toBe(false);
  });

  it("resets on a cancel mid-drag", () => {
    const j = new JoystickSession();
    j.down(5, JOY.x, JOY.y, ZONE, 0);
    j.move(5, MOVED.x, MOVED.y);
    expect(j.up(5)).toBe(true);
    expect(j.value).toEqual({ x: 0, y: 0 });
  });

  it("resets on lost capture without a pointerup", () => {
    const j = new JoystickSession();
    j.down(9, JOY.x, JOY.y, ZONE, 0);
    j.move(9, MOVED.x, MOVED.y);
    expect(j.lostCapture(9)).toBe(true);
    expect(j.active).toBe(false);
    expect(j.value).toEqual({ x: 0, y: 0 });
    expect(j.lostCapture(9)).toBe(false);
  });

  it("releases when touchend reports the joystick finger is gone, even if fire remains", () => {
    const j = new JoystickSession();
    j.down(8, JOY.x, JOY.y, ZONE, 0);
    j.move(8, MOVED.x, MOVED.y);
    expect(touchGone(0, [{ identifier: 1 }])).toBe(true);
    expect(j.touchesChanged([{ identifier: 1 }])).toBe(true);
    expect(j.active).toBe(false);
    expect(j.value).toEqual({ x: 0, y: 0 });
  });

  it("lets a new finger re-grab even if a stale pointer is still marked active", () => {
    const j = new JoystickSession();
    j.down(42, JOY.x, JOY.y, ZONE, 0);
    j.move(42, MOVED.x, MOVED.y);
    const stale = j.value;
    const next = j.down(10, JOY.x + 30, JOY.y - 10, ZONE, 2);
    expect(next.action).toBe("grab");
    expect(next.previousPointerId).toBe(42);
    expect(j.base?.pointerId).toBe(10);
    expect(j.knob).toEqual({ x: 0, y: 0 });
    expect(j.move(42, MOVED.x, MOVED.y)).toBe(false);
    expect(j.move(10, JOY.x + 65, JOY.y - 30)).toBe(true);
    expect(Math.abs(j.value.x)).toBeGreaterThan(0);
    expect(j.value).not.toEqual(stale);
    expect(j.up(10)).toBe(true);
    expect(j.active).toBe(false);
  });
});

it("late-binds a missing touchId and still releases when that finger is gone", () => {
  const j = new JoystickSession();
  j.down(8, JOY.x, JOY.y, ZONE, undefined, { x: 120, y: 640 });
  j.move(8, MOVED.x, MOVED.y);
  expect(j.base?.touchId).toBeUndefined();
  expect(
    j.touchesChanged([
      { identifier: 0, clientX: 120, clientY: 640 },
      { identifier: 1, clientX: FIRE.x, clientY: FIRE.y },
    ]),
  ).toBe(false);
  expect(j.base?.touchId).toBe(0);
  expect(j.active).toBe(true);
  expect(j.touchesChanged([{ identifier: 1, clientX: FIRE.x, clientY: FIRE.y }])).toBe(true);
  expect(j.active).toBe(false);
  expect(j.value).toEqual({ x: 0, y: 0 });
});

it("releases when touchId was never known but no remaining touch is near the grab", () => {
  const j = new JoystickSession();
  j.down(8, JOY.x, JOY.y, ZONE, undefined, { x: 120, y: 640 });
  j.move(8, MOVED.x, MOVED.y);
  expect(j.touchesChanged([{ identifier: 1, clientX: FIRE.x, clientY: FIRE.y }])).toBe(true);
  expect(j.active).toBe(false);
});
