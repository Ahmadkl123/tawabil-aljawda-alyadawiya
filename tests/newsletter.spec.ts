import { test, expect } from "@playwright/test";
test("newsletter retry, deduplication and staff list", async ({ page }) => {
  const email = "subscriber@example.test";
  await page.goto("/ar");
  const form = page.locator("footer form");
  await form.locator("[name=email]").fill(email);
  await form
    .locator("[name=website]")
    .evaluate((el) => ((el as HTMLInputElement).value = "bot"));
  await form.getByRole("button").click();
  await expect(page.locator("footer [role=alert]")).toBeVisible();
  await form
    .locator("[name=website]")
    .evaluate((el) => ((el as HTMLInputElement).value = ""));
  await form.getByRole("button").click();
  await expect(page.locator("footer [role=status]")).toHaveText("تم التسجيل");
  await page.goto("/fr/compte");
  expect(await page.content()).not.toContain(email);
  await form.locator("[name=email]").fill(email.toUpperCase());
  await form.getByRole("button").click();
  await expect(page.locator("footer [role=status]")).toHaveText(
    "Inscription enregistrée",
  );
  await page.locator("main input[name=email]").fill("admin@example.test");
  await page
    .locator("input[name=password]")
    .fill(process.env.DEMO_ADMIN_PASSWORD!);
  await page.getByRole("button", { name: "Connexion" }).click();
  await page.getByText("Administration", { exact: true }).click();
  await page.getByRole("button", { name: "Abonnés" }).click();
  await expect(page.locator("main li")).toHaveText([email]);
  await page.getByRole("button", { name: "Messages" }).click();
  await expect(page.getByText(email)).toHaveCount(0);
});
