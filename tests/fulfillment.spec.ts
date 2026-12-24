import { test, expect, type Page } from "@playwright/test";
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

async function login(page: Page) {
  await page.goto("/fr/compte");
  await page.locator("input[name=email]").first().fill("admin@example.test");
  await page
    .locator("input[name=password]")
    .fill(process.env.DEMO_ADMIN_PASSWORD!);
  await page.getByRole("button", { name: "Connexion" }).click();
  await expect(page.getByText("Administration", { exact: true })).toBeVisible();
}

test("manual OzonExpress tracking, returned order and account visibility", async ({
  page,
}) => {
  await login(page);
  await page.goto("/fr/produits?q=cumin");
  await page.locator("article .buy").click();
  await page.getByLabel("Ville de livraison").selectOption("casablanca");
  await page.getByLabel("Nom complet").fill("Test Retour");
  await page.getByLabel("Téléphone").fill("0600000001");
  await page.getByLabel("Adresse de livraison").fill("Adresse retour");
  await page.getByRole("button", { name: "Confirmer la commande" }).click();
  await expect(
    page.getByRole("heading", { name: "Commande enregistrée" }),
  ).toBeVisible();
  await page.goto("/fr/admin");
  await page.getByRole("button", { name: "Commandes" }).click();
  const order = page.locator("details").filter({ hasText: "Test Retour" });
  await order.locator("summary").click();
  await order.getByLabel("Suivi OzonExpress").fill("OZ-TEST-7");
  await order.getByRole("button", { name: "Enregistrer le suivi" }).click();
  await expect(order).toContainText("OZ-TEST-7");
  await order.getByRole("button", { name: "Confirmer la commande" }).click();
  await expect(order.locator("summary")).toContainText("Confirmée");
  await order.getByLabel("État de la commande").selectOption("returned");
  page.once("dialog", (dialog) => dialog.accept());
  await order.getByRole("button", { name: "Valider" }).click();
  await expect(order.locator("summary")).toContainText("Retournée");
  await page.goto("/fr/compte");
  await page.getByRole("button", { name: "Mes commandes" }).click();
  const mine = page.locator("details").filter({ hasText: "OZ-TEST-7" });
  await mine.locator("summary").click();
  await expect(mine.locator("summary")).toContainText("Retournée");
  await expect(mine).toContainText("Suivi OzonExpress");
  await expect(mine).toContainText("Paiement à la livraison");
});

test("delivery city management with fee, delay and activation", async ({
  page,
}) => {
  await login(page);
  await page.goto("/fr/admin");
  await page.getByRole("button", { name: "Livraison", exact: true }).click();
  await page.getByRole("button", { name: "Ajouter" }).click();
  const modal = page.getByRole("dialog");
  await modal.locator("[name=id]").fill("essaouira");
  await modal.locator("[name=namefr]").fill("Essaouira");
  await modal.locator("[name=namear]").fill("الصويرة");
  await modal.locator("[name=fee]").fill("42");
  await modal.locator("[name=etafr]").fill("2 jours");
  await modal.locator("[name=etaar]").fill("يومان");
  await modal.getByRole("button", { name: "Enregistrer" }).click();
  await expect(modal).toHaveCount(0);
  const row = page.locator(".panel .line").filter({ hasText: "Essaouira" });
  await expect(row).toContainText("42 DH");
  await expect(row).toContainText("2 jours");
  const shop = await page.context().newPage();
  await shop.goto("/fr/produits?q=cumin");
  await shop.locator("article .add").click();
  await shop.goto("/fr/panier");
  await shop.getByLabel("Ville de livraison").selectOption("essaouira");
  await expect(shop.locator("main")).toContainText("2 jours");
  await expect(shop.locator("main strong.between").last()).toContainText(
    "57 DH",
  );
  await row.getByLabel("Modifier").click();
  await modal.locator("[name=active]").uncheck();
  await modal.getByRole("button", { name: "Enregistrer" }).click();
  await expect(modal).toHaveCount(0);
  await shop.goto("/fr/panier");
  await expect(shop.locator('option[value="essaouira"]')).toHaveCount(0);
  await row.getByLabel("Modifier").click();
  await modal.locator("[name=active]").check();
  await modal.getByRole("button", { name: "Enregistrer" }).click();
  await expect(modal).toHaveCount(0);
  page.once("dialog", (dialog) => dialog.accept());
  await row.getByLabel("Supprimer").click();
  await expect(page.locator(".panel .line").filter({ hasText: "Essaouira" })).toHaveCount(0);
  await shop.goto("/fr/panier");
  await expect(shop.locator('option[value="essaouira"]')).toHaveCount(0);
  await shop.close();
});
