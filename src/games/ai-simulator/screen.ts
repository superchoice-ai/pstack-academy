export type GameMode = "prompt" | "agent";

export type GameScreen =
  | "home"
  | "levels"
  | "prompt"
  | "agent"
  | "free"
  | "paywall"
  | "stats"
  | "badges"
  | "daily"
  | "time"
  | "settings"
  | "story"
  | "load"
  | "arena";

export type GameRoute = {
  screen: GameScreen;
  mode: GameMode;
  level: number;
};

export function homeRoute(): GameRoute {
  return { screen: "home", mode: "prompt", level: 1 };
}

export function levelsRoute(mode: GameMode): GameRoute {
  return { screen: "levels", mode, level: 1 };
}
