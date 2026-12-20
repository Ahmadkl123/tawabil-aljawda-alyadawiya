"use client";
import { useParams } from "next/navigation";
import Link from "next/link";
export default function Missing() {
  const ar = useParams().lang === "ar";
  return (
    <main className="p-16 text-center">
      <h1>404</h1>
      <Link href={ar ? "/ar" : "/fr"}>{ar ? "الرئيسية" : "Accueil"}</Link>
    </main>
  );
}
