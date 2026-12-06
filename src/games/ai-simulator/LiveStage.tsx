import { useEffect, useRef, type ReactNode } from "react";
import { armAudio } from "./sfx.ts";
import { subscribeStage, type BurstKind, type Spot } from "./feel.ts";
import { stageFor, type Box, type Pt, type StageSpec } from "./stage.ts";

/**
 * A living stage around one existing picture.
 * - The picture is shown as-is (same file, no filter, no recolour). Only the
 *   camera moves it: an ease-out glide in, a slow push-in toward his face
 *   while you play, a light parallax sway and 7-frame impact shakes.
 * - A canvas on top adds depth layers (far and near neon motes moving at
 *   different speeds), water glints, neon glow, blinking lights and pop-up
 *   bursts (sparks, dust, notes, glow). Every frame the hero boxes are erased
 *   from that canvas, so effects never cover SuperChoice.
 */
export function LiveStage({
  art,
  src,
  srcSet,
  sizes,
  alt,
  width,
  height,
  className = "",
  children,
}: {
  art: string;
  src: string;
  srcSet?: string;
  sizes?: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  children?: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const cam = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    armAudio();
    const box = root.current;
    const layer = cam.current;
    const cv = canvas.current;
    if (!box || !layer || !cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    return runStage(stageFor(art), box, layer, cv, ctx);
  }, [art]);

  return (
    <div
      ref={root}
      className={`live-stage ${className}`}
      style={{ aspectRatio: `${width} / ${height}` }}
      data-stage={art}
    >
      <div ref={cam} className="live-cam">
        <img
          className="live-img"
          src={src}
          srcSet={srcSet}
          sizes={sizes}
          alt={alt}
          width={width}
          height={height}
          decoding="async"
          draggable={false}
        />
        <canvas ref={canvas} className="live-fx" aria-hidden="true" />
      </div>
      {children}
    </div>
  );
}

type Mote = { x: number; y: number; d: number; v: number; ph: number; c: string };
type Bit = {
  kind: BurstKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  c: string;
  s: number;
  glyph?: string | undefined;
};

const SPARK = ["#5ff3ff", "#ffffff", "#ffc46b", "#ff8ac4"];
const smoother = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(list: T[]): T | undefined => list[Math.floor(Math.random() * list.length)];

/** Move a point out of every hero box, sideways to the nearer edge. */
function beside(p: Pt, hero: Box[]): Pt {
  let x = p[0];
  const y = p[1];
  for (let i = 0; i < 3; i++) {
    const hit = hero.find(
      ([x0, x1, y0, y1]) => x > x0 - 0.03 && x < x1 + 0.03 && y > y0 - 0.03 && y < y1 + 0.03,
    );
    if (!hit) break;
    const [x0, x1] = hit;
    x = x - x0 < x1 - x ? x0 - 0.05 : x1 + 0.05;
  }
  return [Math.min(0.97, Math.max(0.03, x)), y];
}

function spotPoint(spec: StageSpec, spot: Spot): Pt {
  let p: Pt | undefined;
  if (spot === "holo") p = pick(spec.holo);
  else if (spot === "neon") p = pick(spec.neons)?.at;
  else if (spot === "title") p = pick(spec.title);
  else if (spot === "water") {
    const g = pick(spec.glints);
    if (g) p = [rnd(g[0], g[1]), rnd(g[2], g[3])];
  }
  if (!p) p = [Math.random() < 0.5 ? rnd(0.05, 0.2) : rnd(0.8, 0.95), rnd(0.2, 0.7)];
  return beside(p, spec.hero);
}

