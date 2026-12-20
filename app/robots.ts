import { indexable, site } from "@/lib/seo";
export const dynamic = "force-dynamic";
export default function robots() {
  return {
    rules: {
      userAgent: "*",
      disallow: !indexable
        ? "/"
        : [
            "/*/admin",
            "/*/compte",
            "/*/commande",
            "/*/confirmation",
            "/*/panier",
            "/*/favoris",
          ],
    },
    sitemap: indexable ? site + "/sitemap.xml" : undefined,
  };
}
