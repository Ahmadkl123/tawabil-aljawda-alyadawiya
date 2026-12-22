"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useShop } from "./state";

const normalize = (text: string) =>
  text.trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");

export function CityPicker({ city }: { city?: string }) {
  const { s, l, t } = useShop();
  const list = useId();
  const initial = s.zones.find((z) => z.id === city);
  const [text, setText] = useState(initial?.name[l] ?? "");
  const [chosen, setChosen] = useState(initial?.id);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const query = normalize(text);
  const exact = s.zones.filter((z) => normalize(z.name[l]) === query);
  const selected =
    exact.length === 1 ? exact[0] : exact.find((z) => z.id === chosen);
  const results = chosen && selected
    ? s.zones
    : s.zones.filter((z) =>
        [z.name.fr, z.name.ar, z.id].some((n) => normalize(n).includes(query)),
      );
  function pick(index: number) {
    setText(results[index].name[l]);
    setChosen(results[index].id);
    setOpen(false);
    setActive(-1);
  }
  return (
    <div className="relative">
      <label htmlFor={list + "-city"}>{t("Ville", "المدينة")}</label>
      <div className="relative">
        <input
          id={list + "-city"}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={list}
          aria-activedescendant={
            open && active >= 0 ? list + active : undefined
          }
          autoComplete="off"
          name="search"
          value={text}
          placeholder={t("Rechercher une ville", "ابحث عن مدينة")}
          onFocus={(e) => {
            setOpen(true);
            e.currentTarget.select();
          }}
          onClick={() => setOpen(true)}
          onBlur={() => {
            setOpen(false);
            setChosen(selected?.id);
            setActive(-1);
          }}
          onChange={(e) => {
            setChosen(undefined);
            setText(e.target.value);
            setActive(-1);
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setOpen(false);
              setActive(-1);
            }
            if (e.key === "Enter" && open) {
              e.preventDefault();
              if (active >= 0) pick(active);
              else if (results.length === 1) pick(0);
              else if (selected) setOpen(false);
            }
            if (
              (e.key === "ArrowDown" || e.key === "ArrowUp") &&
              results.length
            ) {
              e.preventDefault();
              setOpen(true);
              const next =
                e.key === "ArrowDown"
                  ? (active + 1) % results.length
                  : active <= 0
                    ? results.length - 1
                    : active - 1;
              setActive(next);
              requestAnimationFrame(() =>
                document
                  .getElementById(list + next)
                  ?.scrollIntoView({ block: "nearest" }),
              );
            }
          }}
        />
        <ChevronDown
          className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2"
          size={17}
          aria-hidden
        />
      </div>
      <input type="hidden" name="city" value={selected?.id ?? ""} />
      <ul
        role="listbox"
        id={list}
        hidden={!open}
        aria-label={t("Villes de livraison", "مدن التوصيل")}
        className="absolute z-10 w-full max-h-52 overflow-auto bg-white shadow-lg border border-[var(--edge)]"
      >
        {results.map((z, i) => (
          <li
            role="option"
            id={list + i}
            aria-selected={z.id === selected?.id}
            key={z.id}
            className={
              "cursor-pointer p-3 hover:bg-[var(--cream)] " +
              (active === i ? "bg-[var(--cream)]" : "")
            }
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => pick(i)}
          >
            {z.name[l]}
          </li>
        ))}
      </ul>
      {open && !results.length && (
        <small role="status">
          {t("Aucune ville trouvée.", "لم نعثر على مدينة.")}
        </small>
      )}
      {city && !initial && !selected && (
        <small>
          {t(
            "Cette ville n’est plus desservie. Choisissez une autre ville.",
            "لم يعد التوصيل متاحاً لهذه المدينة. اختر مدينة أخرى.",
          )}
        </small>
      )}
    </div>
  );
}
