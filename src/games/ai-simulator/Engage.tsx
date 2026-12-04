import { BADGE_COPY, RANKS as RANK_NAMES, text } from "./text.ts";
import type { Lang } from "./lang.ts";
import { GameHud, usePlayer } from "./Hud.tsx";
import { BADGES, buyCosmetic, rankOf, SHOP } from "./player.ts";
import { blip } from "./sfx.ts";
import type { GameRoute } from "./screen.ts";

export function StatsScreen({ lang, onBack }: { lang: Lang; onBack: () => void }) {
  const player = usePlayer();
  const copy = text(lang);
  const rank = rankOf(player.xp);
  const fastest = Object.entries(player.best).sort((a, b) => a[1].seconds - b[1].seconds)[0];
  const bestCombo = player.history.reduce(
    (max, row) => Math.max(max, row.points > 0 && row.seconds <= 30 && row.stars === 3 ? 3 : 1),
    1,
  );
  const maxPoints = Math.max(1, ...player.history.map((row) => row.points));
  return (
    <main data-screen="stats" className="game">
      <GameHud lang={lang} onBack={onBack} backLabel={copy.backHome} xp={`${player.xp} XP`} />
      <section className="plate engage">
        <p className="kicker">{copy.statsTitle}</p>
        <h1>{RANK_NAMES[rank.id][lang]}</h1>
        <p className="score-line">
          {copy.starsTotal} {player.history.reduce((sum, row) => sum + row.stars, 0)} ·{" "}
          {copy.bestCombo} x{bestCombo}
        </p>
        <p className="dim">
          {copy.streak} {player.streak} {copy.days} · {copy.freeze} {player.freeze} · {copy.energy}{" "}
          {player.energy}
        </p>
        <p className="dim">
          {fastest
            ? `${copy.fastest} ${fastest[0]} ${fastest[1].seconds}${copy.inSeconds}`
            : copy.noTime}
        </p>
        <h2 className="text-xl">{copy.history}</h2>
        <div className="chart" data-testid="history-chart">
          {player.history.slice(0, 10).map((row) => (
            <i
              key={row.at}
              style={{ height: `${Math.max(8, (row.points / maxPoints) * 100)}%` }}
              title={`${row.points}`}
            />
          ))}
        </div>
      </section>
    </main>
  );
}

export function BadgeScreen({ lang, onBack }: { lang: Lang; onBack: () => void }) {
  const player = usePlayer();
  const copy = text(lang);
  return (
    <main data-screen="badges" className="game" data-testid="badge-cabinet">
      <GameHud
        lang={lang}
        onBack={onBack}
        backLabel={copy.backHome}
        xp={`${player.badges.length}/${BADGES.length}`}
      />
      <section className="plate engage">
        <p className="kicker">{copy.cabinet}</p>
        <h1>{copy.cabinetTitle}</h1>
        <ul className="badge-grid">
          {BADGES.map((badge) => {
            const owned = player.badges.includes(badge.id);
            return (
              <li
                key={badge.id}
                className={owned ? "badge owned" : "badge locked"}
                data-badge={badge.id}
                data-owned={owned ? "1" : "0"}
              >
                <b>{owned ? (BADGE_COPY[badge.id]?.name[lang] ?? badge.name) : copy.secret}</b>
                <span>
                  {owned ? copy.unlocked : (BADGE_COPY[badge.id]?.hint[lang] ?? badge.hint)}
                </span>
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}

export function UpgradeRow({ lang }: { lang: Lang }) {
  const player = usePlayer();
  const copy = text(lang);
  const shopName = {
    lights: copy.lights,
    billboard: copy.billboard,
    car: copy.car,
    heli: copy.heli,
    hq: copy.hq,
  };
  return (
    <div className="shop" data-testid="shop">
      <p className="kicker">{copy.shop}</p>
      <div className="level-row">
        {SHOP.map((item) => {
          const owned =
            item.id === "car"
              ? player.cosmetics.car !== "default"
              : item.id === "heli"
                ? player.cosmetics.heli !== "default"
                : player.cosmetics[item.id];
          return (
            <button
              key={item.id}
              type="button"
              className={owned ? "chip chip-on" : "chip"}
              onClick={() => {
                if (buyCosmetic(item.id)) blip("open");
                else blip("lock");
              }}
            >
              {shopName[item.id]} · {owned ? copy.owned : item.cost}
            </button>
          );
        })}
      </div>
      <p className="dim">
        {copy.car}{" "}
        {player.cosmetics.car === "magenta"
          ? copy.colorPink
          : player.cosmetics.car === "cyan"
            ? copy.colorCyan
            : copy.colorStock}{" "}
        · {copy.heli}{" "}
        {player.cosmetics.heli === "magenta"
          ? copy.colorPink
          : player.cosmetics.heli === "cyan"
            ? copy.colorCyan
            : copy.colorStock}
        {player.cosmetics.lights ? ` · ${copy.lightsOn}` : ""}
        {player.cosmetics.hq ? ` · ${copy.hqOn}` : ""}
      </p>
    </div>
  );
}

export function homeLinks(onRoute: (route: GameRoute) => void, lang: Lang) {
  const copy = text(lang);
  return (
    <div className="level-row">
      <button
        type="button"
        className="chip chip-on"
        onClick={() => onRoute({ screen: "daily", mode: "prompt", level: 1 })}
      >
        {copy.daily}
      </button>
      <button
        type="button"
        className="chip"
        onClick={() => onRoute({ screen: "stats", mode: "prompt", level: 1 })}
      >
        {copy.stats}
      </button>
      <button
        type="button"
        className="chip"
        onClick={() => onRoute({ screen: "badges", mode: "prompt", level: 1 })}
      >
        {copy.badges}
      </button>
      <button
        type="button"
        className="chip"
        onClick={() => onRoute({ screen: "time", mode: "prompt", level: 1 })}
      >
        {copy.attack}
      </button>
    </div>
  );
}
