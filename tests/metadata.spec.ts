import { expect, test } from "@playwright/test";

test("preview robots, localized canonical URLs and private routes", async ({
  page,
  request,
}) => {
  expect(await (await request.get("/robots.txt")).text()).toMatch(
    /Disallow: \/\s*$/,
  );
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain(
    "<loc>",
  );
  await page.goto("/ar/produit/paprika?poids=250");
  await expect(page.locator("link[rel=canonical]")).toHaveAttribute(
    "href",
    /\/ar\/produit\/paprika$/,
  );
  await expect(page.locator("link[hreflang=fr]")).toHaveAttribute(
    "href",
    /\/fr\/produit\/paprika$/,
  );
  await expect(page.locator("meta[property='og:locale']")).toHaveAttribute(
    "content",
    "ar_MA",
  );
  await expect(page.locator("meta[name=robots]")).toHaveAttribute(
    "content",
    /noindex/,
  );
  await page.goto("/fr/compte");
  await expect(page.locator("main h1")).toBeVisible();
  await expect(page.locator("meta[name=robots]")).toHaveAttribute(
    "content",
    /noindex/,
  );
  await expect(page.locator("link[rel=canonical]")).toHaveCount(0);
  await expect(page.locator("meta[property='og:url']")).toHaveCount(0);
});
