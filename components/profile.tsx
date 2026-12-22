"use client";

import { useState, type FormEvent } from "react";
import { saveCustomer, updateCredentials } from "@/app/account-actions";
import type { SavedAddress } from "@/lib/model";
import { useShop } from "./state";
import { CityPicker } from "./city-picker";

export function Credentials({ field }: { field: "email" | "password" }) {
  const { user, s, t } = useShop();
  const email = field === "email";
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const messages = {
    saved: t("Modification enregistrée.", "تم حفظ التغيير."),
    verify: t(
      "Consultez vos deux boîtes de réception pour confirmer la modification.",
      "راجع البريد الإلكتروني القديم والجديد لتأكيد التغيير.",
    ),
    invalid: t(
      "Vérifiez les champs. Utilisez un nouveau mot de passe distinct et confirmez-le.",
      "تحقق من الحقول واختر كلمة مرور جديدة ومختلفة ثم أكدها.",
    ),
    denied: t(
      "Mot de passe actuel incorrect ou session expirée.",
      "كلمة المرور الحالية غير صحيحة أو انتهت الجلسة.",
    ),
    failed: t(
      "Modification impossible. Réessayez ou reconnectez-vous.",
      "تعذر التغيير. أعد المحاولة أو سجل الدخول من جديد.",
    ),
  };
  if (s.demo)
    return (
      <p>
        {t(
          "Les identifiants de démonstration sont fixes.",
          "لا يمكن تغيير بيانات الدخول التجريبية.",
        )}
      </p>
    );
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    setStatus("");
    try {
      const result = await updateCredentials({
        field,
        ...Object.fromEntries(new FormData(form)),
      });
      setStatus(messages[result]);
      if (result === "saved" || result === "verify") form.reset();
    } catch {
      setStatus(messages.failed);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="stack" method="post" onSubmit={submit}>
      {email && (
        <label>
          {t("Nouvelle adresse e-mail", "البريد الإلكتروني الجديد")}
          <input
            dir="ltr"
            type="email"
            autoComplete="email"
            name="email"
            maxLength={250}
            required
            defaultValue={user?.profile.email}
          />
        </label>
      )}
      <label>
        {t("Mot de passe actuel", "كلمة المرور الحالية")}
        <input
          type="password"
          autoComplete="current-password"
          name="current"
          maxLength={128}
          required
        />
      </label>
      {!email && (
        <>
          <label>
            {t(
              "Nouveau mot de passe (8 caractères minimum)",
              "كلمة المرور الجديدة (٨ أحرف على الأقل)",
            )}
            <input
              type="password"
              name="password"
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              required
            />
          </label>
          <label>
            {t(
              "Confirmer le nouveau mot de passe",
              "تأكيد كلمة المرور الجديدة",
            )}
            <input
              type="password"
              name="confirm"
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              required
            />
          </label>
        </>
      )}
      <button disabled={busy} className="btn self-start">
        {busy ? t("Enregistrement…", "جارٍ الحفظ…") : t("Confirmer", "تأكيد")}
      </button>
      {status && <p role="status">{status}</p>}
    </form>
  );
}

function DeliveryFields({ value }: { value?: SavedAddress }) {
  const { t } = useShop();
  return (
    <>
      <CityPicker city={value?.city} />
      <label>
        {t("Adresse complète de livraison", "عنوان التوصيل الكامل")}
        <textarea
          name="address"
          autoComplete="street-address"
          minLength={5}
          maxLength={400}
          rows={2}
          defaultValue={value?.address}
        />
      </label>
      <label>
        {t("Code postal (facultatif)", "الرمز البريدي (اختياري)")}
        <input
          name="postalCode"
          autoComplete="postal-code"
          inputMode="numeric"
          pattern="[0-9]{5}"
          maxLength={5}
          defaultValue={value?.postalCode}
        />
      </label>
      <label>
        {t(
          "Instructions de livraison (facultatif)",
          "تعليمات التوصيل (اختياري)",
        )}
        <textarea
          name="notes"
          rows={2}
          maxLength={500}
          defaultValue={value?.notes}
        />
      </label>
    </>
  );
}

