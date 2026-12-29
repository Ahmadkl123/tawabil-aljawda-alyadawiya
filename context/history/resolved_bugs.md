# Resolved Bugs

## 2026-12-29 · New catalog

Removed references to retired numbered product files in the demo. Corrected mislabeled local files and added a legacy read mapping. Fixed the postgres.js result handling in the read-only schema check.

**RB1: Local navigation reaching inactive hosted catalog** (fixed `8895984`)  
Symptom: `npm run dev` could reach hosted Supabase products instead of demo catalog.  
Root cause: Demo launcher did not consistently clear database env vars.  
Fix: `demo/start.mjs` now explicitly clears DATABASE_URL, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY before child process.

**RB2: Early cart writes overwriting stored items** (fixed `4ca7b38`)  
Symptom: Cart items disappeared after page reload or language switch.  
Root cause: Zustand wrote to localStorage before hydration restored the correct cart key (jawda-cart-1 vs jawda-demo-cart-1).  
Fix: `restoreBag()` called in layout effect before enabling controls. `skipHydration: true` prevents premature writes.

**RB3: Mobile WhatsApp button overlapping purchase controls** (fixed `4c5cdcd`)  
Symptom: On narrow mobile viewports the floating WhatsApp shortcut covered BUY/AJOUTER AU PANIER buttons.  
Fix: Conditional z-index and bottom padding on mobile product detail page.

**RB4: False photo import success when promoted product lost its gallery reference** (fixed `2d2bda7`)  
Symptom: Importer reported success even when product_images no longer referenced the uploaded photo.  
Root cause: `checkAssociation()` only checked `product_drafts.storage_url`, not `product_images`.  
Fix: `transferPhoto()` now verifies the exact Storage URL in `product_images` before reporting success. Stale local URL is repaired on retry.

**RB5: Stale status select in admin orders after reload** (fixed `f9e9349`)  
Symptom: After a server refresh, the status `<select>` could show a stale value.  
Root cause: React `defaultValue` on uncontrolled select does not update on prop change.  
Fix: Replaced inline `<form>` with `OrderRow` component using controlled `useState(o.status)`.

**RB6: Valider button disabled as soon as final status selected in dropdown** (fixed `f9e9349`)  
Symptom: Selecting "Livrée" or "Retournée" immediately disabled the Valider button, making it impossible to confirm.  
Root cause: Disabled state was based on the locally selected status (which included the new selection).  
Fix: `locked` constant based on `o.status` (the saved status), not the locally picked value. The button stays enabled until the server confirms the status change.

**RB7: Fulfillment test selecting wrong filter control** (fixed `f9e9349`)  
Symptom: Playwright test tried to select "pending" on the per-order status select instead of the top-level Statut filter.  
Fix: Changed locator from `getByLabel("État de la commande", { exact: true })` to `getByLabel("Statut", { exact: true })`.
