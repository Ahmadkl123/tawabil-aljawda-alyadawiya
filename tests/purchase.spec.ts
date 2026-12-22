import { expect, test } from "@playwright/test";

for (const lang of ["fr", "ar"])
  for (const width of [360, 820, 1440]) {
    test(
      "card checkout and stored cart " + lang + " " + width,
      async ({ page }, info) => {
        const ar = lang === "ar";
        const base = "/" + lang;
        await page.setViewportSize({ width, height: 900 });
        await page.goto(base + "/produits?q=curry");
        const card = page.locator("article");
        await expect(card.locator(".buy")).toBeDisabled();
        await expect(card.locator(".add")).toBeDisabled();
        await expect(card.getByRole("status")).toContainText(
          ar ? "المخزون" : "Stock insuffisant",
        );
        await page.goto(base + "/produits?q=paprika");
        const buy = card.locator(".buy"),
          add = card.locator(".add");
        await expect(buy).toHaveText(ar ? "اشتر الآن" : "BUY");
        await expect(add).toHaveText(
          ar ? "أضف إلى السلة" : "AJOUTER AU PANIER",
        );
        await expect(buy).toHaveCSS("height", "56px");
        await expect(add).toHaveCSS("height", "50px");
        await expect(buy).toHaveCSS("background-color", "rgb(23, 76, 45)");
        expect((await buy.boundingBox())!.width).toBeCloseTo(
          (await card.boundingBox())!.width,
          0,
        );
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width);
        await card.locator("select").selectOption("paprika-250");
        await expect(card.locator(".price")).toContainText("34 DH");
        await card.screenshot({ path: info.outputPath("card.png") });
        await add.click();
        await expect(page.locator(".cart-toast")).toContainText(
          ar ? "تمت الإضافة" : "Ajouté",
        );
        await expect(page.locator("header .count")).toHaveText("1");
        await page.reload();
        await expect(page.locator("header .count")).toHaveText("1");
        await page.goto(base + "/produits?q=cannelle");
        await card.locator("select").selectOption("cannelle-250");
        await buy.click();
        await expect(page.locator("#checkout")).toBeVisible();
        await page.reload();
        await expect(page.locator("main .line")).toHaveCount(1);
        await expect(page.locator("main .line")).toContainText(
          ar ? "قرفة" : "Cannelle",
        );
        await expect(page.locator("main .line")).toContainText(
          ar ? "250 غ" : "250 g",
        );
        await expect(page.locator("header .count")).toHaveText("1");
        await page.goto(base + "/commande?achat=curry-100&quantite=1");
        await expect(page.locator("main [role=alert]")).toBeVisible();
        await expect(page.locator("#checkout")).toHaveCount(0);
        await page.goto(base + "/panier");
        await expect(page.locator("main .line")).toHaveCount(1);
        await expect(page.locator("main .line select")).toHaveValue(
          "paprika-250",
        );
      },
    );
  }
