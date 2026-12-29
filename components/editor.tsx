"use client";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { save, upload } from "@/app/admin-actions";
import { tr, fields, type Text, type Lang, type Store } from "@/lib/model";
import type { Editable, Entry } from "@/lib/admin";
import { Art } from "./ui";
function Media({
  name,
  initial,
  multiple = false,
  l,
  demo,
}: {
  name: string;
  initial: string[];
  multiple?: boolean;
  l: Lang;
  demo: boolean;
}) {
  const t = tr(l);
  const [urls, set] = useState(initial.join("\n")),
    [busy, wait] = useState(false),
    [failed, fail] = useState(false);
  return (
    <div className="stack">
      <label>
        {
          (
            {
              Logo: t("Logo officiel", "الشعار الرسمي"),
              Hero: t("Bannière principale", "الصورة الرئيسية"),
              Team: t("Équipe", "الفريق"),
              Photos: t("Photos", "الصور"),
              image: t("Image", "الصورة"),
            } as Record<string, string>
          )[name]
        }
        <textarea
          rows={multiple ? 3 : 1}
          value={urls}
          onChange={(e) => set(e.target.value)}
          name={name}
          placeholder="https://"
        />
      </label>
      <div className="flex flex-wrap gap-2">
        {urls
          .split("\n")
          .filter((v) =>
            /^(https:\/\/.+|\w+:\d|\/images\/products\/[a-z0-9-]+\.webp)$/.test(v),
          )
          .map((src, i) => (
            <div key={i} className="w-16">
              <Art src={src} className="photo" />
            </div>
          ))}
      </div>
      {!demo && (
        <label>
          {t("Importer une photo", "رفع صورة")}
          <input
            type="file"
            disabled={busy}
            multiple={multiple}
            accept="image/png,image/jpeg,image/webp,image/avif"
            onChange={async (e) => {
              wait(true);
              fail(false);
              try {
                const paths = [];
                for (const file of Array.from(e.target.files ?? [])) {
                  const form = new FormData();
                  form.set("image", file);
                  const url = await upload(form);
                  if (!url) throw Error();
                  paths.push(url);
                }
                set([...(multiple && urls ? [urls] : []), ...paths].join("\n"));
              } catch {
                fail(true);
              } finally {
                wait(false);
              }
            }}
          />
        </label>
      )}
      {busy && <p>…</p>}
      {failed && (
        <p role="alert">
          {t(
            "Échec du transfert. Maximum 8 Mo.",
            "فشل رفع الصورة. الحد الأقصى ٨ ميغابايت.",
          )}
        </p>
      )}
    </div>
  );
}
export function Editor({
  s,
  l,
  section,
  item: e,
  close,
}: {
  s: Store;
  l: Lang;
  section: Editable;
  item: Entry;
  close: () => void;
}) {
  const t = tr(l),
    cfg = s.settings;
  const [unit, setUnit] = useState<string>(e.name?.unit ?? "g");
  const [error, fail] = useState(false),
    [busy, wait] = useState(false);
  const [rows, set] = useState(
    e.variants?.map((v, i) => ({ ...v, key: i })) ?? [
      {
        id: "",
        grams: e.draft?.grams ?? 0,
        price: 0,
        sale: null,
        stock: 0,
        key: 0,
      },
    ],
  );
  const pair = (
    name: string,
    label: string,
    values?: Text,
    required = false,
  ) => (
    <fieldset key={name}>
      <legend>{label}</legend>
      <div className="two">
        {(["fr", "ar"] as const).map((lang) => (
          <label key={lang}>
            {lang === "fr" ? "FR" : "عربي"}
            <textarea
              dir={lang === "fr" ? "ltr" : "rtl"}
              name={name + lang}
              defaultValue={values?.[lang]}
              required={required}
            />
          </label>
        ))}
      </div>
    </fieldset>
  );
  const media = (name: string, value?: string) => (
    <Media name={name} initial={value ? [value] : []} l={l} demo={s.demo} />
  );
  const active = (
    <label>
      <input
        type="checkbox"
        name="active"
        defaultChecked={section === "products" ? e.active : e.active ?? true}
      />{" "}
      {t("Actif", "مفعّل")}
    </label>
  );
  async function submit(f: FormData) {
    wait(true);
    fail(false);
    try {
      const val = (k: string) => String(f.get(k) ?? "").trim();
      const text = (k: string) => ({ fr: val(k + "fr"), ar: val(k + "ar") });
      const optional = (k: string) =>
        val(k + "fr") || val(k + "ar") ? text(k) : undefined;
      const cents = (k: string) => Math.round(+val(k) * 100);
      const common = {
        id: val("id"),
        name: text("name"),
        category: val("category"),
        image: val("image"),
        active: f.has("active"),
      };
      const payload =
        section === "settings"
          ? {
              free: cents("free") || null,
              brand: text("brand"),
              phone: val("phone"),
              whatsapp: val("whatsapp"),
              instagram: val("instagram"),
              facebook: val("facebook"),
              email: val("email") || undefined,
              history: optional("history"),
              process: optional("process"),
              announcement: optional("announcement"),
              logo: val("Logo") || undefined,
              hero: val("Hero") || undefined,
              team: val("Team") || undefined,
            }
          : section === "products"
            ? {
                ...common,
                name: { ...common.name, unit, pack: +val("pack") },
                ownerConfirmed: f.has("ownerConfirmed"),
                featured: f.has("featured"),
                description: text("description"),
                images: val("Photos")
                  .split("\n")
                  .map((s) => s.trim())
                  .filter(Boolean),
                details: Object.fromEntries(
                  Object.keys(fields)
                    .filter((k) => optional(k))
                    .map((k) => [k, text(k)]),
                ),
                variants: rows.map(({ key }) => ({
                  grams: +val("grams" + key),
                  price: cents("price" + key),
                  sale: cents("sale" + key) || null,
                  stock: +val("stock" + key),
                })),
              }
            : {
                ...common,
                eta: optional("eta"),
                position: +val("position"),
                fee: cents("fee"),
                percent: +val("percent"),
                minutes: +val("minutes"),
                url: val("url"),
                steps: text("steps"),
                ingredients: text("ingredients"),
                products: f.getAll("products"),
              };
      const prev = e.variants
        ? Object.fromEntries(e.variants.map((v) => [v.id, v.stock]))
        : undefined;
      if (await save(section, payload, prev, e.id)) close();
      else fail(true);
    } catch {
      fail(true);
    } finally {
      wait(false);
    }
  }
  return (
    <form
      className="stack"
      onSubmit={(event) => {
        event.preventDefault();
        void submit(new FormData(event.currentTarget));
      }}
    >
      {section !== "settings" && (
        <label>
          {t("Identifiant", "المعرّف")}
          <input
            required
            name="id"
            pattern={
              section === "coupons" ? "[a-zA-Z0-9_\\-]+" : "[a-z0-9\\-]+"
            }
            readOnly={!!e.id || !!e.draft}
            defaultValue={e.id ?? e.draft?.id}
          />
        </label>
      )}
      {!["settings", "instagram", "coupons"].includes(section) &&
        pair("name", t("Nom", "الاسم"), e.name, true)}
      {["products", "banners"].includes(section) && (
        <label>
          {t("Collection", "المجموعة")}
          <select name="category" required defaultValue={e.category ?? ""}>
            {e.draft && (
              <option value="">
                {t("Choisir une collection", "اختر مجموعة")}
              </option>
            )}
            {s.categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name[l]}
              </option>
            ))}
          </select>
        </label>
      )}
      {["categories", "instagram", "banners", "recipes"].includes(section) &&
        media("image", e.image)}
      {section === "products" && (
        <>
          {e.draft?.requires_confirmation && (
            <label>
              <input required type="checkbox" name="ownerConfirmed" />{" "}
              {t(
                "La coopérative a confirmé ce produit et sa photo.",
                "أكدت التعاونية هوية هذا المنتج وصورته.",
              )}
            </label>
          )}
          {pair("description", t("Description", "الوصف"), e.description, true)}
          <Media
            l={l}
            demo={s.demo}
            multiple
            initial={e.images ?? []}
            name="Photos"
          />
          <p>
            {t(
              "Une URL par ligne. Utilisez uniquement des photos autorisées.",
              "رابط لكل سطر. استخدم الصور المصرح بها فقط.",
            )}
          </p>
          {active}
          <div className="two">
            <label>
              {t("Unité de vente", "وحدة البيع")}
              <select
                name="unit"
                value={unit}
                onChange={(event) => setUnit(event.target.value)}
              >
                <option value="g">{t("Grammes", "غرام")}</option>
                <option value="ml">{t("Millilitres", "ملليلتر")}</option>
                <option value="unit">{t("Unités", "وحدات")}</option>
              </select>
            </label>
            <label>
              {t("Nombre par lot", "العدد في المجموعة")}
              <input
                type="number"
                required
                min={1}
                max={999}
                name="pack"
                defaultValue={e.name?.pack ?? 1}
              />
            </label>
          </div>
          <label>
            <input
              type="checkbox"
              name="featured"
              defaultChecked={e.featured}
            />{" "}
            {t("Mettre en avant", "منتج مميز")}
          </label>
          {rows.map((v) => (
            <div key={v.key} className="variants">
              <label>
                {unit === "ml"
                  ? t("Volume (ml)", "الحجم (مل)")
                  : unit === "unit"
                    ? t("Quantité", "العدد")
                    : t("Poids (g)", "الوزن (غ)")}
                <input
                  type="number"
                  required
                  min={1}
                  name={"grams" + v.key}
                  defaultValue={v.grams || ""}
                />
              </label>
              <label>
                {t("Prix DH", "الثمن")}
                <input
                  type="number"
                  step=".01"
                  required
                  min=".01"
                  name={"price" + v.key}
                  defaultValue={v.price / 100 || ""}
                />
              </label>
              <label>
                {t("Promo DH", "عرض")}
                <input
                  type="number"
                  step=".01"
                  min=".01"
                  name={"sale" + v.key}
                  defaultValue={v.sale ? v.sale / 100 : ""}
                />
              </label>
              <label>
                {t("Stock", "المخزون")}
                <input
                  type="number"
                  required
                  min={0}
                  name={"stock" + v.key}
                  defaultValue={v.id ? v.stock : ""}
                />
              </label>
              <button
                type="button"
                aria-label={t("Supprimer le format", "حذف الوزن")}
                disabled={rows.length === 1}
                onClick={() => set(rows.filter((r) => r.key !== v.key))}
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))}
          <button
            type="button"
            className="pill flex gap-3"
            onClick={() =>
              set([
                ...rows,
                {
                  id: "",
                  grams: 0,
                  price: 0,
                  sale: null,
                  stock: 0,
                  key: rows[rows.length - 1].key + 1,
                },
              ])
            }
          >
            <Plus />
            {t("Ajouter un format", "إضافة وزن")}
          </button>
          <details>
            <summary>
              {t("Informations alimentaires", "معلومات غذائية")}
            </summary>
            {Object.entries(fields).map(([k, v]) =>
              pair(k, t(v[0], v[1]), e.details?.[k]),
            )}
          </details>
        </>
      )}
      {section === "delivery_zones" && (
        <>
          <label>
            {t("Frais DH", "التكلفة بالدرهم")}
            <input
              name="fee"
              type="number"
              min={0}
              step=".01"
              required
              defaultValue={(e.fee ?? 0) / 100}
            />
          </label>
          {pair("eta", t("Délai estimé", "مدة التوصيل"), e.eta)}
          {active}
          <p>
            {t(
              "Une ville inactive n’apparaît plus à la commande.",
              "المدينة غير المفعّلة لا تظهر عند الطلب.",
            )}
          </p>
        </>
      )}
      {section === "categories" && (
        <label>
          {t("Position", "الترتيب")}
          <input type="number" name="position" defaultValue={e.position ?? 0} />
        </label>
      )}
      {section === "coupons" && (
        <>
          {active}
          <label>
            {t("Réduction %", "نسبة الخصم")}
            <input
              name="percent"
              required
              type="number"
              min={1}
              max={100}
              defaultValue={e.percent}
            />
          </label>
        </>
      )}
      {section === "instagram" && (
        <label>
          {t("Lien Instagram", "رابط إنستغرام")}
          <input type="url" required name="url" defaultValue={e.url} />
        </label>
      )}
      {section === "recipes" && (
        <>
          <label>
            {t("Minutes", "دقائق")}
            <input
              name="minutes"
              required
              type="number"
              min={1}
              defaultValue={e.minutes}
            />
          </label>
          {pair(
            "ingredients",
            t("Ingrédients", "المكونات"),
            e.ingredients,
            true,
          )}
          {pair(
            "steps",
            t("Étapes, une par ligne", "الخطوات، واحدة في كل سطر"),
            e.steps,
            true,
          )}
          <label>
            {t("Produits associés", "المنتجات المرتبطة")}
            <select multiple name="products" defaultValue={e.products}>
              {s.products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name[l]}
                </option>
              ))}
            </select>
          </label>
        </>
      )}
      {section === "settings" && (
        <>
          <label>
            {t("WhatsApp", "واتساب")} <bdi dir="ltr">(+212…)</bdi>
            <input
              required
              dir="ltr"
              name="whatsapp"
              type="tel"
              defaultValue={cfg.whatsapp}
            />
          </label>
          <label>
            {t("Téléphone", "الهاتف")}
            <input
              required
              dir="ltr"
              name="phone"
              type="tel"
              defaultValue={cfg.phone}
            />
          </label>
          <label>
            {t("Profil Instagram", "حساب إنستغرام")}
            <input
              required
              dir="ltr"
              name="instagram"
              type="url"
              defaultValue={cfg.instagram}
            />
          </label>
          <label>
            {t("Page Facebook", "صفحة فيسبوك")}
            <input
              required
              dir="ltr"
              name="facebook"
              type="url"
              defaultValue={cfg.facebook}
            />
          </label>
          <label>
            {t("E-mail", "البريد الإلكتروني")}
            <input name="email" type="email" defaultValue={cfg.email} />
          </label>
          <label>
            {t(
              "Seuil de livraison gratuite (DH)",
              "حد التوصيل المجاني بالدرهم",
            )}
            <input
              type="number"
              name="free"
              min=".01"
              step=".01"
              defaultValue={s.free ? s.free / 100 : ""}
            />
          </label>
          {pair("brand", t("Nom de la marque", "اسم العلامة"), cfg.brand, true)}
          {pair("announcement", t("Annonce", "الإعلان"), cfg.announcement)}
          {pair("history", t("Histoire", "تاريخ التعاونية"), cfg.history)}
          {pair("process", t("Savoir-faire", "الحرفة"), cfg.process)}
          {media("Logo", cfg.logo)}
          {media("Hero", cfg.hero)}
          {media("Team", cfg.team)}
        </>
      )}
      {error && (
        <p role="alert">
          {t(
            "Échec. Vérifiez les champs, les liens HTTPS et l’identifiant. Rechargez si le stock a changé.",
            "تعذر الحفظ. تحقق من الحقول والروابط والمعرّف. حدّث الصفحة عند تغير المخزون.",
          )}
        </p>
      )}
      <button className="btn" disabled={busy}>
        {busy ? "…" : t("Enregistrer", "حفظ")}
      </button>
    </form>
  );
}
