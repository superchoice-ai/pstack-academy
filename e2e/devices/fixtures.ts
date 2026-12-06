import { expect, test as base, type Page } from "@playwright/test";
import { dropped, emulatedFingers, realFingers, type Fingers, type Pt } from "./touch";

export const GAMES = process.env["GAMES_PATH"] ?? "games";
export const LANGS = [
  { id: "th", native: "ไทย" },
  { id: "en", native: "English" },
  { id: "zh", native: "中文" },
  { id: "es", native: "Español" },
  { id: "hi", native: "हिन्दी" },
  { id: "ar", native: "العربية" },
  { id: "fr", native: "Français" },
  { id: "pt", native: "Português" },
  { id: "ru", native: "Русский" },
  { id: "ja", native: "日本語" },
] as const;

/**
 * Console noise from third-party Google Fonts and from headless engines. These are out of scope
 * for the gate: same-origin errors, page errors and 4xx/5xx are not filtered.
 */
const THIRD_PARTY = [
  /fonts\.(googleapis|gstatic)\.com/,
  /downloadable font: download failed/,
  /Failed to preconnect/,
  /Navigated away from page/,
];

type Diag = { problems: string[] };

type Fixtures = {
  /** Fails the test on any console error, page error, or same-origin 4xx/5xx or failed request. */
  diag: Diag;
  isTouch: boolean;
  fingers: Fingers;
};

export const test = base.extend<Fixtures>({
  diag: [
    async ({ page, baseURL }, use) => {
      const origin = new URL(baseURL ?? "http://127.0.0.1").origin;
      const problems: string[] = [];
      const same = (url: string) => url.startsWith(origin);
      page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
      page.on("console", (m) => {
        if (m.type() !== "error") return;
        const text = m.text();
        const url = m.location().url;
        if (url && !same(url)) return;
        if (THIRD_PARTY.some((re) => re.test(text))) return;
        problems.push(`console.error: ${text} ${url}`);
      });
      page.on("response", (r) => {
        if (same(r.url()) && r.status() >= 400) problems.push(`HTTP ${r.status()}: ${r.url()}`);
      });
      page.on("requestfailed", (r) => {
        if (same(r.url()) && r.failure()?.errorText !== "net::ERR_ABORTED")
          problems.push(`requestfailed: ${r.url()} ${r.failure()?.errorText}`);
      });
      await use({ problems });
      expect(problems, "console errors / 404s / failed requests").toEqual([]);
    },
    { auto: true },
  ],
  isTouch: async ({ hasTouch }, use) => use(Boolean(hasTouch)),
  fingers: async ({ page, browserName, isTouch }, use, testInfo) => {
    const f =
      browserName === "chromium" && isTouch ? await realFingers(page) : emulatedFingers(page);
    if (isTouch) testInfo.annotations.push({ type: "input", description: f.kind });
    await use(f);
    await f.reset().catch(() => undefined);
  },
});
export { expect };

export async function openGames(page: Page, query = "") {
  await page.goto(`${GAMES}${query}`, { waitUntil: "domcontentloaded" });
}

/** The real path: loading screen -> "tap to start" -> game home. */
export async function openHome(page: Page) {
  await openGames(page);
  await page.getByTestId("tap-start").click({ force: true, timeout: 20_000 });
  await page.locator('main[data-screen="home"]').waitFor({ timeout: 20_000 });
}

type Arena = {
  phase: string;
  joy: { x: number; y: number };
  player: { x: number; z: number };
  cooldown: number;
};

export async function arenaState(page: Page) {
  return page.evaluate(() => {
    const a = (window as unknown as { __nbArena?: Arena }).__nbArena;
    return {
      phase: a?.phase ?? null,
      joy: a ? { x: +a.joy.x.toFixed(3), y: +a.joy.y.toFixed(3) } : null,
      player: a ? { x: a.player.x, z: a.player.z } : null,
      cooldown: a?.cooldown ?? null,
      stick: Boolean(document.querySelector(".arena-joy")),
    };
  });
}

export async function startArena(page: Page, lang?: string) {
  if (lang) await page.addInitScript((l) => localStorage.setItem("scai-lang", l), lang);
  // remember which pointer the joystick overlay received, for the lost-capture case
  await page.addInitScript(() => {
    document.addEventListener(
      "pointerdown",
      (e) => {
        if ((e.target as Element | null)?.classList?.contains("arena-touch"))
          (window as unknown as { __joyPid?: number }).__joyPid = e.pointerId;
      },
      true,
    );
  });
  await openGames(page, "?screen=arena");
  await page.getByTestId("arena-start").click({ force: true, timeout: 30_000 });
  await expect.poll(async () => (await arenaState(page)).phase, { timeout: 20_000 }).toBe("hack");
  await page.getByTestId("arena-pulse").waitFor();
}

export const joyPid = (page: Page) =>
  page.evaluate(() => (window as unknown as { __joyPid?: number }).__joyPid ?? -1);

/** Finger positions inside the viewport: stick zone (lower-left) and the fire button. */
export async function layout(page: Page) {
  const r = await page.evaluate(() => {
    const t = document.querySelector(".arena-touch")!.getBoundingClientRect();
    const p = document.querySelector('[data-testid="arena-pulse"]')!.getBoundingClientRect();
    const vh = window.innerHeight;
    const y = Math.min(t.y + t.height * 0.78, vh - 40);
    return { x: t.x + t.width * 0.22, y, fx: p.x + p.width / 2, fy: p.y + p.height / 2 };
  });
  const joy = (id: number, dx = 0, dy = 0): Pt => ({ id, x: r.x + dx, y: r.y + dy });
  const fire = (id: number): Pt => ({ id, x: r.fx, y: r.fy });
  return { joy, fire, reach: { dx: 40, dy: -28 } };
}

export const held = (s: Awaited<ReturnType<typeof arenaState>>) =>
  Boolean(s.joy && Math.hypot(s.joy.x, s.joy.y) > 0.05 && s.stick);
export const released = (s: Awaited<ReturnType<typeof arenaState>>) =>
  Boolean(s.joy && Math.hypot(s.joy.x, s.joy.y) <= 0.05 && !s.stick);

export { dropped };
