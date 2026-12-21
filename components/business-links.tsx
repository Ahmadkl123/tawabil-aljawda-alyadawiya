"use client";
import {
  ArrowUpRight,
  Camera,
  MessageCircle,
  Phone,
  Users,
} from "lucide-react";
import { useShop } from "./state";

function formatted(number: string) {
  return number.replace(/^(\+212)(\d{3})(\d{3})(\d{3})$/, "$1 $2 $3 $4");
}
export function BusinessLinks({ detailed = false }: { detailed?: boolean }) {
  const {
    s: {
      settings: { phone, whatsapp, facebook, instagram },
    },
    t,
  } = useShop();
  const links = [
    [
      MessageCircle,
      t("WhatsApp", "واتساب"),
      formatted(whatsapp),
      "https://wa.me/" + whatsapp.replace(/\D/g, ""),
    ],
    [Phone, t("Téléphone", "الهاتف"), formatted(phone), "tel:" + phone],
    [
      Camera,
      t("Instagram", "إنستغرام"),
      "@" + new URL(instagram).pathname.split("/")[1],
      instagram,
    ],
    [
      Users,
      t("Facebook", "فيسبوك"),
      new URL(facebook).pathname.split("/")[1],
      facebook,
    ],
  ] as const;
  return (
    <div
      role="group"
      aria-label={t("Coordonnées", "وسائل التواصل")}
      className={detailed ? "contact-links" : "grid gap-2 text-sm"}
    >
      {links.map(([Icon, label, value, href]) => (
        <a
          key={href}
          href={href}
          target={href.startsWith("https") ? "_blank" : undefined}
          rel="noopener noreferrer"
          className="flex gap-2 items-center py-1 hover:underline"
        >
          <Icon size={detailed ? 22 : 17} aria-hidden />
          <span>
            <strong
              className={
                detailed || href === facebook || href === instagram
                  ? ""
                  : "sr-only"
              }
            >
              {label}
            </strong>
            {(detailed || (href !== facebook && href !== instagram)) && (
              <bdi dir="ltr">{value}</bdi>
            )}
          </span>
          {detailed && (
            <ArrowUpRight size={18} className="rtl:-rotate-90" aria-hidden />
          )}
        </a>
      ))}
    </div>
  );
}
