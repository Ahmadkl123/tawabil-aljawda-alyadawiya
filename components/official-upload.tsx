"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { uploadOfficial } from "@/app/admin-actions";
import { tr, type Lang } from "@/lib/model";

export function OfficialUpload({ ids, l }: { ids: string[]; l: Lang }) {
  const t = tr(l),
    router = useRouter();
  const [busy, setBusy] = useState(false);
  const [count, setCount] = useState<number | null>(null);
  const [failed, setFailed] = useState<string[]>([]);
  const [mismatch, setMismatch] = useState<string | null>(null);
  async function start() {
    setBusy(true);
    setFailed([]);
    setMismatch(null);
    setCount(0);
    let verified = 0;
    const errors: string[] = [];
    try {
      for (const id of ids) {
        try {
          const result = await uploadOfficial(id);
          if (result === "mismatch") {
            setMismatch(id);
            break;
          }
          if (result === "verified") setCount(++verified);
          else errors.push(id);
        } catch {
          errors.push(id);
        }
      }
    } finally {
      setFailed(errors);
      setBusy(false);
      router.refresh();
    }
  }
  return (
    <div className="panel stack">
      <button className="btn" disabled={busy} onClick={start}>
        {busy
          ? t("Vérification…", "جارٍ التحقق…")
          : t(
              "Importer et vérifier les photos officielles",
              "رفع الصور الرسمية والتحقق منها",
            )}{" "}
        ({ids.length})
      </button>
      {count !== null && (
        <p role="status">
          {t("Photos vérifiées sur Supabase", "الصور المؤكدة على سوبابيس")}{" "}
          <bdi>
            {count} / {ids.length}
          </bdi>
        </p>
      )}
      {mismatch && (
        <p role="alert">
          {t(
            "Import interrompu. Vérifiez le fichier original et les photos associées au produit avant de réessayer.",
            "توقف الاستيراد. تحقق من الملف الأصلي والصور المرتبطة بالمنتج قبل إعادة المحاولة.",
          )}{" "}
          <bdi>{mismatch}</bdi>
        </p>
      )}
      {failed.length > 0 && (
        <p role="alert">
          {t(
            "Vérifiez votre connexion et vos droits, puis réessayez. Photos en attente",
            "تحقق من الاتصال والصلاحيات ثم أعد المحاولة. الصور المتبقية",
          )}{" "}
          <bdi>{failed.join(", ")}</bdi>
        </p>
      )}
    </div>
  );
}
