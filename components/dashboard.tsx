"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Star,
  Pencil,
  Trash2,
  Download,
  LayoutDashboard,
  Package,
  Truck,
  Ticket,
  Users,
  Settings,
  BookOpen,
  Image as Picture,
  ShoppingBag,
  Layers,
  Camera,
  Inbox,
  Mail,
} from "lucide-react";
import { tabs, type AdminData, type Entry, type Section } from "@/lib/admin";
import {
  statuses,
  money,
  weight,
  moment,
  finalStatuses,
  type Lang,
  type Order,
  tr,
} from "@/lib/model";
import {
  setStatus,
  setTracking,
  erase,
  save,
  notes,
  moderate,
  orderCount,
} from "@/app/admin-actions";
import { Editor } from "./editor";
import { OfficialUpload } from "./official-upload";
import { ContactInbox } from "./contact-inbox";
import { Modal, Art } from "./ui";
import "./dashboard.css";
const icons = {
  overview: LayoutDashboard,
  reviews: Star,
  products: Package,
  orders: ShoppingBag,
  customers: Users,
  messages: Inbox,
  newsletter: Mail,
  categories: Layers,
  coupons: Ticket,
  delivery_zones: Truck,
  settings: Settings,
  recipes: BookOpen,
  banners: Picture,
  instagram: Camera,
};
type Props = { l: Lang; data: AdminData };
function statusList(l: Lang) {
  const t = tr(l),
    label = (k: keyof typeof statuses) => t(statuses[k][0], statuses[k][1]),
    options = Object.keys(statuses).map((k) => (
      <option key={k} value={k}>
        {label(k as keyof typeof statuses)}
      </option>
    ));
  return { t, label, options };
}
// Server refreshes must never leave a stale select behind after an edit.
function OrderRow({
  l,
  o,
  fail,
}: {
  l: Lang;
  o: Order;
  fail: (v: boolean) => void;
}) {
  const { t, label, options } = statusList(l);
  const [status, pick] = useState(o.status),
    [tracking, edit] = useState(o.tracking),
    [busy, wait] = useState(false);
  // Lock controls from the stored status: picking a final state must keep the
  // validation button clickable until that status is actually saved.
  const locked = finalStatuses.includes(o.status as never);
  const confirmFinal = () =>
    confirm(
      t(
        "Ce statut est définitif. Continuer ?",
        "هذه الحالة نهائية. هل تريد المتابعة؟",
      ),
    );
  async function apply(next: keyof typeof statuses) {
    if (
      ["cancelled", "delivered", "returned"].includes(next) &&
      !confirmFinal()
    )
      return;
    wait(true);
    const ok = await setStatus(o.id, next);
    wait(false);
    fail(!ok);
    pick(ok ? next : o.status);
  }
  return (
    <details>
      <summary>
        {moment(o.created_at, l)} · {o.shipping.name} · {money(o.total)} ·{" "}
        {label(o.status)}
      </summary>
      <p className="break-all">{o.id}</p>
      <p>
        {o.shipping.phone} · {o.shipping.email} · {o.shipping.address},{" "}
        {o.shipping.postalCode} {o.shipping.city}
      </p>
      <p>{o.shipping.notes}</p>
      {o.items.map((i) => (
        <div className="between" key={i.product + i.grams}>
          {i.quantity} × {i.name[l]} {weight(i.grams, l, i.name)}{" "}
          <span>{money(i.price * i.quantity)}</span>
        </div>
      ))}
      <p>
        {t("Sous-total", "المجموع الفرعي")} {money(o.subtotal)} ·{" "}
        {t("Livraison", "التوصيل")} {money(o.fee)} ·{" "}
        {t("Remise", "الخصم")} {money(o.discount)} ·{" "}
        {t("Total", "الإجمالي")} {money(o.total)}
      </p>
      <p>
        {t("Paiement à la livraison", "الدفع عند الاستلام")}
        {o.tracking &&
          " · " + t("Suivi OzonExpress", "تتبع OzonExpress") + " : " + o.tracking}
      </p>
      <div className="flex gap-2 mt-4">
        <select
          name="status"
          aria-label={t("État de la commande", "حالة الطلب")}
          value={status}
          disabled={locked || busy}
          onChange={(e) => pick(e.target.value as keyof typeof statuses)}
        >
          {options}
        </select>
        <button
          type="button"
          disabled={locked || busy}
          className="btn"
          onClick={() => void apply(status)}
        >
          {t("Valider", "تأكيد")}
        </button>
        <button
          type="button"
          disabled={o.status !== "pending" || busy}
          className="btn"
          onClick={() => void apply("confirmed")}
        >
          {t("Confirmer la commande", "تأكيد الطلب")}
        </button>
        <button
          type="button"
          disabled={locked || busy}
          className="pill"
          onClick={() =>
            confirm(
              t(
                "Annuler cette commande et remettre le stock ?",
                "إلغاء هذا الطلب وإرجاع المخزون؟",
              ),
            ) && void apply("cancelled")
          }
        >
          {t("Annuler la commande", "إلغاء الطلب")}
        </button>
      </div>
      <div className="flex gap-2 mt-2">
        <input
          name="tracking"
          aria-label={t("Suivi OzonExpress", "تتبع OzonExpress")}
          dir="ltr"
          maxLength={64}
          value={tracking}
          placeholder="OZ…"
          onChange={(e) => edit(e.target.value.trim())}
        />
        <button
          type="button"
          disabled={locked || busy}
          className="btn"
          onClick={async () => {
            wait(true);
            const ok = await setTracking(o.id, tracking);
            wait(false);
            fail(!ok);
            edit(ok ? tracking : o.tracking);
          }}
        >
          {t("Enregistrer le suivi", "حفظ رقم التتبع")}
        </button>
      </div>
    </details>
  );
}
function Orders({
  l,
  data,
  recent = false,
}: {
  l: Lang;
  data: Order[];
  recent?: boolean;
}) {
  const [q, search] = useState(""),
    [state, filter] = useState(""),
    [err, fail] = useState(false);
  const list = data.filter(
    (o) =>
      (!state || o.status === state) &&
      [o.id, o.shipping.name, o.shipping.phone, o.shipping.city]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  const { t, label, options } = statusList(l);
  function download() {
    const rows = [
      [
        "ID",
        "Date",
        t("Nom", "الاسم"),
        t("Téléphone", "الهاتف"),
        t("Ville", "المدينة"),
        t("Adresse", "العنوان"),
        t("Code postal", "الرمز البريدي"),
        t("Produits", "المنتجات"),
        t("Sous-total", "المجموع الفرعي"),
        t("Livraison", "التوصيل"),
        t("Remise", "الخصم"),
        "DH",
        t("Paiement", "الدفع"),
        t("État", "الحالة"),
        t("Suivi OzonExpress", "تتبع OzonExpress"),
      ],
      ...list.map((o) => [
        o.id,
        moment(o.created_at, "fr"),
        o.shipping.name,
        o.shipping.phone,
        o.shipping.city,
        o.shipping.address,
        o.shipping.postalCode ?? "",
        o.items
          .map(
            (i) =>
              i.quantity + " x " + i.name[l] + " " + weight(i.grams, l, i.name),
          )
          .join(", "),
        String(o.subtotal / 100),
        String(o.fee / 100),
        String(o.discount / 100),
        String(o.total / 100),
        t("Paiement à la livraison", "الدفع عند الاستلام"),
        label(o.status),
        o.tracking,
      ]),
    ];
    const csv = rows
      .map((row) =>
        row
          .map(
            (value) =>
              '"' +
              value.replace(/^([\s]*[=+@-])/, "'$1").replaceAll('"', '""') +
              '"',
          )
          .join(";"),
      )
      .join("\r\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }),
    );
    link.download = "commandes.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  }
  return (
    <div className="panel">
      {!recent && (
        <div className="between flex-wrap md:flex-nowrap mb-5">
          <input
            type="search"
            aria-label={t("Rechercher", "بحث")}
            placeholder={t(
              "Référence, nom, ville…",
              "المرجع أو الاسم أو المدينة",
            )}
            value={q}
            onChange={(e) => search(e.target.value)}
          />
          <select
            aria-label={t("Statut", "الحالة")}
            value={state}
            onChange={(e) => filter(e.target.value)}
          >
            <option value="">{t("Toutes", "الكل")}</option>
            {options}
          </select>
          <button className="btn" disabled={!list.length} onClick={download}>
            <Download size={18} />
            CSV
          </button>
        </div>
      )}
      {err && (
        <p role="alert">
          {t("Impossible de modifier cette commande.", "تعذر تعديل الطلب.")}
        </p>
      )}
      {!list.length && <p>{t("Aucune commande", "لا توجد طلبات")}</p>}
      {list.map((o) => (
        <OrderRow key={o.id} l={l} o={o} fail={fail} />
      ))}
    </div>
  );
}
function Overview({ l, data }: { l: Lang; data: AdminData }) {
  const t = tr(l),
    delivered = data.orders.filter((o) => o.status === "delivered"),
    revenue = delivered.reduce((n, o) => n + o.total, 0);
  const low = data.s.products.flatMap((p) =>
    p.variants
      .filter((v) => v.stock < 5)
      .map(
        (v) => p.name[l] + " · " + weight(v.grams, l, p.name) + " · " + v.stock,
      ),
  );
  const months = Array.from({ length: 6 }, (_, i) => {
    const date = new Date();
    date.setUTCDate(1);
    date.setUTCMonth(date.getUTCMonth() - 5 + i);
    const key = date.toISOString().slice(0, 7);
    return {
      key,
      value: delivered
        .filter((o) => o.created_at.startsWith(key))
        .reduce((n, o) => n + o.total, 0),
    };
  });
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          [t("Ventes livrées", "مبيعات مسلمة"), money(revenue)],
          [t("Commandes", "الطلبات"), data.orders.length],
          [t("Clients", "العملاء"), data.customers.length],
          [
            t("Panier moyen livré", "متوسط الطلب المسلم"),
            money(delivered.length ? revenue / delivered.length : 0),
          ],
        ].map(([k, v]) => (
          <div className="panel" key={k}>
            {k}
            <h2 className="mt-3">{v}</h2>
          </div>
        ))}
      </div>
      <div className="two">
        <div className="panel">
          <h3>{t("Ventes mensuelles", "المبيعات الشهرية")}</h3>
          {months.map((m) => (
            <div key={m.key} className="flex gap-4 items-center mt-3">
              <span>{m.key}</span>
              <meter
                className="grow min-w-0"
                max={Math.max(1, ...months.map((m) => m.value))}
                value={m.value}
              />
              {money(m.value)}
            </div>
          ))}
        </div>
        <div className="panel">
          <h3>{t("Meilleures ventes", "الأكثر مبيعًا")}</h3>
          {data.s.products
            .filter((p) => p.sold)
            .sort((a, b) => b.sold - a.sold)
            .slice(0, 5)
            .map((p) => (
              <div className="between py-2" key={p.id}>
                {p.name[l]} <strong>{p.sold}</strong>
              </div>
            ))}
          <hr className="my-5" />
          <h3>
            {t("Stock faible", "مخزون منخفض")} ({low.length})
          </h3>
          {low.map((v) => (
            <p key={v}>{v}</p>
          ))}
        </div>
      </div>
      <h3>{t("Dernières commandes", "آخر الطلبات")}</h3>
      <Orders l={l} data={data.orders.slice(0, 6)} recent />
    </>
  );
}
export default function Dashboard({ data, l }: Props) {
  const { s } = data,
    t = tr(l),
    [tab, change] = useState<Section>("overview"),
    [item, edit] = useState<Entry | null>(null),
    [result, report] = useState(""),
    [q, find] = useState("");
  const title = (k: Section) => t(tabs[k][0], tabs[k][1]);
  const router = useRouter();
  useEffect(() => {
    if (tab !== "overview" && tab !== "orders") return;
    let active = true,
      pending = false;
    async function check() {
      if (document.hidden || pending) return;
      pending = true;
      try {
        if ((await orderCount()) !== data.orders.length && active)
          router.refresh();
      } catch {
        // A transient connection failure will be retried on the next poll.
      } finally {
        pending = false;
      }
    }
    void check();
    const timer = setInterval(check, 3000);
    document.addEventListener("visibilitychange", check);
    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [tab, router, data.orders.length]);
  const ok = (v: boolean) =>
    report(
      v
        ? t("Enregistré", "تم الحفظ")
        : t(
            "Échec. Vérifiez les données ou les éléments liés.",
            "فشل الحفظ. تحقق من البيانات والعناصر المرتبطة.",
          ),
    );
  const entries: Entry[] =
    tab === "delivery_zones"
      ? s.zones
      : tab === "coupons"
        ? data.coupons
        : tab === "overview" ||
            tab === "customers" ||
            tab === "messages" ||
            tab === "newsletter" ||
            tab === "settings" ||
            tab === "reviews" ||
            tab === "orders"
          ? []
          : s[tab];
  return (
    <div className="dashboard">
      <aside>
        <Link href={"/" + l}>← Jawda Yadaouia</Link>
        <nav>
          {(Object.keys(tabs) as Section[]).map((k) => {
            const Icon = icons[k];
            return (
              <button
                key={k}
                aria-pressed={tab === k}
                onClick={() => {
                  change(k);
                  report("");
                  find("");
                }}
              >
                <Icon size={18} />
                {title(k)}
              </button>
            );
          })}
        </nav>
      </aside>
      <main className="stack">
        <div className="between">
          <h1>{title(tab)}</h1>
          <Link href={l === "fr" ? "/ar/admin" : "/fr/admin"}>
            {t("العربية", "FR")}
          </Link>
        </div>
        {s.demo && (
          <p className="demo">
            {t(
              "Démonstration locale · Données temporaires",
              "تجربة محلية · بيانات مؤقتة",
            )}
          </p>
        )}
        {result && <p role="status">{result}</p>}
        {tab === "overview" ? (
          <Overview l={l} data={data} />
        ) : tab === "orders" ? (
          <Orders l={l} data={data.orders} />
        ) : tab === "messages" ? (
          <ContactInbox key={tab} l={l} />
        ) : tab === "newsletter" ? (
          <ContactInbox key={tab} l={l} subscribers />
        ) : tab === "customers" ? (
          <div className="panel">
            {data.customers.map((c) => (
              <details key={c.id}>
                <summary>
                  {c.name} · {c.phone}
                </summary>
                {c.email}
                <form
                  className="stack"
                  action={async (f) =>
                    ok(await notes(c.id, String(f.get("notes"))))
                  }
                >
                  <label>
                    {t("Notes internes", "ملاحظات داخلية")}
                    <textarea
                      name="notes"
                      maxLength={2000}
                      defaultValue={c.notes}
                    />
                  </label>
                  <button className="btn">{t("Enregistrer", "حفظ")}</button>
                </form>
              </details>
            ))}
          </div>
        ) : tab === "reviews" ? (
          <div className="panel">
            {data.reviews.map((r) => (
              <div key={r.id} className="line flex-wrap">
                <div className="grow">
                  <strong>
                    {r.author} · {r.product} · {"★".repeat(r.rating)}
                  </strong>
                  <p dir="auto">{r.body[l] ?? r.body.fr ?? r.body.ar}</p>
                </div>
                <button
                  className="pill"
                  onClick={async () => ok(await moderate(r.id, !r.verified))}
                >
                  {r.verified ? t("Masquer", "إخفاء") : t("Publier", "نشر")}
                </button>
              </div>
            ))}
          </div>
        ) : tab === "settings" ? (
          <div className="panel">
            <Editor
              item={{}}
              section={tab}
              s={s}
              l={l}
              close={() => ok(true)}
            />
          </div>
        ) : (
          <>
            <div className="between">
              <input
                type="search"
                aria-label={t("Rechercher", "بحث")}
                placeholder={t("Rechercher", "بحث")}
                value={q}
                onChange={(e) => find(e.target.value)}
              />
              <button className="btn" onClick={() => edit({})}>
                <Plus size={18} />
                {t("Ajouter", "إضافة")}
              </button>
            </div>
            {tab === "products" && !s.demo && data.officialIds.length > 0 && (
              <OfficialUpload ids={data.officialIds} l={l} />
            )}
            {tab === "products" && !!s.photos.length && (
              <details className="panel drafts">
                <summary>
                  {t("Brouillons photo", "مسودات الصور")} ({s.photos.length})
                </summary>
                <p className="my-4">
                  {t(
                    "Confirmez le nom et la collection, puis renseignez le poids, le prix et le stock. Seules les fiches activées sont en vente.",
                    "أكد الاسم والمجموعة ثم أدخل الوزن والثمن والمخزون. لا تعرض للبيع إلا المنتجات المفعّلة.",
                  )}
                </p>
                {!s.categories.length && (
                  <p>
                    {t("Créez d’abord une collection.", "أنشئ مجموعة أولاً.")}
                  </p>
                )}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {s.photos.map((photo) => (
                    <div className="stack min-w-0" key={photo.id}>
                      {photo.image ? (
                        <Art
                          className="photo"
                          src={photo.image}
                          alt={photo.name[l]}
                        />
                      ) : (
                        <span>{t("Photo manquante", "الصورة غير متوفرة")}</span>
                      )}
                      <div>
                        <bdi dir="ltr">#{photo.catalog_no}</bdi> {photo.name[l]}
                        {photo.requires_confirmation && (
                          <small className="block">
                            {t("À confirmer", "بانتظار التأكيد")}
                          </small>
                        )}
                      </div>
                      <button
                        className="pill"
                        onClick={() =>
                          edit({
                            draft: photo,
                            images: photo.image ? [photo.image] : [],
                            name: photo.name,
                            category: photo.category,
                          })
                        }
                      >
                        {t("Compléter", "إكمال")}
                      </button>
                    </div>
                  ))}
                </div>
              </details>
            )}
            {tab === "products" && (
              <details className="panel">
                <summary>
                  {t("Importer un catalogue JSON", "استيراد قائمة JSON")}
                </summary>
                <p>
                  {t(
                    "100 fiches maximum. Les identifiants existants sont refusés. Prix en centimes.",
                    "١٠٠ منتج كحد أقصى. لا تقبل المعرفات الموجودة. الأسعار بالسنتيم.",
                  )}
                </p>
                <form
                  className="stack"
                  action={async (f) => {
                    const file = f.get("file");
                    if (!(file instanceof File) || file.size > 2000000)
                      return ok(false);
                    try {
                      ok(await save("products", JSON.parse(await file.text())));
                    } catch {
                      ok(false);
                    }
                  }}
                >
                  <input type="file" name="file" required accept=".json" />
                  <button className="btn">{t("Importer", "استيراد")}</button>
                </form>
              </details>
            )}
            <div className="panel">
              {entries
                .filter((e) =>
                  (e.id + " " + e.name?.fr + " " + e.name?.ar)
                    .toLowerCase()
                    .includes(q.toLowerCase()),
                )
                .map((e) => (
                  <div key={e.id} className="line">
                    {(e.image || e.images) && (
                      <div className="w-14">
                        <Art className="photo" src={e.image ?? e.images?.[0]} />
                      </div>
                    )}
                    <div className="grow">
                      <strong>{e.name?.[l] ?? e.id}</strong>
                      <p>
                        {e.variants
                          ?.map(
                            (v) =>
                              weight(v.grams, l, e.name) +
                              " · " +
                              money(v.sale ?? v.price) +
                              " × " +
                              v.stock,
                          )
                          .join(" / ")}
                        {e.fee != null && money(e.fee)}
                        {e.eta?.[l] && " · " + e.eta[l]}
                        {e.percent && e.percent + "%"}
                        {e.active === false && t(" · Inactif", " · غير مفعل")}
                      </p>
                    </div>
                    <button
                      aria-label={t("Modifier", "تعديل")}
                      onClick={() => edit(e)}
                    >
                      <Pencil size={18} />
                    </button>
                    <button
                      aria-label={t("Supprimer", "حذف")}
                      onClick={async () => {
                        if (
                          confirm(
                            t("Confirmer la suppression de ", "هل تريد حذف ") +
                              e.id +
                              " ?",
                          )
                        )
                          ok(await erase(tab, e.id!));
                      }}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
            </div>
            {item && (
              <Modal wide title={title(tab)} close={() => edit(null)}>
                <Editor
                  section={tab}
                  item={item}
                  l={l}
                  s={s}
                  close={() => {
                    edit(null);
                    ok(true);
                  }}
                />
              </Modal>
            )}
          </>
        )}
      </main>
    </div>
  );
}
