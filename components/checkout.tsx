"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Trash2, CheckCircle2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  price,
  money,
  weight,
  whatsapp,
  contact,
  statuses,
  type Contact,
  type Tracked,
} from "@/lib/model";
import { place, quote } from "@/app/actions";
import { useBag, change, basket, useShop, useStorage } from "./state";
import { Art, Arrow } from "./ui";
import { Counter, TestEntry } from "./products";
type Quote = Awaited<ReturnType<typeof quote>>;

function useQuote(key: string) {
  const [response, setResponse] = useState<{ key: string; value: Quote }>();
  const [retry, repeat] = useState(0);
  useEffect(() => {
    if (!key) return;
    let active = true;
    const timer = setTimeout(() => {
      quote(JSON.parse(key))
        .catch(() => null)
        .then((value) => {
          if (active) setResponse({ key, value });
        });
    }, 100);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [key, retry]);
  return {
    result: response?.key === key ? response.value : undefined,
    refresh: () => {
      setResponse(undefined);
      repeat((n) => n + 1);
    },
  };
}
export function Cart({
  checkout = false,
  drawer = false,
  direct,
}: {
  checkout?: boolean;
  drawer?: boolean;
  direct?: { id: string; qty: number };
}) {
  const { s, l, t, url, open, user } = useShop(),
    saved = useBag(),
    router = useRouter();
  const channel = useSearchParams().get("via");
  const { temporary, ready: hydrated } = useStorage();
  const whatsappOnly =
    !!s.settings.whatsapp && checkout && channel === "whatsapp";
  // A direct purchase never replaces or clears the persisted basket or its coupon.
  const [offer, setOffer] = useState({ code: "" });
  const addresses =
    user?.addresses.filter((a) => s.zones.some((z) => z.id === a.city)) ?? [];
  const preferred = checkout ? addresses.find((a) => a.isDefault) : undefined;
  const [chosenCity, chooseCity] = useState<string>();
  // Never persist an account address in the guest basket. Respect a city
  // explicitly selected in the cart, even when hydration finishes later.
  const basketCity = s.zones.some((z) => z.id === saved.city) ? saved.city : "";
  const initialCity =
    direct && preferred ? preferred.city : basketCity || preferred?.city || "";
  const b = {
    ...saved,
    ...(direct ? { ...offer, items: { [direct.id]: direct.qty } } : {}),
    city: chosenCity ?? initialCity,
  };
  const initialAddress = addresses.find((a) => a.city === initialCity);
  const apply = direct ? setOffer : (v: typeof offer) => useBag.setState(v);
  const { rows, subtotal: estimate, invalid } = basket(s, b);
  const request = {
    items: rows.map(({ v, qty }) => ({ id: v.id, qty, price: price(v) })),
    city: b.city,
    code: b.code,
  };
  const { result, refresh } = useQuote(
    invalid || !rows.length ? "" : JSON.stringify(request),
  );
  const { subtotal = estimate, discount = 0, total, fee } = result ?? {};
  const ready = total != null && !result?.invalidCode && !invalid;
  const [code, edit] = useState(b.code),
    [error, report] = useState("");
  const [ticket] = useState(() => crypto.randomUUID());
  const {
    register,
    formState: { errors, isSubmitting },
    handleSubmit,
    setValue,
  } = useForm<Contact>({
    resolver: zodResolver(contact),
    defaultValues: {
      name: user?.profile.name,
      phone: user?.profile.phone,
      email: user?.profile.email,
      city: b.city,
      address: initialAddress?.address ?? "",
      postalCode: initialAddress?.postalCode ?? "",
      notes: initialAddress?.notes ?? "",
    },
  });
  // The persisted cart is restored after React Hook Form reads defaultValues.
  useEffect(() => {
    setValue("city", b.city);
  }, [b.city, setValue]);
  useEffect(() => {
    if (chosenCity !== undefined || !hydrated || !checkout) return;
    setValue("address", initialAddress?.address ?? "");
    setValue("postalCode", initialAddress?.postalCode ?? "");
    setValue("notes", initialAddress?.notes ?? "");
  }, [chosenCity, hydrated, checkout, initialAddress, setValue]);
  const city = (id: string) => {
    if (checkout) chooseCity(id);
    if (!checkout || !user) useBag.setState({ city: id });
    setValue("city", id);
  };
  function changeDeliveryCity(id: string) {
    // Never pair an autofilled street and postcode with a different city.
    if (checkout && addresses.length) {
      const match = addresses.find((a) => a.city === id);
      if (match || addresses.some((a) => a.city === b.city)) {
        setValue("address", match?.address ?? "");
        setValue("postalCode", match?.postalCode ?? "");
        setValue("notes", match?.notes ?? "");
      }
    }
    city(id);
  }
  const fields = {
    name: t("Nom complet", "الاسم الكامل"),
    phone: t("Téléphone", "الهاتف"),
    address: t("Adresse de livraison", "عنوان التوصيل"),
    postalCode: t("Code postal (facultatif)", "الرمز البريدي (اختياري)"),
    email: t("E-mail (facultatif)", "البريد الإلكتروني (اختياري)"),
    notes: t("Instructions (facultatif)", "ملاحظات (اختياري)"),
  };
  const lines = rows.map(
    ({ p, v, qty }) =>
      qty +
      " × " +
      p.name[l] +
      " (" +
      weight(v.grams, l, p.name) +
      ") — " +
      money(price(v) * qty),
  );
  const zone = s.zones.find((z) => z.id === b.city);
  async function order(data: Contact, viaWhatsApp = false) {
    report("");
    if (!ready || !zone || total == null || fee == null) {
      report(
        t(
          "Vérifiez la ville et le total avant de confirmer.",
          "تحقق من المدينة والمجموع قبل التأكيد.",
        ),
      );
      return;
    }
    try {
      if (viaWhatsApp && s.settings.whatsapp) {
        const latest = await quote(request);
        if (
          !latest ||
          latest.invalidCode ||
          latest.total !== total ||
          latest.discount !== discount ||
          latest.fee !== fee
        ) {
          refresh();
          router.refresh();
          report(
            t(
              "Vérifiez les nouveaux montants avant de continuer.",
              "راجع المبالغ الجديدة قبل المتابعة.",
            ),
          );
          return;
        }
        const message = [
          ...(s.demo
            ? [
                t(
                  "TEST · Commande de démonstration — ne pas expédier",
                  "تجربة فقط · طلب تجريبي — لا يتم شحنه",
                ),
              ]
            : []),
          t("Commande de ", "طلب من ") + data.name,
          data.phone,
          ...lines,
          t("Sous-total : ", "المجموع الفرعي: ") + money(subtotal),
          t("Livraison : ", "التوصيل: ") + money(fee),
          ...(discount ? [t("Remise : ", "الخصم: ") + money(discount)] : []),
          t("Total : ", "الإجمالي: ") + money(total),
          zone.name[l],
          data.address,
          ...(data.postalCode ? [data.postalCode] : []),
          data.notes,
        ].join("\n");
        window.location.assign(whatsapp(s.settings.whatsapp, message));
        return;
      }
      const ref = await place({
        ticket,
        contact: data,
        code: b.code,
        basket: rows.map(({ v, qty }) => ({ id: v.id, qty })),
        total,
      });
      if (ref) {
        if (!direct) useBag.setState({ items: {}, code: "" });
        router.replace(url("/confirmation/" + ref));
        return;
      }
    } catch {
      /* Display a localized retry message. */
    }
    report(
      t(
        "Commande non enregistrée. Vérifiez le stock, le code et le prix puis réessayez.",
        "تعذر حفظ الطلب. تحقق من المخزون والرمز والسعر وحاول مجددا.",
      ),
    );
    refresh();
    router.refresh();
  }
  if (
    direct &&
    (invalid || !rows.length || !rows[0].p.active || price(rows[0].v) <= 0)
  ) {
    return (
      <div className="stack">
        <p role="alert">
          {t(
            "Format ou quantité indisponible.",
            "الوزن أو الكمية غير متوفرين.",
          )}
        </p>
        <Link href={url("/produits")}>{t("Nos produits", "منتجاتنا")}</Link>
      </div>
    );
  }
  if (!rows.length && !invalid)
    return (
      <div className="stack">
        <h2>{t("Votre panier est vide", "سلتك فارغة")}</h2>
        <Link
          className="btn"
          href={url("/produits")}
          onClick={() => open(null)}
        >
          {t("Nos produits", "منتجاتنا")} <Arrow />
        </Link>
      </div>
    );
  const shipping = !s.zones.length ? (
    <p role="status">
      {t(
        "Aucune zone de livraison n’est configurée.",
        "لم يتم إعداد أي منطقة للتوصيل بعد.",
      )}
    </p>
  ) : (
    <label>
      {t("Ville de livraison", "مدينة التوصيل")}
      <select
        {...register("city")}
        disabled={!hydrated}
        value={zone?.id ?? ""}
        onChange={(e) => changeDeliveryCity(e.target.value)}
        aria-invalid={!!errors.city}
      >
        <option value="">{t("Choisir une ville", "اختر المدينة")}</option>
        {s.zones.map((z) => (
          <option key={z.id} value={z.id}>
            {z.name[l]}
          </option>
        ))}
      </select>
      {errors.city && <small>{t("Ville requise", "المدينة مطلوبة")}</small>}
      {s.zones
        .find((z) => z.id === b.city)
        ?.eta?.[l] && (
        <small>
          {t("Délai estimé : ", "المدة المتوقعة: ") +
            s.zones.find((z) => z.id === b.city)!.eta![l]}
        </small>
      )}
    </label>
  );
  return (
    <div className={checkout ? "grid md:grid-cols-2 gap-10" : ""}>
      {checkout && (
        <form
          id="checkout"
          method="post"
          noValidate
          className="stack"
          onSubmit={handleSubmit((data) => order(data, whatsappOnly))}
        >
          <h2>{t("Livraison", "التوصيل")}</h2>
          {whatsappOnly && (
            <p>
              {t(
                "Vérifiez votre commande puis envoyez le message dans WhatsApp.",
                "راجع طلبك ثم أرسل الرسالة عبر واتساب.",
              )}
            </p>
          )}
          {addresses.map((a) => (
            <button
              className="pill"
              type="button"
              key={a.id}
              onClick={() => {
                setValue("address", a.address);
                setValue("postalCode", a.postalCode);
                setValue("notes", a.notes);
                city(a.city);
              }}
            >
              {a.address} · {s.zones.find((z) => z.id === a.city)?.name[l]}
            </button>
          ))}
          {shipping}
          {s.demo && b.city === "other" && (
            <small>
              {t(
                "Indiquez votre ville dans l’adresse de livraison.",
                "اكتب اسم مدينتك ضمن عنوان التوصيل.",
              )}
            </small>
          )}
          {Object.entries(fields).map(([key, label]) => {
            const name = key as keyof Contact;
            return (
              <label key={key}>
                {label}
                {name === "notes" || name === "address" ? (
                  <textarea
                    rows={2}
                    {...register(name)}
                    aria-invalid={!!errors[name]}
                  />
                ) : (
                  <input
                    {...register(name)}
                    inputMode={name === "postalCode" ? "numeric" : undefined}
                    autoComplete={
                      name === "postalCode" ? "postal-code" : undefined
                    }
                    type={
                      key === "phone"
                        ? "tel"
                        : key === "email"
                          ? "email"
                          : "text"
                    }
                    placeholder={key === "phone" ? "06••••••••" : undefined}
                    aria-invalid={!!errors[name]}
                  />
                )}
                {errors[name] && (
                  <small role="alert">
                    {t("Veuillez vérifier ce champ.", "تحقق من هذا الحقل.")}
                  </small>
                )}
              </label>
            );
          })}
          <strong>{t("Paiement à la livraison", "الدفع عند الاستلام")}</strong>
        </form>
      )}
      <div className="stack">
        {temporary && (
          <small role="status">
            {t(
              "Stockage limité. Votre panier risque de ne pas être conservé.",
              "التخزين محدود. قد لا يتم حفظ سلتك.",
            )}
          </small>
        )}
        {rows.map(({ p, v, qty }) => (
          <div className="line" key={v.id}>
            {p.images[0] ? (
              <Art src={p.images[0]} className="photo" alt={p.name[l]} />
            ) : (
              <small>{t("Photo non disponible", "الصورة غير متوفرة")}</small>
            )}
            <div className="grow">
              <strong>{p.name[l]}</strong>
              <TestEntry id={p.id} />
              {checkout ? (
                <p>
                  {qty} × {weight(v.grams, l, p.name)}
                </p>
              ) : (
                <>
                  <select
                    aria-label={
                      p.name.unit && p.name.unit !== "g"
                        ? t("Format", "الحجم")
                        : t("Poids", "الوزن")
                    }
                    value={v.id}
                    onChange={(e) => {
                      const other = p.variants.find(
                        (x) => x.id === e.target.value,
                      )!;
                      change(
                        other.id,
                        qty + (b.items[other.id] ?? 0),
                        other.stock,
                        v.id,
                      );
                    }}
                  >
                    {p.variants.map((x) => (
                      <option
                        key={x.id}
                        value={x.id}
                        disabled={
                          !x.stock ||
                          (x.id !== v.id &&
                            qty + (b.items[x.id] ?? 0) > Math.min(x.stock, 99))
                        }
                      >
                        {weight(x.grams, l, p.name)}
                      </option>
                    ))}
                  </select>
                  <Counter
                    qty={qty}
                    max={v.stock}
                    set={(n) => change(v.id, n, v.stock)}
                  />
                </>
              )}
            </div>
            <div className="text-end">
              {money(price(v) * qty)}
              {!checkout && (
                <button
                  className="block ms-auto mt-3"
                  aria-label={t("Retirer", "إزالة")}
                  onClick={() => change(v.id, 0, 0)}
                >
                  <Trash2 size={17} />
                </button>
              )}
            </div>
          </div>
        ))}
        {invalid && (
          <p role="alert">
            {t(
              "Stock insuffisant ou article indisponible.",
              "مخزون غير كاف أو منتج غير متاح.",
            )}{" "}
            <button
              className="underline"
              onClick={() =>
                useBag.setState({
                  items: Object.fromEntries(
                    rows
                      .filter((r) => r.v.stock)
                      .map((r) => [r.v.id, Math.min(r.v.stock, r.qty)]),
                  ),
                })
              }
            >
              {t("Ajuster le panier", "تعديل السلة")}
            </button>
          </p>
        )}
        {!checkout && shipping}
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            apply({ code: code.trim().toUpperCase() });
          }}
        >
          <input
            placeholder={t("Code promo", "رمز الخصم")}
            aria-label={t("Code promo", "رمز الخصم")}
            value={code}
            onChange={(e) => edit(e.target.value)}
          />
          <button>{t("Appliquer", "تطبيق")}</button>
        </form>
        {result?.invalidCode && (
          <small role="alert">{t("Code invalide", "رمز غير صالح")}</small>
        )}
        {result === null && (
          <p role="alert">
            {t(
              "Impossible de valider le prix, le stock ou la livraison.",
              "تعذر التحقق من السعر أو المخزون أو التوصيل.",
            )}{" "}
            <button
              className="underline"
              onClick={() => {
                refresh();
                router.refresh();
              }}
            >
              {t("Actualiser", "تحديث")}
            </button>
          </p>
        )}
        {!s.zones.length && (
          <p role="alert">
            {t(
              "Livraison indisponible pour le moment. Contactez-nous.",
              "التوصيل غير متاح حالياً. تواصلوا معنا.",
            )}
          </p>
        )}
        <div className="between">
          {t("Sous-total", "المجموع الفرعي")}
          <span>{money(subtotal)}</span>
        </div>
        {b.code && (
          <div className="between">
            <button
              onClick={() => {
                apply({ code: "" });
                edit("");
              }}
            >
              {b.code} ×
            </button>
            <span>−{money(discount)}</span>
          </div>
        )}
        <div className="between">
          {t("Livraison", "التوصيل")}
          <span>{fee == null ? "—" : money(fee)}</span>
        </div>
        <strong className="between text-xl">
          {t("Total", "الإجمالي")}
          <span>{total == null ? "—" : money(total)}</span>
        </strong>
        {error && <p role="alert">{error}</p>}
        {checkout ? (
          <>
            {!zone && s.zones.length > 0 && (
              <small>
                {t(
                  "Choisissez une ville pour confirmer la commande.",
                  "اختر مدينة التوصيل لتأكيد الطلب.",
                )}
              </small>
            )}
            {zone && !invalid && result === undefined && (
              <small role="status">
                {t("Vérification du total…", "جارٍ التحقق من المجموع…")}
              </small>
            )}
            <button
              form="checkout"
              className="btn"
              disabled={!ready || isSubmitting || !zone}
            >
              {isSubmitting
                ? "…"
                : whatsappOnly
                  ? t("Commander sur WhatsApp", "الطلب عبر واتساب")
                  : t("Confirmer la commande", "تأكيد الطلب")}
            </button>
            {s.settings.whatsapp && !whatsappOnly && (
              <button
                className="btn outline-btn"
                disabled={!ready || !zone || isSubmitting}
                onClick={handleSubmit((data) => order(data, true))}
              >
                {t("Commander sur WhatsApp", "الطلب عبر واتساب")}
              </button>
            )}
          </>
        ) : (
          <>
            {!invalid && result && !result.invalidCode && (
              <Link
                href={url("/commande")}
                className="btn"
                onClick={() => open(null)}
              >
                {t("Passer la commande", "إتمام الطلب")} <Arrow />
              </Link>
            )}
            {s.settings.whatsapp &&
              !invalid &&
              result &&
              !result.invalidCode && (
                <Link
                  href={url("/commande?via=whatsapp")}
                  className="btn outline-btn"
                  onClick={() => open(null)}
                >
                  {t("Commander sur WhatsApp", "الطلب عبر واتساب")}
                </Link>
              )}
            {drawer ? (
              <button className="underline" onClick={() => open(null)}>
                {t("Continuer mes achats", "متابعة التسوق")}
              </button>
            ) : (
              <Link className="underline text-center" href={url("/produits")}>
                {t("Continuer mes achats", "متابعة التسوق")}
              </Link>
            )}
            {drawer && (
              <Link
                href={url("/panier")}
                className="underline text-center"
                onClick={() => open(null)}
              >
                {t("Voir le panier", "عرض السلة")}
              </Link>
            )}
          </>
        )}
      </div>
    </div>
  );
}
export function Confirmation({
  id,
  status,
}: {
  id: string;
  status: Tracked;
}) {
  const { t } = useShop();
  return (
    <div className="stack items-center text-center">
      <CheckCircle2 size={52} />
      <h1>{t("Commande enregistrée", "تم تسجيل الطلب")}</h1>
      <code className="break-all">{id}</code>
      <p>
        {t(statuses[status.status][0], statuses[status.status][1])}
      </p>
      {status.tracking && (
        <p>
          {t("Suivi OzonExpress", "تتبع OzonExpress")} :{" "}
          <bdi dir="ltr">{status.tracking}</bdi>
        </p>
      )}
      <p>
        {t(
          "Gardez cette référence pour suivre votre commande dans Mon compte.",
          "احتفظ بالمرجع لتتبع طلبك من صفحة حسابي.",
        )}
      </p>
    </div>
  );
}
