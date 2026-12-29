# Business Rules

## 1. Payment

**Cash on delivery only.** No payment processor is integrated. The checkout collects order details and generates a reference number, but no money changes hands through the website. Payment is collected by the delivery agent on arrival.

Online payment integration was planned but deliberately deferred. Do not add a payment provider without explicit owner instruction.

---

## 2. Free shipping threshold

Free shipping activates when the order subtotal **after discounts** reaches **500 MAD** or more. The delivery fee is then set to zero.

Calculation order:
1. Compute subtotal from variant prices × quantities.
2. Apply coupon discount to the subtotal.
3. If discounted subtotal ≥ 500 MAD → delivery fee = 0.
4. Otherwise → delivery fee = zone fee for the selected city.
5. Grand total = discounted subtotal + delivery fee.

This threshold is admin-configurable in the Settings tab (stored in `settings` table). The demo value of 500 MAD applies only to `demo/fixtures.sql`.

---

## 3. Delivery zones

- Zones must be **active** to appear in checkout and quotes. Inactive zones are hidden from customers but their historical orders remain readable in the dashboard.
- Each zone has: a unique slug ID, bilingual name (French + Arabic), delivery fee in centimes, bilingual estimated delivery time (`eta` JSONB), and an `active` boolean.
- Staff manage zones in the Livraison tab: add, edit, activate, deactivate or delete.
- Deleting a zone with open orders is blocked by the `keep_reserved_variant` trigger logic. Deactivate instead.
- **Hosted zones are empty until the owner supplies approved rates and delays.** Never publish the demo zone fees or demo delay labels to the live project.

---

## 4. Order statuses and transitions

| Status | Label (FR) | Meaning | Final? |
|---|---|---|---|
| `pending` | En attente | Order placed, awaiting staff review | No |
| `confirmed` | Confirmée | Staff confirmed the order | No |
| `preparing` | En préparation | Order being packed | No |
| `sent` | Expédiée | Handed to carrier | No |
| `delivered` | Livrée | Delivered to customer | **Yes** |
| `cancelled` | Annulée | Cancelled by staff or customer | **Yes** |
| `returned` | Retournée | Returned by customer or carrier | **Yes** |

Rules:
- Final states (`delivered`, `cancelled`, `returned`) cannot be changed once set.
- Both `cancelled` and `returned` restore reserved stock exactly once via `update_status`.
- The `Confirmer la commande` and `Annuler la commande` quick-action buttons in the dashboard only appear for non-final orders.
- The status select control becomes disabled when the stored status is final.

---

## 5. Coupon codes

- Stored in uppercase. 1–40 characters.
- Percentage discount only (1–100%). No flat-amount coupons currently.
- Applied to the subtotal before the free-shipping threshold test.
- One coupon per order. The applied code and discount percentage are snapshotted in the order record.
- Demo coupon: `DEMO10` (10% off) in `demo/fixtures.sql`. Never seed this into hosted Supabase.

---

## 6. Product variants

- Each variant has: a unique slug ID, `grams` (the numeric quantity in the product's selling unit), `stock` (integer), `price` (integer centimes), `sale` (integer centimes or null).
- `sale` must be strictly less than `price` when set. The database enforces this constraint.
- The `grams` field stores the amount per piece — for a "2 × 250 ml" bundle with `pack: 2`, `grams = 250` and the label carries `pack: 2`.
- One variant per product is the current convention for the 20-entry catalog. Multiple variants (different sizes) are supported by the schema.

---

## 7. Stock reservation and protection

- `checkout` decrements `product_variants.stock` atomically within a transaction. If stock reaches zero, the variant becomes unavailable even if `available = true`.
- Order cancellation (`cancelled` or `returned`) restores the stock exactly once. The `update_status` function checks the previous status before restoring to prevent double-restoration.
- The `keep_reserved_variant` trigger fires before variant deletion and before setting `available = false`. It blocks the action if any open order (non-final status) references that variant. Staff must cancel or complete open orders before deactivating or removing a variant.

---

## 8. OzonExpress and tracking

- OzonExpress is the official delivery partner. **No API integration.** No automatic parcel creation. No carrier credentials in the application.
- Staff enter tracking numbers manually in the Orders tab using the per-order tracking input.
- Tracking numbers are saved through the `set_tracking` restricted function. The column check enforces `^[A-Za-z0-9._/-]{1,64}$`.
- Tracking numbers are visible to customers in Mes commandes, the confirmation page and the reference-lookup form.
- Do not integrate OzonExpress endpoints, import official city lists or tariffs, or store carrier credentials without explicit owner instruction.

---

## 9. Product publication

- All 20 catalog entries exist as `product_drafts`. None are promoted to live `products` on hosted Supabase.
- Entries requiring owner identity confirmation (nos. 1–6, 10, 12, 14, 15, 17) must have the `ownerConfirmed` flag set in the editor before they can be published.
- Staff promote drafts to products through the **Produits** tab in the admin dashboard. The import workflow (`write_products`) is transactional.
- Never publish unconfirmed product identities, unverified prices, invented descriptions or unapproved commercial claims.

---

## 10. WhatsApp ordering

- The WhatsApp order flow generates a **draft message** for the customer to review and send manually.
- It creates **no order record** and **no stock reservation**.
- Staff reconcile WhatsApp-sourced sales separately by creating or confirming orders through the dashboard.
- The official WhatsApp number is `+212 697 002 018`, admin-configurable.
- Demo WhatsApp messages must be clearly labeled as tests. Never send automatically.

---

## 11. Reviews

- Only verified purchasers (customers with an order in `delivered` status for the specific product) can submit a review.
- Reviews are moderated — staff must approve them before they appear publicly.
- Never display fictional or seeded testimonials.

---

## 12. Newsletter

- Subscription deduplicates by email address.
- No outbound mail automation is implemented. Subscriber management is staff-only through the dashboard.
- The subscriber list is staff-only. Never expose subscriber emails in public responses.

---

## 13. Checkout integrity

The server enforces all of the following on every order placement, regardless of what the browser submitted:

1. Basket has 1–50 distinct line items.
2. Each line has quantity 1–99.
3. All referenced products are published and active.
4. Each variant exists, is associated with its product, is `available = true` and has sufficient stock.
5. Prices are the current active sale price (or base price when no sale is active).
6. The coupon code is valid, active and not expired.
7. The delivery zone is active.
8. The recomputed grand total matches the browser-submitted expected total within zero tolerance.

Any mismatch causes the entire order to be rejected and rolled back. The customer is shown a specific localized error.
