"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  UserRound,
  Heart,
  Menu,
  ShoppingBag,
  Search,
  ChevronDown,
  Banknote,
} from "lucide-react";
import { MotionConfig } from "framer-motion";
import { tr, type Account, type Store, type Lang, statuses } from "@/lib/model";
import { useBag, Context, type Panel, useShop } from "./state";
import { BusinessLinks } from "./business-links";
import { Brand, Star, Modal, Support, Arrow } from "./ui";
import { Home, Recipes, RecipePage, About } from "./home";
import { AccountPage } from "./account";
import { ContactPage } from "./contact";
import { Cart, Confirmation } from "./checkout";
import { Grid, Detail, Catalog } from "./products";
import { subscribe } from "@/app/actions";
type Props = {
  s: Store;
  l: Lang;
  path: string[];
  user: Account | null;
  category: string;
  query: string;
  grams?: number;
  direct?: { id: string; qty: number };
  status: keyof typeof statuses | null;
};
export default function Shop(props: Props) {
  const [panel, open] = useState<Panel>(null);
  const [notice, notify] = useState("");
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => notify(""), 2600);
    return () => clearTimeout(timer);
  }, [notice]);
  useEffect(() => {
    useBag.persist.setOptions({
      name: props.s.demo ? "jawda-demo-cart-1" : "jawda-cart-1",
    });
    void useBag.persist.rehydrate();
  }, [props.s.demo]);
  return (
    <MotionConfig reducedMotion="user">
      <Context.Provider value={{ ...props, panel, open, notify, notice }}>
        <Page {...props} />
      </Context.Provider>
    </MotionConfig>
  );
}
function Page({
  path,
  s,
  l,
  user,
  category,
  query,
  status,
  grams,
  direct,
}: Props) {
  const { t, url, open, panel, notice } = useShop(),
    [page, id] = path,
    router = useRouter(),
    b = useBag();
  const [subscription, done] = useState<"idle" | "sending" | "saved" | "error">(
    "idle",
  );
  const alt = l === "fr" ? "ar" : "fr",
    bag = t("Panier", "السلة"),
    search = t("Rechercher", "بحث"),
    likes = t("Favoris", "المفضلة"),
    account = t("Mon compte", "حسابي");
  const nav = [
    ["", t("Accueil", "الرئيسية")],
    ["/produits", t("Nos produits", "منتجاتنا")],
    ...(s.recipes.length ? [["/recettes", t("Recettes", "وصفات")]] : []),
    ["/a-propos", t("À propos", "من نحن")],
    ["/contact", t("Contact", "اتصل بنا")],
  ];
  const links = nav.map(([href, label]) => (
    <Link
      key={href}
      aria-current={href === (page ? "/" + page : "") ? "page" : undefined}
      onClick={() => open(null)}
      href={url(href)}
    >
      {label}
    </Link>
  ));
  const cats = s.categories.map((c) => (
    <Link
      key={c.id}
      onClick={() => open(null)}
      href={url("/produits?categorie=" + c.id)}
    >
      {c.name[l]}
    </Link>
  ));
  const saved = s.products.filter((p) =>
    (user?.favorites ?? b.likes).includes(p.id),
  );
  const locale = (
    <button
      className="lang"
      lang={alt}
      onClick={() => {
        open(null);
        document.cookie =
          "lang=" + alt + ";path=/;max-age=31536000;samesite=lax";
        router.push(
          "/" +
            alt +
            window.location.pathname.slice(3) +
            window.location.search,
        );
      }}
    >
      {tr(l)("العربية", "FR")}
    </button>
  );
  const demo = s.demo && (
    <div className="demo">
      {t(
        "Aperçu · Produits, tarifs et commandes de démonstration",
        "معاينة · المنتجات والأسعار والطلبات للتجربة فقط",
      )}
    </div>
  );
  return (
    <>
      <a className="skip-link" href="#content">
        {t("Aller au contenu", "تخط إلى المحتوى")}
      </a>
      <div className="announcement">
        <Star />
        <Banknote size={18} />
        {s.settings.announcement?.[l] ||
          t("Paiement à la livraison", "الدفع عند الاستلام")}
        <Star />
      </div>
      <header>
        <div className="wrap between">
          <div className="menu-tools">
            <button
              className="mobile"
              aria-label={t("Menu", "القائمة")}
              onClick={() => open("menu")}
            >
              <Menu />
            </button>
            <Support
              floating
              message={t(
                "Bonjour, je souhaite vous contacter.",
                "السلام عليكم، أود التواصل معكم.",
              )}
            />
          </div>
          <Brand />
          <nav className="desktop">
            {links[0]}
            <div className="dropdown">
              {links[1]}
              {!!cats.length && <ChevronDown size={14} />}
              {!!cats.length && <div>{cats}</div>}
            </div>
            {links.slice(2)}
          </nav>
          <div className="tools">
            <div className="desktop">{locale}</div>
            <button aria-label={search} onClick={() => open("search")}>
              <Search />
            </button>
            <Link
              className="desktop"
              aria-label={account}
              href={url("/compte")}
            >
              <UserRound />
            </Link>
            <Link aria-label={likes} className="desktop" href={url("/favoris")}>
              <Heart />
            </Link>
            <button
              aria-label={bag}
              className="relative"
              onClick={() => open("bag")}
            >
              <ShoppingBag />
              <span className="count">
                {Object.values(b.items).reduce((n, v) => n + v, 0)}
              </span>
            </button>
          </div>
        </div>
      </header>
      <main id="content" tabIndex={-1}>
        {!page ? (
          <>
            <Home notice={demo} />
          </>
        ) : page === "contact" ? (
          <ContactPage />
        ) : (
          <div className="wrap inside">
            {demo}
            {page === "produits" && (
              <Catalog
                key={category + query}
                category={category}
                query={query}
              />
            )}
            {page === "produit" && (
              <Detail
                key={id + ":" + grams}
                grams={grams}
                p={s.products.find((p) => p.id === id)!}
              />
            )}
            {page === "recettes" &&
              (id ? (
                <RecipePage r={s.recipes.find((r) => r.id === id)!} />
              ) : (
                <Recipes standalone />
              ))}
            {page === "a-propos" && <About />}
            {page === "panier" && (
              <>
                <h1>{bag}</h1>
                <div className="max-w-2xl mx-auto">
                  <Cart />
                </div>
              </>
            )}
            {page === "commande" && (
              <>
                <h1>{t("Commande", "طلب")}</h1>
                <Cart
                  checkout
                  direct={direct}
                  key={direct ? direct.id + ":" + direct.qty : "cart"}
                />
              </>
            )}
            {page === "confirmation" && status && (
              <Confirmation id={id} status={status} />
            )}
            {page === "compte" && <AccountPage />}
            {page === "favoris" && (
              <>
                <h1>{likes}</h1>
                {saved.length ? (
                  <Grid products={saved} />
                ) : (
                  <p>
                    {t("Aucun favori pour le moment.", "لم تضف أي منتج بعد.")}
                  </p>
                )}
              </>
            )}
          </div>
        )}
      </main>
      <footer>
        <div className="wrap grid gap-9 md:grid-cols-3">
          <div className="stack items-start">
            <Brand />
            <BusinessLinks />
            {locale}
          </div>
          <div className="stack items-start">{links}</div>
          <div>
            <h3>{t("La lettre de la coopérative", "النشرة البريدية")}</h3>
            <p className="my-4">
              {t(
                "Recevez nos nouveautés par e-mail.",
                "توصل بجديدنا عبر البريد الإلكتروني.",
              )}
            </p>
            {subscription === "saved" ? (
              <p role="status">{t("Inscription enregistrée", "تم التسجيل")}</p>
            ) : (
              <form
                className="flex"
                method="post"
                aria-busy={subscription === "sending"}
                onSubmit={async (event) => {
                  event.preventDefault();
                  const f = new FormData(event.currentTarget);
                  done("sending");
                  try {
                    done(
                      (await subscribe(
                        String(f.get("email")),
                        String(f.get("website")),
                      ))
                        ? "saved"
                        : "error",
                    );
                  } catch {
                    done("error");
                  }
                }}
              >
                <input hidden tabIndex={-1} autoComplete="off" name="website" />
                <input
                  name="email"
                  required
                  maxLength={250}
                  aria-label={t("Votre e-mail", "بريدك الإلكتروني")}
                  type="email"
                  placeholder={t("Votre e-mail", "بريدك الإلكتروني")}
                />
                <button
                  disabled={subscription === "sending"}
                  aria-label={t("S’inscrire", "اشترك")}
                  className="p-3"
                >
                  {subscription === "sending" ? "…" : <Arrow />}
                </button>
              </form>
            )}
            {subscription === "error" && (
              <p role="alert">
                {t(
                  "Inscription impossible. Vérifiez votre e-mail et réessayez.",
                  "تعذر التسجيل. تحقق من بريدك الإلكتروني وحاول مجددًا.",
                )}
              </p>
            )}
          </div>
        </div>
      </footer>
      {panel && (
        <Modal
          wide={typeof panel === "object"}
          close={() => open(null)}
          title={
            panel === "bag"
              ? bag
              : panel === "search"
                ? search
                : panel === "menu"
                  ? t("Menu", "القائمة")
                  : t("Aperçu", "نظرة سريعة")
          }
        >
          {panel === "bag" ? (
            <>
              <div className="cart-toast" role="status" aria-live="polite">
                {notice && <span>{notice}</span>}
              </div>
              <Cart drawer />
            </>
          ) : panel === "menu" ? (
            <nav className="stack items-start">
              {locale}
              {links}
              {cats}
              <BusinessLinks />
              <Link href={url("/compte")} onClick={() => open(null)}>
                {account}
              </Link>
              <Link href={url("/favoris")} onClick={() => open(null)}>
                {likes}
              </Link>
            </nav>
          ) : panel === "search" ? (
            <form
              className="stack"
              action={(f) => {
                open(null);
                router.push(
                  url("/produits?q=" + encodeURIComponent(String(f.get("q")))),
                );
              }}
            >
              <input aria-label={search} type="search" name="q" required />
              <button className="btn">{search}</button>
            </form>
          ) : typeof panel === "object" ? (
            <Detail p={panel} quick />
          ) : null}
        </Modal>
      )}
    </>
  );
}
