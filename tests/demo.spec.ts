import { test, expect, type Page } from "@playwright/test";
import images from "../lib/catalog-photos.json" with { type: "json" };

test.use({ baseURL: "http://127.0.0.1:3189" });

const catalog = [
  ["Cumin moulu", "الكمون", "100 g", "100 غ", 15, 2],
  ["Poivre noir", "الإبزار", "100 g", "100 غ", 25, 3],
  ["Paprika", "التحميرة", "100 g", "100 غ", 15, 4],
  ["Gingembre", "سكينجبير", "100 g", "100 غ", 15, 5],
  ["Curcuma", "الخرقوم", "100 g", "100 غ", 12, 6],
  ["Cannelle", "القرفة", "100 g", "100 غ", 20, 7],
  ["Eau de rose", "ماء الورد", "250 ml", "250 مل", 25, 8],
  ["Vinaigre de cidre", "خل التفاح", "250 ml", "250 مل", 30, 9],
  ["Eau de fleur d'oranger", "ماء الزهر", "250 ml", "250 مل", 25, 10],
  [
    "Duo eau de rose et fleur d'oranger",
    "ماء الورد والزهر",
    "2 × 250 ml",
    "2 × 250 مل",
    45,
    null,
  ],
  ["Noix de muscade", "الكوزة", "50 g", "50 غ", 25, 11],
  [
    "Produits en tubes à identifier",
    "منتوجات قيد التحديد",
    "1 unité",
    "1 وحدة",
    20,
    12,
  ],
  ["Sel rose de l'Himalaya", "ملح الهيمالايا", "500 g", "500 غ", 25, 13],
  ["Graines de fenouil", "النافع", "100 g", "100 غ", 12, 14],
  ["Graines Boustani", "البستاني", "100 g", "100 غ", 15, 15],
  ["Lentilles", "العدس", "500 g", "500 غ", 15, 16],
  ["Anis vert", "حبة حلاوة", "100 g", "100 غ", 15, 17],
  ["Fèves décortiquées", "الفول المقشر", "500 g", "500 غ", 18, null],
  ["Haricots blancs", "اللوبيا البيضاء", "500 g", "500 غ", 20, 19],
  ["Pois chiches", "الحمص", "500 g", "500 غ", 18, 20],
] as const;

async function shipping(page: Page, city: string) {
  const form = page.locator("#checkout");
  await form.locator("select").selectOption(city);
  await form.locator("[name=name]").fill("Local Test");
  await form.locator("[name=phone]").fill("0600000000");
  await form.locator("[name=address]").fill("Local address");
}

