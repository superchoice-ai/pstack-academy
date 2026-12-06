import { useEffect, useRef, useState } from "react";
import { RANKS as RANK_NAMES, text } from "./text.ts";
import type { Lang } from "./lang.ts";
import { districtById, missionAt } from "./bay.ts";
import { isPrompt } from "./curriculum.ts";
import { GameHud } from "./Hud.tsx";
import { readScores, saveScore } from "./leaderboard.ts";
import { bestSeconds, settleRun, type RunResult } from "./player.ts";
import { markCleared } from "./progress.ts";
import { DistrictLights, Results, TimerBar } from "./Results.tsx";
import { comboFor, gradeAgent, pointsFor, type Edge } from "./score.ts";
import { blip, play } from "./sfx.ts";
import { LiveStage } from "./LiveStage.tsx";
import { burst, feedback } from "./feel.ts";

export function AgentBuilder({
  lang,
  level,
  onBack,
  attack = false,
  daily = false,
}: {
  lang: Lang;
  level: number;
  onBack: () => void;
  attack?: boolean;
  daily?: boolean;
}) {
  const copy = text(lang);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [armed, setArmed] = useState<number | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [lit, setLit] = useState(0);
  const [done, setDone] = useState(false);
  const [stars, setStars] = useState(0);
  const [points, setPoints] = useState(0);
  const [combo, setCombo] = useState(1);
  const [rows, setRows] = useState(() => readScores("agent", level));
  const [outcome, setOutcome] = useState<RunResult | null>(null);
  const prevBest = attack ? bestSeconds("agent", level) : null;
  const drag = useRef<{ index: number; x: number; y: number } | null>(null);
  const mission = missionAt("agent", level);
  const district = districtById(mission.district);
  const agent = isPrompt(mission) ? null : mission;
  const story = agent ? agent.story[lang] : district.story[lang];
  const skill = agent ? agent.skill[lang] : "";
  const title = mission.title[lang];
  const nodes = agent?.nodes ?? [];

  useEffect(() => {
    if (done) return;
    const id = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(id);
  }, [done]);

  function addEdge(from: number, to: number) {
    if (from === to) return;
    setEdges((current) =>
      current.some((edge) => edge.from === from && edge.to === to)
        ? current
        : [...current, { from, to }],
    );
    blip("tap");
    burst("sparks", "holo", 5);
  }

  function arm(index: number) {
    setArmed((current) => {
      if (current === null) return index;
      if (current === index) return null;
      addEdge(current, index);
      return null;
    });
  }

  function run() {
    if (running || done) return;
    const grade = gradeAgent(level, edges);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const target = grade.success ? 6 : grade.hits * 2;
    setRunning(true);
    setLit(reduce ? target : 0);
    feedback("medium", { sound: "whoosh", vibe: "impact", bursts: [["glow", "holo"]] });
    if (!reduce) {
      let step = 0;
      const id = window.setInterval(() => {
        step += 1;
        setLit(step);
        play("tick");
        burst("sparks", "holo", 3);
        if (step >= target) window.clearInterval(id);
      }, 280);
    }
    window.setTimeout(
      () => {
        const nextCombo = comboFor(grade.stars, seconds);
        const nextPoints = pointsFor(grade.hits, nextCombo);
        setStars(grade.stars);
        setCombo(nextCombo);
        setPoints(nextPoints);
        setRows(
          saveScore({
            mode: "agent",
            level,
            points: nextPoints,
            stars: grade.stars,
            seconds,
            at: Date.now(),
          }),
        );
        if (grade.stars >= 1) markCleared("agent", level);
        setOutcome(
          settleRun({
            mode: "agent",
            level,
            stars: grade.stars,
            points: nextPoints,
            seconds,
            combo: nextCombo,
            kind: attack ? "attack" : daily ? "daily" : "clear",
            noHint: true,
            success: grade.success,
            text: "",
          }),
        );
        setRunning(false);
        setDone(true);
        if (grade.success || grade.stars >= 2)
          feedback("heavy", {
            sound: "success",
            vibe: "success",
            bursts: [
              ["glow", "title"],
              ["sparks", "holo"],
              ["notes", "neon"],
            ],
          });
        else feedback("heavy", { sound: "fail", vibe: "fail", bursts: [["dust", "holo"]] });
      },
      reduce ? 200 : 1800,
    );
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (event.key >= "1" && event.key <= "5") {
        event.preventDefault();
        arm(Number(event.key) - 1);
      } else if (event.key === "Enter") {
        event.preventDefault();
        run();
      } else if (event.key === "Backspace") {
        event.preventDefault();
        setEdges((current) => current.slice(0, -1));
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const clock = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <main
      data-screen={attack ? "time" : "agent"}
      className="game"
      data-running={running ? "1" : "0"}
      data-testid={attack ? "time-attack" : daily ? "daily" : "agent"}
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
        <div className="schematic">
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
            lesson={agent?.lesson[lang]}
            hint={stars < 3 ? agent?.hint[lang] : undefined}
            missed={stars < 3 ? [agent?.hint[lang] ?? ""] : []}
          />
        </div>
      ) : (
        <div className="schematic">
          <section className="plate">
            <p className="kicker">{skill}</p>
            <h1>{title}</h1>
            <p className="dim">{agent?.mission[lang]}</p>
            <p className="dim">
              {copy.par} {agent?.par}s{attack ? ` · ${copy.attackNote}` : ""}
            </p>
            {attack ? <TimerBar seconds={seconds} prevBest={prevBest} /> : null}
            <DistrictLights lit={lit} />
            <ol className="neon-row mt-3 flex flex-col">
              {nodes.map((node, index) => (
                <li
                  key={node.title.en}
                  className="flex flex-col lg:flex-1 lg:flex-row lg:items-center"
                >
                  <article
                    data-node={index}
                    className={`node ${armed === index ? "node-armed" : ""} ${index === (agent?.gate ?? -1) ? "node-gate" : ""}`}
                    onPointerDown={(event) => {
                      drag.current = { index, x: event.clientX, y: event.clientY };
                      event.currentTarget.setPointerCapture(event.pointerId);
                    }}
                    onPointerUp={(event) => {
                      const start = drag.current;
                      drag.current = null;
                      if (!start) return;
                      const moved =
                        Math.hypot(event.clientX - start.x, event.clientY - start.y) > 12;
                      const hit = document
                        .elementFromPoint(event.clientX, event.clientY)
                        ?.closest("[data-node]");
                      const to = hit ? Number(hit.getAttribute("data-node")) : NaN;
                      if (moved && !Number.isNaN(to)) addEdge(start.index, to);
                      else if (!moved) arm(start.index);
                    }}
                  >
                    <p>{index + 1}</p>
                    <h3>{node.title[lang]}</h3>
                    <span>{node.note[lang]}</span>
                  </article>
                  {index < nodes.length - 1 ? (
                    <span
                      className={
                        running &&
                        edges.some((edge) => edge.from === index && edge.to === index + 1)
                          ? "neon-wire wire-live"
                          : edges.some((edge) => edge.from === index && edge.to === index + 1)
                            ? "neon-wire"
                            : "neon-wire dim-wire"
                      }
                      aria-hidden
                    />
                  ) : null}
                </li>
              ))}
            </ol>
            <p className="desktop-hints">{copy.keysHelp}</p>
            <button type="button" className="play-btn mt-3" data-testid="run-agent" onClick={run}>
              {copy.trace}
            </button>
          </section>
          <aside className="plate">
            <h2 className="text-xl">{copy.rulesTitle}</h2>
            <ul className="mt-3 space-y-2">
              {agent?.rules.map((rule) => (
                <li key={rule.en} className="check">
                  ✓ {rule[lang]}
                </li>
              ))}
            </ul>
            <h2 className="text-xl">{copy.wired}</h2>
            <ul data-testid="wires">
              {edges.map((edge) => (
                <li key={`${edge.from}-${edge.to}`}>
                  {edge.from + 1} → {edge.to + 1}
                </li>
              ))}
            </ul>
          </aside>
        </div>
      )}
    </main>
  );
}
