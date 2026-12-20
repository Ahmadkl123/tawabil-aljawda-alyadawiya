"use client";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { X, ArrowRight, MessageCircle } from "lucide-react";
import { useShop } from "./state";
import { whatsapp } from "@/lib/model";
export function Art({
  src,
  alt = "",
  className = "",
}: {
  src?: string;
  alt?: string;
  className?: string;
}) {
  if (!src) return null;
  const match = src.match(/^(collections|spices|blends):([0-5])$/);
  if (!match)
    return (
      <span className={"art " + className}>
        <Image
          width={640}
          height={640}
          unoptimized
          src={src}
          alt={alt}
          loading="lazy"
        />
      </span>
    );
  const index = Number(match[2]),
    cols = match[1] === "collections" ? 2 : 3;
  return (
    <span className={"art " + className} dir="ltr">
      <Image
        width={640}
        height={640}
        unoptimized
        loading="lazy"
        alt={alt}
        src={"/images/" + match[1] + ".webp"}
        style={{
          width: cols * 100 + "%",
          height: "200%",
          maxWidth: "none",
          transform: `translate(-${((index % cols) * 100) / cols}%,-${Math.floor(index / cols) * 50}%)`,
        }}
      />
    </span>
  );
}
export function Brand() {
  const { s, l, url } = useShop();
  return (
    <Link className="brand" href={url()}>
      {s.settings.logo ? (
        <Image
          width={640}
          height={640}
          unoptimized
          src={s.settings.logo}
          alt={
            l === "ar"
              ? "منتوجات الجودة اليدوية للتوابل والكسكس"
              : "Produits Jawda Yadaouia"
          }
        />
      ) : l === "fr" ? (
        <>
          <small>Produits</small>Jawda Yadaouia
        </>
      ) : (
        <>
          منتوجات الجودة اليدوية<small>للتوابل والكسكس</small>
        </>
      )}
    </Link>
  );
}
export function Arrow() {
  return <ArrowRight className="rtl:rotate-180" size={19} />;
}
export function Support({
  message,
  floating = false,
}: {
  message: string;
  floating?: boolean;
}) {
  const { s, t } = useShop();
  return s.settings.whatsapp ? (
    <a
      href={whatsapp(s.settings.whatsapp, message)}
      target="_blank"
      rel="noopener noreferrer"
      className={floating ? "floating" : "btn outline-btn"}
      aria-label={t("WhatsApp", "واتساب")}
    >
      <MessageCircle />
      {!floating && t("WhatsApp", "واتساب")}
    </a>
  ) : null;
}
export function Modal({
  title,
  close,
  children,
  wide = false,
}: {
  title: string;
  close: () => void;
  children: React.ReactNode;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const { lang } = useParams();
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={wide ? "wide" : ""}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="p-6 min-h-full">
        <div className="flex justify-between items-center mb-6">
          <h2>{title}</h2>
          <button
            onClick={close}
            aria-label={lang === "ar" ? "إغلاق" : "Fermer"}
          >
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
export function Star() {
  return (
    <span className="star" aria-hidden="true">
      ✴
    </span>
  );
}
