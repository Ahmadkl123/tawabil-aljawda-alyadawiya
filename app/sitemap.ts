import { query } from "@/lib/db";
import { indexable, site } from "@/lib/seo";
export const dynamic = "force-dynamic";
export default async function sitemap() {
  if (!indexable) return [];
  const [products, recipes] = await Promise.all([
    query<{ id: string }>("select id from products where active order by id"),
    query<{ id: string }>("select id from recipes order by id"),
  ]);
  return ["fr", "ar"].flatMap((l) =>
    [
      "",
      "/produits",
      "/contact",
      "/a-propos",
      ...(recipes.length ? ["/recettes"] : []),
      ...products.map((p) => "/produit/" + p.id),
      ...recipes.map((r) => "/recettes/" + r.id),
    ].map((path) => ({
      url: site + "/" + l + path,
      alternates: {
        languages: { fr: site + "/fr" + path, ar: site + "/ar" + path },
      },
    })),
  );
}
