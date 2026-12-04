const KEY = "ai-sim-cleared";

export function readCleared(): Set<string> {
  try {
    const raw = localStorage.getItem(KEY);
    const list = raw ? (JSON.parse(raw) as string[]) : [];
    return new Set(list);
  } catch {
    return new Set();
  }
}

export function markCleared(mode: string, level: number): void {
  const next = readCleared();
  next.add(`${mode}:${level}`);
  localStorage.setItem(KEY, JSON.stringify([...next]));
}
