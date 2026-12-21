import { test, expect } from "@playwright/test";

for (const lang of ["fr", "ar"] as const) {
  for (const width of [1440, 390]) {
    test("contact " + lang + " " + width, async ({ page }, info) => {
      const ar = lang === "ar";
      await page.setViewportSize({ width, height: 1040 });
      await page.goto("/" + lang + "/contact");
      const section = page.locator(".contact-page");
      await page
        .locator("header .official-logo")
        .evaluate((el) => (el as HTMLImageElement).decode());
      const social = [
        "https://www.facebook.com/twabl.aljwdt.alydwyt/",
        "https://www.instagram.com/hanane_t_j_l/",
      ];
      for (const href of social) {
        await expect(section.locator('a[href="' + href + '"]')).toBeVisible();
        await expect(
          page.locator('footer a[href="' + href + '"]'),
        ).toBeVisible();
      }
      if (width === 390) {
        await page.locator("header button.mobile").click();
        for (const href of social)
          await expect(
            page.locator('dialog a[href="' + href + '"]'),
          ).toBeVisible();
        await page.keyboard.press("Escape");
      }
      const form = section.locator("form");
      await expect(form).toHaveAttribute("method", "post");
      await expect(section.locator("h1")).toHaveText(
        ar ? "اتصل بنا" : "Contactez-nous",
      );
      await expect(section).toHaveCSS("direction", ar ? "rtl" : "ltr");
      await expect(
        section.locator('a[href="tel:+212666503562"]'),
      ).toBeVisible();
      await expect(
        section.locator('a[href="https://wa.me/212697002018"]'),
      ).toBeVisible();
      await expect(
        section.locator('a[href="https://www.instagram.com/hanane_t_j_l/"]'),
      ).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      await section
        .locator(".contact-hero>img")
        .evaluate((img) => (img as HTMLImageElement).decode());
      await page.screenshot({
        path: info.outputPath("contact.png"),
        fullPage: true,
      });
      const name = form.getByLabel(ar ? "الاسم الكامل" : "Nom"),
        email = form.getByLabel(ar ? "البريد الإلكتروني" : "E-mail");
      const phone = form.getByLabel(ar ? "رقم الهاتف" : "Numéro de téléphone"),
        message = form.getByLabel(ar ? "الرسالة" : "Commentaire");
      const submit = form.getByRole("button", {
        name: ar ? "إرسال" : "ENVOYER",
      });
      const a = (await name.boundingBox())!,
        b = (await email.boundingBox())!,
        button = (await submit.boundingBox())!,
        box = (await form.boundingBox())!;
      expect(a.height).toBe(58);
      expect((await message.boundingBox())!.height).toBeGreaterThanOrEqual(140);
      expect(box.width).toBeLessThanOrEqual(1400);
      expect(ar ? button.x + button.width : button.x).toBeCloseTo(
        ar ? box.x + box.width : box.x,
        0,
      );
      if (width === 390) expect(b.y - a.y).toBe(82);
      else {
        expect(a.y).toBe(b.y);
        expect(Math.abs(a.x - b.x) - a.width).toBeCloseTo(24, 0);
      }
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
      await submit.click();
      await expect(email).toHaveAttribute("aria-invalid", "true");
      await email.fill(lang + width + "@example.test");
      await phone.fill("abc");
      await message.fill(ar ? "رسالة اختبار" : "Question de test");
      await submit.click();
      await expect(phone).toHaveAttribute("aria-invalid", "true");
      await phone.fill(ar ? "٠٦٠٠٠٠٠٠٠٠" : "+212 600 000 000");
      await name.fill(ar ? "تجربة" : "Exemple");
      await submit.click();
      await expect(form.getByRole("status")).toContainText(
        ar ? "تم إرسال" : "bien été envoyé",
      );
      await expect(email).toHaveValue("");
    });
  }
}
test("interrupted submission preserves the message and allows a retry", async ({
  page,
}) => {
  await page.goto("/ar/contact");
  const form = page.locator(".contact-body form");
  await form.locator('input[name="email"]').fill("retry@example.test");
  await form.locator("textarea").fill("رسالة اختبار");
  const button = form.getByRole("button");
  await page.route("**/ar/contact", async (route) => {
    if (route.request().method() !== "POST") return route.continue();
    await expect(button).toBeDisabled();
    await expect(form).toHaveAttribute("aria-busy", "true");
    await route.abort("failed");
  });
  await button.click();
  await expect(form.getByRole("alert")).toContainText("تعذر الإرسال");
  await expect(form.locator("textarea")).toHaveValue("رسالة اختبار");
  await page.unroute("**/ar/contact");
  await button.click();
  await expect(form.getByRole("status")).toContainText("تم إرسال");
});
test("contact honeypot, limits and admin-only inbox", async ({ page }) => {
  await page.goto("/fr/contact");
  const form = page.locator(".contact-body form");
  const email = form.locator('input[name="email"]'),
    body = form.locator("textarea");
  const send = form.getByRole("button");
  await email.fill("inbox@example.test");
  await body.fill("Honeypot entry");
  await form.locator('input[name="website"]').evaluate((el) => {
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    )!.set!.call(el, "spam");
    el.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await send.click();
  await expect(form.getByRole("alert")).toBeVisible();
  await page.reload();
  for (let n = 1; n <= 4; n++) {
    await email.fill("inbox@example.test");
    await body.fill("Message de contrôle " + n);
    await send.click();
    if (n <= 3) await expect(form.getByRole("status")).toBeVisible();
    else await expect(form.getByRole("alert")).toContainText("15 minutes");
  }
  await expect(body).toHaveValue("Message de contrôle 4");
  await page.goto("/fr/admin");
  await expect(page).toHaveURL(/\/fr\/compte/);
  await page.locator("input[name=email]").first().fill("admin@example.test");
  await page
    .locator("input[name=password]")
    .fill(process.env.DEMO_ADMIN_PASSWORD!);
  await page.getByRole("button", { name: "Connexion" }).click();
  await page.getByText("Administration", { exact: true }).click();
  await page.getByRole("button", { name: "Messages" }).click();
  await expect(page.getByText("Message de contrôle 3")).toBeVisible();
  await expect(page.getByText("Message de contrôle 4")).toHaveCount(0);
  await expect(page.getByText("Honeypot entry")).toHaveCount(0);
  await page.goto("/ar/admin");
  await page.getByRole("button", { name: "الرسائل" }).click();
  await expect(page.getByText("Message de contrôle 1")).toBeVisible();
});