for (const lang of ["fr", "ar"])
  for (const width of [390, 1440]) {
    test(
      "all 20 offers, checkout and WhatsApp " + lang + " " + width,
      async ({ page }, info) => {
        test.setTimeout(180000);
        const failures: string[] = [];
        page.on("pageerror", (e) => failures.push(e.message));
        page.on("response", (r) => {
          if (r.status() >= 400)
            failures.push(r.status() + " " + new URL(r.url()).pathname);
        });
        const ar = lang === "ar",
          url = "/" + lang + "/produits";
        await page.setViewportSize({ width, height: 900 });
        await page.route("https://wa.me/**", (route) =>
          route.fulfill({ body: "Intercepted locally" }),
        );
        await page.goto(url);
        const cards = page.locator("article.product-card");
        await expect(cards).toHaveCount(20);
        await expect(cards.first()).toBeVisible();
        if (width === 390) {
          const shortcut = page.locator("header .floating");
          await expect(shortcut).toBeVisible();
          await expect(shortcut).toHaveCSS("position", "static");
        }
        await expect(page.locator(".official-gallery")).toHaveCount(0);
        await expect(
          cards.locator(".purchase-buttons button:enabled"),
        ).toHaveCount(40);
        await expect(cards.locator("img")).toHaveCount(21);
        await cards.locator("img").evaluateAll((images) =>
          Promise.all(
            images.map((el) => {
              if (!(el instanceof HTMLImageElement))
                throw Error("Expected product photo");
              el.loading = "eager";
              return el.decode();
            }),
          ),
        );
        await page.evaluate(() => document.fonts.ready);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width);
        await page.screenshot({
          path: info.outputPath("catalog.png"),
          fullPage: true,
        });
        const drawer = page.getByRole("dialog");
        await cards
          .first()
          .getByRole("button", { name: ar ? /تكبير/ : /Agrandir/ })
          .click();
        await expect(drawer.locator("img")).toHaveAttribute(
          "src",
          "/images/products/cumin-graines.webp",
        );
        await page.keyboard.press("Escape");
        for (const [
          i,
          [fr, arabic, format, arabicFormat, mad],
        ] of catalog.entries()) {
          const card = cards.nth(i),
            name = ar ? arabic : fr,
            amount = ar ? arabicFormat : format;
          await expect(card.locator(".card-title")).toHaveText(name);
          await expect(card.locator(".card-variant")).toContainText(amount);
          await expect(card.locator(".price")).toHaveText(mad + " DH");
          const slug = images.find(([, n]) => n === (i === 9 ? 7 : i + 1))![3];
          const photo = "/images/products/" + slug + ".webp";
          await expect(card.locator("img").first()).toHaveAttribute(
            "src",
            photo,
          );
          if (i === 9)
            await expect(card.locator("img").last()).toHaveAttribute(
              "src",
              "/images/products/eau-fleur-oranger.webp",
            );
          if (i === 9 || i === 11)
            await expect(card).toContainText(
              ar ? "للتجربة فقط" : "Test uniquement",
            );
          await expect(card.locator(".add")).toHaveText(
            ar ? "أضف إلى السلة" : "AJOUTER AU PANIER",
          );
          await card.locator(".add").click();
          await expect(drawer.locator(".line")).toHaveCount(i + 1);
          const line = drawer.locator(".line").nth(i);
          await expect(line).toContainText(name);
          await expect(line).toContainText(mad + " DH");
          await expect(line.locator(".counter")).toHaveText("1");
          await expect(page.locator("header .count")).toHaveText(String(i + 1));
          await expect(line.locator("img").first()).toHaveAttribute(
            "src",
            photo,
          );
          const variant = await line.locator("select").inputValue();
          expect(variant).toBeTruthy();
          await expect(
            drawer.locator(".line").nth(i).locator("option:checked"),
          ).toHaveText(amount);
          await drawer
            .getByText(ar ? "متابعة التسوق" : "Continuer mes achats")
            .click();
          await expect(card.locator(".buy")).toHaveText(
            ar ? "اشتر الآن" : "BUY",
          );
          await card.locator(".buy").click();
          await expect(page.locator("#checkout")).toBeVisible();
          const targetURL = new URL(page.url());
          expect(targetURL.pathname).toBe("/" + lang + "/commande");
          expect(targetURL.searchParams.get("achat")).toBe(variant);
          expect(targetURL.searchParams.get("quantite")).toBe("1");
          await expect(page.locator("main .line")).toContainText(mad + " DH");
          await expect(page.locator("main .line")).toHaveCount(1);
          await expect(page.locator("main .line")).toContainText(name);
          await expect(page.locator("main .line")).toContainText(amount);
          await page.locator("#checkout select").selectOption("rabat");
          await expect(page.locator("main strong.between")).toContainText(
            mad + 30 + " DH",
          );
          await page.goto(url);
          await expect(page.locator("header .count")).toHaveText(String(i + 1));
        }
        await page.goto("/" + lang + "/panier");
        await expect(page.locator("main .line")).toHaveCount(20);
        await page.locator("main [name=city]").selectOption("casablanca");
        await expect(page.locator("main strong.between")).toContainText(
          "435 DH",
        );
        await page
          .getByRole("link", {
            name: ar ? "الطلب عبر واتساب" : "Commander sur WhatsApp",
          })
          .click();
        await shipping(page, "casablanca");
        await page.locator("button[form=checkout]").click();
        await page.waitForURL("https://wa.me/**");
        const target = new URL(page.url());
        expect(target.pathname).toBe("/212697002018");
        const draft = target.searchParams.get("text")!;
        expect(draft).toContain(
          ar ? "طلب تجريبي" : "Commande de démonstration",
        );
        for (const [fr, arabic, format, arabicFormat] of catalog)
          expect(draft).toContain(
            "1 × " +
              (ar ? arabic : fr) +
              " (" +
              (ar ? arabicFormat : format) +
              ")",
          );
        for (const total of [410, 25, 435])
          expect(draft).toContain(total + " DH");
        expect(failures).toEqual([]);
      },
    );
  }
