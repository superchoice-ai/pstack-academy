import { useEffect, useRef, useState } from "react";
import type { Lang } from "../lang.ts";
import { text } from "../text.ts";
import { haptic } from "../feel.ts";
import { play, unlockAudio } from "../sfx.ts";
import { SoundButton } from "../Hud.tsx";
import { HarborArena as Engine, config, type ArenaEvent, type Phase } from "./engine.ts";

type Pop = { id: number; x: number; y: number; label: string };

/** Lazy-loaded with three.js, only on /games?screen=arena. */
export default function HarborArena({ lang, onBack }: { lang: Lang; onBack: () => void }) {
  const copy = text(lang);
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<Engine | null>(null);
  const [phase, setPhase] = useState<Phase>("brief");
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(1);
  const [hacked, setHacked] = useState(0);
  const [shield, setShield] = useState(config.shield);
  const [progress, setProgress] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [result, setResult] = useState<{ score: number; seconds: number; hits: number } | null>(
    null,
  );
  const [pops, setPops] = useState<Pop[]>([]);
  const [hitFx, setHitFx] = useState(0);
  const [knob, setKnob] = useState<{ x: number; y: number } | null>(null);
  const joyBase = useRef<{ x: number; y: number; id: number } | null>(null);
  const popId = useRef(0);

  useEffect(() => {
    const cv = canvas.current;
    if (!cv) return;
    const onEvent = (e: ArenaEvent) => {
      const eng = engine.current;
      switch (e.type) {
        case "pulse":
          play("zap");
          haptic("tap");
          break;
        case "hack": {
          play(e.combo >= 3 ? "success" : "impact");
          play("spark");
          haptic("impact");
          setCombo(e.combo);
          setHacked((n) => n + 1);
          const id = ++popId.current;
          setPops((p) => [
            ...p.slice(-5),
            {
              id,
              x: (e.x + 1) * 50,
              y: (1 - e.y) * 50,
              label: `+${e.points}${e.combo > 1 ? ` x${e.combo}` : ""}`,
            },
          ]);
          window.setTimeout(() => setPops((p) => p.filter((q) => q.id !== id)), 900);
          break;
        }
        case "hit":
          play("alarm");
          play("impact");
          haptic("fail");
          setShield(e.shield);
          setCombo(1);
          setHitFx((n) => n + 1);
          break;
        case "spawn":
          play("rotor");
          break;
        case "upload":
          play("tick");
          setProgress(e.progress);
          break;
        case "phase":
          setPhase(e.phase);
          if (e.phase === "upload") {
            play("alarm");
            haptic("impact");
          }
          break;
        case "win":
          play("boom");
          window.setTimeout(() => play("record"), 450);
          haptic("success");
          setResult(e);
          break;
      }
      if (eng) setScore(eng.score);
    };
    const eng = new Engine(cv, onEvent, "/art/hero/superchoice-cut.webp");
    engine.current = eng;
    eng.run();
    const timer = window.setInterval(() => {
      if (eng.phase === "hack" || eng.phase === "upload") setSeconds((s) => s + 1);
    }, 1000);
    return () => {
      window.clearInterval(timer);
      eng.dispose();
      engine.current = null;
    };
  }, []);

  function begin() {
    unlockAudio();
    play("whoosh");
    haptic("tap");
    engine.current?.start();
  }

  function restart() {
    window.location.reload();
  }

  // touch joystick: left half drags, a tap elsewhere fires the pulse
  function onDown(e: React.PointerEvent<HTMLDivElement>) {
    if (phase !== "hack" && phase !== "upload") return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    if (x < r.width * 0.5 && y > r.height * 0.45 && !joyBase.current) {
      joyBase.current = { x, y, id: e.pointerId };
      setKnob({ x: 0, y: 0 });
      e.currentTarget.setPointerCapture(e.pointerId);
    } else engine.current?.firePulse();
  }
  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    const b = joyBase.current;
    if (!b || b.id !== e.pointerId) return;
    const r = e.currentTarget.getBoundingClientRect();
    let dx = e.clientX - r.left - b.x;
    let dy = e.clientY - r.top - b.y;
    const len = Math.hypot(dx, dy);
    if (len > 46) {
      dx = (dx / len) * 46;
      dy = (dy / len) * 46;
    }
    setKnob({ x: dx, y: dy });
    if (engine.current) engine.current.joy = { x: dx / 46, y: dy / 46 };
  }
  function onUp(e: React.PointerEvent<HTMLDivElement>) {
    if (joyBase.current?.id !== e.pointerId) return;
    joyBase.current = null;
    setKnob(null);
    if (engine.current) engine.current.joy = { x: 0, y: 0 };
  }

  const clock = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  const stars = result ? (result.hits <= 1 ? 3 : result.hits <= 3 ? 2 : 1) : 0;
  const objective =
    phase === "upload"
      ? copy.objUpload
      : `${copy.objHack} ${Math.min(hacked, config.dronesToHack)}/${config.dronesToHack}`;

  return (
    <main className="arena" data-screen="arena" data-phase={phase}>
      <canvas ref={canvas} className="arena-canvas" />
      <div
        className="arena-touch"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        {knob && joyBase.current ? (
          <span className="arena-joy" style={{ left: joyBase.current.x, top: joyBase.current.y }}>
            <i style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }} />
          </span>
        ) : null}
      </div>
      <div className="arena-hud">
        <button type="button" className="hud-back" onClick={onBack}>
          {copy.backLevels}
        </button>
        <span className="hud-xp">{clock}</span>
        <span className="hud-xp" data-testid="arena-score">
          {score}
        </span>
        <span className="hud-xp arena-shield">{"◆".repeat(shield)}</span>
        <SoundButton lang={lang} />
      </div>
      {phase === "hack" || phase === "upload" ? (
        <p className="arena-obj" key={phase}>
          {objective}
          {combo > 1 ? <b> x{combo}</b> : null}
        </p>
      ) : null}
      {phase === "upload" && progress > 0 ? (
        <div className="arena-upload">
          <span>{copy.uploading}</span>
          <div className="load-track">
            <span style={{ width: `${Math.round(progress * 100)}%` }} />
          </div>
          <small>{Math.round(progress * 100)}%</small>
        </div>
      ) : null}
      {pops.map((p) => (
        <span key={p.id} className="arena-pop" style={{ left: `${p.x}%`, top: `${p.y}%` }}>
          {p.label}
        </span>
      ))}
      {hitFx ? <span key={hitFx} className="arena-hit" aria-hidden="true" /> : null}
      {phase === "hack" || phase === "upload" ? (
        <button
          type="button"
          className="arena-pulse"
          data-testid="arena-pulse"
          onPointerDown={(e) => {
            e.stopPropagation();
            engine.current?.firePulse();
          }}
        >
          {copy.pulse}
        </button>
      ) : null}
      {phase === "brief" ? (
        <div className="arena-card">
          <p className="kicker">Neon Bay · Harbor Docks · 23:58</p>
          <h1>{copy.arenaTitle}</h1>
          <p>{copy.arenaBrief}</p>
          <button type="button" className="play-btn" data-testid="arena-start" onClick={begin}>
            {copy.tapStart}
          </button>
        </div>
      ) : null}
      {phase === "win" && result ? (
        <div className="arena-card arena-win">
          <h1>{copy.win}</h1>
          <p className="arena-stars">{[1, 2, 3].map((s) => (s <= stars ? "★" : "☆")).join(" ")}</p>
          <p>
            {result.score} · {clock}
          </p>
          <button type="button" className="play-btn" onClick={restart}>
            {copy.again}
          </button>
        </div>
      ) : null}
    </main>
  );
}
