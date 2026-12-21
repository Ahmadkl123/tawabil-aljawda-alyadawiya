import { notFound } from "next/navigation";
import { store, account } from "@/lib/db";
import { identity } from "@/lib/auth";
import { track } from "@/app/actions";
import { tr, type Lang } from "@/lib/model";
import Shop from "@/components/shop";
import { site as base, indexable } from "@/lib/seo";
export const dynamic = "force-dynamic";
type Props = {
  params: Promise<{ lang: Lang; path?: string[] }>;
  searchParams: Promise<{
    categorie?: string;
    q?: string;
    poids?: string;
    achat?: string;
    quantite?: string;
  }>;
};
const pages: Record<string, [string, string]> = {
  produits: ["Nos produits", "منتجاتنا"],
  recettes: ["Recettes", "وصفات"],
  contact: ["Contactez-nous", "اتصل بنا"],
  "a-propos": ["À propos", "من نحن"],
  panier: ["Panier", "السلة"],
  compte: ["Mon compte", "حسابي"],
  commande: ["Commande", "طلب"],
  favoris: ["Favoris", "المفضلة"],
  confirmation: ["Confirmation", "تأكيد"],
};
export async function generateMetadata({ params }: Props) {
  const { lang: l, path = [] } = await params,
    [page, id] = path,
    s = await store(false, !page);
  const p =
      page === "produit" ? s.products.find((p) => p.id === id) : undefined,
    r = page === "recettes" ? s.recipes.find((r) => r.id === id) : undefined;
  const isPublic =
    !page ||
    (path.length === 1 &&
      ["contact", "a-propos", "produits", "recettes"].includes(page)) ||
    (path.length === 2 && Boolean(p || r));
  if (!isPublic) {
    return {
      title: Object.hasOwn(pages, page)
        ? tr(l)(...pages[page]) + " | " + s.settings.brand[l]
        : s.settings.brand[l],
      robots: { index: false, follow: false },
    };
  }
  const canonical = [base, l, ...path].join("/");
  const title = [
    p?.name[l] ?? r?.name[l] ?? (pages[page] ? tr(l)(...pages[page]) : ""),
    s.settings.brand[l],
  ]
    .filter(Boolean)
    .join(" | ");
  const image = p?.images[0] ?? r?.image ?? s.settings.hero;
  return {
    title,
    keywords:
      page === "produits"
        ? s.photos
            .filter((photo) => !photo.requires_confirmation)
            .map((photo) => photo.seo[l])
        : undefined,
    description:
      p?.description[l] ||
      tr(l)(
        "Épices, couscous et spécialités de la coopérative marocaine Jawda Yadaouia.",
        "توابل وكسكس ومنتجات تعاونية الجودة اليدوية المغربية.",
      ),
    robots: {
      index: indexable && (page !== "recettes" || s.recipes.length > 0),
    },
    openGraph: {
      title,
      url: canonical,
      locale: l === "ar" ? "ar_MA" : "fr_MA",
      images: [
        image?.startsWith("https:") ? image : base + "/images/hero.webp",
      ],
    },
    alternates: {
      canonical,
      languages: Object.fromEntries(
        ["fr", "ar"].map((k) => [k, [base, k, ...path].join("/")]),
      ),
    },
  };
}
export default async function Page({ params, searchParams }: Props) {
  const { lang: l, path = [] } = await params,
    [page, id] = path,
    { categorie, q, poids, achat, quantite } = await searchParams;
  const s = await store(false, !page),
    p = s.products.find((p) => p.id === id),
    r = s.recipes.find((r) => r.id === id);
  const status = page === "confirmation" ? await track(id) : null;
  if (
    path.length > 2 ||
    (page && !(Object.hasOwn(pages, page) || page === "produit")) ||
    (id && !["produit", "recettes", "confirmation"].includes(page)) ||
    (page === "produit" && !p) ||
    (page === "recettes" && id && !r) ||
    (page === "confirmation" && !status)
  )
    notFound();
  const schema =
    page === "produit" && p
      ? {
          "@type": "Product",
          name: p.name[l],
          description: p.description[l],
          image: p.images,
          offers: p.variants.map((v) => ({
            "@type": "Offer",
            priceCurrency: "MAD",
            price: (v.sale ?? v.price) / 100,
            availability:
              "https://schema.org/" + (v.stock ? "InStock" : "OutOfStock"),
          })),
        }
      : page === "recettes" && r
        ? {
            "@type": "Recipe",
            name: r.name[l],
            image: r.image,
            prepTime: "PT" + r.minutes + "M",
            recipeIngredient: r.ingredients[l].split("\n"),
            recipeInstructions: r.steps[l].split("\n"),
          }
        : null;
  const user = await account(await identity(), page);

  return (
    <>
      {!s.demo && schema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              ...schema,
            }).replaceAll("<", "\\u003c"),
          }}
        />
      )}
      <Shop
        s={s}
        l={l}
        path={path}
        user={user}
        category={typeof categorie === "string" ? categorie : ""}
        query={typeof q === "string" ? q : ""}
        grams={
          typeof poids === "string" && /^\d{1,6}$/.test(poids)
            ? Number(poids)
            : undefined
        }
        status={status}
        direct={
          page === "commande" && achat !== undefined
            ? {
                id: typeof achat === "string" ? achat : "",
                qty:
                  typeof quantite === "string" && /^[1-9]\d?$/.test(quantite)
                    ? Number(quantite)
                    : 0,
              }
            : undefined
        }
      />
    </>
  );
}
