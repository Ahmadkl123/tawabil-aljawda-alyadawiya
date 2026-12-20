import { test, expect } from "@playwright/test";

for (const lang of ["fr", "ar"]) {
  test(
    "keyboard, collections, recipes and errors " + lang,
    async ({ page }) => {
      const ar = lang === "ar";
      await page.setViewportSize({ width: ar ? 390 : 1440, height: 900 });
      await page.goto("/" + lang);
      await page.locator("header").waitFor();
      await page.keyboard.press("Tab");
      await expect(page.locator(".skip-link")).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(page.locator("#content")).toBeFocused();
      const tiles = page.locator(".tile .art");
      for (const tile of (await tiles.all()).slice(0, 3)) {
        await tile.scrollIntoViewIfNeeded();
        const visible = await tile.evaluate((el) => {
          const frame = el.getBoundingClientRect(),
            img = el.querySelector("img")!.getBoundingClientRect();
          return img.left <= frame.left + 1 && img.right >= frame.right - 1;
        });
        expect(visible).toBeTruthy();
      }
      await page.locator("main a[href$='categorie=couscous']").click();
      await expect(page.locator("article")).toHaveCount(1);
      await page.goto("/" + lang + "/recettes");
      await page.locator("main .tile").first().click();
      await expect(page.locator("main h1")).toBeVisible();
      await expect(page.locator("main ol li").nth(1)).toBeVisible();
      await expect(page.locator("main article")).toHaveCount(2);
      await page.locator("main article .add").first().click();
      const drawer = page.getByRole("dialog");
      await expect(drawer.locator(".line")).toHaveCount(1);
      await drawer.getByLabel(ar ? "إغلاق" : "Fermer").click();
      await page.goto("/" + lang + "/no-such-page");
      await expect(
        page.getByRole("link", {
          name: ar ? "الرئيسية" : "Accueil",
          exact: true,
        }),
      ).toHaveAttribute("href", "/" + lang);
    },
  );
}
