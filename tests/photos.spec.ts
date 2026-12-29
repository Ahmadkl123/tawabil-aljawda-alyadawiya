import { test, expect } from "@playwright/test";

for (const lang of ["fr", "ar"])
  for (const width of [390, 1440]) {
    test("package gallery " + lang + " " + width, async ({ page }, info) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/" + lang + "/produits");
      const gallery = page.locator(".official-gallery");
      const buttons = gallery.locator(".photo-zoom");
      await expect(buttons).toHaveCount(88);
      await expect(gallery.locator(".price")).toHaveCount(88);
      expect((await gallery.innerText()).match(/500/g)).toHaveLength(1);
      await expect(
        gallery.locator(".purchase-buttons button:disabled"),
      ).toHaveCount(176);
      await expect(gallery).toContainText(
        lang === "fr"
          ? "Vente en ligne indisponible"
          : "الشراء عبر الموقع غير متاح",
      );
      await expect(gallery.locator(".buy").first()).toHaveText(
        lang === "fr" ? "BUY" : "اشتر الآن",
      );
      await expect(gallery.locator(".add").first()).toHaveText(
        lang === "fr" ? "AJOUTER AU PANIER" : "أضف إلى السلة",
      );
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
      await buttons.nth(6).click();
      await expect(page.getByRole("dialog")).toContainText(
        lang === "fr" ? "Vinaigre de cidre" : "خل التفاح",
      );
      const href = await page.locator("dialog a").getAttribute("href");
      expect(href).toMatch(/^https:\/\/wa.me\/212697002018\?text=/);
      expect(decodeURIComponent(href!)).toContain("09");
      await page.keyboard.press("Escape");
      await expect(gallery).not.toContainText(/Photo \d|الصورة \d/);
      await expect(
        page.locator("article:has(img[src='/images/products/cumin-graines.webp'])"),
      ).toContainText(lang === "fr" ? "Cumin moulu" : "الكمون المطحون");
      await expect(gallery).toContainText(
        lang === "fr" ? "Pois chiches" : "الحمص",
      );
      await page
        .locator("main input[type=search]")
        .fill(lang === "ar" ? "fenouil" : "النافع");
      await expect(gallery.locator("img")).toHaveCount(1);
      await expect(gallery.locator("img").first()).toHaveAttribute(
        "alt",
        lang === "ar" ? "النافع" : "Graines de fenouil",
      );
      // Streaming can send the initial 200 before notFound resolves.
      await page.goto("/" + lang + "/produit/photo-09");
      await expect(page.locator("main h1")).toHaveText("404");
      await expect(
        page.locator("main button,script[type='application/ld+json']"),
      ).toHaveCount(0);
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
  await expect(drafts).toHaveCount(89);
  const modal = page.getByRole("dialog");
  await drafts.first().click();
  await expect(modal.locator("[name=namefr]")).toHaveValue("Poivre noir moulu");
  await expect(modal.locator("[name=namear]")).toHaveValue("الإبزار المطحون");
  await expect(modal.locator("[name=category]")).toHaveValue("epices");
  await expect(modal.locator("[name=ownerConfirmed]")).toHaveAttribute(
    "required",
    "",
  );
  for (const key of ["stock0", "price0", "grams0"])
    await expect(modal.locator("[name=" + key + "]")).toHaveValue("");
  await expect(modal.locator("[name=active]")).not.toBeChecked();
  await expect(modal.locator("[name=id]")).toHaveValue("photo-03");
  await expect(modal.locator("[name=Photos]")).toHaveValue(
    "/images/products/sachet-epices-37.webp",
  );
  await page.keyboard.press("Escape");
  await drafts.nth(11).click();
  await expect(modal.locator("[name=grams0]")).toHaveValue("500");
  await expect(modal.locator("[name=namear]")).toHaveValue(
    "ملح الهيمالايا الوردي",
  );
});
