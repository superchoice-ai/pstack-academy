import { isPrompt, levelAt, type Edge } from "./curriculum.ts";

export type { Edge };

export type Check = { id: string; ok: boolean; label: string };

export type PromptGrade = { hits: number; total: number; stars: 0 | 1 | 2 | 3; checks: Check[] };

export function gradePrompt(level: number, raw: string, lang: string): PromptGrade {
  const mission = levelAt("prompt", level);
  if (!isPrompt(mission)) return { hits: 0, total: 0, stars: 0, checks: [] };
  const text = raw.normalize("NFC");
  const checks = mission.checks.map((check) => ({
    id: check.id,
    label: check.label[lang as keyof typeof check.label] ?? check.label.en,
    ok: check.test(text),
  }));
  return finish(checks);
}

export function gradeAgent(
  level: number,
  edges: Edge[],
): { hits: number; total: number; stars: 0 | 1 | 2 | 3; success: boolean } {
  const mission = levelAt("agent", level);
  if (isPrompt(mission)) return { hits: 0, total: 4, stars: 0, success: false };
  const present = mission.require.filter((need) =>
    edges.some((edge) => edge.from === need.from && edge.to === need.to),
  ).length;
  const blocked = mission.forbid.some((bad) =>
    edges.some((edge) => edge.from === bad.from && edge.to === bad.to),
  );
  const cycle = hasCycle(edges);
  const skip = mission.gate !== null && skips(edges, mission.gate, mission.nodes.length - 1);
  const success = present === mission.require.length && !blocked && !cycle && !skip;
  const hits = present + (success ? 0 : 0);
  const total = mission.require.length;
  const stars = (success ? 3 : present === total ? 2 : present > 0 ? 1 : 0) as 0 | 1 | 2 | 3;
  return { hits: success ? total : hits, total, stars, success };
}

function finish(checks: Check[]): PromptGrade {
  const hits = checks.filter((check) => check.ok).length;
  const total = checks.length;
  const ratio = total === 0 ? 0 : hits / total;
  const stars = (ratio >= 1 ? 3 : ratio >= 0.6 ? 2 : ratio >= 0.3 ? 1 : 0) as 0 | 1 | 2 | 3;
  return { hits, total, stars, checks };
}

export function comboFor(stars: 0 | 1 | 2 | 3, seconds: number): number {
  if (stars < 3) return 1;
  if (seconds <= 30) return 3;
  if (seconds <= 60) return 2;
  return 1;
}

export function pointsFor(hits: number, combo: number): number {
  return hits * 100 * combo;
}

function neighbors(edges: Edge[], from: number): number[] {
  return edges.filter((edge) => edge.from === from).map((edge) => edge.to);
}

function skips(edges: Edge[], must: number, target: number): boolean {
  const seen = new Set<string>();
  function walk(id: number, seenMust: boolean): boolean {
    const key = `${id}:${seenMust ? 1 : 0}`;
    if (seen.has(key)) return false;
    seen.add(key);
    const now = seenMust || id === must;
    if (id === target) return !now;
    return neighbors(edges, id).some((next) => walk(next, now));
  }
  return walk(0, false);
}

function hasCycle(edges: Edge[]): boolean {
  const color = new Map<number, number>();
  function dfs(id: number): boolean {
    color.set(id, 1);
    for (const next of neighbors(edges, id)) {
      const state = color.get(next) ?? 0;
      if (state === 1) return true;
      if (state === 0 && dfs(next)) return true;
    }
    color.set(id, 2);
    return false;
  }
  for (const edge of edges) {
    if ((color.get(edge.from) ?? 0) === 0 && dfs(edge.from)) return true;
  }
  return false;
}
