import type { Lang } from "./lang.ts";
import { dailyExtra } from "./curriculum.ts";
import { readCleared } from "./progress.ts";

export type RunKind = "clear" | "attack" | "daily";

export type HistoryRow = {
  at: number;
  mode: "prompt" | "agent";
  level: number;
  stars: number;
  points: number;
  seconds: number;
  kind: RunKind;
};

export type Best = { seconds: number; points: number };

export type Cosmetics = {
  lights: boolean;
  billboard: boolean;
  car: "default" | "magenta" | "cyan";
  heli: "default" | "magenta" | "cyan";
  hq: boolean;
};

export type Player = {
  xp: number;
  energy: number;
  streak: number;
  freeze: number;
  lastPlayed: string | null;
  dailyDone: string | null;
  cosmetics: Cosmetics;
  badges: string[];
  best: Record<string, Best>;
  history: HistoryRow[];
  farms: Record<string, number>;
};

export type RankId = "rookie" | "pro" | "architect" | "boss";

export type Rank = { id: RankId; xp: number };

export const RANKS: Rank[] = [
  { id: "rookie", xp: 0 },
  { id: "pro", xp: 40 },
  { id: "architect", xp: 120 },
  { id: "boss", xp: 280 },
];

export type Badge = { id: string; name: string; hint: string };

export const BADGES: Badge[] = [
  { id: "first", name: "เคลียร์แรก", hint: "ผ่านด่านฟรีหนึ่งด่าน" },
  { id: "perfect", name: "ได้สามดาว", hint: "ได้ 3 ดาวในด่านฟรี" },
  { id: "speed", name: "นักซิ่ง", hint: "จับเวลาด่านที่เคลียร์แล้วให้ต่ำกว่า 20 วินาที" },
  { id: "nohint", name: "ไม่ขอดูใบ้", hint: "ผ่านด่านโดยไม่กดปุ่มใบ้" },
  { id: "week", name: "สตรีค 7 วัน", hint: "เล่นภารกิจรายวันครบ 7 วัน" },
  { id: "hunter", name: "นักตรวจข้ออ้าง", hint: "ผ่านด่านถนนมิราจ ที่ต้องจับข้อที่ไม่มีในบันทึก" },
  { id: "multi", name: "นายหลายเอเจนต์", hint: "ต่อสายเอเจนต์ด่านฟรีให้ครบและผ่าน" },
  { id: "owl", name: "นกฮูกกลางคืน", hint: "เล่นระหว่างสี่ทุ่มถึงตีห้า" },
  { id: "comeback", name: "กลับมาใหม่", hint: "กลับมาเล่นหลังหายไปอย่างน้อย 2 วัน" },
  { id: "record", name: "สถิติใหม่", hint: "ทำลายเวลาที่ดีที่สุดของตัวเอง" },
  { id: "combo", name: "คอมโบสามเท่า", hint: "ได้ตัวคูณ x3" },
  { id: "daily", name: "ภารกิจประจำวัน", hint: "เล่นภารกิจรายวันหนึ่งครั้ง" },
  { id: "energy", name: "เก็บพลังนีออน", hint: "สะสมพลังนีออนอย่างน้อย 20" },
  { id: "style", name: "คนแต่งเมือง", hint: "ใช้พลังนีออนเปลี่ยนหน้าตาเมืองหนึ่งอย่าง" },
  { id: "light", name: "จุดเขตแรก", hint: "เคลียร์ด่านฟรีทั้งคู่ในเขตเดียวกัน" },
  { id: "boss", name: "ขึ้นเป็นบอส", hint: "สะสม XP จนถึงขั้น AI Boss" },
  { id: "prompt-track", name: "ครบห้องพรอมป์ต์", hint: "ผ่านพรอมป์ต์ครบ 10 ด่าน" },
  { id: "agent-track", name: "ครบห้องเอเจนต์", hint: "ผ่านเอเจนต์ครบ 10 ด่าน" },
];

const KEY = "ai-sim-player";
const listeners = new Set<() => void>();