function runStage(
  spec: StageSpec,
  box: HTMLDivElement,
  layer: HTMLDivElement,
  cv: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
): () => void {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  let W = 0;
  let H = 0;
  const resize = () => {
    W = Math.max(1, Math.round(box.clientWidth * dpr));
    H = Math.max(1, Math.round(box.clientHeight * dpr));
    cv.width = W;
    cv.height = H;
  };
  resize();
  const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
  ro?.observe(box);

  // depth layers: far motes are small and slow, near ones big and fast
  const motes: Mote[] = reduce
    ? []
    : Array.from({ length: 26 }, () => ({
        x: Math.random(),
        y: Math.random(),
        d: rnd(0.35, 1.8),
        v: rnd(0.008, 0.02),
        ph: Math.random() * 6.28,
        c: pick(spec.motes) ?? "#ff4f9a",
      }));
  const glints = spec.glints.flatMap((g) =>
    Array.from({ length: 9 }, () => ({
      x: rnd(g[0], g[1]),
      y: rnd(g[2], g[3]),
      ph: Math.random() * 6.28,
      w: rnd(1.5, 3.2),
    })),
  );
  let bits: Bit[] = [];
  let kickFrame = -100;
  let kickStrength = 0;
  let frame = 0;
  let flashA = 0;
  let evilUntil = 0;
  const tilt = { x: 0, y: 0, tx: 0, ty: 0, at: 0 };

  const onPointer = (e: PointerEvent) => {
    tilt.tx = (e.clientX / window.innerWidth - 0.5) * 2;
    tilt.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    tilt.at = performance.now();
  };
  const onTilt = (e: DeviceOrientationEvent) => {
    if (e.gamma == null || e.beta == null) return;
    tilt.tx = Math.max(-1, Math.min(1, e.gamma / 25));
    tilt.ty = Math.max(-1, Math.min(1, (e.beta - 45) / 25));
    tilt.at = performance.now();
  };
  if (!reduce) {
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("deviceorientation", onTilt, { passive: true });
  }

  const unsubscribe = subscribeStage((event) => {
    if (event.type === "flash") {
      flashA = Math.max(flashA, (reduce ? 0.25 : 0.6) * event.strength);
      return;
    }
    if (event.type === "mood") {
      evilUntil = event.mood === "evil" ? performance.now() + event.seconds * 1000 : 0;
      return;
    }
    if (event.type === "kick") {
      if (reduce) return;
      kickFrame = frame;
      kickStrength = event.strength;
      return;
    }
    const [px, py] = spotPoint(spec, event.spot);
    addBurst(event.kind, px, py, reduce ? Math.min(3, event.count) : event.count);
  });

  function addBurst(kind: BurstKind, px: number, py: number, count: number) {
    const s = dpr * (W / dpr < 500 ? 0.8 : 1.2);
    if (kind === "glow" || kind === "emp") {
      bits.push({
        kind,
        x: px,
        y: py,
        vx: 0,
        vy: 0,
        age: 0,
        life: kind === "emp" ? 0.9 : 0.7,
        c: kind === "emp" ? "#5ff3ff" : (pick(SPARK) ?? "#fff"),
        s,
      });
      return;
    }
    const n = kind === "sparks" || kind === "nodes" ? count : Math.max(2, Math.round(count / 3));
    const evil = performance.now() < evilUntil;
    for (let i = 0; i < n; i++) {
      const a = rnd(-Math.PI, 0) + rnd(-0.4, 0.4);
      const sp =
        kind === "sparks"
          ? rnd(90, 240)
          : kind === "dust" || kind === "gas"
            ? rnd(12, 40)
            : kind === "nodes"
              ? rnd(15, 45)
              : rnd(20, 45);
      bits.push({
        kind,
        x: px,
        y: py,
        vx: Math.cos(a) * sp * s,
        vy: Math.sin(a) * sp * s - (kind === "notes" ? 30 * s : 0),
        age: 0,
        life:
          kind === "sparks"
            ? rnd(0.45, 0.85)
            : kind === "dust" || kind === "gas"
              ? rnd(0.9, 1.6)
              : kind === "nodes"
                ? rnd(1.0, 1.5)
                : rnd(1.2, 1.8),
        c:
          kind === "dust"
            ? "rgba(214,190,236,"
            : kind === "gas"
              ? "rgba(120,190,255,"
              : kind === "nodes"
                ? evil
                  ? "#ff3b6b"
                  : "#5ff3ff"
                : (pick(SPARK) ?? "#fff"),
        s,
        glyph: kind === "notes" ? (pick(["♪", "♫", "♬"]) ?? "♪") : undefined,
      });
    }
  }

  const t0 = performance.now();
  let last = t0;
  let raf = 0;

  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    frame += 1;
    const t = (now - t0) / 1000;

    // ---- camera
    if (!reduce) {
      // idle sway keeps the depth alive without a mouse or gyro
      if (now - tilt.at > 2500) {
        tilt.tx = Math.sin(t * 0.55) * 0.55;
        tilt.ty = Math.sin(t * 0.37 + 1) * 0.35;
      }
      tilt.x += (tilt.tx - tilt.x) * Math.min(1, dt * 3);
      tilt.y += (tilt.ty - tilt.y) * Math.min(1, dt * 3);
      const g = smoother(Math.min(1, t / 1.3));
      const creep = 0.5 - 0.5 * Math.cos((2 * Math.PI * t) / 36);
      const s = 1.045 + (1 - g) * 0.08 + creep * 0.06 * g;
      const [fx, fy] = spec.focus;
      // stay inside the picture: never show its edge
      const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
      const tx = clamp((1 - g) * 0.05 - tilt.x * 0.012, -(s - 1) * (1 - fx), (s - 1) * fx);
      const ty = clamp((1 - g) * -0.015 - tilt.y * 0.01, -(s - 1) * (1 - fy), (s - 1) * fy);
      const k = frame - kickFrame;
      let sx = 0;
      let sy = 0;
      let rot = 0;
      if (k >= 0 && k < 7) {
        const amp = (1 - k / 7) * kickStrength;
        const sign = k % 2 ? -1 : 1;
        sx = 6 * amp * sign;
        sy = 3 * amp * -sign;
        rot = 0.35 * amp * sign;
      }
      layer.style.transformOrigin = `${fx * 100}% ${fy * 100}%`;
      layer.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(${tx * 100}%, ${ty * 100}%) scale(${s.toFixed(4)}) rotate(${rot.toFixed(3)}deg)`;
    }

    // ---- effects
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    const par = (d: number) => [(d - 1) * tilt.x * 14 * dpr, (d - 1) * tilt.y * 8 * dpr] as const;

    for (const n of spec.neons) {
      const flick = Math.sin(t * 13 + n.at[0] * 40) > 0.97 ? 0.25 : 1;
      const a = (0.2 + 0.08 * Math.sin(t * 2.2 + n.at[1] * 9)) * flick;
      const r = n.r * W;
      const grd = ctx.createRadialGradient(
        n.at[0] * W,
        n.at[1] * H,
        0,
        n.at[0] * W,
        n.at[1] * H,
        r,
      );
      grd.addColorStop(0, hexA(n.color, a));
      grd.addColorStop(1, hexA(n.color, 0));
      ctx.fillStyle = grd;
      ctx.fillRect(n.at[0] * W - r, n.at[1] * H - r, r * 2, r * 2);
    }

    for (const g of glints) {
      const a = Math.pow(Math.max(0, Math.sin(t * 2.4 + g.ph)), 10);
      if (a < 0.02) continue;
      const x = g.x * W;
      const y = g.y * H;
      const l = g.w * 3 * dpr * a;
      ctx.strokeStyle = `rgba(255,236,210,${a.toFixed(3)})`;
      ctx.lineWidth = dpr;
      ctx.beginPath();
      ctx.moveTo(x - l, y);
      ctx.lineTo(x + l, y);
      ctx.moveTo(x, y - l * 0.6);
      ctx.lineTo(x, y + l * 0.6);
      ctx.stroke();
    }

    spec.blinks.forEach(([bx, by], i) => {
      const on = Math.sin(t * 3.1 + i * 1.7) > 0.4;
      if (!on) return;
      ctx.fillStyle = i % 2 ? "rgba(255,255,255,0.9)" : "rgba(255,70,80,0.95)";
      ctx.beginPath();
      ctx.arc(bx * W, by * H, 1.8 * dpr, 0, 6.29);
      ctx.fill();
      ctx.fillStyle = i % 2 ? "rgba(255,255,255,0.18)" : "rgba(255,70,80,0.2)";
      ctx.beginPath();
      ctx.arc(bx * W, by * H, 6 * dpr, 0, 6.29);
      ctx.fill();
    });

    // floating HUD holograms beside him: cyan = good AI, red/magenta = evil AI
    const evil = now < evilUntil;
    const blinkOn = !evil || Math.sin(t * 25) > -0.2;
    spec.holo.slice(0, 3).forEach(([hx, hy], i) => {
      if (!blinkOn) return;
      const [ox, oy] = par(1.35);
      const w = 0.1 * W;
      const h = 0.062 * W;
      const x = hx * W - w / 2 + ox;
      const y = hy * H - h / 2 + oy + Math.sin(t * 1.4 + i * 2) * 3 * dpr;
      const col = evil ? (i % 2 ? "#ff3bd0" : "#ff3b6b") : "#5ff3ff";
      ctx.fillStyle = hexA(col, 0.1);
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = hexA(col, 0.85);
      ctx.lineWidth = dpr;
      ctx.strokeRect(x, y, w, h);
      ctx.fillStyle = hexA(col, 0.8);
      ctx.fillRect(x + 3 * dpr, y + 3 * dpr, w * 0.4, 2 * dpr);
      if (evil) {
        ctx.font = `bold ${Math.round(h * 0.55)}px sans-serif`;
        ctx.fillText("!", x + w * 0.45, y + h * 0.78);
      } else {
        for (let k = 0; k < 3; k++) {
          const bw = (0.35 + 0.5 * (0.5 + 0.5 * Math.sin(t * (1.5 + k) + i + k))) * (w - 8 * dpr);
          ctx.fillStyle = hexA(col, 0.5);
          ctx.fillRect(x + 4 * dpr, y + h * (0.38 + k * 0.2), bw, 1.6 * dpr);
        }
      }
    });

    for (const m of motes) {
      m.y -= m.v * m.d * dt;
      m.x += Math.sin(t * 0.8 + m.ph) * 0.004 * dt;
      if (m.y < -0.04) {
        m.y = 1.04;
        m.x = Math.random();
      }
      const [ox, oy] = par(m.d);
      const x = m.x * W + ox;
      const y = m.y * H + oy;
      const tw = 0.55 + 0.45 * Math.sin(t * 3 + m.ph);
      const r = (0.6 + m.d * 1.1) * dpr;
      ctx.fillStyle = hexA(m.c, 0.12 * tw);
      ctx.beginPath();
      ctx.arc(x, y, r * 3.2, 0, 6.29);
      ctx.fill();
      ctx.fillStyle = hexA(m.c, 0.75 * tw);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 6.29);
      ctx.fill();
    }

    bits = bits.filter((b) => (b.age += dt) < b.life);
    for (const b of bits) {
      const u = b.age / b.life;
      const x = b.x * W + b.vx * b.age;
      const y = b.y * H + b.vy * b.age + (b.kind === "sparks" ? 260 * b.s * b.age * b.age : 0);
      if (b.kind === "sparks") {
        const vy = b.vy + 520 * b.s * b.age;
        ctx.strokeStyle = hexA(b.c, 1 - u);
        ctx.lineWidth = 1.6 * b.s;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - b.vx * 0.035, y - vy * 0.035);
        ctx.stroke();
      } else if (b.kind === "emp") {
        for (const lag of [0, 0.18]) {
          const v = Math.max(0, u - lag);
          const r = (0.03 + v * 0.3) * W;
          ctx.strokeStyle = hexA(b.c, 0.85 * (1 - v));
          ctx.lineWidth = 4 * b.s * (1 - v) + 0.5;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, 6.29);
          ctx.stroke();
        }
      } else if (b.kind === "nodes") {
        ctx.fillStyle = hexA(b.c, 1 - u);
        ctx.beginPath();
        ctx.arc(x, y, 2.2 * b.s, 0, 6.29);
        ctx.fill();
        ctx.strokeStyle = hexA(b.c, 0.5 * (1 - u));
        ctx.lineWidth = b.s;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(b.x * W, b.y * H);
        ctx.stroke();
      } else if (b.kind === "glow") {
        const r = (0.04 + u * 0.16) * W;
        ctx.strokeStyle = hexA(b.c, 0.9 * (1 - u));
        ctx.lineWidth = 3 * b.s * (1 - u) + 0.5;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 6.29);
        ctx.stroke();
        const grd = ctx.createRadialGradient(x, y, 0, x, y, r);
        grd.addColorStop(0, hexA(b.c, 0.45 * (1 - u)));
        grd.addColorStop(1, hexA(b.c, 0));
        ctx.fillStyle = grd;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      } else if (b.kind === "notes") {
        ctx.fillStyle = hexA(b.c, 1 - u);
        ctx.font = `${Math.round(18 * b.s)}px sans-serif`;
        ctx.fillText(b.glyph ?? "♪", x + Math.sin(b.age * 7) * 6 * b.s, y);
      } else {
        ctx.globalCompositeOperation = "source-over";
        ctx.fillStyle = `${b.c}${(0.38 * (1 - u)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, (4 + u * (b.kind === "gas" ? 40 : 22)) * b.s, 0, 6.29);
        ctx.fill();
        ctx.globalCompositeOperation = "lighter";
      }
    }

    // white impact flash, fading over ~8 frames
    if (flashA > 0.01) {
      ctx.globalCompositeOperation = "source-over";
      // brightest at the frame edges, fading to nothing near him
      const [fx, fy] = spec.focus;
      const fl = ctx.createRadialGradient(fx * W, fy * H, 0.22 * W, fx * W, fy * H, 0.85 * W);
      fl.addColorStop(0, "rgba(255,255,255,0)");
      fl.addColorStop(1, `rgba(255,255,255,${flashA.toFixed(3)})`);
      ctx.fillStyle = fl;
      ctx.fillRect(0, 0, W, H);
      flashA *= 0.7;
    }

    // keep SuperChoice clean: wipe every effect pixel inside his boxes
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "#000";
    for (const [x0, x1, y0, y1] of spec.hero) {
      ctx.fillRect((x0 - 0.01) * W, (y0 - 0.01) * H, (x1 - x0 + 0.02) * W, (y1 - y0 + 0.02) * H);
    }
    ctx.globalCompositeOperation = "source-over";
  };
  raf = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(raf);
    unsubscribe();
    ro?.disconnect();
    window.removeEventListener("pointermove", onPointer);
    window.removeEventListener("deviceorientation", onTilt);
  };
}

function hexA(hex: string, a: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
}
