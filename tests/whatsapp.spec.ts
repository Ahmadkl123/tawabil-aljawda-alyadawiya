import { test, expect } from "@playwright/test";

test("drawer keeps the cart across language changes and quotes Casablanca before WhatsApp", async ({
  page,
}) => {
  await page.route("https://wa.me/**", (route) =>
    route.fulfill({ status: 200, body: "Intercepted locally" }),
  );
  await page.goto("/fr");
  const featured = page
    .locator("article")
    .filter({ hasText: "Cumin moulu" })
    .first();
  await featured.locator(".quick").click();
  const drawer = page.getByRole("dialog");
  await drawer
    .getByRole("button", { name: "Ajouter au panier", exact: true })
    .click();
  await expect(drawer.locator(".line")).toContainText("15 DH");
  await drawer.getByText("Continuer mes achats").click();
  await page.locator("header .lang").click();
  await page.waitForURL("**/ar");
  await expect(page.locator("header .count")).toHaveText("1");
  await page.locator("header button:has(.count)").click();
  await drawer.getByRole("button", { name: "+", exact: true }).click();
  await expect(drawer.locator(".line")).toContainText("30 DH");
  await drawer.getByRole("button", { name: "−", exact: true }).click();
  await drawer.getByLabel("مدينة التوصيل").selectOption("casablanca");
  await expect(drawer.locator("strong.between")).toContainText("40 DH");
  await drawer.getByText("الطلب عبر واتساب").click();
  await page.waitForURL("**/ar/commande?via=whatsapp");
  await page.locator("#checkout [name=name]").fill("Local Preview");
  await page.locator("#checkout [name=phone]").fill("0600000000");
  await page.locator("#checkout [name=address]").fill("Local test address");
  await page.getByRole("button", { name: "الطلب عبر واتساب" }).click();
  await page.waitForURL("https://wa.me/**");
  const url = new URL(page.url());
  expect(url.pathname).toBe("/212697002018");
  for (const part of [
    "الكمون المطحون",
    "100 غ",
    "15 DH",
    "25 DH",
    "40 DH",
    "الدار البيضاء",
  ])
    expect(url.searchParams.get("text")).toContain(part);
});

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
    await page.locator("main .btn.clay").click();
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
    expect(draft).toContain(ar ? "طلب تجريبي" : "Commande de démonstration");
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
