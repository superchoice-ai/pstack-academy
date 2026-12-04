import { text } from "./text.ts";
import { LANGUAGES, type Lang } from "./lang.ts";
import { GameHud } from "./Hud.tsx";

export function LangSwitch({ lang, onLanguage }: { lang: Lang; onLanguage: (lang: Lang) => void }) {
  const copy = text(lang);
  return (
    <div className="lang-switch" data-testid="lang-switch">
      <p className="kicker">{copy.langLabel}</p>
      <div className="level-row">
        {LANGUAGES.map((item) => (
          <button
            key={item.id}
            type="button"
            className={item.id === lang ? "chip chip-on" : "chip"}
            aria-pressed={item.id === lang}
            onClick={() => onLanguage(item.id)}
          >
            {item.native}
          </button>
        ))}
      </div>
    </div>
  );
}

export function SettingsScreen({
  lang,
  onLanguage,
  onBack,
}: {
  lang: Lang;
  onLanguage: (lang: Lang) => void;
  onBack: () => void;
}) {
  const copy = text(lang);
  return (
    <main data-screen="settings" className="game">
      <GameHud lang={lang} onBack={onBack} backLabel={copy.backHome} xp="" />
      <section className="plate engage">
        <p className="kicker">{copy.settings}</p>
        <h1>{copy.langLabel}</h1>
        <p className="dim">{copy.settingsLead}</p>
        <LangSwitch lang={lang} onLanguage={onLanguage} />
      </section>
    </main>
  );
}
