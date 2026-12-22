import "../style.css";
import { notFound } from "next/navigation";
export const metadata = { icons: { icon: "/images/jawda.webp" } };
export default async function Root({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!["fr", "ar"].includes(lang)) notFound();
  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
      <body>{children}</body>
    </html>
  );
}