const empty = (): Player => ({
  xp: 0,
  energy: 0,
  streak: 0,
  freeze: 1,
  lastPlayed: null,
  dailyDone: null,
  cosmetics: { lights: false, billboard: false, car: "default", heli: "default", hq: false },
  badges: [],
  best: {},
  history: [],
  farms: {},
});

let cache: Player = load();

function load(): Player {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty();
    return { ...empty(), ...(JSON.parse(raw) as Player) };
  } catch {
    return empty();
  }
}

function commit(next: Player) {
  cache = next;
  localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((listener) => listener());
}

export function getPlayer(): Player {
  return cache;
}

export function subscribePlayer(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function todayKey(date = new Date()): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function gapDays(from: string, to: string): number {
  const parts = (value: string) => {
    const [year, month, day] = value.split("-").map(Number);
    return { year: year ?? 0, month: month ?? 1, day: day ?? 1 };
  };
  const start = parts(from);
  const end = parts(to);
  return Math.round(
    (new Date(end.year, end.month - 1, end.day).getTime() -
      new Date(start.year, start.month - 1, start.day).getTime()) /
      86400000,
  );
}

export function rankOf(xp: number): Rank {
  const found = [...RANKS].reverse().find((rank) => xp >= rank.xp) ?? RANKS[0];
  if (!found) throw new Error("missing rank");
  return found;
}

export function nextRank(xp: number): Rank | null {
  return RANKS.find((rank) => rank.xp > xp) ?? null;
}

export type Daily = {
  date: string;
  mode: "prompt" | "agent";
  level: number;
  word: string;
  accept: string[];
};

const FREE = [
  { mode: "prompt" as const, level: 1 },
  { mode: "prompt" as const, level: 2 },
  { mode: "agent" as const, level: 1 },
  { mode: "agent" as const, level: 2 },
];
export function dailyChallenge(lang: Lang, date = todayKey()): Daily {
  let hash = 0;
  for (const char of date) hash = (hash * 33 + char.charCodeAt(0)) >>> 0;
  const base = FREE[hash % FREE.length];
  if (!base) throw new Error("missing daily level");
  const extra = dailyExtra(date);
  return { date, ...base, word: extra.show[lang], accept: extra.accept };
}

export type ShopId = "lights" | "billboard" | "car" | "heli" | "hq";

export const SHOP: { id: ShopId; name: string; cost: number }[] = [
  { id: "lights", name: "ไฟเขต", cost: 30 },
  { id: "billboard", name: "ป้ายไฟ", cost: 40 },
  { id: "car", name: "สีรถ", cost: 25 },
  { id: "heli", name: "สีเฮลิคอปเตอร์", cost: 25 },
  { id: "hq", name: "ของตกแต่งหอคอย", cost: 50 },
];

export function buyCosmetic(id: ShopId): boolean {
  const player = getPlayer();
  const item = SHOP.find((entry) => entry.id === id);
  if (!item || player.energy < item.cost) return false;
  const cosmetics = { ...player.cosmetics };
  if (id === "car") cosmetics.car = cosmetics.car === "magenta" ? "cyan" : "magenta";
  else if (id === "heli") cosmetics.heli = cosmetics.heli === "magenta" ? "cyan" : "magenta";
  else cosmetics[id] = true;
  const badges = new Set(player.badges);
  badges.add("style");
  commit({ ...player, energy: player.energy - item.cost, cosmetics, badges: [...badges] });
  return true;
}

export type RunResult = {
  energyGain: number;
  xpGain: number;
  record: boolean;
  prevBest: number | null;
  rankUp: string | null;
  newBadges: string[];
};

export function settleRun(input: {
  mode: "prompt" | "agent";
  level: number;
  stars: number;
  points: number;
  seconds: number;
  combo: number;
  kind: RunKind;
  noHint: boolean;
  success: boolean;
  text: string;
}): RunResult {
  const player = getPlayer();
  const today = todayKey();
  const key = `${input.mode}:${input.level}`;
  const farmKey = `${today}:${key}`;
  const played = player.farms[farmKey] ?? 0;
  const factor = [1, 0.5, 0.25, 0][Math.min(played, 3)] ?? 0;
  const energyGain = Math.round((6 + input.stars * 4) * factor);
  const xpGain = input.stars * 12 + (input.kind === "daily" ? 8 : 0);
  const prev = player.best[key];
  const isRecord =
    input.kind === "attack" &&
    input.stars >= 1 &&
    (!prev ||
      input.seconds < prev.seconds ||
      (input.seconds === prev.seconds && input.points > prev.points));
  const best = isRecord
    ? { ...player.best, [key]: { seconds: input.seconds, points: input.points } }
    : player.best;
  let streak = player.streak;
  let freeze = player.freeze;
  let comeback = false;
  let dailyDone = player.dailyDone;
  if (input.kind === "daily" && input.stars >= 1 && player.dailyDone !== today) {
    const gap = player.lastPlayed ? gapDays(player.lastPlayed, today) : 0;
    if (!player.lastPlayed || gap <= 1) streak += player.dailyDone === today ? 0 : 1;
    else if (gap === 2 && freeze > 0) {
      freeze -= 1;
      streak += 1;
    } else {
      comeback = gap >= 2;
      streak = 1;
    }
    if (streak > 0 && streak % 3 === 0 && freeze < 2) freeze += 1;
    dailyDone = today;
  }
  const before = rankOf(player.xp).id;
  const xp = player.xp + xpGain;
  const after = rankOf(xp);
  const history = [
    {
      at: Date.now(),
      mode: input.mode,
      level: input.level,
      stars: input.stars,
      points: input.points,
      seconds: input.seconds,
      kind: input.kind,
    },
    ...player.history,
  ].slice(0, 10);
  const next: Player = {
    ...player,
    xp,
    energy: player.energy + energyGain,
    streak,
    freeze,
    lastPlayed: today,
    dailyDone,
    best,
    history,
    farms: { ...player.farms, [farmKey]: played + 1 },
  };
  const earned = evaluateBadges(next, input, comeback, isRecord);
  next.badges = [...new Set([...player.badges, ...earned])];
  commit(next);
  return {
    energyGain,
    xpGain,
    record: isRecord,
    prevBest: prev?.seconds ?? null,
    rankUp: before === after.id ? null : after.id,
    newBadges: earned.filter((id) => !player.badges.includes(id)),
  };
}

function evaluateBadges(
  player: Player,
  input: Parameters<typeof settleRun>[0],
  comeback: boolean,
  record: boolean,
): string[] {
  const got = new Set(player.badges);
  const hour = new Date().getHours();
  if (input.stars >= 1) got.add("first");
  if (input.stars === 3) got.add("perfect");
  if (input.kind === "attack" && input.stars >= 1 && input.seconds <= 20) got.add("speed");
  if (input.noHint && input.stars >= 1) got.add("nohint");
  if (player.streak >= 7) got.add("week");
  if (input.mode === "prompt" && (input.level === 8 || input.level === 9) && input.stars >= 1)
    got.add("hunter");
  const cleared = readCleared();
  if ([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].every((n) => cleared.has(`prompt:${n}`)))
    got.add("prompt-track");
  if ([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].every((n) => cleared.has(`agent:${n}`)))
    got.add("agent-track");
  if (input.mode === "agent" && input.success && input.level <= 2) got.add("multi");
  if (hour >= 22 || hour < 5) got.add("owl");
  if (comeback) got.add("comeback");
  if (record) got.add("record");
  if (input.combo >= 3) got.add("combo");
  if (input.kind === "daily" && input.stars >= 1) got.add("daily");
  if (player.energy >= 20) got.add("energy");
  if (rankOf(player.xp).id === "boss") got.add("boss");
  const harbor = player.history.filter(
    (row) => row.mode === "prompt" && row.stars >= 1 && row.level <= 2,
  );
  if (new Set(harbor.map((row) => row.level)).size >= 2) got.add("light");
  return [...got];
}

export function bestSeconds(mode: string, level: number): number | null {
  return getPlayer().best[`${mode}:${level}`]?.seconds ?? null;
}
