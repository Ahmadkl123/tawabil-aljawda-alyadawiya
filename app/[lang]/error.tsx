"use client";
export default function ErrorView({ reset }: { reset: () => void }) {
  return (
    <main className="p-16 text-center">
      <h1>Service indisponible · الخدمة غير متاحة</h1>
      <button className="btn" onClick={reset}>
        Réessayer · إعادة المحاولة
      </button>
    </main>
  );
}
