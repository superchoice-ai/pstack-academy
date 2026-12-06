import { useEffect, useRef, useState } from "react";
import type { Lang } from "./lang.ts";
import { LiveStage } from "./LiveStage.tsx";
import { feedback } from "./feel.ts";
import { audioUnlocked, play, unlockAudio } from "./sfx.ts";
import { text } from "./text.ts";

/**
 * Title card. The poster glides in and slowly pushes in on SuperChoice while
 * neon motes drift around him. Sound can only start after a tap, so at 100 %
 * it waits for "Tap to start" (unless the player already tapped), then hits
 * a boom with a shake, a buzz and glow bursts on the title.
 */
export function LoadingScreen({
  hold,
  onDone,
  lang = "en",
}: {
  hold: boolean;
  onDone: () => void;
  lang?: Lang;
}) {
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [launching, setLaunching] = useState(false);
  const done = useRef(onDone);
  done.current = onDone;
  const launched = useRef(false);
  const holdRef = useRef(hold);
  holdRef.current = hold;
  const copy = text(lang);

  function launch() {
    if (launched.current) return;
    launched.current = true;
    setLaunching(true);
    unlockAudio();
    feedback("heavy", {
      sound: "boom",
      vibe: "boom",
      bursts: [
        ["glow", "title"],
        ["sparks", "title"],
        ["notes", "holo"],
      ],
    });
    if (!holdRef.current) window.setTimeout(() => done.current(), 900);
  }

  useEffect(() => {
    const started = performance.now();
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 700 : 2800;
    let frame = 0;
    let lastTen = 0;
    const tick = (now: number) => {
      const next = Math.min(100, Math.round(((now - started) / duration) * 100));
      setProgress(next);
      if (Math.floor(next / 10) > lastTen) {
        lastTen = Math.floor(next / 10);
        play("tick");
      }
      if (next < 100) frame = requestAnimationFrame(tick);
      else if (audioUnlocked()) launch();
      else setReady(true);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <main
      className="cine-load"
      data-screen="load"
      data-progress={progress}
      data-ready={ready ? "1" : "0"}
    >
      <div className="cine-poster">
        <LiveStage
          art="poster"
          src="/art/story/poster.webp"
          alt="AI SIMULATOR: Neon Bay"
          width={864}
          height={1152}
          className="poster-stage"
        />
        <p className="starring">Starring SuperChoice</p>
        <div
          className="load-track"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          aria-label="LOADING"
        >
          <span style={{ width: `${progress}%` }} />
        </div>
        {ready && !launching ? (
          <button type="button" className="tap-start" data-testid="tap-start" onClick={launch}>
            {copy.tapStart}
          </button>
        ) : (
          <p className="load-word">LOADING</p>
        )}
      </div>
    </main>
  );
}
