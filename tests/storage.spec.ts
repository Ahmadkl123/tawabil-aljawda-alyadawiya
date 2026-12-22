import { expect, test } from "@playwright/test";

test.use({ baseURL: "http://127.0.0.1:3189" });

for (const blockBoth of [false, true]) {
  test("storage denied, in-memory fallback " + blockBoth, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.addInitScript((both) => {
      for (const key of both
        ? ["localStorage", "sessionStorage"]
        : ["localStorage"]) {
        Object.defineProperty(window, key, {
          get() {
            throw new DOMException("unavailable", "SecurityError");
          },
        });
      }
    }, blockBoth);
    await page.goto("/fr/produits?q=cumin");
    await page.locator("article .add").click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText("Stockage limité");
    await expect(dialog.locator(".line")).toContainText("Cumin moulu");
    await page.keyboard.press("Escape");
    if (!blockBoth) await page.reload();
    await expect(page.locator("header .count")).toHaveText("1");
    await page.locator("article .buy").click();
    await expect(page.locator("#checkout")).toBeVisible();
    await expect(page.locator("header .count")).toHaveText("1");
    expect(errors).toEqual([]);
  });
}

test("direct entry restores the right cart before recent products, and explains cart limits", async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem("jawda-demo-cart-1")) {
      localStorage.setItem("jawda-cart-1", "untouched");
      localStorage.setItem(
        "jawda-demo-cart-1",
        JSON.stringify({
          state: {
            items: { "photo-02-100": 99 },
            likes: [],
            seen: [],
            city: "",
            code: "",
          },
          version: 0,
        }),
      );
    }
  });
  await page.goto("/fr/produit/photo-02");
  await expect(page.locator("header .count")).toHaveText("99");
  await expect(page.locator("main")).toContainText("Limite de 99");
  await expect
    .poll(() =>
      page.evaluate(
        () => JSON.parse(localStorage.getItem("jawda-demo-cart-1")!).state.seen,
      ),
    )
    .toContain("photo-02");
  expect(await page.evaluate(() => localStorage.getItem("jawda-cart-1"))).toBe(
    "untouched",
  );
  await page.goto("/ar/produits?q=cumin");
  await expect(page.locator("article .add")).toBeDisabled();
  await expect(page.locator("article")).toContainText("الحد الأقصى");
  await expect(page.locator("article .buy")).toBeEnabled();
});
