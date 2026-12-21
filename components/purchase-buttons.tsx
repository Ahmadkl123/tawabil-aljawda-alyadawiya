"use client";

import { ShoppingBag } from "lucide-react";
import { useShop } from "./state";

export function PurchaseButtons({
  buy,
  add,
  busy = false,
}: {
  buy?: () => void;
  add?: () => void;
  busy?: boolean;
}) {
  const { t } = useShop();
  return (
    <div className="purchase-buttons">
      <button
        type="button"
        className="buy"
        disabled={!buy || busy}
        aria-busy={busy}
        onClick={buy}
      >
        <ShoppingBag size={20} aria-hidden="true" />
        {busy ? "…" : t("BUY", "اشتر الآن")}
      </button>
      <button
        type="button"
        className="add"
        disabled={!add || busy}
        onClick={add}
      >
        {t("AJOUTER AU PANIER", "أضف إلى السلة")}
      </button>
    </div>
  );
}
