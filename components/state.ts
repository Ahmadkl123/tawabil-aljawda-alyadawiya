"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { createContext, useContext } from "react";
import {
  tr,
  price,
  type Account,
  type Store,
  type Lang,
  type Product,
} from "@/lib/model";
type State = {
  items: Record<string, number>;
  likes: string[];
  seen: string[];
  city: string;
  code: string;
  percent: number;
};
export const useBag = create<State>()(
  persist<State>(
    () => ({ items: {}, likes: [], seen: [], city: "", code: "", percent: 0 }),
    { name: "jawda-cart-1", skipHydration: true },
  ),
);
export function change(id: string, n: number, limit: number, old?: string) {
  const items = { ...useBag.getState().items };
  if (old) delete items[old];
  if (n <= 0) delete items[id];
  else items[id] = Math.min(n, limit, 99);
  useBag.setState({ items });
}
export function basket(store: Store, b: State) {
  const rows = store.products.flatMap((p) =>
    p.variants
      .filter((v) => b.items[v.id] > 0)
      .map((v) => ({ p, v, qty: b.items[v.id] })),
  );
  const subtotal = rows.reduce((sum, { v, qty }) => sum + price(v) * qty, 0);
  const discount = Math.round((subtotal * b.percent) / 100);
  const zone = store.zones.find((z) => z.id === b.city);
  const fee = store.free && subtotal - discount >= store.free ? 0 : zone?.fee;
  return {
    rows,
    subtotal,
    fee,
    discount,
    total: subtotal - discount + (fee ?? 0),
    invalid:
      rows.length !== Object.keys(b.items).length ||
      rows.some(({ v, qty }) => qty > v.stock),
  };
}
export type Panel = "menu" | "bag" | "search" | "filters" | Product | null;
export const Context = createContext<{
  s: Store;
  l: Lang;
  user: Account | null;
  panel: Panel;
  open: (p: Panel) => void;
  notify: (message: string) => void;
} | null>(null);
export function useShop() {
  const ctx = useContext(Context)!;
  const { l } = ctx;
  return { ...ctx, t: tr(l), url: (path = "") => "/" + l + path };
}
