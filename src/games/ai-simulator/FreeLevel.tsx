import type { UiLang } from "./lang.ts";
import { gameCopy } from "./copy.ts";
import type { GameMode } from "./screen.ts";

export function FreeLevel({
  lang,
  mode,
  level,
  onBack,
}: {
  lang: UiLang;
  mode: GameMode;
  level: number;
  onBack: () => void;
}) {
  const copy = gameCopy(lang);
  const name = copy[mode].syllabus[level - 1] ?? copy[mode].title;
  return (
    <main data-screen="free" className="game">
      <button type="button" onClick={onBack} className="hud-back m-3">
        {copy.offer.backLevels}
      </button>
      <p className="mt-5 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
        {copy.offer.free} · {String(level).padStart(2, "0")}
      </p>
      <h1 className="mt-2 text-4xl leading-[1.32] md:text-5xl">{name}</h1>
      <p className="mt-4 leading-relaxed text-muted-foreground">{copy.offer.freeSample[mode]}</p>
      <p className="mt-6 text-sm leading-relaxed text-muted-foreground">{copy.scripted}</p>
    </main>
  );
}