export function CustomerDetails({ profile }: { profile: boolean }) {
  const { s, l, t, user } = useShop();
  const [editing, edit] = useState<string | null>(null);
  const [status, show] = useState("");
  const [busy, setBusy] = useState(false);
  const [editingEmail, toggle] = useState(false);
  if (!user) return null;
  const addresses = user.addresses;
  const value = addresses.find((a) =>
    profile ? a.isDefault : a.id === editing,
  );
  const messages = {
    saved: t("Enregistré", "تم الحفظ"),
    invalid: t(
      "Vérifiez le nom, le téléphone et les informations de livraison.",
      "تحقق من الاسم والهاتف ومعلومات التوصيل.",
    ),
    duplicate: t(
      "Cette adresse est déjà enregistrée.",
      "هذا العنوان مسجل مسبقاً.",
    ),
    failed: t(
      "Enregistrement impossible. Actualisez la page et vérifiez vos informations.",
      "تعذر الحفظ. حدّث الصفحة وتحقق من المعلومات.",
    ),
  };
  async function save(
    operation: string,
    target: string | null,
    payload: Record<string, unknown> = {},
  ) {
    setBusy(true);
    show("");
    try {
      const result = await saveCustomer({ operation, target, payload });
      if (result === "saved") edit(null);
      show(messages[result]);
    } catch {
      show(messages.failed);
    } finally {
      setBusy(false);
    }
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const payload: Record<string, unknown> = profile
      ? { name: f.get("name"), phone: f.get("phone") }
      : {};
    if (
      s.zones.length &&
      (!profile ||
        value ||
        ["search", "address", "postalCode", "notes"].some((k) => f.get(k)))
    ) {
      if (!f.get("city") || !String(f.get("address")).trim()) {
        show(
          t(
            "Sélectionnez une ville dans la liste et indiquez une adresse complète.",
            "اختر مدينة من القائمة وأدخل عنواناً كاملاً.",
          ),
        );
        return;
      }
      Object.assign(payload, {
        city: f.get("city"),
        address: f.get("address"),
        postalCode: f.get("postalCode"),
        notes: f.get("notes"),
        makeDefault: f.has("makeDefault"),
      });
    }
    void save(profile ? "profile" : "address", value?.id ?? null, payload);
  }
  return (
    <div className="stack">
      {profile ? (
        <div className="stack">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="break-all">
              {t("E-mail", "البريد الإلكتروني")} ·{" "}
              <bdi>{user.profile.email}</bdi>
            </span>
            {!s.demo && (
              <button
                className="underline"
                aria-expanded={editingEmail}
                onClick={() => toggle(!editingEmail)}
              >
                {editingEmail
                  ? t("Annuler", "إلغاء")
                  : t("Modifier l’e-mail", "تعديل البريد الإلكتروني")}
              </button>
            )}
          </div>
          {editingEmail && <Credentials field="email" />}
        </div>
      ) : (
        <>
          {!addresses.length && (
            <p>{t("Aucune adresse enregistrée.", "لا توجد عناوين محفوظة.")}</p>
          )}
          {addresses.map((a) => {
            const zone = s.zones.find((z) => z.id === a.city);
            return (
              <article
                key={a.id}
                className="border border-[var(--edge)] p-4 rounded-sm break-words"
              >
                <strong>
                  {zone?.name[l] ?? a.city} {a.postalCode}
                </strong>
                {a.isDefault && (
                  <span className="ms-3 text-[var(--clay)]">
                    {t("Par défaut", "العنوان الافتراضي")}
                  </span>
                )}
                <p className="whitespace-pre-line">{a.address}</p>
                {a.notes && <small>{a.notes}</small>}
                <div className="flex flex-wrap gap-4 mt-3 text-sm underline">
                  {!!s.zones.length && (
                    <button
                      disabled={busy}
                      onClick={() => {
                        edit(a.id);
                        show("");
                      }}
                    >
                      {t("Modifier", "تعديل")}
                    </button>
                  )}
                  {!a.isDefault && zone && (
                    <button
                      disabled={busy}
                      onClick={() => save("default", a.id)}
                    >
                      {t("Définir par défaut", "تعيين كعنوان افتراضي")}
                    </button>
                  )}
                  <button
                    disabled={busy}
                    onClick={() => {
                      if (
                        window.confirm(
                          t(
                            "Supprimer cette adresse ?",
                            "هل تريد حذف هذا العنوان؟",
                          ),
                        )
                      )
                        void save("delete", a.id);
                    }}
                  >
                    {t("Supprimer", "حذف")}
                  </button>
                </div>
              </article>
            );
          })}
          {editing === null && !!s.zones.length && (
            <button
              className="btn self-start"
              onClick={() => {
                edit("new");
                show("");
              }}
            >
              {t("Ajouter une adresse", "إضافة عنوان")}
            </button>
          )}
        </>
      )}
      {!s.zones.length && (
        <p className="bg-[var(--cream)] p-4" role="status">
          {t(
            "Aucune zone de livraison n’est configurée. Vous pourrez enregistrer une adresse dès qu’une ville sera disponible.",
            "لم يتم إعداد أي منطقة للتوصيل بعد. يمكنك حفظ عنوان عند توفر مدينة للتوصيل.",
          )}
        </p>
      )}
      {(profile || editing !== null) && (
        <form
          key={JSON.stringify([
            editing,
            value,
            user.profile.name,
            user.profile.phone,
            l,
          ])}
          method="post"
          className="stack"
          onSubmit={submit}
        >
          {profile && (
            <>
              <label>
                {t("Nom complet", "الاسم الكامل")}
                <input
                  required
                  name="name"
                  autoComplete="name"
                  minLength={2}
                  maxLength={100}
                  defaultValue={user.profile.name}
                />
              </label>
              <label>
                {t("Téléphone", "الهاتف")}
                <input
                  required
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  dir="ltr"
                  defaultValue={user.profile.phone}
                />
              </label>
            </>
          )}
          {!!s.zones.length && <DeliveryFields value={value} />}
          {!profile && !value?.isDefault && (
            <label>
              <input name="makeDefault" type="checkbox" />{" "}
              {t("Utiliser par défaut", "استخدام كعنوان افتراضي")}
            </label>
          )}
          <div className="flex flex-wrap gap-4">
            <button className="btn" disabled={busy}>
              {busy
                ? t("Enregistrement…", "جارٍ الحفظ…")
                : t("Enregistrer", "حفظ")}
            </button>
            {!profile && (
              <button type="button" onClick={() => edit(null)}>
                {t("Annuler", "إلغاء")}
              </button>
            )}
          </div>
        </form>
      )}
      {status && (
        <p role="status" className="font-semibold text-[var(--green)]">
          {status}
        </p>
      )}
    </div>
  );
}
