"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ZoomIn } from "lucide-react";
import { useShop } from "./state";
import { Arrow, Modal, Support } from "./ui";
import { PurchaseButtons } from "./purchase-buttons";
import type { Store } from "@/lib/model";

type Photo = Store["photos"][number];

export function PhotoGallery({
  preview = false,
  matches,
}: {
  preview?: boolean;
  matches?: Photo[];
}) {
  const { s, l, t, url } = useShop();
  const [selected, select] = useState<Photo | null>(null);
  if (!s.photos.length) return null;
  const photos = preview
    ? s.photos.filter((p) => [7, 8, 9, 13].includes(p.catalog_no))
    : (matches ?? s.photos);
  if (!photos.length) return null;
  const label = (p: Photo) => p.name[l];
  return (
    <section
      className="official-gallery mt-12"
      aria-labelledby="gallery-heading"
    >
      <div className="section-title">
        <h2 id="gallery-heading">{t("En images", "صور المنتجات")}</h2>
        {preview && (
          <Link href={url("/produits")}>
            {t("Voir toutes les photos", "جميع الصور")} <Arrow />
          </Link>
        )}
      </div>
      <p className="mb-6">
        {t(
          "Pour connaître les formats, les prix et la disponibilité, contactez-nous.",
          "تواصلوا معنا لمعرفة الأوزان والأثمنة والتوفر.",
        )}
      </p>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8">
        {photos.map((p) => (
          <div className="product-card" key={p.id}>
            <button
              type="button"
              className="text-start group photo-zoom"
              onClick={() => select(p)}
              aria-label={t("Agrandir · ", "تكبير · ") + label(p)}
            >
              <span className="relative block aspect-square rounded-xl overflow-hidden border border-black/10 bg-white mb-3">
                <Image
                  fill
                  sizes="(max-width:767px) 46vw,(max-width:1023px) 30vw, 24vw"
                  unoptimized={p.image.startsWith("https://")}
                  className="object-contain"
                  src={p.image}
                  alt={label(p)}
                />
                <span className="absolute bottom-3 end-3 bg-white rounded-full p-2 shadow-sm group-hover:scale-110">
                  <ZoomIn size={17} />
                </span>
              </span>
              <strong className="card-title">{label(p)}</strong>
            </button>
            <div className="card-offer">
              {p.grams && !label(p).endsWith(" " + p.grams + " g") && (
                <span className="block text-sm">
                  {p.grams}
                  {t(" g", " غ")}
                </span>
              )}
              {p.requires_confirmation && (
                <span className="block text-sm">
                  {t("Nom à confirmer", "الاسم بانتظار التأكيد")}
                </span>
              )}
              <span className="price">
                {t("Prix sur demande", "السعر عند الطلب")}
              </span>
              <small>
                {t(
                  "Vente en ligne indisponible. Contactez-nous pour le prix et le stock.",
                  "الشراء عبر الموقع غير متاح حالياً. تواصلوا معنا لمعرفة السعر والتوفر.",
                )}
              </small>
              <PurchaseButtons />
            </div>
          </div>
        ))}
      </div>
      {selected && (
        <Modal title={label(selected)} close={() => select(null)}>
          <div className="relative h-[58vh] mb-4">
            <Image
              fill
              unoptimized
              className="object-contain"
              src={selected.image}
              alt={label(selected)}
            />
          </div>
          <Support
            message={
              t(
                "Bonjour, je souhaite des informations sur la photo ",
                "مرحبا، أريد معلومات عن الصورة ",
              ) +
              selected.id.slice(-2) +
              (selected.name ? " · " + label(selected) : "")
            }
          />
        </Modal>
      )}
    </section>
  );
}
