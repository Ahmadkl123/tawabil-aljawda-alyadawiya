"use client";
import Link from "next/link";
import { useState, useEffect, useTransition } from "react";
import {
  Heart,
  Eye,
  Plus,
  Minus,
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
  formatKey,
  fields,
} from "@/lib/model";
import { useBag, useShop, useStorage, change } from "./state";
import { Art, Modal, Support } from "./ui";
import { favorite, availableNow } from "@/app/actions";
import { PurchaseButtons } from "./purchase-buttons";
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
      <bdi dir="ltr">{money(price(v))}</bdi>{" "}
      {v.sale && <del dir="ltr">{money(v.price)}</del>}
    </span>
  );
}
function usePurchase(p: Product, v: Variant | undefined, qty: number) {
  const { url, t, open, notify, l } = useShop();
  const router = useRouter();
  const [busy, start] = useTransition();
  const ready = useStorage((s) => s.ready);
  const count = useBag((b) => (v ? (b.items[v.id] ?? 0) : 0));
  const [error, report] = useState("");
  const unavailable = () => {
    if (!ready) return t("Chargement du panier…", "جارٍ تحميل السلة…");
    if (!p.active || !p.id)
      return t("Produit non publié.", "هذا المنتج غير منشور.");
    if (!v?.id || !(v.grams > 0))
      return t("Format non disponible.", "الحجم غير متوفر.");
    if (!(price(v) > 0))
      return t("Prix à confirmer.", "السعر بانتظار التأكيد.");
    if (!(v.stock >= qty))
      return t(
        "Stock insuffisant pour cette quantité.",
        "المخزون غير كافٍ لهذه الكمية.",
      );
    return "";
  };
  const limit = (existing: number) => {
    if (existing + qty > 99)
      return t(
        "Limite de 99 par format dans le panier.",
        "الحد الأقصى 99 من كل حجم في السلة.",
      );
    if (v && existing + qty > v.stock)
      return t(
        "Stock insuffisant compte tenu du panier.",
        "الكمية المطلوبة مع ما في السلة تتجاوز المخزون.",
      );
    return "";
  };
  const reason = unavailable();
  const cartReason = reason || limit(count);
  async function buy() {
    if (!v || reason) return report(reason);
    report("");
    try {
      if (await availableNow(v.id, qty, price(v))) {
        open(null);
        router.push(
          url(
            "/commande?achat=" + encodeURIComponent(v.id) + "&quantite=" + qty,
          ),
        );
        return;
      }
      report(
        t(
          "Prix ou stock modifié. Vérifiez le format.",
          "تغيّر السعر أو المخزون. تحقق من الوزن.",
        ),
      );
      router.refresh();
    } catch {
      report(
        t("Vérification impossible. Réessayez.", "تعذر التحقق. حاول مجدداً."),
      );
    }
  }
  function add() {
    if (!v || reason) return report(reason);
    const existing = useBag.getState().items[v.id] ?? 0;
    const issue = limit(existing);
    if (issue) return report(issue);
    report("");
    change(v.id, existing + qty, v.stock);
    notify(
      [
        t("Ajouté au panier", "تمت الإضافة إلى السلة"),
        p.name[l],
        weight(v.grams, l, p.name) + " × " + qty,
      ].join(" · "),
    );
    open("bag");
  }
  return {
    busy,
    ready,
    buy: reason ? undefined : () => start(buy),
    add: cartReason ? undefined : add,
    message: busy
      ? t("Vérification du prix et du stock…", "جارٍ التحقق من السعر والمخزون…")
      : cartReason || error,
  };
}

function MissingPhoto() {
  const { t } = useShop();
  return (
    <span className="grid aspect-[4/5] place-items-center rounded-xl border border-black/10 px-3 text-center text-sm">
      {t("Photo non disponible", "الصورة غير متوفرة")}
    </span>
  );
}

export function TestEntry({ id }: { id: string }) {
  const { s, t } = useShop();
  if (!s.demo) return null;
  if (id === "photo-02")
    return <small>{t("Photo avant mouture", "الصورة قبل الطحن")}</small>;
  if (/^photo-0[3-7]$/.test(id))
    return <small>{t("Photo à confirmer", "الصورة بانتظار التأكيد")}</small>;
  if (!["catalog-10", "photo-12"].includes(id) && !/^photo-(8[1-9]|90)$/.test(id)) return null;
  return (
    <small className="block font-bold">
      {t("Test uniquement · À confirmer", "للتجربة فقط · بانتظار التأكيد")}
    </small>
  );
}

