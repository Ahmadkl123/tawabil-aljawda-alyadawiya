import { expect, test } from "@playwright/test";

test("mobile cart reconciles changed stock, updates quantities and persists removal", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/fr/produit/paprika");
  await page
    .getByRole("button", { name: "Ajouter au panier", exact: true })
    .first()
    .click();
  await page.getByText("Voir le panier").click();
  await page.waitForURL("**/panier");
  await expect(page.locator("main .line")).toHaveCount(1);
  await page.evaluate(() => {
    const key = "jawda-demo-cart-1";
    const saved = JSON.parse(localStorage.getItem(key)!);
    saved.state.items["paprika-100"] = 99;
    localStorage.setItem(key, JSON.stringify(saved));
  });
  await page.reload();
  await expect(page.getByText("Passer la commande")).toHaveCount(0);
  await page.getByRole("button", { name: "Ajuster le panier" }).click();
  const plus = page
    .locator("main")
    .getByRole("button", { name: "+", exact: true });
  await expect(plus).toBeDisabled();
  await page
    .locator("main")
    .getByRole("button", { name: "−", exact: true })
    .click();
  await expect(plus).toBeEnabled();
  await page.getByLabel("Code promo").fill("invalid");
  await page.getByText("Appliquer").click();
  await expect(page.getByText("Code invalide")).toBeVisible();
  await page.getByRole("button", { name: "Retirer" }).click();
  await page.reload();
  await expect(page.getByText("Votre panier est vide")).toBeVisible();
  await expect(page.locator("header .count")).toHaveText("0");
});
