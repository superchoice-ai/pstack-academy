import { expect, GAMES, LANGS, openGames, openHome, startArena, test } from "./fixtures";

test.describe("games page", () => {
  test("loads with no console errors, 404s or failed requests", async ({ page }) => {
    await openGames(page);
    await expect(page.locator('main[data-screen="load"]')).toBeVisible();
    await openHome(page);
    await expect(page.getByTestId("arena-entry")).toBeVisible();
  });

  test("hero image renders and every srcset candidate resolves", async ({ page }) => {
    await openHome(page);
    const hero = page.locator("img.bay-key");
    await expect(hero).toBeVisible();
    await expect
      .poll(() => hero.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0))
      .toBe(true);
    const info = await hero.evaluate((i: HTMLImageElement) => ({
      current: i.currentSrc,
      natural: i.naturalWidth,
      dpr: window.devicePixelRatio,
      candidates: i.srcset
        .split(",")
        .map((c) => c.trim().split(/\s+/)[0] ?? "")
        .filter(Boolean)
        .map((u) => new URL(u, document.baseURI).href),
    }));
    expect(info.current, "currentSrc chosen by the browser").toMatch(/\/art\/bay\/key-\d+\.webp$/);
    expect(info.candidates.length).toBeGreaterThan(1);
    // a high-DPR iPad picks the larger candidate: each one must exist, not only the chosen one
    for (const url of [info.current, ...info.candidates]) {
      const res = await page.request.get(url);
      expect(res.status(), url).toBe(200);
    }
    const box = await hero.boundingBox();
    expect(box && box.width > 40 && box.height > 40).toBe(true);
  });

  test("language switch works for all 10 languages with no missing text", async ({ page }) => {
    await openHome(page);
    const bag = page.locator('main[data-screen="home"]');
    const seen = new Map<string, string>();
    for (const l of LANGS) {
      await page
        .getByTestId("lang-switch")
        .getByRole("button", { name: l.native, exact: true })
        .click();
      await expect(page.locator("html")).toHaveAttribute("lang", l.id);
      await expect(page.locator("html")).toHaveAttribute("dir", l.id === "ar" ? "rtl" : "ltr");
      await expect(page.getByTestId("lang-switch").locator(".chip-on")).toHaveText(l.native);
      const text = (await bag.innerText()).trim();
      expect(text, `${l.id}: placeholder text`).not.toMatch(/undefined|\bNaN\b|\[object|\bnull\b/);
      const empty = await bag.evaluate((el) =>
        [...el.querySelectorAll("h1,h2,h3,p")]
          .filter((n) => !(n.textContent ?? "").trim() && !n.querySelector("img,svg"))
          .map((n) => n.outerHTML.slice(0, 80)),
      );
      expect(empty, `${l.id}: empty text nodes (missing key)`).toEqual([]);
      seen.set(l.id, text);
    }
    // each language actually changed the copy
    const english = seen.get("en");
    for (const l of LANGS) if (l.id !== "en") expect(seen.get(l.id), l.id).not.toBe(english);
    // persisted choice survives a reload
    await page
      .getByTestId("lang-switch")
      .getByRole("button", { name: "日本語", exact: true })
      .click();
    await page.goto(`${GAMES}?screen=settings`);
    await expect(page.locator("html")).toHaveAttribute("lang", "ja");
  });

  for (const l of ["th", "ar"] as const) {
    test(`arena copy renders in ${l}`, async ({ page }) => {
      await startArena(page, l);
      await expect(page.locator("html")).toHaveAttribute("lang", l);
      await expect(page.getByTestId("arena-pulse")).not.toBeEmpty();
      expect((await page.getByTestId("arena-pulse").innerText()).trim().length).toBeGreaterThan(0);
    });
  }
});
