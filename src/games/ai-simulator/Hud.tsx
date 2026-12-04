import { useSyncExternalStore } from "react";
import { RANKS as RANK_NAMES, text } from "./text.ts";
import type { Lang } from "./lang.ts";
import { getPlayer, rankOf, subscribePlayer } from "./player.ts";
import { isMuted, subscribeMuted, toggleMuted } from "./sfx.ts";

export function usePlayer() {
  return useSyncExternalStore(subscribePlayer, getPlayer, getPlayer);
}

export function useMuted(): boolean {
  return useSyncExternalStore(subscribeMuted, isMuted, () => false);
}

export function SoundButton({ lang }: { lang: Lang }) {
  const muted = useMuted();
  const copy = text(lang);
  const label = muted ? copy.unmute : copy.mute;
  return (
    <button
      type="button"
      className="hud-sound"
      aria-pressed={!muted}
      aria-label={label}
      onClick={() => toggleMuted()}
    >
      {muted ? "🔇" : "🔊"}
    </button>
  );
}

export function GameHud({
  lang,
  onBack,
  backLabel,
  xp,
  stars = 0,
}: {
  lang: Lang;
  onBack?: () => void;
  backLabel?: string;
  xp: string;
  stars?: number;
}) {
  const player = usePlayer();
  const copy = text(lang);
  const rank = rankOf(player.xp);
  return (
    <div className="game-hud">
      {onBack ? (
        <button type="button" className="hud-back" onClick={onBack}>
          {backLabel}
        </button>
      ) : (
        <span className="hud-mark">
          <img src="/art/guide.jpg" alt="" />
        </span>
      )}
      <span className="hud-xp" data-testid="rank">
        {RANK_NAMES[rank.id][lang]}
      </span>
      <span className="hud-xp" data-testid="streak">
        {copy.streak} {player.streak}
      </span>
      <span className="hud-xp" data-testid="energy">
        {copy.energyChip} {player.energy}
      </span>
      <span className="hud-xp">{xp}</span>
      <span className="hud-stars" aria-label={`${stars} / 3`}>
        {[1, 2, 3].map((star) => (star <= stars ? "★" : "☆")).join(" ")}
      </span>
      <SoundButton lang={lang} />
    </div>
  );
}
