import { test, expect, type Page } from "@playwright/test";

async function signIn(page: Page) {
  await page.goto("/fr/compte");
  await page.locator("input[name=email]").first().fill("admin@example.test");
  await page
    .locator("input[name=password]")
    .fill(process.env.DEMO_ADMIN_PASSWORD!);
  await page.getByRole("button", { name: "Connexion" }).click();
  await page.getByText("Administration", { exact: true }).click();
  await expect(page.getByText("Ventes mensuelles")).toBeVisible();
}

test("demo admin edits the offer, availability and city fee", async ({
  page,
}) => {
  await signIn(page);
  const products = page.getByRole("button", { name: "Produits", exact: true });
  const delivery = page.getByRole("button", { name: "Livraison", exact: true });
  const modal = page.getByRole("dialog");
  const save = async () => {
    await modal.getByRole("button", { name: "Enregistrer" }).click();
    await expect(modal).toHaveCount(0);
  };
  await products.click();
  const row = page.locator(".panel .line").filter({ hasText: "Cumin moulu" });
  const stock = Number(
    (await row.locator("p").innerText()).split("×")[1].trim(),
  );
  expect(stock).toBeGreaterThan(0);
  for (const restore of [false, true]) {
    await row.getByLabel("Modifier").click();
    await modal.locator("[name=grams0]").fill(restore ? "100" : "200");
    await modal.locator("[name=price0]").fill(restore ? "15" : "30");
    await modal.locator("[name=stock0]").fill(restore ? String(stock) : "2");
    await modal.locator("[name=active]").setChecked(restore);
    await save();
    await expect(row).toContainText(
      restore ? "100 g · 15 DH × " + stock : "200 g · 30 DH × 2 · Inactif",
    );
    if (!restore) {
      const store = await page.context().newPage();
      await store.goto("/fr/produits?q=cumin");
      await expect(store.getByText("Aucun produit trouvé.")).toBeVisible();
      await store.close();
    }
  }
  await delivery.click();
  const city = page.locator(".panel .line").filter({ hasText: "Casablanca" });
  for (const value of ["30", "25"]) {
    await city.getByLabel("Modifier").click();
    await modal.locator("[name=fee]").fill(value);
    await save();
    await expect(city).toContainText(value + " DH");
  }
});

for (const lang of ["fr", "ar"])
  for (const width of [390, 1440]) {
    test(
      "cumin COD, drawer and live orders " + lang + " " + width,
      async ({ page, browser }) => {
        const ar = lang === "ar",
          base = "/" + lang;
        await page.setViewportSize({ width, height: 860 });
        const admin = await browser.newPage();
        try {
          await signIn(admin);
          const products = admin.getByRole("button", {
            name: "Produits",
            exact: true,
          });
          const orders = admin.getByRole("button", {
            name: "Commandes",
            exact: true,
          });
          const stock = admin
            .locator(".panel .line")
            .filter({ hasText: "Cumin moulu" })
            .locator("p");
          await products.click();
          const initial = Number(
            (await stock.innerText()).split("×")[1].trim(),
          );
          await orders.click();
          await page.goto(base + "/produits?q=cumin");
          const card = page.locator("article"),
            drawer = page.getByRole("dialog");
          await expect(card.locator("img")).toHaveAttribute(
            "src",
            "/images/products/cumin-graines.webp",
          );
          await expect(card).toContainText(
            ar ? "الكمون المطحون" : "Cumin moulu",
          );
          await expect(card).toContainText("15 DH");
          for (const n of [1, 2]) {
            await card.locator(".add").click();
            await expect(drawer.locator(".line")).toHaveCount(1);
            await expect(drawer.locator(".cart-toast")).toContainText(
              ar ? "تمت الإضافة" : "Ajouté",
            );
            await expect(page.locator("header .count")).toHaveText(String(n));
            await expect(drawer.locator(".line")).toContainText(n * 15 + " DH");
            await drawer
              .getByText(ar ? "متابعة التسوق" : "Continuer mes achats")
              .click();
          }
          await page.reload();
          await expect(page.locator("header .count")).toHaveText("2");
          await card.locator(".buy").click();
          const checkout = page.locator("#checkout");
          for (const direct of [true, false]) {
            if (!direct) {
              await page.goto(base + "/panier");
              await expect(page.locator("main .line")).toContainText("30 DH");
              await page
                .getByLabel(ar ? "رمز الخصم" : "Code promo")
                .fill("demo10");
              await page
                .getByText(ar ? "تطبيق" : "Appliquer", { exact: true })
                .click();
              await expect(page.locator("main strong.between")).toContainText(
                "52 DH",
              );
              await page
                .getByText(ar ? "إتمام الطلب" : "Passer la commande")
                .click();
            }
            await expect(checkout).toBeVisible();
            if (width === 390)
              await expect(page.locator(".floating")).toBeHidden();
            await expect(page.locator("main .line")).toContainText(
              (direct ? "1" : "2") + " × 100 " + (ar ? "غ" : "g"),
            );
            await checkout.locator("select").selectOption("casablanca");
            const name =
              "Sample " +
              lang +
              " " +
              width +
              " " +
              (direct ? "direct" : "cart");
            for (const [field, value] of Object.entries({
              name,
              phone: "0600000000",
              address: "Local preview address",
              notes: "Local delivery instructions",
            })) {
              await checkout.locator("[name=" + field + "]").fill(value);
            }
            await expect(page.locator("main strong.between")).toContainText(
              direct ? "40 DH" : "52 DH",
            );
            await expect(page.locator("main")).toContainText("25 DH");
            expect(
              await page.evaluate(() => document.documentElement.scrollWidth),
            ).toBeLessThanOrEqual(width);
            await page.locator("button[form=checkout]").click();
            await expect(page.locator("main h1")).toHaveText(
              ar ? "تم تسجيل الطلب" : "Commande enregistrée",
            );
            const ref = await page.locator("main code").innerText();
            expect(ref).toMatch(/^[0-9a-f-]{36}$/);
            await expect(page.locator("header .count")).toHaveText(
              direct ? "2" : "0",
            );
            const order = admin.locator("details").filter({ hasText: ref });
            await expect(order.locator("summary")).toContainText(name);
            await order.locator("summary").click();
            await expect(order).toContainText("Local delivery instructions");
            await expect(order).toContainText(direct ? "40 DH" : "52 DH");
            await products.click();
            await expect(stock).toContainText(
              "× " + (initial - (direct ? 1 : 3)),
            );
            await orders.click();
          }
        } finally {
          await admin.close();
        }
      },
    );
  }
