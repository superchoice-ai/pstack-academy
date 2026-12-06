import { RANKS as RANK_NAMES, text } from "./text.ts";
import type { Lang } from "./lang.ts";
import { homeLinks, UpgradeRow } from "./Engage.tsx";
import { GameHud, usePlayer } from "./Hud.tsx";
import { nextRank, rankOf } from "./player.ts";
import { LangSwitch } from "./Settings.tsx";
import { blip } from "./sfx.ts";
import type { GameRoute } from "./screen.ts";
import { storyBody, storyHome } from "./story.ts";

export function GamesHome({
  lang,
  onRoute,
  onLanguage,
}: {
  lang: Lang;
  onRoute: (route: GameRoute) => void;
  onLanguage: (lang: Lang) => void;
}) {
  const copy = text(lang);
  const player = usePlayer();
  const rank = rankOf(player.xp);
  const upcoming = nextRank(player.xp);
  const modes = [
    { mode: "prompt" as const, index: "01", title: copy.promptName, body: copy.promptBody },
    { mode: "agent" as const, index: "02", title: copy.agentName, body: copy.agentBody },
  ];
  return (
    <main data-screen="home" className="game">
      <GameHud lang={lang} xp="" />
      <LangSwitch lang={lang} onLanguage={onLanguage} />
      <section
        className={`bay-title skin-${player.cosmetics.car} ${player.cosmetics.hq ? "hq-on" : ""}`}
      >
        <img
          className="bay-key"
          src="/art/bay/key-864.webp"
          srcSet="/art/bay/key-480.webp 480w, /art/bay/key-864.webp 864w"
          sizes="(min-width: 768px) 46vw, 100vw"
          alt="AI SIMULATOR: Neon Bay"
          width={864}
          height={1152}
          fetchPriority="high"
          decoding="async"
        />
        <div className="bay-play">
          <h1 className="sr-only">AI SIMULATOR: Neon Bay</h1>
          <p className="kicker">NEON BAY · {RANK_NAMES[rank.id][lang]}</p>
          <p className="title-thai">
            {upcoming
              ? `${copy.nextGoal} ${RANK_NAMES[upcoming.id][lang]} · ${upcoming.xp - player.xp} ${copy.xpLeft}`
              : copy.atTop}
          </p>
          <p className="dim">{copy.freeLine}</p>
          <button
            type="button"
            className="chip"
            onClick={() => onRoute({ screen: "settings", mode: "prompt", level: 1 })}
          >
            {copy.settings}
          </button>
          <UpgradeRow lang={lang} />
          {homeLinks(onRoute, lang)}
          <div className="mission-dock bay-dock">
            {modes.map((mode) => (
              <button
                key={mode.mode}
                type="button"
                className="mission-card"
                onClick={() => {
                  blip("open");
                  onRoute({ screen: "levels", mode: mode.mode, level: 1 });
                }}
              >
                <span className="mission-index">{mode.index}</span>
                <h2>{mode.title}</h2>
                <p>{mode.body}</p>
                <span className="mission-go">{copy.enter}</span>
              </button>
            ))}
            <button
              type="button"
              className="mission-card story-card"
              data-testid="arena-entry"
              onClick={() => {
                blip("open");
                onRoute({ screen: "arena", mode: "prompt", level: 1 });
              }}
            >
              <span className="mission-index">3D</span>
              <h2>{copy.arenaTitle}</h2>
              <p>{copy.arenaBrief}</p>
              <span className="mission-go">{copy.enter}</span>
            </button>
            <button
              type="button"
              className="mission-card story-card"
              data-testid="story-entry"
              onClick={() => {
                blip("open");
                onRoute({ screen: "story", mode: "prompt", level: 1 });
              }}
            >
              <span className="mission-index">03</span>
              <h2>{storyHome[lang]}</h2>
              <p>{storyBody[lang]}</p>
              <span className="mission-go">{copy.enter}</span>
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
