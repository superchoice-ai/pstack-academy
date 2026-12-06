import type { CDPSession, Page } from "@playwright/test";

/** A finger. `id` is a touch identifier, unique per finger while it is down. */
export type Pt = { id: number; x: number; y: number };

/**
 * How a finger reaches the page.
 *  real     - Chromium CDP Input.dispatchTouchEvent: the browser builds the pointer/touch events.
 *  emulated - synthetic PointerEvent + TouchEvent dispatched in the page (WebKit and Gecko have
 *             no multi-touch API in Playwright). Touch pointers are implicitly captured, so
 *             move/up go to the pointerdown target, as in a real browser.
 */
export type Fingers = {
  kind: "real" | "emulated";
  start(p: Pt): Promise<void>;
  move(p: Pt): Promise<void>;
  end(id: number): Promise<void>;
  cancel(): Promise<void>;
  /** Lift everything that is still down so the next case starts clean. */
  reset(): Promise<void>;
};

/** In-page helper. Installed once per page; all events are untrusted (isTrusted=false). */
const INSTALL = () => {
  type Rec = { id: number; x: number; y: number; target: Element; pid: number };
  const w = window as unknown as { __tp?: unknown };
  if (w.__tp) return;
  const active = new Map<number, Rec>();
  type Finger = { id: number; x: number; y: number; target: Element };
  // WebKit throws "Illegal constructor" for `new Touch`/`new TouchEvent` (iOS Safari does too),
  // so fall back to a plain Event carrying the same touches/changedTouches lists.
  const mkTouch = (r: Finger) => {
    const init = {
      identifier: r.id,
      target: r.target,
      clientX: r.x,
      clientY: r.y,
      pageX: r.x,
      pageY: r.y,
      screenX: r.x,
      screenY: r.y,
      radiusX: 10,
      radiusY: 10,
      force: 1,
    };
    try {
      return new Touch(init);
    } catch {
      return init;
    }
  };
  const touchEvent = (type: string, target: Element, touches: Finger[], changed: Finger[]) => {
    const t = touches.map(mkTouch);
    const c = changed.map(mkTouch);
    let ev: Event;
    try {
      ev = new TouchEvent(type, {
        bubbles: true,
        cancelable: true,
        composed: true,
        touches: t as Touch[],
        targetTouches: t as Touch[],
        changedTouches: c as Touch[],
      });
    } catch {
      ev = new Event(type, { bubbles: true, cancelable: true, composed: true });
      Object.defineProperties(ev, {
        touches: { value: t },
        targetTouches: { value: t },
        changedTouches: { value: c },
      });
    }
    target.dispatchEvent(ev);
  };
  const pointer = (
    type: string,
    pid: number,
    x: number,
    y: number,
    target: Element,
    primary: boolean,
  ) =>
    target.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        cancelable: true,
        composed: true,
        pointerId: pid,
        pointerType: "touch",
        isPrimary: primary,
        clientX: x,
        clientY: y,
        width: 20,
        height: 20,
        pressure: type === "pointerup" || type === "pointercancel" ? 0 : 0.5,
        buttons: type === "pointerup" || type === "pointercancel" ? 0 : 1,
      }),
    );
  const all = () => [...active.values()];
  let nextPid = 500;
  w.__tp = {
    start(id: number, x: number, y: number) {
      const target = document.elementFromPoint(x, y) ?? document.body;
      const rec = { id, x, y, target, pid: nextPid++ };
      const primary = active.size === 0;
      active.set(id, rec);
      pointer("pointerdown", rec.pid, x, y, target, primary);
      touchEvent("touchstart", target, all(), [rec]);
    },
    move(id: number, x: number, y: number) {
      const rec = active.get(id);
      if (!rec) return;
      rec.x = x;
      rec.y = y;
      pointer("pointermove", rec.pid, x, y, rec.target, false);
      touchEvent("touchmove", rec.target, all(), [rec]);
    },
    end(id: number) {
      const rec = active.get(id);
      if (!rec) return;
      pointer("pointerup", rec.pid, rec.x, rec.y, rec.target, false);
      active.delete(id);
      touchEvent("touchend", rec.target, all(), [rec]);
    },
    cancel() {
      const recs = all();
      for (const r of recs) pointer("pointercancel", r.pid, r.x, r.y, r.target, false);
      active.clear();
      if (recs[0]) touchEvent("touchcancel", recs[0].target, [], recs);
    },
    /** Fire only a touch event: models a browser that drops pointerup. */
    touchOnly(
      type: string,
      x: number,
      y: number,
      remaining: { id: number; x: number; y: number }[],
      gone: { id: number; x: number; y: number },
    ) {
      const target = document.elementFromPoint(x, y) ?? document.body;
      const rem = remaining.map((r) => ({
        ...r,
        target: document.elementFromPoint(r.x, r.y) ?? document.body,
      }));
      touchEvent(type, target, rem, [{ ...gone, target }]);
    },
    /** Fire a pointer event for an arbitrary pointer id (stale pointers, lost capture). */
    pointerOnly(type: string, pid: number, x: number, y: number, target: string) {
      const el = document.querySelector(target) ?? document.body;
      pointer(type, pid, x, y, el, false);
    },
    lostCapture(pid: number, target: string) {
      const el = document.querySelector(target) ?? document.body;
      el.dispatchEvent(
        new PointerEvent("lostpointercapture", {
          bubbles: true,
          pointerId: pid,
          pointerType: "touch",
        }),
      );
    },
  };
};

