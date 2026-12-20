import { test, expect } from "@playwright/test";

test("staff creation refuses duplicate codes and publishes only selected gallery links", async ({
  page,
}) => {
  await page.goto("/fr/compte");
  await page.locator("input[name=email]").first().fill("admin@example.test");
  await page
    .locator("input[name=password]")
    .fill(process.env.DEMO_ADMIN_PASSWORD!);
  await page.getByRole("button", { name: "Connexion" }).click();
  await page.getByText("Administration", { exact: true }).click();
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  const modal = page.getByRole("dialog");
  await button("Codes promo").click();
  await button("Ajouter").click();
  await modal.locator("[name=id]").fill("demo10");
  await modal.locator("[name=percent]").fill("1");
  await button("Enregistrer").click();
  await expect(modal.getByRole("alert")).toBeVisible();
  await page.keyboard.press("Escape");
  await button("Modifier").click();
  await expect(modal.locator("[name=percent]")).toHaveValue("10");
  await button("Enregistrer").click();
  await expect(modal).toHaveCount(0);
  await button("Instagram").click();
  await button("Ajouter").click();
  await modal.locator("[name=id]").fill("preview");
  await modal.locator("[name=image]").fill("collections:0");
  await modal.locator("[name=url]").fill("https://example.test/");
  await button("Enregistrer").click();
  await expect(modal.getByRole("alert")).toBeVisible();
  const profile = "https://www.instagram.com/hanane_t_j_l/";
  await modal.locator("[name=url]").fill(profile);
  await button("Enregistrer").click();
  await expect(modal).toHaveCount(0);
  await page.goto("/ar");
  await expect(
    page.getByAltText("عرض على إنستغرام").locator("xpath=ancestor::a"),
  ).toHaveAttribute("href", profile);
  await page.goto("/fr/admin");
  await button("Instagram").click();
  page.once("dialog", (dialog) => dialog.accept());
  await button("Supprimer").click();
  await expect(button("Supprimer")).toHaveCount(0);
});
