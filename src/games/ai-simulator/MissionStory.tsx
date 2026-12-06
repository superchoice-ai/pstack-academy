import { useEffect, useState } from "react";
import type { Lang } from "./lang.ts";
import { STORY, storyBack, storyNext, whoLabel } from "./story.ts";
import { LiveStage } from "./LiveStage.tsx";
import { burst, feedback, mood } from "./feel.ts";
import { play } from "./sfx.ts";

export function MissionStory({
  lang,
  scene,
  onHome,
  onScene,
}: {
  lang: Lang;
  scene: number;
  onHome: () => void;
  onScene: (scene: number) => void;
}) {
  const story = STORY[Math.min(Math.max(scene, 1), STORY.length) - 1] ?? STORY[0];
  if (!story) throw new Error("missing story scene");
  const still =
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("still") === "1";
  const [phase, setPhase] = useState(still ? 3 : 0);

  useEffect(() => {
    setPhase(still ? 3 : 0);
    if (still) return;
    const timers = [1, 2, 3].map((step) =>
      window.setTimeout(() => {
        setPhase(step);
        // each story beat lands with a whoosh; the last one hits harder
        if (step === 3)
          feedback("medium", {
            sound: "impact",
            vibe: "impact",
            bursts: [
              ["glow", "title"],
              ["sparks", "neon"],
            ],
          });
        else feedback("small", { sound: "whoosh", bursts: [["glow", "neon"]] });
        sceneBeat(story.id, step);
      }, step * 1700),
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [story.id, still]);

  const shown = story.lines.slice(0, phase === 0 ? 0 : phase === 1 ? 1 : story.lines.length);
  const last = scene >= STORY.length;

  return (
    <main
      className="cine"
      data-screen="story"
      data-scene={story.id}
      data-phase={phase}
      data-place={story.place}
    >
      <div className={`cine-stage beat-${story.art} phase-${phase}`}>
        <div className="cine-frame">
          <LiveStage
            key={story.art}
            art={story.art}
            src={`/art/story/${story.art}.webp`}
            alt={story.place}
            width={960}
            height={540}
          />
          <div className="cine-fx" aria-hidden="true">
            {story.id === 1 && phase >= 1 && (
              <div className="fx-call">
                <span>ENCRYPTED</span>
                <strong>Neon Bay</strong>
              </div>
            )}
            {story.id === 2 && phase >= 1 && (
              <div className="fx-files">
                <span>Harbor Docks</span>
                <span>Market Street</span>
                <span>Downtown Grid</span>
              </div>
            )}
            {story.id === 3 && phase >= 1 && (
              <div className="fx-door">{phase >= 2 ? "DOOR OPEN" : "TABLET"}</div>
            )}
            {story.id === 3 && phase >= 3 && <div className="fx-speed" />}
            {story.id === 4 && (
              <>
                <i className="drone d1" />
                <i className="drone d2" />
                <i className="drone d3" />
                {phase >= 2 && <em className="heart" />}
              </>
            )}
            {story.id === 5 && phase >= 1 && (
              <div className="fx-menu">
                <span>AR</span>
                <strong className={phase >= 2 ? "picked" : ""}>ELECTRIC PULSE</strong>
              </div>
            )}
            {story.id === 6 && (
              <div className={`fx-upload ${phase >= 3 ? "dark" : ""}`}>
                <span>VIRUS</span>
                <div className="load-track">
                  <span
                    style={{
                      width: `${phase === 0 ? 8 : phase === 1 ? 46 : phase === 2 ? 82 : 100}%`,
                    }}
                  />
                </div>
                <small>{phase >= 3 ? "100%" : "UPLOAD"}</small>
              </div>
            )}
            {story.id === 7 && phase >= 1 && (
              <div className="fx-roof">{phase >= 2 ? "HELICOPTER" : "EXITS LOCKED"}</div>
            )}
          </div>
        </div>
        <div className="subs">
          <p className="sub-place">{story.place}</p>
          {shown.map((line) => (
            <p key={line.text.en} className={`sub who-${line.who}`}>
              <span>{whoLabel[line.who][lang]}</span>
              {line.text[lang]}
            </p>
          ))}
        </div>
      </div>
      <div className="cine-nav">
        <button type="button" onClick={onHome}>
          {storyBack[lang]}
        </button>
        <button
          type="button"
          data-testid="story-next"
          onClick={() => (last ? onHome() : onScene(scene + 1))}
        >
          {last ? storyBack[lang] : storyNext[lang]}
        </button>
      </div>
    </main>
  );
}

/** Scene flavour from the trailer flow: harbor brief, market warnings, drive,
 * plaza gas drones, downtown hack, factory virus upload, tower helicopter. */
function sceneBeat(id: number, step: number) {
  if (id === 1 && step === 1) {
    play("tap");
    burst("nodes", "holo", 8);
  }
  if (id === 2 && step === 1) {
    play("alarm");
    mood("evil", 4);
  }
  if (id === 3 && step >= 2) play("engine");
  if (id === 4 && step === 1) {
    mood("evil", 4);
    burst("gas", "holo", 12);
  }
  if (id === 4 && step === 2) {
    play("zap");
    burst("emp", "holo", 1);
  }
  if (id === 5 && step === 2) {
    play("zap");
    burst("emp", "holo", 1);
  }
  if (id === 6 && step < 3) {
    play("alarm");
    mood("evil", 2);
  }
  if (id === 6 && step === 3) play("boom");
  if (id === 7 && step >= 2) play("rotor");
}
