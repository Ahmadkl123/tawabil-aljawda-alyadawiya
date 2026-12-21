"use client";
import { useState } from "react";
import Link from "next/link";
import { useShop } from "./state";
import {
  login,
  review,
  logout,
  track,
  removeAddress,
  saveProfile,
} from "@/app/actions";
import { statuses, money, weight } from "@/lib/model";
export function AccountPage() {
  const { s, l, t, url, user } = useShop(),
    [register, mode] = useState(false),
    [message, show] = useState(""),
    [status, update] = useState("");
  const loginText = t("Connexion", "تسجيل الدخول"),
    signUp = t("Créer un compte", "إنشاء حساب");
  return (
    <div className="grid md:grid-cols-2 gap-12">
      <h1 className="sr-only">{t("Mon compte", "حسابي")}</h1>
      <div className="stack">
        {user ? (
          <>
            <h2>{t("Mon profil", "ملفي الشخصي")}</h2>
            {user.profile.is_admin && (
              <Link href={url("/admin")} className="btn">
                {t("Administration", "الإدارة")}
              </Link>
            )}
            <form
              className="stack"
              action={async (f) =>
                show(
                  (await saveProfile(Object.fromEntries(f)))
                    ? t("Enregistré", "تم الحفظ")
                    : t("Informations invalides", "معلومات غير صالحة"),
                )
              }
            >
              <label>
                {t("Nom complet", "الاسم الكامل")}
                <input required name="name" defaultValue={user.profile.name} />
              </label>
              <label>
                {t("Téléphone", "الهاتف")}
                <input
                  required
                  name="phone"
                  defaultValue={user.profile.phone}
                />
              </label>
              <label>
                {t("Ville", "المدينة")}
                <select name="city">
                  <option value="">—</option>
                  {s.zones.map((z) => (
                    <option key={z.id} value={z.id}>
                      {z.name[l]}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {t("Nouvelle adresse", "عنوان جديد")}
                <input name="address" />
              </label>
              <button className="btn">{t("Enregistrer", "حفظ")}</button>
            </form>
            {user.addresses.map((a) => (
              <div className="between" key={a.id}>
                {a.address}
                <button onClick={() => removeAddress(a.id)}>
                  {t("Supprimer", "حذف")}
                </button>
              </div>
            ))}
            <button onClick={() => logout()}>
              {t("Se déconnecter", "تسجيل الخروج")}
            </button>
          </>
        ) : (
          <>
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
                <input
                  type="email"
                  name="email"
                  required
                  autoComplete="email"
                />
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
          </>
        )}
        <p role="status">{message}</p>
      </div>
      <div className="stack">
        <h2>{t("Suivre une commande", "تتبع طلب")}</h2>
        <form
          className="stack"
          action={async (f) => {
            const v = await track(String(f.get("ref")).trim());
            update(
              v
                ? t(statuses[v][0], statuses[v][1])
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
              {o.created_at.slice(0, 10)} · {money(o.total)} ·{" "}
              {t(statuses[o.status][0], statuses[o.status][1])}
            </summary>
            <code className="break-all">{o.id}</code>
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
                  <textarea
                    required
                    minLength={3}
                    maxLength={1500}
                    name="body"
                  />
                </label>
                <button className="btn">
                  {t("Envoyer mon avis", "أرسل رأيي")}
                </button>
              </form>
            )}
          </details>
        ))}
      </div>
    </div>
  );
}
