import { test, expect } from "@playwright/test";

for (const lang of ["ar", "fr"]) {
  test("support, inquiry and order draft " + lang, async ({ page }) => {
    const ar = lang === "ar";
    await page.setViewportSize({ width: ar ? 390 : 1440, height: 900 });
    // Fulfill in-process. Never contact WhatsApp with test form data.
    await page.route("https://wa.me/**", (route) =>
      route.fulfill({ status: 200, body: "Intercepted locally" }),
    );
    await page.goto("/" + lang + "/produit/paprika");
    await expect(page.locator(".floating")).toHaveAttribute(
      "href",
      /^https:\/\/wa\.me\/212697002018\?text=/,
    );
    const inquiry = await page
      .locator("main a[href^='https://wa.me']")
      .getAttribute("href");
    const product = new URL(inquiry!).searchParams.get("text")!;
    expect(product).toContain(ar ? "فلفل" : "Paprika");
    await page
      .getByRole("button", { name: ar ? "اشتر الآن" : "Acheter maintenant" })
      .click();
    await page
      .getByLabel(ar ? "مدينة التوصيل" : "Ville de livraison")
      .selectOption("rabat");
    await page.locator("#checkout [name=name]").fill("Local Test");
    await page.locator("#checkout [name=phone]").fill("0600000000");
    await page.locator("#checkout [name=address]").fill("Test address");
    await page
      .getByRole("button", {
        name: ar ? "الطلب عبر واتساب" : "Commander sur WhatsApp",
      })
      .click();
    await page.waitForURL("https://wa.me/**");
    const url = new URL(page.url());
    expect(url.pathname).toBe("/212697002018");
    const draft = url.searchParams.get("text")!;
    for (const value of [
      "Local Test",
      "0600000000",
      "Test address",
      "1 ×",
      ar ? "100 غ" : "100 g",
      ar ? "الرباط" : "Rabat",
      ar ? "الإجمالي: 36 DH" : "Total : 36 DH",
    ]) {
      expect(draft).toContain(value);
    }
  });
}
