import { useEffect, useState } from "react";
import { RANKS as RANK_NAMES, text as uiText } from "./text.ts";
import type { Lang } from "./lang.ts";
import { missionAt, districtById } from "./bay.ts";
import { isPrompt } from "./curriculum.ts";
import { GameHud } from "./Hud.tsx";
import { readScores, saveScore } from "./leaderboard.ts";
import { markCleared } from "./progress.ts";
import { bestSeconds, settleRun, type RunResult } from "./player.ts";
import { Results, TimerBar } from "./Results.tsx";
import { comboFor, gradePrompt, pointsFor } from "./score.ts";
import { blip, play } from "./sfx.ts";
import { LiveStage } from "./LiveStage.tsx";
import { burst, feedback, mood, typeFeel } from "./feel.ts";

export function PromptMission({
  lang,
  level,
  onBack,
  attack = false,
  dailyWord = "",
  dailyAccept = [],
}: {
  lang: Lang;
  level: number;
  onBack: () => void;
  attack?: boolean;
  dailyWord?: string;
  dailyAccept?: string[];
}) {
  const copy = uiText(lang);
  const [text, setText] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [done, setDone] = useState(false);
  const [stars, setStars] = useState(0);
  const [points, setPoints] = useState(0);
  const [combo, setCombo] = useState(1);
  const [rows, setRows] = useState(() => readScores("prompt", level));
  const [hinted, setHinted] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [outcome, setOutcome] = useState<RunResult | null>(null);
  const prevBest = attack ? bestSeconds("prompt", level) : null;
  const mission = missionAt("prompt", level);
  const district = districtById(mission.district);
  const title = mission.title[lang];
  const story = isPrompt(mission) ? mission.story[lang] : district.story[lang];
  const promptLevel = isPrompt(mission) ? mission : null;
  const skill = promptLevel ? promptLevel.skill[lang] : "";

  useEffect(() => {
    if (done) return;
    const id = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(id);
  }, [done]);

  function submit() {
    if (done) return;
    const grade = gradePrompt(level, text, lang);
    const missedDaily = dailyAccept.length > 0 && !dailyAccept.some((word) => text.includes(word));
    const starsNow = (missedDaily ? Math.min(grade.stars, 1) : grade.stars) as 0 | 1 | 2 | 3;
    const nextCombo = comboFor(starsNow, seconds);
    const nextPoints = pointsFor(grade.hits, nextCombo);
    setStars(starsNow);
    setCombo(nextCombo);
    setPoints(nextPoints);
    setRows(
      saveScore({
        mode: "prompt",
        level,
        points: nextPoints,
        stars: starsNow,
        seconds,
        at: Date.now(),
      }),
    );
    if (starsNow >= 1) markCleared("prompt", level);
    const settled = settleRun({
      mode: "prompt",
      level,
      stars: starsNow,
      points: nextPoints,
      seconds,
      combo: nextCombo,
      kind: attack ? "attack" : dailyWord ? "daily" : "clear",
      noHint: !hinted,
      success: false,
      text,
    });
    setOutcome(settled);
    setDone(true);
    // send-off: whoosh + small shake now, then the verdict lands
    feedback("medium", { sound: "whoosh", vibe: "impact", bursts: [["glow", "holo"]] });
    window.setTimeout(() => {
      if (starsNow >= 2 || settled.record) {
        feedback("heavy", {
          sound: settled.record ? "record" : "success",
          vibe: "success",
          bursts: [
            ["emp", "holo"],
            ["sparks", "holo"],
            ["sparks", "title"],
            ["notes", "neon"],
          ],
        });
        play("zap");
        mood("good");
      } else if (starsNow === 1) {
        feedback("medium", {
          sound: "impact",
          vibe: "impact",
          bursts: [
            ["sparks", "holo"],
            ["glow", "neon"],
          ],
        });
      } else {
        feedback("heavy", {
          sound: "fail",
          vibe: "fail",
          bursts: [
            ["dust", "holo"],
            ["dust", "edge"],
          ],
        });
        play("shatter");
        mood("evil", 3);
        burst("nodes", "holo", 8);
      }
    }, 380);
  }

  const clock = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <main
      data-screen={attack ? "time" : dailyWord ? "daily" : "prompt"}
      className="game"
      data-testid={attack ? "time-attack" : dailyWord ? "daily" : "prompt"}
      data-daily-word={dailyWord}
    >
      <GameHud
        lang={lang}
        onBack={onBack}
        backLabel={copy.backLevels}
        xp={`${clock} · x${combo}`}
        stars={stars}
      />
      <figure className="mission-banner live-banner">
        <LiveStage
          art={district.art}
          src={`/art/bay/${district.art}-960.webp`}
          srcSet={`/art/bay/${district.art}-640.webp 640w, /art/bay/${district.art}-960.webp 960w`}
          sizes="100vw"
          alt=""
          width={960}
          height={540}
        />
        <figcaption>{story}</figcaption>
      </figure>
      {done ? (
        <div className="brief">
          <Results
            title={title}
            story={skill}
            stars={stars}
            points={points}
            combo={combo}
            seconds={seconds}
            rows={rows}
            record={outcome?.record}
            prevBest={outcome?.prevBest}
            rankUp={
              outcome?.rankUp
                ? `${copy.levelUp}: ${RANK_NAMES[outcome.rankUp as keyof typeof RANK_NAMES][lang]}`
                : null
            }
            energyGain={outcome?.energyGain}
            energyLabel={copy.energyGain}
            lesson={promptLevel?.lesson[lang]}
            hint={stars < 3 ? promptLevel?.hint[lang] : undefined}
            missed={
              stars < 3
                ? gradePrompt(level, text, lang)
                    .checks.filter((check) => !check.ok)
                    .map((check) => check.label)
                : []
            }
          />
        </div>
      ) : (
        <div className="brief">
          <section className="plate md:order-2">
            <p className="kicker">{skill}</p>
            <h1>{title}</h1>
            <p className="dim">{promptLevel?.mission[lang]}</p>
            <p className="dim">
              {copy.par} {promptLevel?.par}s{attack ? ` · ${copy.attackNote}` : ""}
              {dailyWord ? ` · ${dailyWord}` : ""}
            </p>
            <p className="kicker">{copy.criteria}</p>
            <ul>
              {promptLevel?.checks.map((check) => (
                <li key={check.id}>{check.label[lang]}</li>
              ))}
            </ul>
            {attack ? <TimerBar seconds={seconds} prevBest={prevBest} /> : null}
            <textarea
              data-testid="prompt-input"
              value={text}
              rows={6}
              aria-label={copy.promptName}
              className="prompt-box mt-3"
              placeholder={copy.placeholder}
              onChange={(event) => {
                setText(event.target.value);
                typeFeel();
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  submit();
                }
              }}
            />
            <button
              type="button"
              className="chip"
              onClick={() => {
                setHinted(true);
                setShowHint(true);
                feedback("small", { sound: "open", vibe: "tap", bursts: [["glow", "neon"]] });
              }}
            >
              {copy.hint}
            </button>
            {showHint && promptLevel ? (
              <p data-testid="hint-text">{promptLevel.hint[lang]}</p>
            ) : null}
            <p className="desktop-hints">Enter</p>
            <button type="button" className="play-btn mt-3" onClick={submit}>
              {copy.run}
            </button>
          </section>
          <section className="plate md:order-1">
            <h2 className="text-xl">{copy.source}</h2>
            <p className="dossier mt-2">{promptLevel?.source[lang]}</p>
          </section>
        </div>
      )}
    </main>
  );
}
