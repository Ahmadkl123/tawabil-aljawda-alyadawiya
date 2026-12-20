import { demo } from "@/lib/db";
export default function robots() {
  return {
    rules: {
      userAgent: "*",
      disallow: demo
        ? "/"
        : [
            "/*/admin",
            "/*/compte",
            "/*/commande",
            "/*/confirmation",
            "/*/panier",
          ],
    },
    sitemap: (process.env.SITE_URL || "http://localhost:3000") + "/sitemap.xml",
  };
}
