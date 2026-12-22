"use client";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { z } from "zod";
import { createContext, useContext } from "react";
import {
  tr,
  price,
  type Account,
  type Store,
  type Lang,
  type Product,
} from "@/lib/model";
const savedBag = z.object({
  items: z.record(z.string(), z.int().positive()),
  likes: z.array(z.string()),
  seen: z.array(z.string()),
  city: z.string(),
  code: z.string(),
});
type State = z.infer<typeof savedBag>;
export const useStorage = create(() => ({ ready: false, temporary: false }));

// Accessing window.localStorage itself can throw. Keep Zustand usable even
// when storage is denied or full, and try tab storage before memory only.
function withStorage<T>(action: (storage: Storage) => T) {
  if (!useStorage.getState().temporary) {
    try {
      return action(window.localStorage);
    } catch {
      useStorage.setState({ temporary: true });
    }
  }
  try {
    return action(window.sessionStorage);
  } catch {
    return null;
  }
}
export const useBag = create<State>()(
  persist<State>(
    () => ({ items: {}, likes: [], seen: [], city: "", code: "" }),
    {
      name: "jawda-cart-1",
      skipHydration: true,
      storage: createJSONStorage(() => ({
        getItem: (key) => withStorage((storage) => storage.getItem(key)),
        setItem: (key, value) => {
          withStorage((storage) => storage.setItem(key, value));
        },
        removeItem: (key) => {
          withStorage((storage) => storage.removeItem(key));
        },
      })),
      merge: (saved, current) => savedBag.safeParse(saved).data ?? current,
    },
  ),
);
export function restoreBag(demo: boolean) {
  const name = demo ? "jawda-demo-cart-1" : "jawda-cart-1";
  if (useStorage.getState().ready && useBag.persist.getOptions().name === name)
    return;
  useBag.persist.setOptions({ name });
  // Both browser storage adapters are synchronous.
  void useBag.persist.rehydrate();
  useStorage.setState({ ready: true });
}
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
  return {
    rows,
    subtotal,
    invalid:
      rows.length !== Object.keys(b.items).length ||
      rows.some(
        ({ v, qty }) =>
          !Number.isInteger(qty) ||
          qty > Math.min(v.stock, 99) ||
          price(v) <= 0,
      ),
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
  notice: string;
} | null>(null);
export function useShop() {
  const ctx = useContext(Context)!;
  const { l } = ctx;
  return { ...ctx, t: tr(l), url: (path = "") => "/" + l + path };
}
