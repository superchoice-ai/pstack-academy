import { defineConfig, devices, type Project } from "@playwright/test";

/**
 * Device gate for Neon Bay. One project per device x engine.
 *
 * Engines: iOS profiles run on WebKit (what iOS browsers use). Android and desktop Chrome run
 * on Chromium, desktop Safari on WebKit, desktop Firefox on Gecko. Two iOS profiles also run on
 * Chromium so the joystick sees REAL CDP multi-touch at iPhone/iPad sizes.
 *
 * Target: PLAYWRIGHT_BASE_URL (must end with "/") or a local `vite dev` on :5179.
 * GAMES_PATH is "games" for dev and "games/" for the static preview build.
 */
const PORT = 5179;
const baseURL = process.env["PLAYWRIGHT_BASE_URL"] ?? `http://127.0.0.1:${PORT}/`;
const external = Boolean(process.env["PLAYWRIGHT_BASE_URL"]);

const swiftshader = {
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
};

function profile(name: string) {
  const d = devices[name];
  if (!d) throw new Error(`Unknown Playwright device: ${name}`);
  return d;
}

/** An emulated device on its default engine (WebKit for iOS, Chromium for Android/desktop). */
function onDefault(name: string, device: string): Project[] {
  const d = profile(device);
  const chromium = d.defaultBrowserType === "chromium";
  return [{ name, use: { ...d, ...(chromium ? { launchOptions: swiftshader } : {}) } }];
}

/** The same profile forced onto Chromium for real CDP multi-touch. */
function onChromium(name: string, device: string): Project[] {
  const { defaultBrowserType: _ignored, ...rest } = profile(device);
  return [{ name, use: { ...rest, browserName: "chromium", launchOptions: swiftshader } }];
}

// iPad Chrome (CriOS) is WebKit underneath on iPadOS: the bug the user hit.
const CRIOS =
  "Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.6778.73 Mobile/15E148 Safari/604.1";

export default defineConfig({
  testDir: "./e2e/devices",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  retries: 0,
  ...(process.env["PW_WORKERS"] ? { workers: Number(process.env["PW_WORKERS"]) } : {}),
  reporter: [
    ["list"],
    ["json", { outputFile: "test-results/devices.json" }],
    ["html", { open: "never", outputFolder: "playwright-report" }],
  ],
  use: { baseURL, trace: "retain-on-failure", screenshot: "only-on-failure" },
  projects: [
    ...onDefault("iPhone SE", "iPhone SE"),
    ...onDefault("iPhone 15 Pro Max", "iPhone 15 Pro Max"),
    ...onDefault("iPad gen 7 landscape", "iPad (gen 7) landscape"),
    ...onDefault("iPad gen 7 portrait", "iPad (gen 7)"),
    ...onDefault("iPad Pro 11 landscape", "iPad Pro 11 landscape"),
    ...onDefault("iPad Pro 11 portrait", "iPad Pro 11"),
    {
      name: "iPad Pro 11 landscape Chrome (CriOS)",
      use: { ...profile("iPad Pro 11 landscape"), userAgent: CRIOS },
    },
    ...onChromium("iPhone SE [chromium engine]", "iPhone SE"),
    ...onChromium("iPad Pro 11 landscape [chromium engine]", "iPad Pro 11 landscape"),
    ...onDefault("Pixel 7", "Pixel 7"),
    ...onDefault("Galaxy S9+", "Galaxy S9+"),
    { name: "Desktop Chrome", use: { ...profile("Desktop Chrome"), launchOptions: swiftshader } },
    { name: "Desktop Safari", use: { ...profile("Desktop Safari") } },
    {
      name: "Desktop Firefox",
      use: {
        ...profile("Desktop Firefox"),
        launchOptions: {
          firefoxUserPrefs: { "webgl.disabled": false, "webgl.force-enabled": true },
        },
      },
    },
  ],
  ...(external
    ? {}
    : {
        webServer: {
          command: `npm run dev -- --host 127.0.0.1 --port ${PORT} --strictPort`,
          url: baseURL,
          reuseExistingServer: !process.env["CI"],
          timeout: 120_000,
        },
      }),
});
