import { useEffect, useState } from "react";
import { text } from "./text.ts";
import type { Lang } from "./lang.ts";
import { missionAt } from "./bay.ts";
import { GameHud } from "./Hud.tsx";
import { blip } from "./sfx.ts";
import type { GameMode } from "./screen.ts";

type Method = "stripe" | "promptpay";

export function Paywall({
  lang,
  mode,
  level,
  onBack,
}: {
  lang: Lang;
  mode: GameMode;
  level: number;
  onBack: () => void;
}) {
  const copy = text(lang);
  const found = missionAt(mode, level);
  const name = found.title[lang];
  const [method, setMethod] = useState<Method>("stripe");
  const [email, setEmail] = useState("");
  const [online, setOnline] = useState(() => navigator.onLine);

  useEffect(() => {
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    window.addEventListener("online", up);
    window.addEventListener("offline", down);
    return () => {
      window.removeEventListener("online", up);
      window.removeEventListener("offline", down);
    };
  }, []);

  return (
    <main data-screen="paywall" className="game">
      <GameHud lang={lang} onBack={onBack} backLabel={copy.backLevels} xp="" />
      <div className="pay-hero">
        <img src="/art/sunset.jpg" alt="" />
      </div>
      <div className="pay-grid">
        <section className="plate">
          <p className="kicker">{copy.payKicker}</p>
          <h1>{copy.payTitle}</h1>
          <p className="dim mt-2">
            {copy.chosen} {mode === "prompt" ? copy.promptName : copy.agentName} ·{" "}
            {String(level).padStart(2, "0")} {name}
          </p>
          <p className="price mt-3">{copy.price}</p>
          <p className="dim">{copy.priceNote}</p>
          <ul className="mt-3 space-y-1">
            {[copy.includes1, copy.includes2].map((item) => (
              <li key={item} className="check">
                ✓ {item}
              </li>
            ))}
          </ul>
        </section>
        <section className="plate">
          <label className="kicker" htmlFor="unlock-email">
            {copy.email}
          </label>
          <input
            id="unlock-email"
            type="email"
            autoComplete="off"
            value={email}
            placeholder={copy.emailPlaceholder}
            className="field mt-2"
            onChange={(event) => setEmail(event.target.value)}
          />
          <p className="kicker mt-4">{copy.payWith}</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button
              type="button"
              aria-pressed={method === "stripe"}
              className={method === "stripe" ? "method method-on" : "method"}
              onClick={() => {
                blip("tap");
                setMethod("stripe");
              }}
            >
              <strong>{copy.stripe}</strong>
              <span className="dim">{copy.stripeNote}</span>
            </button>
            <button
              type="button"
              aria-pressed={method === "promptpay"}
              className={method === "promptpay" ? "method method-on" : "method"}
              onClick={() => {
                blip("tap");
                setMethod("promptpay");
              }}
            >
              <span className="flex items-center justify-between gap-2">
                <strong>{copy.promptpay}</strong>
                <span className="qr">{copy.qr}</span>
              </span>
              <span className="dim">{copy.promptpayNote}</span>
            </button>
          </div>
          <button
            type="button"
            className="play-btn mt-4 w-full"
            disabled={!online}
            onClick={() => blip("lock")}
          >
            {online ? copy.checkout : copy.offlineBuy}
          </button>
          <p className="dim mt-2">
            {copy.mockNote} {copy.offlineLevels}
          </p>
        </section>
      </div>
    </main>
  );
}
