import { test, expect } from "@playwright/test";
for (const [lang, width] of [
  ["fr", 1440],
  ["ar", 390],
  ["fr", 375],
  ["ar", 1280],
] as const)
  test("home " + lang + " " + width, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 960 });
    await page.goto("/" + lang);
    await expect(page.locator("h1")).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator("html")).toHaveAttribute(
      "dir",
      lang === "ar" ? "rtl" : "ltr",
    );
    await page
      .locator(".tile img")
      .first()
      .evaluate((img) => (img as HTMLImageElement).decode());
    await page.screenshot({ path: info.outputPath("home.png") });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  });
test("filters, detail, persistent basket, coupon and COD", async ({ page }) => {
  await page.goto("/fr");
  await page.getByRole("link", { name: "Découvrir nos produits" }).click();
  await page.getByRole("searchbox").fill("فلفل أحمر");
  await expect(page.locator("article")).toHaveCount(1);
  await page
    .getByRole("link", { name: "Paprika doux", exact: true })
    .last()
    .click();
  await page.getByRole("button", { name: "250 g" }).click();
  await page.getByRole("button", { name: "+", exact: true }).click();
  await page
    .getByRole("button", { name: "Ajouter au panier", exact: true })
    .first()
    .click();
  await page.getByText("Voir le panier").click();
  await page.waitForURL("**/panier");
  await page.reload();
  await page.getByLabel("Poids").selectOption("paprika-100");
  await page.getByLabel("Ville de livraison").selectOption("rabat");
  await page.getByLabel("Code promo").fill("DEMO10");
  await page.getByText("Appliquer").click();
  await expect(page.getByText(/48[,.]8/)).toBeVisible();
  await page.getByText("Passer la commande").click();
  await page.waitForURL("**/commande");
  await page.reload();
  await expect(page.getByLabel("Ville de livraison")).toHaveValue("rabat");
  await expect(page.getByText(/48[,.]8/)).toBeVisible();
  await page.getByLabel("Nom complet").fill("Local Test");
  await page.getByLabel("Téléphone").fill("0600000000");
  await page.getByLabel("Adresse de livraison").fill("Adresse de test");
  await page.getByRole("button", { name: "Confirmer la commande" }).click();
  await expect(
    page.getByRole("heading", { name: "Commande enregistrée" }),
  ).toBeVisible();
  const reference = await page.locator("main code").innerText();
  await page.goto("/ar/compte");
  await page.getByLabel("المرجع").fill("invalid");
  await page.getByRole("button", { name: "تتبع", exact: true }).click();
  await expect(page.getByText("مرجع غير معروف")).toBeVisible();
  await page.getByLabel("المرجع").fill(reference);
  await page.getByRole("button", { name: "تتبع", exact: true }).click();
  await expect(page.getByText("قيد الانتظار")).toBeVisible();
});
test("mobile filters, wishlist and language", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/fr/produits");
  await page.getByRole("button", { name: "Filtres" }).click();
  await page
    .getByRole("dialog")
    .getByLabel("Collection")
    .selectOption("couscous");
  await page.getByText(/Afficher/).click();
  await expect(page.locator("article")).toHaveCount(1);
  await page.locator("article").getByLabel("Favoris").click();
  await page.getByLabel("Menu", { exact: true }).click();
  await page.getByRole("dialog").getByText("العربية").click();
  await page.waitForURL("**/ar/produits");
  await page.goto("/");
  await page.waitForURL("**/ar");
  await page.goto("/ar/favoris");
  await expect(page.locator("article")).toHaveCount(1);
});