async function login(admin: Page) {
  await admin.goto("/fr/compte");
  await admin.locator("input[name=email]").first().fill("admin@example.test");
  await admin
    .locator("input[name=password]")
    .fill(process.env.DEMO_ADMIN_PASSWORD!);
  await admin.getByRole("button", { name: "Connexion" }).click();
  await admin.getByText("Administration", { exact: true }).click();
  await expect(admin.getByText("Ventes mensuelles")).toBeVisible();
}

test("guest COD, mixed formats, tracking and exact restock on cancellation", async ({
  page,
  browser,
  baseURL,
}) => {
  const admin = await browser.newPage({ baseURL });
  try {
    await login(admin);
    const products = admin.getByRole("button", {
      name: "Produits",
      exact: true,
    });
    const orders = admin.getByRole("button", {
      name: "Commandes",
      exact: true,
    });
    const stock = async (duo: number, tubes: number, cumin: number) => {
      await products.click();
      for (const [name, n] of [
        ["Duo eau", duo],
        ["Produits en tubes", tubes],
        ["Cumin moulu", cumin],
      ] as const) {
        await expect(
          admin.locator(".panel .line").filter({ hasText: name }).locator("p"),
        ).toContainText("× " + n);
      }
      await orders.click();
    };
    await stock(100, 100, 100);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/fr/produits");
    const cards = page.locator("article.product-card"),
      drawer = page.getByRole("dialog");
    await cards.nth(9).locator(".add").click();
    for (const name of ["+", "+", "−"])
      await drawer.getByRole("button", { name, exact: true }).click();
    await expect(drawer.locator(".line")).toContainText("90 DH");
    await drawer.getByText("Continuer mes achats").click();
    await cards.nth(11).locator(".add").click();
    await drawer.getByText("Continuer mes achats").click();
    await cards.nth(0).locator(".add").click();
    await drawer
      .locator(".line")
      .filter({ hasText: "Cumin" })
      .getByLabel("Retirer")
      .click();
    await expect(drawer.locator(".line")).toHaveCount(2);
    await drawer.getByText("Continuer mes achats").click();
    await cards.nth(0).locator(".buy").click();
    for (const mixed of [false, true]) {
      if (mixed) {
        await page.setViewportSize({ width: 390, height: 850 });
        await page.goto("/ar/panier");
        await expect(page.locator("main .line")).toHaveCount(2);
        await page.locator("main [name=city]").selectOption("casablanca");
        await page.getByLabel("رمز الخصم").fill("DEMO10");
        await page.getByText("تطبيق", { exact: true }).click();
        await expect(page.locator("main strong.between")).toContainText(
          "124 DH",
        );
        await page.getByText("إتمام الطلب").click();
      }
      await shipping(page, "casablanca");
      const total = mixed ? "124 DH" : "40 DH";
      await expect(page.locator("main strong.between")).toContainText(total);
      await page.locator("button[form=checkout]").click();
      await expect(page.locator("main h1")).toHaveText(
        mixed ? "تم تسجيل الطلب" : "Commande enregistrée",
      );
      const ref = await page.locator("main code").innerText();
      expect(ref).toMatch(/^[0-9a-f-]{36}$/);
      await expect(page.locator("header .count")).toHaveText(mixed ? "0" : "3");
      const order = admin.locator("details").filter({ hasText: ref });
      await expect(order.locator("summary")).toContainText(total);
      await order.locator("summary").click();
      if (mixed) {
        await expect(order).toContainText(
          "2 × Duo eau de rose et fleur d'oranger 2 × 250 ml",
        );
        await expect(order).toContainText(
          "1 × Produits en tubes à identifier 1 unité",
        );
        await expect(order).toContainText("Remise 11 DH");
      }
      await order.locator("[name=status]").selectOption("confirmed");
      await order.getByRole("button", { name: "Valider" }).click();
      await expect(order.locator("summary")).toContainText("Confirmée");
      await stock(mixed ? 98 : 100, mixed ? 99 : 100, mixed ? 100 : 99);
      await order.locator("summary").click();
      await order.locator("[name=status]").selectOption("cancelled");
      admin.once("dialog", (d) => d.accept());
      await order.getByRole("button", { name: "Valider" }).click();
      await expect(order.locator("summary")).toContainText("Annulée");
      await expect(order.locator("[name=status]")).toBeDisabled();
      await stock(100, 100, 100);
      await page.goto(mixed ? "/ar/compte" : "/fr/compte");
      await page.locator("[name=ref]").fill(ref);
      await page
        .getByRole("button", { name: mixed ? "تتبع" : "Suivre", exact: true })
        .click();
      await expect(
        page.getByText(mixed ? "ملغى" : "Annulée", { exact: true }),
      ).toBeVisible();
    }
  } finally {
    await admin.close();
  }
});
test("demo admin edits names, volume, pack, promotion, availability, city and free shipping", async ({
  page,
}) => {
  await login(page);
  const shop = await page.context().newPage();
  const modal = page.getByRole("dialog");
  const save = async () => {
    await modal.getByRole("button", { name: "Enregistrer" }).click();
    await expect(modal).toHaveCount(0);
  };
  const tab = async (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  const row = (hasText: string) =>
    page.locator(".panel .line").filter({ hasText });
  await tab("Produits");
  const tacos = row("Épices pour tacos");
  await tacos.getByLabel("Modifier").click();
  const price = modal.locator("[name=price0]");
  const originalPrice = await price.inputValue();
  await price.fill("59");
  await save();
  await expect(tacos).toContainText("59 DH");
  await shop.goto("/fr/produits?q=tacos");
  await expect(shop.locator("article.product-card .price")).toHaveText("59 DH");
  await tacos.getByLabel("Modifier").click();
  await price.fill(originalPrice);
  await save();
  const product = row("Duo eau");
  await product.getByLabel("Modifier").click();
  await expect(modal.locator("[name=unit]")).toHaveValue("ml");
  for (const [name, value] of Object.entries({
    namefr: "Duo eau test",
    namear: "ماء للاختبار",
    pack: "3",
    grams0: "200",
    price0: "60",
    sale0: "50",
    stock0: "4",
  })) {
    await modal.locator("[name=" + name + "]").fill(value);
  }
  await modal.locator("[name=active]").uncheck();
  await save();
  await expect(product).toContainText("3 × 200 ml · 50 DH × 4 · Inactif");
  await shop.goto("/fr/produits?q=duo");
  await expect(shop.getByText("Aucun produit trouvé.")).toBeVisible();
  await product.getByLabel("Modifier").click();
  await modal.locator("[name=active]").check();
  await save();
  await expect(product).not.toContainText("Inactif");
  await tab("Livraison");
  await row("Rabat").getByLabel("Modifier").click();
  await modal.locator("[name=namefr]").fill("Rabat test");
  await modal.locator("[name=fee]").fill("35");
  await save();
  await expect(row("Rabat test")).toContainText("35 DH");
  await tab("Paramètres");
  await expect(page.locator("[name=free]")).toHaveValue("500");
  await page.locator("[name=free]").fill("100");
  await page.getByRole("button", { name: "Enregistrer" }).click();
  await expect(page.getByRole("status")).toBeVisible();
  await shop.reload();
  const card = shop.locator("article.product-card");
  await expect(card).toContainText("Duo eau test");
  await expect(card).toContainText("3 × 200 ml");
  await expect(card).toContainText("60 DH");
  await expect(card).toContainText("50 DH");
  await card.locator(".add").click();
  const drawer = shop.getByRole("dialog");
  await drawer.locator("[name=city]").selectOption({ label: "Rabat test" });
  await expect(drawer.locator("strong.between")).toContainText("85 DH");
  await drawer.getByRole("button", { name: "+", exact: true }).click();
  await expect(drawer.locator("strong.between")).toContainText("100 DH");
  await shop.close();
});
