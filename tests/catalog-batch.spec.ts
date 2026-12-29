import { test, expect } from "@playwright/test";
import assets from "../lib/catalog-photos.json" with { type: "json" };

test.use({ baseURL: "http://127.0.0.1:3189" });

for (const [lang, width] of [
  ["fr", 1440],
  ["ar", 390],
] as const) {
  test("new catalog photos and prices " + lang, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/" + lang + "/produits");
    const cards = page.locator("article.product-card");
    const seen = new Set<string>();
    for (let i = 1; i <= 5; i++) {
      if (i > 1)
        await page
          .locator("main")
          .getByRole("button", { name: String(i), exact: true })
          .click();
      await expect(cards).toHaveCount(i === 5 ? 10 : 20);
      await expect(cards.locator(".buy:enabled")).toHaveCount(
        i === 5 ? 10 : 20,
      );
      const rows = await cards.evaluateAll((nodes) =>
        Promise.all(
          nodes.map(async (node) => {
            const imgs = Array.from(node.querySelectorAll("img"));
            for (const img of imgs) {
              img.loading = "eager";
              await img.decode();
            }
            return {
              id: node
                .querySelector(".card-title")
                ?.getAttribute("href")
                ?.split("?")[0]
                .split("/")
                .pop(),
              photo: imgs[0]?.getAttribute("src"),
              price: node.querySelector(".price")?.textContent,
            };
          }),
        ),
      );
      for (const row of rows) {
        const match = assets.find(
          ([id]) => id === (row.id === "catalog-10" ? "photo-08" : row.id),
        );
        expect(row.photo).toBe("/images/products/" + match?.[3] + ".webp");
        expect(row.price).toMatch(/[1-9]\d* DH/);
        seen.add(row.id!);
      }
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
    }
    expect(seen.size).toBe(90);
    const group = page.locator('main [role="group"]');
    await group
      .getByRole("button", {
        name: lang === "fr" ? "Mélanges d'épices" : "خلطات التوابل",
      })
      .click();
    const tacos = cards.filter({
      hasText: lang === "fr" ? "tacos" : "الطاكوس",
    });
    await expect(tacos.locator("img")).toHaveAttribute(
      "src",
      "/images/products/epices-tacos.webp",
    );
    const price = await tacos.locator(".price").innerText();
    await tacos.locator(".add").click();
    await expect(page.getByRole("dialog").locator(".line")).toContainText(
      price,
    );
    await page.keyboard.press("Escape");
    await tacos.locator(".buy").click();
    await expect(page.locator("#checkout")).toBeVisible();
    await expect(page.locator("main .line")).toContainText(price);
    expect(errors).toEqual([]);
  });
}
