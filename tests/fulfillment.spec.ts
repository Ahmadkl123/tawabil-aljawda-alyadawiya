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
  await page.getByLabel("Nom complet").fill("Test Livraison");
  await page.getByLabel("Téléphone").fill("0600000000");
  await page.getByRole("combobox", { name: "Ville" }).fill("rab");
  await page.getByRole("option", { name: "Rabat" }).click();
  await page.getByLabel("Adresse complète de livraison").fill("Adresse locale");
  await page.getByRole("button", { name: "Enregistrer", exact: true }).click();
  await expect(page.getByText("Enregistré", { exact: true })).toBeVisible();
  await page.goto("/fr/produit/cumin");
  // The account remains signed in without embedding saved addresses in public pages.
  await expect(page.locator("main h1")).toBeVisible();
  expect(await page.content()).not.toContain("Adresse locale");
  expect(await page.content()).not.toContain("Test Livraison");
  const favorite = page.locator("main .heart").first();
  await favorite.click();
  await expect(favorite).toHaveAttribute("aria-pressed", "true");
  await page.goto("/ar/favoris");
  await expect(page.locator("article")).toHaveCount(1);
  await page.locator("article .heart").click();
  await expect(page.locator("article")).toHaveCount(0);
  await page.goto("/fr/produits?q=cannelle");
  await page.locator("article .add").click();
  await page.goto("/fr/produits?q=cumin");
  await page.locator("article .buy").click();
  await expect(page.locator("main .line")).toHaveCount(1);
  await expect(page.locator("main .line")).toContainText("Cumin");
  await expect(
    page.getByRole("button", { name: /Adresse locale/ }),
  ).toBeVisible();
  await expect(page.getByLabel("Ville de livraison")).toHaveValue("rabat");
  await expect(page.getByLabel("Nom complet")).toHaveValue("Test Livraison");
  await expect(page.getByLabel("Adresse de livraison")).toHaveValue(
    "Adresse locale",
  );
  await page.getByRole("button", { name: "Confirmer la commande" }).click();
  await expect(
    page.getByRole("heading", { name: "Commande enregistrée" }),
  ).toBeVisible();
  await page.goto("/fr/panier");
  await expect(page.locator("main .line")).toHaveCount(1);
  await expect(page.locator("main .line")).toContainText("Cannelle");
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
  for (const [state, label] of [
    ["confirmed", "Confirmée"],
    ["preparing", "En préparation"],
    ["sent", "Expédiée"],
  ]) {
    await page.getByLabel("État de la commande").first().selectOption(state);
    await page.getByRole("button", { name: "Valider" }).first().click();
    await expect(page.locator("summary").first()).toContainText(label);
  }
  await page
    .getByLabel("État de la commande")
    .first()
    .selectOption("delivered");
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Valider" }).first().click();
  await expect(page.locator("summary").first()).toContainText("Livrée");
  await page.getByLabel("Statut", { exact: true }).selectOption("pending");
  await expect(page.getByText("Aucune commande")).toBeVisible();
  await page.getByRole("button", { name: "Vue générale" }).click();
  await expect(page.locator(".panel h2")).toHaveText([
    "35 DH",
    "1",
    "1",
    "35 DH",
  ]);
  await expect(page.locator("meter").last()).toHaveAttribute("value", "3500");
  await expect(
    page.locator(".panel").filter({ hasText: "Meilleures ventes" }),
  ).toContainText("Cumin moulu");
  await page.goto("/fr/compte");
  await page.getByRole("button", { name: "Mes adresses" }).click();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Supprimer" }).click();
  await expect(page.getByRole("button", { name: "Supprimer" })).toHaveCount(0);
  await page.getByRole("button", { name: "Mes commandes" }).click();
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
