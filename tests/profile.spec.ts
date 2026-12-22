import { test, expect } from "@playwright/test";

for (const [lang, width] of [
  ["fr", 1440],
  ["ar", 390],
  ["fr", 390],
  ["ar", 1440],
] as const) {
  const ar = lang === "ar";
  test(
    `saved profile, default delivery and checkout in ${lang} at ${width}px`,
    async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      const path = "/" + lang + "/compte";
      await page.goto(path);
      const main = page.locator("main");
      const button = (fr: string, arabic: string) =>
        main.getByRole("button", { name: ar ? arabic : fr, exact: true });
      const field = (name: string) => main.locator('[name="' + name + '"]');
      await field("email").fill("admin@example.test");
      await field("password").fill(process.env.DEMO_ADMIN_PASSWORD!);
      await button("Connexion", "تسجيل الدخول").click();
      await expect(
        main.getByRole("heading", { name: ar ? "ملفي الشخصي" : "Mon profil" }),
      ).toBeVisible();
      const city = main.getByRole("combobox");
      await field("name").fill("Test Profil");
      await field("phone").fill("06 12 34 56 78");
      await city.fill("unknown");
      await expect(
        main.getByText(ar ? "لم نعثر على مدينة." : "Aucune ville trouvée."),
      ).toBeVisible();
      await city.fill(ar ? "الرباط" : "rabat");
      await expect(main.getByRole("option")).toHaveCount(1);
      await city.press("ArrowDown");
      await city.press("Enter");
      await field("address").fill("Adresse A");
      await field("notes").fill("Test A");
      await field("postalCode").fill("10000");
      const save = button("Enregistrer", "حفظ");
      await save.click();
      await expect(
        main.getByText(ar ? "تم الحفظ" : "Enregistré", { exact: true }),
      ).toBeVisible();
      await page.reload();
      await expect(city).toHaveValue(ar ? "الرباط" : "Rabat");
      await expect(field("address")).toHaveValue("Adresse A");
      await expect(field("postalCode")).toHaveValue("10000");
      await expect(field("notes")).toHaveValue("Test A");
      await expect(field("phone")).toHaveValue("0612345678");
      const addresses = button("Mes adresses", "عناويني");
      await addresses.click();
      await button("Ajouter une adresse", "إضافة عنوان").click();
      await city.fill("casa");
      await main
        .getByRole("option", { name: ar ? "الدار البيضاء" : "Casablanca" })
        .click();
      await field("address").fill("Adresse B");
      await save.click();
      const second = main.locator("article").filter({ hasText: "Adresse B" });
      await second
        .getByRole("button", { name: ar ? "تعديل" : "Modifier", exact: true })
        .click();
      await field("postalCode").fill("20000");
      await field("notes").fill("Test B");
      await save.click();
      await expect(second).toContainText("Test B");
      await second
        .getByRole("button", {
          name: ar ? "تعيين كعنوان افتراضي" : "Définir par défaut",
        })
        .click();
      await expect(
        second.getByText(ar ? "العنوان الافتراضي" : "Par défaut", {
          exact: true,
        }),
      ).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      await page.reload();
      await expect(city).toHaveValue(ar ? "الدار البيضاء" : "Casablanca");
      await page.goto("/" + lang + "/produits?q=cumin");
      await main.locator("article .buy").first().click();
      const checkout = page.locator("#checkout");
      for (const [name, value] of Object.entries({
        city: "casablanca",
        address: "Adresse B",
        name: "Test Profil",
        phone: "0612345678",
        notes: "Test B",
        postalCode: "20000",
        email: "admin@example.test",
      }))
        await expect(checkout.locator('[name="' + name + '"]')).toHaveValue(
          value,
        );
      await checkout.getByRole("button", { name: /Adresse A/ }).click();
      await expect(checkout.locator("[name=city]")).toHaveValue("rabat");
      await expect(checkout.locator("[name=postalCode]")).toHaveValue("10000");
      await expect(checkout.locator("[name=notes]")).toHaveValue("Test A");
      await checkout.locator("[name=city]").selectOption("casablanca");
      await expect(checkout.locator("[name=address]")).toHaveValue("Adresse B");
      await expect(checkout.locator("[name=postalCode]")).toHaveValue("20000");
      await page.goto(path);
      await addresses.click();
      for (const count of [1, 0]) {
        page.once("dialog", (d) => d.accept());
        await button("Supprimer", "حذف").first().click();
        await expect(main.locator("article")).toHaveCount(count);
      }
      await page.reload();
      await expect(city).toHaveValue("");
      await button("Mes favoris", "مفضلاتي").click();
      await expect(
        main.getByRole("heading", { name: ar ? "مفضلاتي" : "Mes favoris" }),
      ).toBeVisible();
    },
  );
}