type Tp = {
  start(id: number, x: number, y: number): void;
  move(id: number, x: number, y: number): void;
  end(id: number): void;
  cancel(): void;
};

async function install(page: Page) {
  await page.evaluate(INSTALL);
}

export function emulatedFingers(page: Page): Fingers {
  const call = async <K extends keyof Tp>(fn: K, ...args: Parameters<Tp[K]>) => {
    await install(page);
    await page.evaluate(
      ([name, a]) =>
        (window as unknown as { __tp: Record<string, (...x: unknown[]) => void> }).__tp[
          name as string
        ]!(...(a as unknown[])),
      [fn, args] as const,
    );
  };
  return {
    kind: "emulated",
    start: (p) => call("start", p.id, p.x, p.y),
    move: (p) => call("move", p.id, p.x, p.y),
    end: (id) => call("end", id),
    cancel: () => call("cancel"),
    reset: () => call("cancel"),
  };
}

export async function realFingers(page: Page): Promise<Fingers> {
  const cdp: CDPSession = await page.context().newCDPSession(page);
  const down = new Map<number, Pt>();
  const send = (type: "touchStart" | "touchMove" | "touchEnd" | "touchCancel", pts: Pt[]) =>
    cdp.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: pts.map((p) => ({
        x: p.x,
        y: p.y,
        id: p.id,
        radiusX: 10,
        radiusY: 10,
        force: 1,
      })),
    });
  return {
    kind: "real",
    async start(p) {
      down.set(p.id, p);
      await send("touchStart", [...down.values()]);
    },
    async move(p) {
      down.set(p.id, p);
      await send("touchMove", [...down.values()]);
    },
    async end(id) {
      const p = down.get(id);
      if (!p) return;
      // touchEnd lists the fingers being LIFTED (verified on Chromium), not the remaining ones.
      await send("touchEnd", [p]);
      down.delete(id);
    },
    async cancel() {
      await send("touchCancel", []);
      down.clear();
    },
    async reset() {
      if (down.size) await send("touchCancel", []);
      down.clear();
    },
  };
}

/** Events no real browser lets a test withhold. Always emulated, on every engine. */
export function dropped(page: Page) {
  const run = async (fn: string, ...args: unknown[]) => {
    await install(page);
    await page.evaluate(
      ([name, a]) =>
        (window as unknown as { __tp: Record<string, (...x: unknown[]) => void> }).__tp[
          name as string
        ]!(...(a as unknown[])),
      [fn, args] as const,
    );
  };
  return {
    touchEndOnly: (gone: Pt, remaining: Pt[]) =>
      run("touchOnly", "touchend", gone.x, gone.y, remaining, gone),
    pointerOnly: (type: string, pid: number, p: Pt, target = ".arena-touch") =>
      run("pointerOnly", type, pid, p.x, p.y, target),
    lostCapture: (pid: number, target = ".arena-touch") => run("lostCapture", pid, target),
  };
}
