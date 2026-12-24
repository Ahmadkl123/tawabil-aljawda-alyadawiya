"use client";
import { useState } from "react";
import Link from "next/link";
import { useShop } from "./state";
import { login, review, logout, track } from "@/app/actions";
import { statuses, money, weight, moment } from "@/lib/model";
import { Credentials, CustomerDetails } from "./profile";
import { Grid } from "./products";
export function AccountPage() {
  const { s, l, t, url, user } = useShop(),
    [register, mode] = useState(false),
    [message, show] = useState(""),
    [status, update] = useState("");
  const loginText = t("Connexion", "تسجيل الدخول"),
    signUp = t("Créer un compte", "إنشاء حساب");
  const [section, select] = useState("profile");
  const sections = [
    ["profile", t("Mon profil", "ملفي الشخصي")],
    ["orders", t("Mes commandes", "طلباتي")],
    ["addresses", t("Mes adresses", "عناويني")],
    ["favorites", t("Mes favoris", "مفضلاتي")],
    ["password", t("Modifier mon mot de passe", "تغيير كلمة المرور")],
  ];
  const orders = (
    <div className="stack">
      <h2>{t("Suivre une commande", "تتبع طلب")}</h2>
      <form
        className="stack"
        action={async (f) => {
          const v = await track(String(f.get("ref")).trim());
          update(
            v
              ? t(statuses[v.status][0], statuses[v.status][1]) +
                  (v.tracking
                    ? " · " +
                      t("Suivi OzonExpress", "تتبع OzonExpress") +
                      " : " +
                      v.tracking
                    : "")
              : t("Référence inconnue", "مرجع غير معروف"),
          );
        }}
      >
        <label>
          {t("Référence", "المرجع")}
          <input name="ref" required />
        </label>
        <button className="btn outline-btn">{t("Suivre", "تتبع")}</button>
      </form>
      <p role="status">{status}</p>
      {user?.orders.map((o) => (
        <details key={o.id}>
          <summary>
            {moment(o.created_at, l)} · {money(o.total)} ·{" "}
            {t(statuses[o.status][0], statuses[o.status][1])}
          </summary>
          <code className="break-all">{o.id}</code>
          {o.tracking && (
            <p>
              {t("Suivi OzonExpress", "تتبع OzonExpress")} :{" "}
              <bdi dir="ltr">{o.tracking}</bdi>
            </p>
          )}
          <p>
            {t("Paiement à la livraison", "الدفع عند الاستلام")} ·{" "}
            {t("Ville", "المدينة")} : {o.shipping.city}
          </p>
          {o.items.map((i) => (
            <p key={i.product + i.grams}>
              {i.quantity} × {i.name[l]} {weight(i.grams, l, i.name)}
            </p>
          ))}
          {o.status === "delivered" && (
            <form
              className="stack mt-4"
              action={async (form) => {
                const sent = await review({
                  ...Object.fromEntries(form),
                  lang: l,
                  id: o.id,
                  rating: Number(form.get("rating")),
                });
                update(
                  sent
                    ? t(
                        "Avis envoyé pour vérification.",
                        "تم إرسال الرأي للمراجعة.",
                      )
                    : t(
                        "Avis déjà envoyé ou invalide.",
                        "الرأي مكرر أو غير صالح.",
                      ),
                );
              }}
            >
              <label>
                {t("Produit", "المنتج")}
                <select name="product">
                  {o.items.map((i) => (
                    <option key={i.product + i.grams} value={i.product}>
                      {i.name[l]}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {t("Pseudonyme public", "الاسم الظاهر")}
                <input required minLength={2} maxLength={60} name="author" />
              </label>
              <label>
                {t("Note", "التقييم")}
                <select name="rating">
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {"★".repeat(n)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {t("Votre avis", "رأيك")}
                <textarea required minLength={3} maxLength={1500} name="body" />
              </label>
              <button className="btn">
                {t("Envoyer mon avis", "أرسل رأيي")}
              </button>
            </form>
          )}
        </details>
      ))}
    </div>
  );
  if (!user)
    return (
      <div className="grid md:grid-cols-2 gap-12">
        <h1 className="sr-only">{t("Mon compte", "حسابي")}</h1>
        <div className="stack">
          <h2>{register ? signUp : loginText}</h2>
          {s.demo && (
            <p>
              {t(
                "Aperçu local réservé au test administrateur. Les comptes clients nécessitent Supabase.",
                "المعاينة المحلية لاختبار الإدارة. حسابات العملاء تتطلب اتصال Supabase.",
              )}
            </p>
          )}
          <form
            className="stack"
            action={async (f) => {
              const res = await login(
                String(f.get("email")),
                String(f.get("password")),
                register,
              );
              show(
                res === "verify"
                  ? t("Consultez votre messagerie.", "راجع بريدك.")
                  : res === "error"
                    ? t("Vérifiez vos identifiants.", "تحقق من بياناتك.")
                    : "",
              );
            }}
          >
            <label>
              {t("E-mail", "البريد الإلكتروني")}
              <input type="email" name="email" required autoComplete="email" />
            </label>
            <label>
              {t(
                "Mot de passe (8 caractères minimum)",
                "كلمة المرور (٨ أحرف على الأقل)",
              )}
              <input
                type="password"
                name="password"
                minLength={8}
                required
                autoComplete={register ? "new-password" : "current-password"}
              />
            </label>
            <button className="btn">{register ? signUp : loginText}</button>
          </form>
          {!s.demo && (
            <button onClick={() => mode(!register)}>
              {register ? loginText : signUp}
            </button>
          )}

          <p role="status">{message}</p>
        </div>
        {orders}
      </div>
    );
  const saved = s.products.filter((p) => user.favorites.includes(p.id));
  return (
    <div className="grid items-start gap-8 md:grid-cols-[16rem_minmax(0,1fr)]">
      <nav
        aria-label={t("Mon compte", "حسابي")}
        className="flex flex-wrap gap-2 md:flex-col md:gap-1"
      >
        {user.profile.is_admin && (
          <Link href={url("/admin")} className="btn">
            {t("Administration", "الإدارة")}
          </Link>
        )}
        {sections.map(([id, label]) => (
          <button
            key={id}
            className={
              "text-start px-3 py-2 rounded-sm " +
              (id === section
                ? "bg-[var(--cream)] font-bold text-[var(--green)]"
                : "")
            }
            aria-current={section === id ? "page" : undefined}
            onClick={() => {
              select(id);
              update("");
            }}
          >
            {label}
          </button>
        ))}
        <button
          className="text-start px-3 py-2 text-[var(--clay)]"
          onClick={async () => {
            await logout();
            select("profile");
            show("");
          }}
        >
          {t("Se déconnecter", "تسجيل الخروج")}
        </button>
      </nav>
      <section
        className={
          "min-w-0 stack " + (section === "favorites" ? "" : "max-w-2xl")
        }
      >
        <h1>{sections.find(([id]) => id === section)?.[1]}</h1>
        {(section === "profile" || section === "addresses") && (
          <CustomerDetails key={section} profile={section === "profile"} />
        )}
        {section === "orders" && orders}
        {section === "password" && <Credentials field="password" />}
        {section === "favorites" &&
          (saved.length ? (
            <Grid products={saved} />
          ) : (
            <p>{t("Aucun favori pour le moment.", "لم تضف أي منتج بعد.")}</p>
          ))}
      </section>
    </div>
  );
}
