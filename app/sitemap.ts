import { store } from "@/lib/db";
import { indexable, site } from "@/lib/seo";
export const dynamic = "force-dynamic";
export default async function sitemap() {
  if (!indexable) return [];
  const s = await store();
  return ["fr", "ar"].flatMap((l) =>
    [
      "",
      "/produits",
      "/contact",
      "/a-propos",
      ...(s.recipes.length ? ["/recettes"] : []),
      ...s.products.map((p) => "/produit/" + p.id),
      ...s.recipes.map((r) => "/recettes/" + r.id),
    ].map((path) => ({
      url: site + "/" + l + path,
      alternates: {
        languages: { fr: site + "/fr" + path, ar: site + "/ar" + path },
      },
    })),
  );
}
