import type { ScoreRow } from "./leaderboard.ts";

export function TimerBar({ seconds, prevBest }: { seconds: number; prevBest: number | null }) {
  const scale = Math.max(60, prevBest ?? 0, seconds, 1);
  return (
    <div className="timer-bar" aria-hidden>
      <i className="timer-fill" style={{ width: `${Math.min(100, (seconds / scale) * 100)}%` }} />
      {prevBest !== null ? (
        <i
          className="ghost"
          data-testid="ghost-mark"
          data-seconds={prevBest}
          style={{ insetInlineStart: `${Math.min(96, (prevBest / scale) * 100)}%` }}
        />
      ) : null}
    </div>
  );
}

export function DistrictLights({ lit }: { lit: number }) {
  return (
    <div className="lamps" aria-hidden>
      {Array.from({ length: 6 }, (_, index) => (
        <i key={index} className={index < lit ? "lamp on" : "lamp"} />
      ))}
    </div>
  );
}

export function Results({
  title,
  story,
  stars,
  points,
  combo,
  seconds,
  rows,
  record = false,
  prevBest = null,
  rankUp = null,
  energyGain = 0,
  lesson,
  hint,
  missed = [],
  energyLabel = "energy",
}: {
  title: string;
  story: string;
  stars: number;
  points: number;
  combo: number;
  seconds: number;
  rows: ScoreRow[];
  record?: boolean | undefined;
  prevBest?: number | null | undefined;
  rankUp?: string | null | undefined;
  energyGain?: number | undefined;
  lesson?: string | undefined;
  hint?: string | undefined;
  missed?: string[] | undefined;
  energyLabel?: string | undefined;
}) {
  const clock = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  const scale = Math.max(60, prevBest ?? 0, seconds, 1);
  return (
    <section
      className="plate result-plate"
      data-testid="result-stars"
      data-stars={stars}
      data-record={record ? "1" : "0"}
    >
      {record ? (
        <p className="record-banner" data-testid="new-record">
          NEW RECORD!
        </p>
      ) : null}
      {rankUp ? <p className="rank-up">{rankUp}</p> : null}
      {record ? (
        <div className="confetti" aria-hidden>
          {Array.from({ length: 10 }, (_, index) => (
            <i key={index} />
          ))}
        </div>
      ) : null}
      <p className="kicker">{story}</p>
      <h1>{title}</h1>
      <p className="star-row" aria-label={`${stars} / 3`}>
        {[1, 2, 3].map((star) => (
          <span key={star} className={star <= stars ? "star on" : "star"}>
            ★
          </span>
        ))}
      </p>
      {prevBest !== null ? (
        <div className="timer-bar" aria-hidden>
          <i
            className="timer-fill"
            style={{ width: `${Math.min(100, (seconds / scale) * 100)}%` }}
          />
          <i
            className="ghost"
            data-testid="ghost-mark"
            data-seconds={prevBest}
            style={{ insetInlineStart: `${Math.min(96, (prevBest / scale) * 100)}%` }}
          />
        </div>
      ) : null}
      <p className="score-line">
        <b data-testid="points">{points}</b> pts · x{combo} · {clock}
        {energyGain > 0 ? ` · +${energyGain} ${energyLabel}` : ""}
      </p>
      {missed.length > 0 ? (
        <ul data-testid="fail-hint">
          {missed.map((line) => (
            <li key={line}>{line}</li>
          ))}
          {hint ? <li>{hint}</li> : null}
        </ul>
      ) : null}
      {lesson && stars >= 1 ? <p data-testid="lesson">{lesson}</p> : null}
      <DistrictLights lit={stars * 2} />
      <ol className="board">
        {rows.map((row) => (
          <li key={row.at}>
            {row.points} pts · {row.stars}★ · {row.seconds}s
          </li>
        ))}
      </ol>
    </section>
  );
}
