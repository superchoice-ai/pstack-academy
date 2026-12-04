/** How many levels ship to every player. Paid mission bodies are not in this module. */
export const FREE_LEVEL_COUNT = 2;
export const LEVEL_COUNT = 10;

export function isFreeLevel(level: number): boolean {
  return level >= 1 && level <= FREE_LEVEL_COUNT;
}

export function hasPass(): boolean {
  try {
    return localStorage.getItem("ai-sim-pass") === "1";
  } catch {
    return false;
  }
}

export function isPlayable(level: number): boolean {
  return isFreeLevel(level) || hasPass();
}
