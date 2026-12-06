/** Virtual-joystick session used by the Harbor arena. Kept tiny so multi-touch
 *  sequences can be unit-tested without the three.js engine. */

export const JOY_RADIUS = 46;

export function isJoyZone(x: number, y: number, w: number, h: number): boolean {
  return x < w * 0.5 && y > h * 0.45;
}

export function clampKnob(dx: number, dy: number, radius = JOY_RADIUS): { x: number; y: number } {
  const len = Math.hypot(dx, dy);
  if (len > radius) return { x: (dx / len) * radius, y: (dy / len) * radius };
  return { x: dx, y: dy };
}

export function touchGone(
  touchId: number | undefined,
  touches: ArrayLike<{ identifier: number }>,
): boolean {
  if (touchId == null) return touches.length === 0;
  for (let i = 0; i < touches.length; i += 1) {
    const t = touches[i];
    if (t && t.identifier === touchId) return false;
  }
  return true;
}

export function nearestTouchId(
  x: number,
  y: number,
  touches: ArrayLike<{ identifier: number; clientX: number; clientY: number }>,
  maxDist = 32,
): number | undefined {
  let best: number | undefined;
  let bestD = maxDist;
  for (let i = 0; i < touches.length; i += 1) {
    const t = touches[i];
    if (!t) continue;
    const d = Math.hypot(t.clientX - x, t.clientY - y);
    if (d <= bestD) {
      bestD = d;
      best = t.identifier;
    }
  }
  return best;
}

export type JoyGrab = {
  x: number;
  y: number;
  pointerId: number;
  touchId?: number | undefined;
  clientX?: number | undefined;
  clientY?: number | undefined;
};

export class JoystickSession {
  base: JoyGrab | null = null;
  knob = { x: 0, y: 0 };
  radius: number;

  constructor(radius = JOY_RADIUS) {
    this.radius = radius;
  }

  get active(): boolean {
    return this.base != null;
  }

  get value(): { x: number; y: number } {
    if (!this.base) return { x: 0, y: 0 };
    return { x: this.knob.x / this.radius, y: this.knob.y / this.radius };
  }

  down(
    pointerId: number,
    x: number,
    y: number,
    bounds: { w: number; h: number },
    touchId?: number,
    client?: { x: number; y: number },
  ): { action: "grab" | "fire"; previousPointerId: number | null } {
    if (!isJoyZone(x, y, bounds.w, bounds.h)) return { action: "fire", previousPointerId: null };
    const prev = this.base?.pointerId ?? null;
    this.base = { x, y, pointerId, touchId, clientX: client?.x, clientY: client?.y };
    this.knob = { x: 0, y: 0 };
    return {
      action: "grab",
      previousPointerId: prev != null && prev !== pointerId ? prev : null,
    };
  }

  move(pointerId: number, x: number, y: number): boolean {
    const b = this.base;
    if (!b || b.pointerId !== pointerId) return false;
    this.knob = clampKnob(x - b.x, y - b.y, this.radius);
    return true;
  }

  up(pointerId: number): boolean {
    if (this.base?.pointerId !== pointerId) return false;
    this.reset();
    return true;
  }

  lostCapture(pointerId: number): boolean {
    return this.up(pointerId);
  }

  touchesChanged(
    touches: ArrayLike<{ identifier: number; clientX?: number; clientY?: number }>,
  ): boolean {
    if (!this.base) return false;
    if (this.base.touchId == null && this.base.clientX != null && this.base.clientY != null) {
      const id = nearestTouchId(
        this.base.clientX,
        this.base.clientY,
        touches as ArrayLike<{
          identifier: number;
          clientX: number;
          clientY: number;
        }>,
      );
      if (id != null) this.base.touchId = id;
      else {
        this.reset();
        return true;
      }
    }
    if (!touchGone(this.base.touchId, touches)) return false;
    this.reset();
    return true;
  }

  reset(): void {
    this.base = null;
    this.knob = { x: 0, y: 0 };
  }
}
