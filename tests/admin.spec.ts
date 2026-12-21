import { test, expect } from "@playwright/test";
test("admin protection, inventory editing, settings and sign-out", async ({
  page,
}, info) => {
  await page.goto("/fr/admin");
  await expect(page).toHaveURL(/\/fr\/compte/);
  await page
    .getByLabel("E-mail", { exact: true })
    .first()
    .fill("admin@example.test");
  await page.getByLabel(/Mot de passe/).fill(process.env.DEMO_ADMIN_PASSWORD!);
  await page.getByRole("button", { name: "Connexion" }).click();
  await page.getByText("Administration", { exact: true }).click();
  await expect(page.getByText("Ventes mensuelles")).toBeVisible();
  await page.screenshot({ path: info.outputPath("overview.png") });
  await page.getByRole("button", { name: "Produits" }).click();
  await page.getByRole("searchbox").fill("curcuma");
  await page.getByLabel("Modifier").click();
  const modal = page.getByRole("dialog");
  await modal.getByLabel("Stock").first().fill("3");
  await modal.getByRole("button", { name: "Enregistrer" }).click();
  await expect(modal).toHaveCount(0);
  await expect(page.getByText(/× 3 /)).toBeVisible();
  await page.getByRole("button", { name: "Paramètres" }).click();
  await page.locator('textarea[name="announcementfr"]').fill("Aperçu local");
  await page.locator('textarea[name="announcementar"]').fill("معاينة");
  await page.locator("[name=phone]").fill("06 66 50 35 62");
  await page
    .locator("[name=facebook]")
    .fill("https://facebook.com.example.test/test/");
  await page.getByRole("button", { name: "Enregistrer" }).click();
  await expect(page.getByRole("alert")).toBeVisible();
  await page.locator("[name=facebook]").fill("https://www.facebook.com/test/");
  await page.getByRole("button", { name: "Enregistrer" }).click();
  await expect(page.getByRole("status")).toBeVisible();
  await page.goto("/fr/compte");
  await expect(page.locator(".announcement")).toContainText("Aperçu local");
  await expect(
    page.locator('footer a[href="https://www.facebook.com/test/"]'),
  ).toBeVisible();
  await expect(
    page.locator('footer a[href="tel:+212666503562"]'),
  ).toBeVisible();
  await page.goto("/fr/admin");
  await page.getByRole("button", { name: "Paramètres" }).click();
  await page.locator('textarea[name="announcementfr"]').fill("");
  await page
    .locator("[name=facebook]")
    .fill("https://www.facebook.com/twabl.aljwdt.alydwyt/");
  await page.locator('textarea[name="announcementar"]').fill("");
  await page.getByRole("button", { name: "Enregistrer" }).click();
  await expect(page.getByRole("status")).toBeVisible();
  await page.goto("/fr/compte");
  await expect(page.locator(".announcement")).toContainText(
    "Paiement à la livraison",
  );
  await page.getByText("Se déconnecter").click();
  await expect(page.getByRole("button", { name: "Connexion" })).toBeVisible();
  await page.goto("/ar/admin");
  await expect(page).toHaveURL(/\/ar\/compte/);
});
