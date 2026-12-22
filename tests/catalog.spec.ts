import { expect, test } from "@playwright/test";

test("pagination, sort, combined variant filters, zoom and recently viewed", async ({
  page,
}) => {
  await page.goto("/fr/produits");
  const cards = page.locator("article");
  await expect(cards).toHaveCount(8);
  await page.getByRole("button", { name: "2", exact: true }).click();
  await expect(cards).toHaveCount(2);
  for (const sort of ["asc", "desc", "popular", "new"]) {
    await page.getByLabel("Trier").selectOption(sort);
    await expect(cards).toHaveCount(8);
    if (sort === "asc" || sort === "desc") {
      const prices = (
        await page.locator("article .price").allTextContents()
      ).map((v) => parseFloat(v));
      expect(prices).toEqual(
        [...prices].sort((a, b) => (sort === "asc" ? a - b : b - a)),
      );
    }
  }
  await page.getByLabel("Poids").selectOption("250");
  await page.getByLabel("En promotion").check();
  await expect(cards).toHaveCount(2);
  await page.getByLabel("En stock").check();
  await expect(cards).toHaveCount(1);
  await page.getByLabel("Min. DH").fill("34");
  await page.getByLabel("Max. DH").fill("33");
  await expect(cards).toHaveCount(0);
  await page.getByLabel("Max. DH").fill("34");
  await cards.locator(".quick").click();
  await expect(
    page.getByRole("dialog").getByText("250 g", { exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Escape");
  await cards.locator("a").last().click();
  await expect(page.locator("main h1")).toHaveText("Paprika doux");
  await expect(page.getByRole("button", { name: "250 g" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.getByRole("button", { name: "100 g" }).click();
  await page.getByRole("button", { name: "Agrandir", exact: true }).click();
  await expect(page.getByRole("dialog").locator("img")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.goto("/fr");
  await expect(
    page
      .locator("section")
      .filter({ hasText: "Consultés récemment" })
      .getByText("Paprika doux"),
  ).toBeVisible();
});
