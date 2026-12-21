"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { useShop, useBag } from "./state";
import { Star, Arrow, Art, Support, Brand } from "./ui";
import { Grid } from "./products";
import { PhotoGallery } from "./photo-gallery";
import { type Recipe } from "@/lib/model";
export function Home({ notice }: { notice: React.ReactNode }) {
  const { s, l, t, url } = useShop();
  const seen = useBag((b) => b.seen);
  const featured = s.products
    .filter((p) => p.featured)
    .reverse()
    .slice(0, 4);
  const best = s.products
    .filter((p) => p.sold > 0)
    .sort((a, b) => b.sold - a.sold)
    .slice(0, 4);
  return (
    <>
      <section className="hero">
        <div
          className={s.settings.hero ? "hero-art custom" : "hero-art"}
          style={{
            backgroundImage: `url("${s.settings.hero || "/images/hero.webp"}")`,
          }}
        />
        <div className="wrap relative">
          <motion.div
            initial={{ opacity: 0.85, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="copy"
          >
            <div className="kicker">
              <Star />
              {t("Coopérative marocaine", "تعاونية مغربية")}
            </div>
            <h1>
              {t("L'authenticité", "أصالة")} <br />
              {t("des saveurs", "النكهة")}{" "}
              <em>{t("marocaines", "المغربية")}</em>
            </h1>
            <p>
              {t(
                "Découvrez nos épices et spécialités traditionnelles, inspirées du savoir-faire marocain.",
                "اكتشف توابلنا ومنتجاتنا التقليدية المستوحاة من الخبرة المغربية.",
              )}
            </p>
            <div className="flex flex-wrap items-center gap-x-7 gap-y-4">
              <Link href={url("/produits")} className="btn">
                {t("Découvrir nos produits", "اكتشف منتجاتنا")} <Arrow />
              </Link>
              <Link href={url("/a-propos")} className="secondary">
                {t("Notre savoir-faire", "حرفتنا")}
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
      <div className="wrap blocks">
        {s.categories.some((c) => c.image) && (
          <section>
            <div className="section-title">
              <h2>{t("Nos collections", "مجموعاتنا")}</h2>
              <Link href={url("/produits")}>
                {t("Tout découvrir", "عرض الكل")} <Arrow />
              </Link>
            </div>
            <div className="grid sm:grid-cols-3 gap-5">
              {s.categories
                .filter((c) => c.image)
                .map((c) => (
                  <Link
                    key={c.id}
                    className="tile"
                    href={url("/produits?categorie=" + c.id)}
                  >
                    <Art src={c.image} />
                    <h3>
                      {c.name[l]}
                      <Arrow />
                    </h3>
                  </Link>
                ))}
            </div>
          </section>
        )}
        {notice}
        {!s.products.length && <PhotoGallery preview />}
        <Grid products={featured} title={t("Notre sélection", "اختياراتنا")} />
        <Grid products={best} title={t("Meilleures ventes", "الأكثر مبيعًا")} />
        {s.banners.map((b) => (
          <Link
            key={b.id}
            href={url("/produits?categorie=" + b.category)}
            className="tile"
          >
            <Art src={b.image} />
            <h3>
              {b.name[l]} <Arrow />
            </h3>
          </Link>
        ))}
        <Grid
          products={s.products.slice(0, 4)}
          title={t("Nouveautés", "وصل حديثًا")}
        />
        <Grid
          products={s.products
            .filter((p) => p.variants.some((v) => v.sale))
            .slice(0, 4)}
          title={t("Offres spéciales", "عروض خاصة")}
        />
        <section className="editorial">
          <Art src={s.settings.team || "/images/hero.webp"} />
          <div>
            <h2>{t("La coopérative", "التعاونية")}</h2>
            <p>
              {t(
                "Des épices aux grains de couscous façonnés à la main, découvrez le savoir-faire de Produits Jawda Yadaouia.",
                "من التوابل إلى حبات الكسكس المفتولة يدويًا، اكتشف حرفة تعاونية منتوجات الجودة اليدوية.",
              )}
            </p>
            <Link className="secondary" href={url("/a-propos")}>
              {t("À propos", "من نحن")}
            </Link>
          </div>
        </section>
        <Recipes />
        {Boolean(s.reviews.length) && (
          <section>
            <h2>{t("Avis vérifiés", "آراء موثقة")}</h2>
            {s.reviews.map((r, i) => (
              <blockquote className="my-4" key={i}>
                {"★".repeat(r.rating)} {r.body[l] ?? r.body.fr ?? r.body.ar} —{" "}
                {r.author}
              </blockquote>
            ))}
          </section>
        )}
        <section>
          <div className="section-title">
            <h2>{t("Instagram", "إنستغرام")}</h2>
            <a href={s.settings.instagram} target="_blank" rel="noreferrer">
              {t("Suivez-nous", "تابعونا")}{" "}
              <bdi dir="ltr">
                @{new URL(s.settings.instagram).pathname.split("/")[1]}
              </bdi>{" "}
              <Arrow />
            </a>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {s.instagram.map((i) => (
              <a key={i.id} href={i.url}>
                <Art
                  src={i.image}
                  className="photo"
                  alt={t("Voir sur Instagram", "عرض على إنستغرام")}
                />
              </a>
            ))}
          </div>
        </section>
        <section>
          <h2 className="mb-5">{t("Questions fréquentes", "أسئلة شائعة")}</h2>
          <details>
            <summary>
              {t("Comment payer ma commande ?", "كيف أدفع ثمن طلبي؟")}
            </summary>
            {t(
              "Le paiement se fait en espèces à la livraison.",
              "الدفع نقدًا عند الاستلام.",
            )}
          </details>
          <details>
            <summary>
              {t(
                "Comment connaître les frais de livraison ?",
                "كيف أعرف تكلفة التوصيل؟",
              )}
            </summary>
            {t(
              "Sélectionnez votre ville dans le panier pour afficher les frais.",
              "اختر مدينتك في السلة لعرض تكلفة التوصيل.",
            )}
          </details>
          <details>
            <summary>{t("Où suivre ma commande ?", "كيف أتتبع طلبي؟")}</summary>
            <Link className="underline" href={url("/compte")}>
              {t(
                "Avec votre référence sur la page Mon compte.",
                "استعمل مرجع الطلب في صفحة حسابي.",
              )}
            </Link>
          </details>
        </section>
        <Grid
          title={t("Consultés récemment", "شاهدت مؤخرا")}
          products={s.products.filter((p) => seen.includes(p.id)).slice(0, 4)}
        />
      </div>
    </>
  );
}
export function Recipes({ standalone = false }: { standalone?: boolean }) {
  const { t, s, l, url } = useShop();
  const Heading = standalone ? "h1" : "h2";
  return standalone || s.recipes.length ? (
    <section>
      <Heading className="mb-7">
        {t("Inspirations gourmandes", "وصفات من مطبخنا")}
      </Heading>
      {!s.recipes.length && (
        <p>
          {t(
            "Aucune recette publiée pour le moment.",
            "لا توجد وصفات منشورة حاليًا.",
          )}
        </p>
      )}
      <div className="grid md:grid-cols-2 gap-6">
        {s.recipes.map((r) => (
          <Link key={r.id} className="tile" href={url("/recettes/" + r.id)}>
            <Art src={r.image} />
            <h3>
              {r.name[l]}
              <Arrow />
            </h3>
          </Link>
        ))}
      </div>
    </section>
  ) : null;
}
export function RecipePage({ r }: { r: Recipe }) {
  const { t, s, l } = useShop();
  return (
    <>
      <div className="grid md:grid-cols-2 gap-10">
        <Art src={r.image} className="photo" alt={r.name[l]} />
        <div className="stack">
          <h1>{r.name[l]}</h1>
          <p>
            {r.minutes} {t("min", "دقيقة")}
          </p>
          <h3>{t("Ingrédients", "المكونات")}</h3>
          <p className="whitespace-pre-line">{r.ingredients[l]}</p>
          <h3>{t("Préparation", "التحضير")}</h3>
          <ol className="list-decimal ps-5">
            {r.steps[l].split("\n").map((v, i) => (
              <li key={i}>{v}</li>
            ))}
          </ol>
        </div>
      </div>
      <Grid
        products={s.products.filter((p) => r.products.includes(p.id))}
        title={t("Pour cette recette", "لهذه الوصفة")}
      />
    </>
  );
}
export function About() {
  const { s, l, t } = useShop(),
    a = s.settings;
  return (
    <div className="editorial">
      <Art src={a.team || "/images/hero.webp"} />
      <div className="stack">
        <Brand />
        <h1>{t("Notre coopérative", "تعاونيتنا")}</h1>
        <p>
          {a.history?.[l] ||
            t(
              "Produits Jawda Yadaouia est une coopérative marocaine dédiée aux épices, aux mélanges traditionnels et au couscous fait main.",
              "منتوجات الجودة اليدوية تعاونية مغربية متخصصة في التوابل والخلطات التقليدية والكسكس اليدوي.",
            )}
        </p>
        <h3>{t("Notre savoir-faire", "حرفتنا")}</h3>
        <p>
          {a.process?.[l] ||
            t(
              "Préserver les gestes de la cuisine marocaine, du roulage de la semoule à l’assemblage des épices, et les faire découvrir autour de la table.",
              "نسعى للحفاظ على تراث المطبخ المغربي، من فتل حبات الكسكس إلى مزج التوابل، ونقله إلى مائدتكم.",
            )}
        </p>
        <a href={s.settings.instagram}>
          {t("Instagram", "إنستغرام")} ·{" "}
          <bdi dir="ltr">
            @{new URL(s.settings.instagram).pathname.split("/")[1]}
          </bdi>
        </a>
        {a.email && <a href={"mailto:" + a.email}>{a.email}</a>}
        <Support message={t("Bonjour", "مرحبا")} />
      </div>
    </div>
  );
}
