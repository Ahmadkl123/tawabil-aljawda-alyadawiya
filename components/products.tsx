"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import {
  Heart,
  Eye,
  Plus,
  Minus,
  ShoppingBag,
  ZoomIn,
  SlidersHorizontal,
  Search,
} from "lucide-react";
import {
  type Variant,
  type Product,
  money,
  price,
  weight,
  fields,
} from "@/lib/model";
import { useBag, useShop, change } from "./state";
import { Art, Modal, Support } from "./ui";
import { favorite } from "@/app/actions";
import { PhotoGallery } from "./photo-gallery";
import { useRouter } from "next/navigation";

function Like({ p }: { p: Product }) {
  const { t, user } = useShop(),
    likes = useBag((b) => b.likes);
  const active = user ? user.favorites.includes(p.id) : likes.includes(p.id);
  return (
    <button
      className="heart"
      aria-pressed={active}
      aria-label={t("Favoris", "المفضلة")}
      onClick={() => {
        if (user) void favorite(p.id, !active);
        else
          useBag.setState({
            likes: active ? likes.filter((i) => i !== p.id) : [...likes, p.id],
          });
      }}
    >
      <Heart size={19} fill={active ? "currentColor" : "none"} />
    </button>
  );
}
function Price({ v }: { v: Variant }) {
  return (
    <span className="price">
      {money(price(v))} {v.sale && <del>{money(v.price)}</del>}
    </span>
  );
}
export function Grid({
  products,
  title,
}: {
  products: Product[];
  title?: string;
}) {
  const { l, t, url, open } = useShop(),
    items = useBag((b) => b.items);
  if (!products.length) return null;
  return (
    <section>
      {title && <h2 className="mb-7">{title}</h2>}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 md:gap-x-6 gap-y-9">
        {products.map((p) => {
          const v = p.variants.find((x) => x.stock > 0) ?? p.variants[0],
            link = url("/produit/" + p.id + "?poids=" + v.grams);
          return (
            <article key={p.id} className="product">
              <div className="relative">
                <Link href={link}>
                  <Art className="photo" src={p.images[0]} alt={p.name[l]} />
                </Link>
                <Like p={p} />
                <button
                  className="quick"
                  aria-label={t("Aperçu", "عرض سريع")}
                  onClick={() => open(p)}
                >
                  <Eye size={18} />
                </button>
              </div>
              <div className="mt-4 flex justify-between gap-1">
                <div>
                  <Link className="font-semibold" href={link}>
                    {p.name[l]}
                  </Link>
                  <p className="text-xs my-1">
                    {weight(v.grams, l)} ·{" "}
                    {v.stock ? t("En stock", "متوفر") : t("Épuisé", "نفد")}
                  </p>
                  <Price v={v} />
                </div>
                <button
                  className="add"
                  aria-label={t("Ajouter au panier", "أضف إلى السلة")}
                  disabled={(items[v.id] ?? 0) >= Math.min(v.stock, 99)}
                  onClick={() => {
                    change(v.id, (items[v.id] ?? 0) + 1, v.stock);
                    open("bag");
                  }}
                >
                  <ShoppingBag size={17} />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
export function Counter({
  qty,
  max,
  set,
}: {
  qty: number;
  max: number;
  set: (n: number) => void;
}) {
  return (
    <div className="counter">
      <button aria-label="−" disabled={qty <= 1} onClick={() => set(qty - 1)}>
        <Minus size={15} />
      </button>
      {qty}
      <button
        aria-label="+"
        disabled={qty >= Math.min(max, 99)}
        onClick={() => set(qty + 1)}
      >
        <Plus size={15} />
      </button>
    </div>
  );
}
export function Detail({
  p,
  quick = false,
  grams,
}: {
  p: Product;
  quick?: boolean;
  grams?: number;
}) {
  const { l, t, url, open, s } = useShop(),
    router = useRouter();
  const [image, select] = useState(0),
    [zoom, enlarge] = useState(false),
    [qty, set] = useState(1),
    [selection, choose] = useState(grams);
  const v =
    p.variants.find((x) => x.grams === selection) ??
    p.variants.find((x) => x.stock) ??
    p.variants[0];
  const items = useBag((b) => b.items);
  useEffect(() => {
    if (!quick)
      useBag.setState((b) => ({
        seen: [p.id, ...b.seen.filter((i) => i !== p.id)].slice(0, 5),
      }));
  }, [p.id, quick]);
  function buy(now: boolean) {
    change(v.id, (items[v.id] ?? 0) + qty, v.stock);
    open(now ? null : "bag");
    if (now) router.push(url("/commande"));
  }
  return (
    <>
      <div className="grid md:grid-cols-2 gap-8 lg:gap-14">
        <div>
          <button
            aria-label={t("Agrandir", "تكبير")}
            className="block w-full relative cursor-zoom-in"
            onClick={() => enlarge(true)}
          >
            <Art src={p.images[image]} className="photo" alt={p.name[l]} />
            <ZoomIn
              className="absolute bottom-4 end-4 bg-white rounded-full p-2"
              size={38}
            />
          </button>
          {p.images.length > 1 && (
            <div className="flex gap-3 mt-3">
              {p.images.map((src, i) => (
                <button
                  className="w-16"
                  aria-pressed={i === image}
                  key={src}
                  onClick={() => select(i)}
                >
                  <Art src={src} className="photo" alt={p.name[l] + (i + 1)} />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="stack">
          <div className="flex justify-between items-center">
            {quick ? (
              <h2>
                <Link
                  href={url("/produit/" + p.id + "?poids=" + v.grams)}
                  onClick={() => open(null)}
                >
                  {p.name[l]}
                </Link>
              </h2>
            ) : (
              <h1>{p.name[l]}</h1>
            )}
            <Like p={p} />
          </div>
          <p dir="auto" lang={l === "fr" ? "ar" : "fr"}>
            {p.name[l === "fr" ? "ar" : "fr"]}
          </p>
          <p>{p.description[l]}</p>
          <div className="text-xl">
            <Price v={v} />
          </div>
          <div className="flex gap-2 flex-wrap">
            {p.variants.map((x) => (
              <button
                className="pill"
                key={x.id}
                aria-pressed={x.id === v.id}
                onClick={() => {
                  choose(x.grams);
                  set(1);
                }}
              >
                {weight(x.grams, l)}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <Counter
              qty={qty}
              max={Math.min(v.stock, 99) - (items[v.id] ?? 0)}
              set={set}
            />
            {v.stock ? t("En stock", "متوفر") : t("Épuisé", "نفد")}
          </div>
          <button
            className="btn"
            disabled={qty + (items[v.id] ?? 0) > Math.min(v.stock, 99)}
            onClick={() => buy(false)}
          >
            {t("Ajouter au panier", "أضف إلى السلة")}
          </button>
          <button
            className="btn clay"
            disabled={qty + (items[v.id] ?? 0) > Math.min(v.stock, 99)}
            onClick={() => buy(true)}
          >
            {t("Acheter maintenant", "اشتر الآن")}
          </button>
          <Support
            message={
              t(
                "Bonjour, je souhaite en savoir plus sur ",
                "مرحبا، أود الاستفسار عن ",
              ) +
              p.name[l] +
              " " +
              weight(v.grams, l)
            }
          />
          {Object.entries(fields).map(
            ([key, label]) =>
              p.details[key]?.[l] && (
                <details key={key}>
                  <summary>{t(label[0], label[1])}</summary>
                  {p.details[key][l]}
                </details>
              ),
          )}
        </div>
      </div>
      {zoom && (
        <Modal title={p.name[l]} close={() => enlarge(false)} wide>
          <Art src={p.images[image]} className="photo" alt={p.name[l]} />
        </Modal>
      )}
      {!quick && (
        <Grid
          title={t("Dans la même collection", "من نفس المجموعة")}
          products={s.products
            .filter((a) => a.category === p.category && a.id !== p.id)
            .slice(0, 4)}
        />
      )}
    </>
  );
}
const normalize = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
export function Catalog({
  category = "",
  query = "",
}: {
  category?: string;
  query?: string;
}) {
  const { s, t, l } = useShop();
  const [search, find] = useState(query),
    [cat, filter] = useState(category),
    [weightFilter, weigh] = useState(0),
    [min, setMin] = useState(""),
    [max, setMax] = useState(""),
    [stock, available] = useState(false),
    [promo, sale] = useState(false),
    [sort, order] = useState("new"),
    [page, go] = useState(0),
    [drawer, toggle] = useState(false);
  const list = s.products.flatMap((p) => {
    if (
      (cat && p.category !== cat) ||
      !normalize(p.name.fr + " " + p.name.ar).includes(normalize(search.trim()))
    )
      return [];
    const variants = p.variants.filter(
      (v) =>
        (!weightFilter || v.grams === weightFilter) &&
        (!stock || v.stock > 0) &&
        (!promo || v.sale) &&
        price(v) >= Math.round(Number(min) * 100) &&
        (!max || price(v) <= Math.round(Number(max) * 100)),
    );
    return variants.length ? [{ ...p, variants }] : [];
  });
  const first = (p: Product) =>
    price(p.variants.find((v) => v.stock) ?? p.variants[0]);
  list.sort((a, b) =>
    sort === "popular"
      ? b.sold - a.sold
      : sort === "new"
        ? 0
        : (sort === "asc" ? 1 : -1) * (first(a) - first(b)),
  );
  const filters = (
    <div className="stack" onChange={() => go(0)}>
      <label>
        {t("Collection", "المجموعة")}
        <select value={cat} onChange={(e) => filter(e.target.value)}>
          <option value="">{t("Toutes", "الكل")}</option>
          {s.categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name[l]}
            </option>
          ))}
        </select>
      </label>
      <label>
        {t("Poids", "الوزن")}
        <select value={weightFilter} onChange={(e) => weigh(+e.target.value)}>
          <option value="0">{t("Tous", "الكل")}</option>
          {[
            ...new Set(
              s.products.flatMap((p) => p.variants.map((v) => v.grams)),
            ),
          ]
            .sort((a, b) => a - b)
            .map((g) => (
              <option key={g} value={g}>
                {weight(g, l)}
              </option>
            ))}
        </select>
      </label>
      <div className="flex gap-2">
        <label>
          {t("Min. DH", "أدنى ثمن")}
          <input
            type="number"
            min="0"
            value={min}
            onChange={(e) => setMin(e.target.value)}
          />
        </label>
        <label>
          {t("Max. DH", "أعلى ثمن")}
          <input
            type="number"
            min="0"
            value={max}
            onChange={(e) => setMax(e.target.value)}
          />
        </label>
      </div>
      <label>
        <input
          type="checkbox"
          checked={stock}
          onChange={(e) => available(e.target.checked)}
        />{" "}
        {t("En stock", "متوفر")}
      </label>
      <label>
        <input
          type="checkbox"
          checked={promo}
          onChange={(e) => sale(e.target.checked)}
        />{" "}
        {t("En promotion", "عروض")}
      </label>
      <button
        className="underline"
        onClick={() => {
          find("");
          filter("");
          weigh(0);
          setMin("");
          setMax("");
          available(false);
          sale(false);
          go(0);
        }}
      >
        {t("Réinitialiser", "إعادة ضبط")}
      </button>
    </div>
  );
  const title = t("Filtres", "تصفية");
  const matches = s.photos.filter(
    (p) =>
      (!cat || p.category === cat) &&
      normalize(p.search_text).includes(normalize(search.trim())) &&
      (!weightFilter || weightFilter === p.grams) &&
      !min &&
      !max &&
      !stock &&
      !promo,
  );
  if (!s.products.length && s.photos.length)
    return (
      <>
        <h1>{t("Nos produits", "منتجاتنا")}</h1>
        <div className="grid sm:grid-cols-2 gap-4">
          <input
            type="search"
            aria-label={t("Rechercher", "ابحث")}
            placeholder={t("Rechercher un produit", "ابحث عن منتج")}
            value={search}
            onChange={(e) => find(e.target.value)}
          />
          <select
            aria-label={t("Collection", "المجموعة")}
            value={cat}
            onChange={(e) => filter(e.target.value)}
          >
            <option value="">
              {t("Toutes les collections", "كل المجموعات")}
            </option>
            {s.categories.map((c) => (
              <option value={c.id} key={c.id}>
                {c.name[l]}
              </option>
            ))}
          </select>
        </div>
        {matches.length ? (
          <PhotoGallery matches={matches} />
        ) : (
          <p>{t("Aucun produit trouvé.", "لا توجد نتائج.")}</p>
        )}
      </>
    );
  return (
    <>
      <h1>{t("Nos produits", "منتجاتنا")}</h1>
      <div className="flex flex-wrap gap-4 items-center">
        <label className="flex gap-2 items-center grow">
          <Search />
          <input
            type="search"
            aria-label={t("Rechercher", "ابحث")}
            placeholder={t("Rechercher un produit", "ابحث عن منتج")}
            value={search}
            onChange={(e) => {
              find(e.target.value);
              go(0);
            }}
          />
        </label>
        <button
          className="lg:hidden flex items-center gap-2"
          onClick={() => toggle(true)}
        >
          <SlidersHorizontal />
          {title}
        </button>
        <select
          className="max-w-52"
          aria-label={t("Trier", "ترتيب")}
          value={sort}
          onChange={(e) => {
            order(e.target.value);
            go(0);
          }}
        >
          <option value="new">{t("Nouveautés", "الأحدث")}</option>
          <option value="popular">{t("Popularité", "الأكثر مبيعا")}</option>
          <option value="asc">{t("Prix croissant", "الأقل سعرا")}</option>
          <option value="desc">{t("Prix décroissant", "الأعلى سعرا")}</option>
        </select>
      </div>
      <div className="lg:grid lg:grid-cols-[220px_1fr] gap-10">
        <aside className="hidden lg:block">{filters}</aside>
        <div>
          {list.length ? (
            <Grid products={list.slice(page * 8, page * 8 + 8)} />
          ) : (
            !matches.length && (
              <p>{t("Aucun produit trouvé.", "لا توجد نتائج.")}</p>
            )
          )}
          {list.length > 8 && (
            <div className="flex justify-center gap-3 mt-6">
              {Array.from({ length: Math.ceil(list.length / 8) }, (_, i) => (
                <button
                  key={i}
                  className="pill"
                  aria-pressed={page === i}
                  onClick={() => {
                    go(i);
                    window.scrollTo(0, 0);
                  }}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      {page === 0 && <PhotoGallery matches={matches} />}
      {drawer && (
        <Modal title={title} close={() => toggle(false)}>
          {filters}
          <button className="btn mt-8" onClick={() => toggle(false)}>
            {t("Afficher", "عرض")} ({list.length})
          </button>
        </Modal>
      )}
    </>
  );
}
