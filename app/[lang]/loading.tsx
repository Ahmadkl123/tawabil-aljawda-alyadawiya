"use client";
import { useParams } from "next/navigation";
export default function Loading() {
  const { lang } = useParams();
  return (
    <main className="p-16 text-center animate-pulse" role="status">
      {lang === "ar" ? "جار التحميل…" : "Chargement…"}
    </main>
  );
}
