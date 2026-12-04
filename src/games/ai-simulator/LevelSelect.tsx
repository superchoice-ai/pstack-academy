import { useState } from "react";
import { text } from "./text.ts";
import type { Lang } from "./lang.ts";
import { DISTRICTS, missionsIn } from "./bay.ts";
import { isPlayable } from "./entitlement.ts";
import { GameHud } from "./Hud.tsx";
import { readCleared } from "./progress.ts";
import { blip } from "./sfx.ts";
import type { GameMode } from "./screen.ts";

export function LevelSelect({
  lang,
  mode,
  onBack,
  onOpen,
  onUnlock,
}: {
  lang: Lang;
  mode: GameMode;
  onBack: () => void;
  onOpen: (level: number) => void;
  onUnlock: (level: number) => void;
}) {
  const copy = text(lang);
  const room = mode === "prompt" ? copy.promptName : copy.agentName;
  const [cleared] = useState(() => readCleared());
  return (
    <main data-screen="levels" className="game">
      <GameHud lang={lang} onBack={onBack} backLabel={copy.backHome} xp="" />
      <div className="map-copy">
        <p className="kicker">NEON BAY · {room}</p>
        <h1>{copy.mapTitle}</h1>
        <p className="dim">{copy.mapNote}</p>
      </div>
      <ol className="district-grid">
        {DISTRICTS.map((district) => {
          const levels = missionsIn(mode, district.id);
          const locked = levels.length > 0 && levels.every((mission) => !isPlayable(mission.level));
          const lit =
            levels.length > 0 && levels.every((mission) => cleared.has(`${mode}:${mission.level}`));
          return (
            <li
              key={district.id}
              className={locked ? "district is-locked" : lit ? "district is-lit" : "district"}
            >
              <img
                src={`/art/bay/${district.art}-640.webp`}
                srcSet={`/art/bay/${district.art}-640.webp 640w, /art/bay/${district.art}-960.webp 960w`}
                sizes="(min-width: 1024px) 30vw, 46vw"
                alt=""
                width={640}
                height={360}
                loading="lazy"
                decoding="async"
              />
              <div className="district-copy">
                <p className="kicker">{district.name[lang]}</p>
                <h2>{district.theme[lang]}</h2>
                {locked ? (
                  <button
                    type="button"
                    className="lock-badge"
                    onClick={() => {
                      blip("lock");
                      const first = levels[0];
                      if (first) onUnlock(first.level);
                    }}
                  >
                    {copy.locked} · {copy.price}
                  </button>
                ) : null}
                {lit ? <p className="lit-badge">{copy.lit}</p> : null}
                {levels.length === 0 ? (
                  <p className="dim">{copy.otherRoom}</p>
                ) : (
                  <div className="level-row">
                    {levels.map((mission) => {
                      const free = isPlayable(mission.level);
                      return (
                        <button
                          key={mission.level}
                          type="button"
                          className={free ? "chip chip-on" : "chip"}
                          onClick={() => {
                            blip(free ? "open" : "lock");
                            if (free) onOpen(mission.level);
                            else onUnlock(mission.level);
                          }}
                        >
                          {String(mission.level).padStart(2, "0")} {mission.title[lang]}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </main>
  );
}