function ProductCard({ p }: { p: Product }) {
  const { l, t, url, open } = useShop();
  const [choice, choose] = useState("");
  const [zoom, enlarge] = useState(false);
  const v =
    p.variants.find((x) => x.id === choice) ??
    p.variants.find((x) => x.stock > 0) ??
    p.variants[0];
  const { busy, ready, message, buy, add } = usePurchase(p, v, 1);
  const link = url("/produit/" + p.id + (v ? "?poids=" + v.grams : ""));
  const available = p.active && v && v.stock > 0 && v.grams > 0 && price(v) > 0;
  return (
    <article className="product product-card">
      <div className="relative">
        {p.images[0]?.includes("/official/") || p.images[0]?.startsWith("/images/products/") ? (
          <button
            type="button"
            className="relative block w-full aspect-square rounded-xl overflow-hidden border border-black/10 bg-white"
            aria-label={t("Agrandir · ", "تكبير · ") + p.name[l]}
            onClick={() => enlarge(true)}
          >
            {p.id === "catalog-10" && p.images.length === 2 ? (
              <span className="flex h-full">
                {p.images.map((src) => <Art key={src} src={src} alt={p.name[l]} />)}
              </span>
            ) : <Art src={p.images[0]} alt={p.name[l]} />}
            <ZoomIn
              className="absolute bottom-3 start-3 bg-white rounded-full p-2 shadow-sm"
              size={33}
            />
          </button>
        ) : (
          <Link href={link}>
            {p.images.length ? (
              <Art className="photo" src={p.images[0]} alt={p.name[l]} />
            ) : (
              <MissingPhoto />
            )}
          </Link>
        )}
        {zoom && (
          <Modal title={p.name[l]} close={() => enlarge(false)}>
            <div className="relative h-[58vh]">
              <span className="flex h-full">
                {p.images.slice(0,p.id==="catalog-10"?2:1).map((src) => (
                  <Art key={src} src={src} alt={p.name[l]} />
                ))}
              </span>
            </div>
          </Modal>
        )}
        <Like p={p} />
        <button
          className="quick"
          aria-label={t("Aperçu", "عرض سريع")}
          disabled={!ready || !v || busy}
          onClick={() =>
            open({
              ...p,
              variants: [v, ...p.variants.filter((x) => x.id !== v.id)],
            })
          }
        >
          <Eye size={18} />
        </button>
      </div>
      <Link className="card-title mt-4" href={link}>
        {p.name[l]}
      </Link>
      <TestEntry id={p.id} />
      <div className="card-offer">
        {v && (
          <div className="card-variant">
            {p.variants.length > 1 ? (
              <select
                disabled={!ready || busy}
                value={v.id}
                aria-label={t("Format de ", "حجم ") + p.name[l]}
                onChange={(e) => choose(e.target.value)}
              >
                {p.variants.map((x) => (
                  <option key={x.id} value={x.id}>
                    {weight(x.grams, l, p.name)}
                  </option>
                ))}
              </select>
            ) : (
              <span>{weight(v.grams, l, p.name)}</span>
            )}
            <span>
              {available ? t("En stock", "متوفر") : t("Épuisé", "نفد")}
            </span>
          </div>
        )}
        {v && price(v) > 0 ? (
          <Price v={v} />
        ) : (
          <span className="price">
            {t("Prix sur demande", "السعر عند الطلب")}
          </span>
        )}
        <PurchaseButtons busy={busy} buy={buy} add={add} />
        {message && <small role="status">{message}</small>}
      </div>
    </article>
  );
}
export function Grid({
  products,
  title,
}: {
  products: Product[];
  title?: string;
}) {
  if (!products.length) return null;
  return (
    <section>
      {title && <h2 className="mb-7">{title}</h2>}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 md:gap-x-6 gap-y-9">
        {products.map((p) => (
          <ProductCard p={p} key={p.id} />
        ))}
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
  const { l, t, url, s, open } = useShop();
  const [image, select] = useState(0),
    [zoom, enlarge] = useState(false),
    [qty, set] = useState(1),
    [selection, choose] = useState(grams);
  const v =
    p.variants.find((x) => x.grams === selection) ??
    p.variants.find((x) => x.stock) ??
    p.variants[0];
  const direct = usePurchase(p, v, qty);
  useEffect(() => {
    if (!quick)
      useBag.setState((b) => ({
        seen: [p.id, ...b.seen.filter((i) => i !== p.id)].slice(0, 5),
      }));
  }, [p.id, quick]);
  if (!v)
    return (
      <p>
        {t("Vente en ligne indisponible.", "الشراء عبر الموقع غير متاح حالياً.")}
      </p>
    );
  return (
    <>
      <div className="grid md:grid-cols-2 gap-8 lg:gap-14">
        <div>
          {!p.images.length ? (
            <MissingPhoto />
          ) : (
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
          )}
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
          <TestEntry id={p.id} />
          <p>{p.description[l]}</p>
          <div className="text-xl">
            <Price v={v} />
          </div>
          <div className="flex gap-2 flex-wrap">
            {p.variants.map((x) => (
              <button
                className="pill"
                disabled={!direct.ready || direct.busy}
                key={x.id}
                aria-pressed={x.id === v.id}
                onClick={() => {
                  choose(x.grams);
                  set(1);
                }}
              >
                {weight(x.grams, l, p.name)}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <Counter qty={qty} max={Math.min(v.stock, 99)} set={set} />
            {v.stock ? t("En stock", "متوفر") : t("Épuisé", "نفد")}
          </div>
          <button
            className="btn"
            disabled={direct.busy || !direct.add}
            onClick={direct.add}
          >
            {t("Ajouter au panier", "أضف إلى السلة")}
          </button>
          <button
            className="btn clay"
            disabled={direct.busy || !direct.buy}
            onClick={direct.buy}
          >
            {t("Acheter maintenant", "اشتر الآن")}
          </button>
          {direct.message && <p role="status">{direct.message}</p>}
          <Support
            message={
              t(
                "Bonjour, je souhaite en savoir plus sur ",
                "مرحبا، أود الاستفسار عن ",
              ) +
              p.name[l] +
              " " +
              weight(v.grams, l, p.name)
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
  const ready = useStorage((state) => state.ready);
  const [search, find] = useState(query),
    [cat, filter] = useState(category),
    [weightFilter, weigh] = useState(""),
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
        (!weightFilter || formatKey(v.grams, p.name) === weightFilter) &&
        (!stock || v.stock > 0) &&
        (!promo || v.sale) &&
        price(v) >= Math.round(Number(min) * 100) &&
        (!max || price(v) <= Math.round(Number(max) * 100)),
    );
    return variants.length ? [{ ...p, variants }] : [];
  });
  const pageSize = s.demo && !s.photos.length ? 20 : 8;
  const first = (p: Product) =>
    price(p.variants.find((v) => v.stock) ?? p.variants[0]);
  list.sort((a, b) =>
    sort === "popular"
      ? b.sold - a.sold
      : sort === "new"
        ? 0
        : (sort === "asc" ? 1 : -1) * (first(a) - first(b)),
  );
  const formats = new Map(
    s.products.flatMap((p) =>
      p.variants.map(
        (v) =>
          [formatKey(v.grams, p.name), weight(v.grams, l, p.name)] as const,
      ),
    ),
  );
  const filters = (
    <fieldset
      disabled={!ready}
      className="stack min-w-0"
      onChange={() => go(0)}
    >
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
        {[...formats.keys()].some((key) => key.includes("-"))
          ? t("Format", "الحجم")
          : t("Poids", "الوزن")}
        <select value={weightFilter} onChange={(e) => weigh(e.target.value)}>
          <option value="">{t("Tous", "الكل")}</option>
          {[...formats]
            .sort(([a], [b]) => parseInt(a) - parseInt(b))
            .map(([key, label]) => (
              <option key={key} value={key}>
                {label}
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
          weigh("");
          setMin("");
          setMax("");
          available(false);
          sale(false);
          go(0);
        }}
      >
        {t("Réinitialiser", "إعادة ضبط")}
      </button>
    </fieldset>
  );
  const title = t("Filtres", "تصفية");
  const collections = (
    <div className="flex gap-2 overflow-x-auto py-3 mb-4" role="group"
      aria-label={t("Collections", "المجموعات")}>
      {[{ id: "", name: { fr: "Tous les produits", ar: "جميع المنتجات" } }, ...s.categories].map((c) => (
        <button key={c.id} type="button" className="pill whitespace-nowrap shrink-0 text-sm"
          aria-pressed={cat === c.id} disabled={!ready}
          onClick={() => { filter(c.id); go(0); }}>
          {c.name[l]}
        </button>
      ))}
    </div>
  );
  const matches = s.photos.filter(
    (p) =>
      (!cat || p.category === cat) &&
      normalize(p.search_text).includes(normalize(search.trim())) &&
      (!weightFilter || weightFilter === String(p.grams)) &&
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
            disabled={!ready}
            type="search"
            aria-label={t("Rechercher", "ابحث")}
            placeholder={t("Rechercher un produit", "ابحث عن منتج")}
            value={search}
            onChange={(e) => find(e.target.value)}
          />
          <select
            disabled={!ready}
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
        {collections}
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
            disabled={!ready}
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
          disabled={!ready}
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
      {collections}
      <div className="lg:grid lg:grid-cols-[220px_1fr] gap-10">
        <aside className="hidden lg:block">{filters}</aside>
        <div>
          {list.length ? (
            <Grid
              products={list.slice(page * pageSize, (page + 1) * pageSize)}
            />
          ) : (
            !matches.length && (
              <p>{t("Aucun produit trouvé.", "لا توجد نتائج.")}</p>
            )
          )}
          {list.length > pageSize && (
            <div className="flex justify-center gap-3 mt-6">
              {Array.from(
                { length: Math.ceil(list.length / pageSize) },
                (_, i) => (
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
                ),
              )}
            </div>
          )}
        </div>
      </div>
      {page === 0 && <PhotoGallery matches={matches} />}
      {drawer && (
        <Modal title={title} close={() => toggle(false)}>
          {filters}
          <button className="btn mt-8" onClick={() => toggle(false)}>
            {t("Afficher", "عرض")} ({list.length + matches.length})
          </button>
        </Modal>
      )}
    </>
  );
}
