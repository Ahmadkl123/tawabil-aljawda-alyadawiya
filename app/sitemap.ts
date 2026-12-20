import { demo, store } from "@/lib/db";
export const dynamic = "force-dynamic";
export default async function sitemap() {
  if (demo) return [];
  const s = await store();
  return ["fr", "ar"].flatMap((l) =>
    [
      "",
      "/produits",
      "/contact",
      "/a-propos",
      "/recettes",
      ...s.products.map((p) => "/produit/" + p.id),
      ...s.recipes.map((r) => "/recettes/" + r.id),
    ].map((path) => ({
      url: (process.env.SITE_URL || "http://localhost:3000") + "/" + l + path,
    })),
  );
}
