import Link from "next/link";
export default function Missing() {
  return (
    <main className="p-16 text-center">
      <h1>404</h1>
      <Link href="/">Accueil · الرئيسية</Link>
    </main>
  );
}
