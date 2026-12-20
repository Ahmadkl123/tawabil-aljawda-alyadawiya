import { test, expect } from "@playwright/test";
test("signed-in order, fulfillment, CSV and verified review moderation", async ({
  page,
}) => {
  await page.goto("/fr/compte");
  await page.locator("input[name=email]").first().fill("admin@example.test");
  await page
    .locator("input[name=password]")
    .fill(process.env.DEMO_ADMIN_PASSWORD!);
  await page.getByRole("button", { name: "Connexion" }).click();
  await expect(page.getByText("Administration", { exact: true })).toBeVisible();
  await page.goto("/fr/produit/cumin");
  await page.getByRole("button", { name: "Acheter maintenant" }).click();
  await page.getByLabel("Ville de livraison").selectOption("rabat");
  await page.getByLabel("Nom complet").fill("Test Livraison");
  await page.getByLabel("Téléphone").fill("0600000000");
  await page.getByLabel("Adresse de livraison").fill("Adresse locale");
  await page.getByRole("button", { name: "Confirmer la commande" }).click();
  await expect(
    page.getByRole("heading", { name: "Commande enregistrée" }),
  ).toBeVisible();
  await page.goto("/fr/admin");
  await page.getByRole("button", { name: "Commandes" }).click();
  await page.getByRole("searchbox").fill("Test Livraison");
  const download = page.waitForEvent("download");
  await page.getByText("CSV", { exact: true }).click();
  expect((await download).suggestedFilename()).toBe("commandes.csv");
  await page
    .locator("summary")
    .filter({ hasText: "Test Livraison" })
    .first()
    .click();
  await page
    .getByLabel("État de la commande")
    .first()
    .selectOption("delivered");
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Valider" }).first().click();
  await expect(page.locator("summary").first()).toContainText("Livrée");
  await page.goto("/fr/compte");
  await page.locator("summary").first().click();
  await page.getByLabel("Pseudonyme public").fill("Test");
  await page.getByLabel("Votre avis").fill("Texte temporaire de test");
  await page.getByRole("button", { name: "Envoyer mon avis" }).click();
  await expect(page.getByText("Avis envoyé pour vérification.")).toBeVisible();
  await page.goto("/fr");
  await expect(page.getByText(/Texte temporaire/)).toHaveCount(0);
  await page.goto("/fr/admin");
  await page.getByRole("button", { name: "Avis" }).click();
  await page.getByText("Publier").click();
  await expect(page.getByText("Masquer")).toBeVisible();
  await page.goto("/ar");
  await expect(page.getByText(/Texte temporaire/)).toBeVisible();
});
