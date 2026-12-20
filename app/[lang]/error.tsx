"use client";
import { useParams } from "next/navigation";
export default function ErrorView({ reset }: { reset: () => void }) {
  const ar = useParams().lang === "ar";
  return (
    <main className="p-16 text-center">
      <h1>{ar ? "الخدمة غير متاحة" : "Service indisponible"}</h1>
      <button className="btn" onClick={reset}>
        {ar ? "إعادة المحاولة" : "Réessayer"}
      </button>
    </main>
  );
}
