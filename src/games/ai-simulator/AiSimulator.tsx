import { lazy, Suspense } from "react";
import type { Lang } from "./lang.ts";
import { SettingsScreen } from "./Settings.tsx";
import { AgentBuilder } from "./AgentBuilder.tsx";
import { BadgeScreen, StatsScreen } from "./Engage.tsx";
import { FreeLevel } from "./FreeLevel.tsx";
import { GamesHome } from "./GamesHome.tsx";
import { LevelSelect } from "./LevelSelect.tsx";
import { Paywall } from "./Paywall.tsx";
import { dailyChallenge } from "./player.ts";
import { readCleared } from "./progress.ts";
import { MissionStory } from "./MissionStory.tsx";
import { PromptMission } from "./PromptMission.tsx";
import { isPlayable } from "./entitlement.ts";
import { levelsRoute, type GameMode, type GameRoute } from "./screen.ts";

export type { GameRoute };

// three.js is only fetched when the 3D mission opens
const HarborArena = lazy(() => import("./arena/HarborArena.tsx"));

/**
 * Portable games surface. It does not import the site router.
 * A later pstack-academy route should render this and pass navigation in.
 */
export function AiSimulator({
  lang,
  route,
  onRoute,
  onLanguage,
}: {
  lang: Lang;
  route: GameRoute;
  onRoute: (route: GameRoute) => void;
  onLanguage: (lang: Lang) => void;
}) {
  const { screen, mode, level } = route;
  const backToLevels = () => onRoute(levelsRoute(mode));

  if (screen === "arena")
    return (
      <Suspense fallback={<main className="arena" data-screen="arena" />}>
        <HarborArena lang={lang} onBack={() => onRoute({ screen: "home", mode, level: 1 })} />
      </Suspense>
    );
  if (screen === "settings")
    return (
      <SettingsScreen
        lang={lang}
        onLanguage={onLanguage}
        onBack={() => onRoute({ screen: "home", mode, level: 1 })}
      />
    );
  if (screen === "stats")
    return <StatsScreen lang={lang} onBack={() => onRoute({ screen: "home", mode, level: 1 })} />;
  if (screen === "badges")
    return <BadgeScreen lang={lang} onBack={() => onRoute({ screen: "home", mode, level: 1 })} />;
  if (screen === "daily") {
    const daily = dailyChallenge(lang);
    if (daily.mode === "agent") {
      return (
        <AgentBuilder
          key={daily.date}
          lang={lang}
          level={daily.level}
          daily
          onBack={() => onRoute({ screen: "home", mode, level: 1 })}
        />
      );
    }
    return (
      <PromptMission
        key={daily.date}
        lang={lang}
        level={daily.level}
        dailyWord={daily.word}
        dailyAccept={daily.accept}
        onBack={() => onRoute({ screen: "home", mode, level: 1 })}
      />
    );
  }
  if (screen === "time") {
    if (!readCleared().has(`${mode}:${level}`)) {
      return (
        <LevelSelect
          lang={lang}
          mode={mode}
          onBack={() => onRoute({ screen: "home", mode, level: 1 })}
          onOpen={(next) => onRoute({ screen: "time", mode, level: next })}
          onUnlock={(next) => onRoute({ screen: "paywall", mode, level: next })}
        />
      );
    }
    if (mode === "agent")
      return (
        <AgentBuilder
          key={`time-${level}`}
          lang={lang}
          level={level}
          attack
          onBack={backToLevels}
        />
      );
    return (
      <PromptMission key={`time-${level}`} lang={lang} level={level} attack onBack={backToLevels} />
    );
  }
  if (screen === "levels") {
    return (
      <LevelSelect
        key={lang}
        lang={lang}
        mode={mode}
        onBack={() => onRoute({ screen: "home", mode, level: 1 })}
        onOpen={(next) => onRoute(openFree(mode, next))}
        onUnlock={(next) => onRoute({ screen: "paywall", mode, level: next })}
      />
    );
  }
  if (screen === "paywall") {
    return <Paywall key={lang} lang={lang} mode={mode} level={level} onBack={backToLevels} />;
  }
  if ((screen === "prompt" || screen === "agent" || screen === "free") && !isPlayable(level)) {
    return <Paywall key={lang} lang={lang} mode={mode} level={level} onBack={backToLevels} />;
  }
  if (screen === "free") {
    return (
      <FreeLevel
        key={`${lang}-${level}`}
        lang={lang}
        mode={mode}
        level={level}
        onBack={backToLevels}
      />
    );
  }
  if (screen === "story") {
    return (
      <MissionStory
        key={`${lang}-${level}`}
        lang={lang}
        scene={level}
        onHome={() => onRoute({ screen: "home", mode, level: 1 })}
        onScene={(next) => onRoute({ screen: "story", mode, level: next })}
      />
    );
  }
  if (screen === "prompt")
    return (
      <PromptMission key={`${lang}-${level}`} lang={lang} level={level} onBack={backToLevels} />
    );
  if (screen === "agent")
    return (
      <AgentBuilder key={`${lang}-${level}`} lang={lang} level={level} onBack={backToLevels} />
    );
  return <GamesHome lang={lang} onRoute={onRoute} onLanguage={onLanguage} />;
}

function openFree(mode: GameMode, level: number): GameRoute {
  if (!isPlayable(level)) return { screen: "paywall", mode, level };
  return { screen: mode, mode, level };
}
