import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { AiSimulator } from "@/games/ai-simulator/AiSimulator";
import "@/games/ai-simulator/fonts";
import "@/games/ai-simulator/game.css";
import { LoadingScreen } from "@/games/ai-simulator/LoadingScreen";
import { stopMusic } from "@/games/ai-simulator/sfx";
import { type GameMode, type GameRoute, type GameScreen } from "@/games/ai-simulator/screen";
import { PageTitle, useI18n } from "@/lib/i18n";

const SCREENS: GameScreen[] = [
  "home",
  "levels",
  "prompt",
  "agent",
  "free",
  "paywall",
  "stats",
  "badges",
  "daily",
  "time",
  "settings",
  "story",
  "load",
  "arena",
];

function flag(value: unknown): boolean {
  return value === "1" || value === 1 || value === true;
}

export const Route = createFileRoute("/games/")({
  ssr: false,
  validateSearch: (search: Record<string, unknown>) => {
    const rawScreen = search["screen"];
    const raw = typeof rawScreen === "string" ? rawScreen : "home";
    const screen = SCREENS.find((item) => item === raw) ?? "home";
    const mode: GameMode = search["mode"] === "agent" ? "agent" : "prompt";
    const parsed = Number(search["level"]);
    const level = Number.isInteger(parsed) && parsed >= 1 && parsed <= 10 ? parsed : 1;
    return { screen, mode, level, hold: flag(search["hold"]), still: flag(search["still"]) };
  },
  head: () => ({
    meta: [
      { title: "Games — SuperChoice AI" },
      {
        name: "description",
        content:
          "AI Simulator: Neon Bay. Practice prompts and agents, then watch the mission story.",
      },
      { property: "og:title", content: "Games — SuperChoice AI" },
    ],
  }),
  component: GamesPage,
});

function GamesPage() {
  const { t, lang, setLang } = useI18n();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const route: GameRoute =
    search.screen === "home"
      ? { screen: "home", mode: "prompt", level: 1 }
      : { screen: search.screen, mode: search.mode, level: search.level };
  const [intro, setIntro] = useState(search.screen === "home" || search.screen === "load");
  useEffect(() => () => stopMusic(), []);

  function show(next: GameRoute) {
    setIntro(false);
    void navigate({
      to: "/games",
      search: {
        screen: next.screen,
        mode: next.mode,
        level: next.level,
        hold: false,
        still: false,
      },
    });
    window.scrollTo({ top: 0 });
  }

  return (
    <>
      <PageTitle title={`${t("nav.games")} — ${t("brand.mark")}`} />
      {intro ? (
        <LoadingScreen
          hold={search.hold}
          lang={lang}
          onDone={() => {
            setIntro(false);
            if (route.screen === "load") show({ screen: "home", mode: "prompt", level: 1 });
          }}
        />
      ) : (
        <AiSimulator lang={lang} route={route} onRoute={show} onLanguage={setLang} />
      )}
    </>
  );
}
