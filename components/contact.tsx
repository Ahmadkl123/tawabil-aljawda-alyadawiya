"use client";

import Image from "next/image";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowUpRight,
  CheckCircle2,
  LoaderCircle,
  MessageCircle,
  Phone,
  Camera,
} from "lucide-react";
import { submitContact } from "@/app/contact-actions";
import { contactSchema, contactPhone, contactWhatsApp } from "@/lib/contact";
import { instagram } from "@/lib/model";
import { useShop } from "./state";
import { Brand } from "./ui";
import "./contact.css";

export function ContactPage() {
  const { l, t, s } = useShop();
  const [status, setStatus] = useState<Awaited<
    ReturnType<typeof submitContact>
  > | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      locale: l,
      name: "",
      email: "",
      phone: "",
      message: "",
      website: "",
    },
  });
  const labels = {
    name: t("Nom", "الاسم الكامل"),
    email: t("E-mail", "البريد الإلكتروني"),
    phone: t("Numéro de téléphone", "رقم الهاتف"),
    message: t("Commentaire", "الرسالة"),
  };
  const hints = {
    name: t(
      "Limitez votre nom à 120 caractères.",
      "أدخل اسمك في حدود 120 حرفًا.",
    ),
    email: t(
      "Saisissez une adresse e-mail valide.",
      "أدخل بريدًا إلكترونيًا صالحًا.",
    ),
    phone: t(
      "Saisissez entre 8 et 15 chiffres.",
      "أدخل رقمًا من 8 إلى 15 خانة.",
    ),
    message: t(
      "Écrivez un message de 3 à 4 000 caractères.",
      "اكتب رسالة من 3 إلى 4000 حرف.",
    ),
  };
  const responses = {
    sent: t(
      "Merci, votre message a bien été envoyé.",
      "شكرًا لك، تم إرسال رسالتك بنجاح.",
    ),
    error: t(
      "L’envoi a échoué. Réessayez ou contactez-nous par téléphone.",
      "تعذر الإرسال. حاول مجددًا أو اتصل بنا هاتفيًا.",
    ),
    invalid: t(
      "Vérifiez les informations saisies.",
      "تحقق من المعلومات المدخلة.",
    ),
    limited: t(
      "Trop de messages. Réessayez dans 15 minutes.",
      "تم بلوغ حد الرسائل. حاول مجددًا بعد 15 دقيقة.",
    ),
  };
  const submit = handleSubmit(
    async (data) => {
      setStatus(null);
      try {
        const result = await submitContact(data);
        if (result === "sent") reset();
        setStatus(result);
      } catch {
        setStatus("error");
      }
    },
    () => setStatus("invalid"),
  );

  function field(key: keyof typeof labels) {
    const required = key === "email" || key === "message";
    const props = {
      ...register(key),
      id: "contact-" + key,
      required,
      readOnly: isSubmitting,
      placeholder: " ",
      "aria-invalid": !!errors[key],
      "aria-describedby": errors[key] ? "hint-" + key : undefined,
    };
    return (
      <div className={"contact-field contact-" + key}>
        {key === "message" ? (
          <textarea {...props} maxLength={4000} />
        ) : (
          <input
            {...props}
            type={key === "phone" ? "tel" : key === "email" ? "email" : "text"}
            autoComplete={key === "phone" ? "tel" : key}
            maxLength={key === "name" ? 120 : key === "phone" ? 32 : 254}
          />
        )}
        <label htmlFor={props.id}>
          {labels[key]}
          {required && <span aria-hidden="true"> *</span>}
        </label>
        {errors[key] && <p id={"hint-" + key}>{hints[key]}</p>}
      </div>
    );
  }
  const wa = s.settings.whatsapp || contactWhatsApp;
  const links = [
    [
      MessageCircle,
      t("WhatsApp", "واتساب"),
      wa === contactWhatsApp ? "+212 697 002 018" : wa,
      "https://wa.me/" + wa.replace(/\D/g, ""),
    ],
    [
      Phone,
      t("Téléphone", "الهاتف"),
      "+212 666 503 562",
      "tel:" + contactPhone,
    ],
    [Camera, t("Instagram", "إنستغرام"), "@hanane_t_j_l", instagram],
  ] as const;
  return (
    <div className="wrap contact-page">
      <section className="contact-hero">
        <Image
          src="/images/hero.webp"
          alt={t("Épices marocaines", "توابل مغربية")}
          width={1536}
          height={1024}
          unoptimized
          loading="eager"
        />
        <div>
          <Brand />
          <h1>{t("Contactez-nous", "اتصل بنا")}</h1>
        </div>
      </section>
      <section className="contact-body" aria-labelledby="contact-heading">
        <h2 id="contact-heading">{t("Contact", "تواصل معنا")}</h2>
        <form
          method="post"
          onSubmit={submit}
          noValidate
          aria-busy={isSubmitting}
          onChange={() => setStatus(null)}
        >
          <div hidden aria-hidden="true">
            <input {...register("website")} tabIndex={-1} autoComplete="off" />
          </div>
          {field("name")}
          {field("email")}
          {field("phone")}
          {field("message")}
          <div className="contact-submit">
            <button type="submit" className="btn" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <LoaderCircle className="animate-spin" size={17} />
                  {t("ENVOI…", "جارٍ الإرسال…")}
                </>
              ) : (
                t("ENVOYER", "إرسال")
              )}
            </button>
            {status && (
              <p role={status === "sent" ? "status" : "alert"}>
                {status === "sent" && <CheckCircle2 size={19} />}
                {responses[status]}
              </p>
            )}
          </div>
        </form>
        {s.demo && (
          <p className="text-sm mt-4">
            {t(
              "Aperçu local. Les messages de test restent sur cet appareil.",
              "معاينة محلية. تبقى رسائل الاختبار على هذا الجهاز.",
            )}
          </p>
        )}
      </section>
      <nav
        className="contact-links"
        aria-label={t("Coordonnées", "وسائل التواصل")}
      >
        {links.map(([Icon, label, value, href]) => (
          <a
            key={href}
            href={href}
            target={href.startsWith("https") ? "_blank" : undefined}
            rel="noopener noreferrer"
          >
            <Icon size={25} />
            <span>
              <strong>{label}</strong>
              <bdi dir="ltr">{value}</bdi>
            </span>
            <ArrowUpRight size={18} className="rtl:-rotate-90" />
          </a>
        ))}
      </nav>
    </div>
  );
}
