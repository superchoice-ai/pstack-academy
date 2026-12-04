export type ScoreRow = {
  mode: "prompt" | "agent";
  level: number;
  points: number;
  stars: number;
  seconds: number;
  at: number;
};

const KEY = "ai-sim-leaderboard";

export function readScores(mode: ScoreRow["mode"], level: number): ScoreRow[] {
  try {
    const raw = localStorage.getItem(KEY);
    const rows = raw ? (JSON.parse(raw) as ScoreRow[]) : [];
    return rows
      .filter((row) => row.mode === mode && row.level === level)
      .sort((a, b) => b.points - a.points || a.seconds - b.seconds)
      .slice(0, 5);
  } catch {
    return [];
  }
}

export function saveScore(row: ScoreRow): ScoreRow[] {
  let all: ScoreRow[] = [];
  try {
    const raw = localStorage.getItem(KEY);
    all = raw ? (JSON.parse(raw) as ScoreRow[]) : [];
  } catch {
    all = [];
  }
  all.push(row);
  const kept = all.sort((a, b) => b.points - a.points || a.seconds - b.seconds).slice(0, 40);
  localStorage.setItem(KEY, JSON.stringify(kept));
  return readScores(row.mode, row.level);
}
