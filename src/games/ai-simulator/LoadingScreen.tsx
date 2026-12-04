import { useEffect, useRef, useState } from "react";

export function LoadingScreen({ hold, onDone }: { hold: boolean; onDone: () => void }) {
  const [progress, setProgress] = useState(0);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    const started = performance.now();
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 700 : 2800;
    let frame = 0;
    let finish = 0;
    const tick = (now: number) => {
      const next = Math.min(100, Math.round(((now - started) / duration) * 100));
      setProgress(next);
      if (next < 100) frame = requestAnimationFrame(tick);
      else if (!hold) finish = window.setTimeout(() => done.current(), 280);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(finish);
    };
  }, [hold]);

  return (
    <main className="cine-load" data-screen="load" data-progress={progress}>
      <div className="cine-poster">
        <img src="/art/story/poster.webp" alt="AI SIMULATOR: Neon Bay" width={864} height={1152} />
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
        <p className="load-word">LOADING</p>
      </div>
    </main>
  );
}
