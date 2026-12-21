import { test, expect } from "@playwright/test";

for (const lang of ["fr", "ar"])
  for (const width of [390, 1440]) {
    test("package gallery " + lang + " " + width, async ({ page }, info) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/" + lang + "/produits");
      const gallery = page.locator(".official-gallery");
      const buttons = gallery.locator("button");
      await expect(buttons).toHaveCount(18);
      await expect(gallery.locator(".price,.add")).toHaveCount(0);
      await gallery.scrollIntoViewIfNeeded();
      await gallery.locator("img").evaluateAll((images) =>
        Promise.all(
          images.map((element) => {
            const img = element as HTMLImageElement;
            img.loading = "eager";
            return img.decode();
          }),
        ),
      );
      await expect(gallery).toHaveCSS(
        "direction",
        lang === "ar" ? "rtl" : "ltr",
      );
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      await gallery.screenshot({ path: info.outputPath("photos.png") });
      await buttons.nth(7).click();
      await expect(page.getByRole("dialog")).toContainText(
        lang === "fr" ? "Vinaigre de pomme" : "خل التفاح",
      );
      const href = await page.locator("dialog a").getAttribute("href");
      expect(href).toMatch(/^https:\/\/wa.me\/212697002018\?text=/);
      expect(decodeURIComponent(href!)).toContain("09");
      await page.keyboard.press("Escape");
      // Streaming can send the initial 200 before notFound resolves.
      await page.goto("/" + lang + "/produit/photo-09");
      await expect(page.locator("main h1")).toHaveText("404");
      await expect(page.locator("main button,script[type='application/ld+json']")).toHaveCount(0);
    });
  }
test("staff can complete a draft with no assumed sales data", async ({
  page,
}) => {
  await page.goto("/fr/compte");
  await page.locator("input[name=email]").first().fill("admin@example.test");
  await page
    .locator("input[name=password]")
    .fill(process.env.DEMO_ADMIN_PASSWORD!);
  await page.getByRole("button", { name: "Connexion" }).click();
  await page.getByText("Administration", { exact: true }).click();
  await page.getByRole("button", { name: "Produits", exact: true }).click();
  await page.locator(".drafts summary").click();
  const drafts = page.locator(".drafts button");
  await expect(drafts).toHaveCount(18);
  const modal = page.getByRole("dialog");
  await drafts.first().click();
  for (const key of [
    "namefr",
    "namear",
    "stock0",
    "price0",
    "grams0",
    "category",
  ])
    await expect(modal.locator("[name=" + key + "]")).toHaveValue("");
  await expect(modal.locator("[name=active]")).not.toBeChecked();
  await expect(modal.locator("[name=id]")).toHaveValue("photo-02");
  await expect(modal.locator("[name=Photos]")).toHaveValue(
    "/images/official/02.webp",
  );
  await page.keyboard.press("Escape");
  await drafts.nth(11).click();
  await expect(modal.locator("[name=grams0]")).toHaveValue("500");
  await expect(modal.locator("[name=namear]")).toHaveValue(
    "ملح الهيمالايا الوردي",
  );
});
