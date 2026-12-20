"use client";

import { useEffect, useState } from "react";
import { getInbox, getSubscribers } from "@/app/contact-actions";
import { type Lang, tr } from "@/lib/model";

export function ContactInbox({
  l,
  subscribers = false,
}: {
  l: Lang;
  subscribers?: boolean;
}) {
  const t = tr(l);
  const [page, go] = useState(0);
  const [revision, refresh] = useState(0);
  const [result, setResult] = useState<
    | Awaited<ReturnType<typeof getInbox | typeof getSubscribers>>
    | "error"
    | null
  >(null);
  useEffect(() => {
    let active = true;
    (subscribers ? getSubscribers(page) : getInbox(page)).then(
      (data) => {
        if (active) setResult(data);
      },
      () => {
        if (active) setResult("error");
      },
    );
    return () => {
      active = false;
    };
  }, [page, revision, subscribers]);
  function load(index: number) {
    setResult(null);
    go(index);
    refresh((n) => n + 1);
  }
  return (
    <section className="panel stack">
      <div className="between">
        <h2>
          {subscribers
            ? t("Lettre de la coopérative", "النشرة البريدية")
            : t("Boîte de réception", "صندوق الوارد")}
        </h2>
        <button className="pill" disabled={!result} onClick={() => load(0)}>
          {t("Actualiser", "تحديث")}
        </button>
      </div>
      {!result ? (
        <p role="status">{t("Chargement…", "جارٍ التحميل…")}</p>
      ) : result === "error" ? (
        <p role="alert">
          {t("Impossible de charger les données.", "تعذر تحميل البيانات.")}
        </p>
      ) : (
        <>
          {"emails" in result &&
            (result.emails.length ? (
              <ul className="stack break-all">
                {result.emails.map((email) => (
                  <li key={email}>
                    <bdi dir="ltr">{email}</bdi>
                  </li>
                ))}
              </ul>
            ) : (
              <p>{t("Aucun abonnement.", "لا يوجد مشتركون.")}</p>
            ))}
          {"messages" in result && !result.messages.length && (
            <p>{t("Aucun message reçu.", "لا توجد رسائل.")}</p>
          )}
          {"messages" in result &&
            result.messages.map((m) => (
              <article
                key={m.id}
                className="border-t border-stone-200 pt-5 [overflow-wrap:anywhere]"
              >
                <div className="between flex-wrap">
                  <strong dir="auto">{m.full_name || m.email}</strong>
                  <time dateTime={new Date(m.created_at).toISOString()}>
                    {new Date(m.created_at).toLocaleString(
                      l === "fr" ? "fr-MA" : "ar-MA",
                      {
                        timeZone: "Africa/Casablanca",
                        dateStyle: "medium",
                        timeStyle: "short",
                      },
                    )}
                  </time>
                </div>
                <div className="flex flex-wrap gap-x-5 my-2 underline">
                  <a href={"mailto:" + m.email} dir="ltr">
                    {m.email}
                  </a>
                  {m.phone && (
                    <a href={"tel:" + m.phone} dir="ltr">
                      {m.phone}
                    </a>
                  )}
                </div>
                <p dir="auto" lang={m.locale} className="whitespace-pre-wrap">
                  {m.message}
                </p>
              </article>
            ))}
          {(page > 0 || result.hasMore) && (
            <div className="between">
              <button
                className="pill"
                disabled={!page}
                onClick={() => load(page - 1)}
              >
                {t("Précédent", "السابق")}
              </button>
              <button
                className="pill"
                disabled={!result.hasMore}
                onClick={() => load(page + 1)}
              >
                {t("Suivant", "التالي")}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
