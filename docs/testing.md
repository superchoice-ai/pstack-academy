# Testing Neon Bay across devices

Rule (pstack): every change must pass on every device and platform we ship to, not only
headless Chromium. `npm run test:devices` is that gate.

```bash
npm run test:devices            # starts vite dev on :5179, runs every project
npm run test:devices -- --project="iPhone SE"           # one device
npm run test:devices:report     # device x case table from test-results/devices.json
PLAYWRIGHT_BASE_URL=http://127.0.0.1:8765/pstack-academy/preview/neonbay/ GAMES_PATH=games/ npm run test:devices
```

One-time setup: `npx playwright install --with-deps chromium webkit firefox` (Linux needs the
system libraries `--with-deps` installs). Never point it at the live site: it only tests a local
dev server or a local copy of the preview build.

## Matrix (14 projects, ~4.5 min on a 4-worker box)

| Project                                                           | Engine   | Input                                                     |
| ----------------------------------------------------------------- | -------- | --------------------------------------------------------- |
| iPhone SE, iPhone 15 Pro Max                                      | WebKit   | touch, **emulated** multi-touch                           |
| iPad gen 7 landscape + portrait, iPad Pro 11 landscape + portrait | WebKit   | touch, **emulated**                                       |
| iPad Pro 11 landscape, Chrome (CriOS) UA                          | WebKit   | touch, **emulated** (the browser behind the original bug) |
| iPhone SE, iPad Pro 11 landscape ("chromium engine")              | Chromium | touch, **real** CDP multi-touch at iOS sizes              |
| Pixel 7, Galaxy S9+                                               | Chromium | touch, **real** CDP multi-touch                           |
| Desktop Chrome                                                    | Chromium | keyboard + mouse                                          |
| Desktop Safari                                                    | WebKit   | keyboard + mouse                                          |
| Desktop Firefox                                                   | Gecko    | keyboard + mouse                                          |

Cases per device: games page loads (no console error, no same-origin 4xx/5xx/failed request);
hero image renders (`naturalWidth > 0`, `currentSrc` chosen, **every** srcset candidate
returns 200); language switch for all 10 languages (html `lang`/`dir`, no empty text node, no
`undefined`/`NaN`/`[object`, copy actually changes); arena starts (WebGL canvas, phase `hack`);
keyboard (arrows, WASD, Space); fire button pulses; touch joystick moves the player and lets
go; mouse drag on the joystick (pointer devices); and the joystick regressions: single finger,
stick + fire, fire released first, touchcancel, dropped pointerup (touchend only),
lostpointercapture, stale stick re-grab. `src/test/copy-keys.test.ts` (vitest) checks all 10
languages have every key, so missing copy fails fast even before a browser runs.

## Real versus emulated (read this before trusting a green run)

- **Real:** on Chromium projects with touch, fingers go through CDP `Input.dispatchTouchEvent`.
  The browser itself produces pointer and touch events, including multi-touch and `touchcancel`.
- **Emulated:** WebKit and Firefox have no multi-touch API in Playwright. Fingers are synthetic
  `PointerEvent` + `TouchEvent` dispatched in the page, with touch's implicit capture modelled
  (move/up go to the pointerdown target). WebKit throws on `new Touch`, as iOS Safari does,
  so a plain event carrying `touches`/`changedTouches` is used there.
- **Emulated everywhere, even on Chromium:** dropped pointerup, touchend-only, lost pointer
  capture, and a stale pointer. No browser lets a test withhold these events; they model what
  we believe iPadOS does.
- Playwright's "WebKit" on Linux is the WPE/GTK port, not Safari on iOS. It shares the engine
  family but not iOS gesture handling, the iPadOS edge-swipe/multitasking gestures, Safari's
  audio policy, or real GPU/WebGL. Chrome on iPad is WebKit too, so it behaves like Safari.
- Console noise from third-party Google Fonts and "navigated away" is filtered; same-origin
  errors, page errors and 4xx/5xx are not.

## Remaining gap

Nothing here exercises real iPadOS/iOS Safari multi-touch, a real GPU, real audio, or haptics.
Native apps do not exist yet. When they do, they need a real device or device cloud
(BrowserStack App Automate / Sauce) and platform UI tests (XCUITest on iOS, Espresso on
Android). Until then the checklist below is manual and required before publishing.

## Manual real-device checklist (before publishing a preview or release)

On a real iPad (Safari **and** Chrome), a real iPhone, and one Android phone:

1. Open the preview `/games` page: hero image shows, no broken icon (hard refresh once).
2. Switch language to Thai, Arabic and one more; text shows, nothing blank.
3. Open the 3D arena, tap start: sound plays after the first tap; phone vibrates on hits.
4. Drag the joystick in all 8 directions and let go: the knob returns to centre and the
   player stops.
5. Hold the joystick and tap the pulse button repeatedly with a second finger; lift the
   stick first, then the pulse; then the pulse first, then the stick. The stick must always
   recover.
6. While dragging, swipe up from the bottom edge / Control Centre / app switcher gesture and
   come back: the stick must not stay stuck. Rotate the device mid-drag.
7. Play a full run: dodge, hack three drones, upload, "Mission accomplished".
8. iPad with a hardware keyboard: arrows/WASD move, Space fires.

## Adding a device or case

Add a project in `playwright.config.ts` (`onDefault` or `onChromium`) and a `test` in
`e2e/devices/*.spec.ts`. Use the `fingers` fixture for touch input; it labels the run
`real` or `emulated`. Keep the deploy gate (`scripts/deploy-preview.sh`) green.
