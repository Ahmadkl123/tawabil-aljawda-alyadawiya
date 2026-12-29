# Architecture

## Overview

Next.js 16.5.3 App Router with webpack. All database reads and mutations run on the server. The browser receives rendered HTML and talks to the server exclusively through server actions. No REST or GraphQL API layer.

---

## Server-side — App Router

### Routes

| File | Purpose |
|---|---|
| `app/[lang]/layout.tsx` | Root layout for every localized page. Sets `html lang=` and `dir=` attributes, loads Fontsource fonts, renders the `Shop` client shell. |
| `app/[lang]/[[...path]]/page.tsx` | Single catch-all route that handles every public page. Validates the path segment, dispatches to the correct section, generates `<Metadata>` and JSON-LD structured data, and passes server-fetched data as props to client components. |
| `app/[lang]/admin/page.tsx` | Staff-only server page. Calls `lib/auth.ts` staff() gate and fetches the full `AdminData` payload. Redirects unauthenticated users to `/[lang]/compte`. |
| `app/[lang]/error.tsx` | Localized error boundary. |
| `app/[lang]/loading.tsx` | Localized Suspense loading UI. |
| `app/[lang]/not-found.tsx` | Localized 404 page. |
| `app/robots.ts` | Generates robots.txt. Respects `VERCEL_ENV` and `LOCAL_PREVIEW` to block indexing in non-production environments. |
| `app/sitemap.ts` | Generates sitemap.xml with localized product URLs. |

### Server actions

| File | Actions | Caller |
|---|---|---|
| `app/actions.ts` | `quote`, `place`, `login`, `logout`, `review`, `subscribe`, `track`, `favorite`, `availableNow` | Public (any browser) |
| `app/admin-actions.ts` | `save`, `erase`, `setStatus`, `setTracking`, `moderate`, `notes`, `orderCount`, `uploadOfficial`, `upload` | Staff only (is_admin gate) |
| `app/account-actions.ts` | `saveCustomerDetails` | Authenticated customers |
| `app/contact-actions.ts` | `submitContact` | Public (rate-limited) |

---

## Lib — server-only utilities

All files in `lib/` import `server-only` and are never bundled into the client.

| File | Contents |
|---|---|
| `lib/db.ts` | postgres connection pool (Supabase transaction pooler) + PGlite demo initialization from `demo/bootstrap.sql`, sorted migrations and fixtures. `store()` is a React-cached function for public storefront reads. `orders()` fetches staff order lists. `account()` scopes personal data to the authenticated user. Decides between PGlite and postgres based on `DATABASE_URL`, `LOCAL_PREVIEW` and `VERCEL`/`CI` flags. |
| `lib/auth.ts` | `identity()` — returns the Supabase user from the SSR session cookie. `staff()` — additionally checks `profiles.is_admin = true`. Both return null rather than throwing on unauthenticated requests. |
| `lib/model.ts` | Shared TypeScript types (`Lang`, `Product`, `Variant`, `Order`, `Zone`, `Contact`, etc.), `tr()` translation helper, `money()` MAD formatter via `Intl.NumberFormat('fr-MA')`, `weight()` unit formatter, `moment()` Africa/Casablanca timestamp formatter, order status constants, `slug` Zod schema, `contact` Zod schema, `postalCode` Zod schema. |
| `lib/admin.ts` | Dashboard tab definitions, `Section` enum, `AdminData` type aggregating all staff-visible data. |
| `lib/business.ts` | `businessDefaults` object (contact info, social links, announcement text, free threshold). `businessFields` Zod validator for admin settings edits. |
| `lib/seo.ts` | `siteUrl()` — canonical origin from `SITE_URL`. `indexable()` — true only in `VERCEL_ENV=production` or when `SITE_URL` is set without `LOCAL_PREVIEW`. |
| `lib/contact.ts` | `contactPhone` and `contactWhatsApp` constants used in footers, mobile menu and support links. |
| `lib/official-upload.mjs` | `transferPhoto()` — downloads a bundled official image, computes SHA-256, uploads to Supabase Storage at `official/photo-NN-<sha256>.webp`, checks for byte-level conflicts, links `product_drafts.storage_url` and verifies `product_images` gallery association. ESM module, not TypeScript. |

---

## Components — client

All components are React client components (`'use client'`). They receive initial data from server props and call server actions for mutations.

| File | Contents |
|---|---|
| `components/shop.tsx` | Root interactive shell. Provides `MotionConfig` and Zustand context. Contains the client-side page router that maps path segments to section components. Handles the sliding cart drawer. Manages hydration of persisted state. |
| `components/state.ts` | Zustand store definition. Tracks cart (variant quantities keyed by variant ID), favorites (product IDs), selected delivery city, applied coupon code and recently viewed product IDs. `skipHydration: true` — `restoreBag()` selects the correct storage key (`jawda-cart-1` or `jawda-demo-cart-1`) before rehydration. |
| `components/home.tsx` | Homepage sections: announcement bar, hero, category tiles, featured products, best sellers, new arrivals, sale products, editorial banners, recipes, Instagram gallery, newsletter, footer. |
| `components/products.tsx` | Product catalog grid with search, category filter, weight/format filter, sort, pagination. Product detail page with image gallery, zoom, variant selector, quantity controls and related products. |
| `components/checkout.tsx` | Three rendering modes: cart drawer, cart page and checkout form. Also renders the confirmation page (`/confirmation/<ref>`). Handles guest and authenticated checkout, delivery city selection, coupon application, server-side total recomputation, WhatsApp order drafting. |
| `components/dashboard.tsx` | Full admin dashboard with tabs: overview metrics, products, orders (with `OrderRow` per-order component), customers, delivery zones, coupons, settings, contact inbox, newsletter. Orders polled every 3 seconds. |
| `components/editor.tsx` | Unified form for creating and editing products, delivery zones, coupons and recipes. Handles JSON import, official photo upload trigger, bilingual fields, pricing in DH (converted to centimes for storage). |
| `components/account.tsx` | Customer account tabs: profile, saved addresses, favorites, order history (`Mes commandes`), password change, logout. Shows Africa/Casablanca timestamps, payment method, status and tracking number on each order. |
| `components/profile.tsx` | `CustomerDetails` sub-form (name, phone, email, default address). `Credentials` sub-form (email change and password change via Supabase Auth with current password verification). |
| `components/city-picker.tsx` | Searchable combobox for selecting a delivery city. Searches by French name, Arabic name or city slug. Used in checkout and address forms. |
| `components/ui.tsx` | Shared primitives: `Modal` (accessible overlay), `Art` (decorative Moroccan motif), `Arrow` (animated scroll CTA). |
| `components/purchase-buttons.tsx` | `BUY` / `اشتر الآن` and `AJOUTER AU PANIER` / `أضف إلى السلة` buttons. Checks selected format, stock and publication before enabling. BUY navigates to `/[lang]/commande?achat=<variantId>&quantite=<n>`. Add merges into cart by variant up to stock/99, updates badge, shows success feedback, opens drawer. |
| `components/contact.tsx` | Bilingual contact form with Zod validation, honeypot, no-JS field protection, rate-limit error display. |
| `components/contact-inbox.tsx` | Paginated staff view of submitted contact messages. |
| `components/official-upload.tsx` | Staff UI for the official photo importer. Shows per-photo progress, conflict detection, byte mismatch alerts, retry support. |
| `components/photo-gallery.tsx` | Product image gallery with zoom and touch support. |
| `components/business-links.tsx` | Footer social links and contact icons, driven by `lib/business.ts` defaults and admin-editable settings. |

---

## Demo environment

| File | Purpose |
|---|---|
| `demo/start.mjs` | Launcher. Clears `DATABASE_URL` and Supabase env vars before spawning the Next.js child process. Refuses to start on Vercel or in CI. GET/HEAD requests to port 3000 redirect to `127.0.0.1:3001`. Stale POSTs to port 3000 return 405. |
| `demo/entry.mjs` | Minimal HTTP handler for the redirect/405 behavior on port 3000. |
| `demo/bootstrap.sql` | Minimal PGlite auth schema stub (`auth.users` table) required for Supabase-compatible queries in demo mode. |
| `demo/fixtures.sql` | 20 demo products with variants, 11 delivery zones with bilingual delay labels (`eta`), coupon `DEMO10` (10% off), free shipping threshold 500 MAD. All values are demonstration-only and must never be published to hosted Supabase. |

---

## Tests

| File | Type | Coverage |
|---|---|---|
| `tests/database.mjs` | Node test runner | 8 SQL-level cases: checkout isolation, inactive zone denial, tracking validation, tracking clearing, returned order single restock, final-state locks, two-owner address isolation. |
| `tests/*.spec.ts` | Playwright Chromium | 55 browser tests across two isolated servers (port 3188 for regression fixtures, port 3189 for demo fixtures). Covers navigation, catalog, cart, purchase flow, fulfillment, admin dashboard, contact, profile, search, localization, SEO, storage, newsletter and WhatsApp. |

`playwright.config.ts` starts both servers automatically before the test run. No external connections during tests.

---

## Data flow

```
Browser
  │
  ├─ RSC render (GET) ──► app/[lang]/[[...path]]/page.tsx
  │                           │
  │                           └─► lib/db.ts (store() / orders() / account())
  │                                   │
  │                                   └─► postgres pool ──► Supabase PostgreSQL
  │                                       or PGlite (demo/test)
  │
  └─ Mutation (POST) ──► app/actions.ts / admin-actions.ts / account-actions.ts
                             │
                             ├─ lib/auth.ts (identity / staff gate)
                             └─ lib/db.ts (direct sql`` call)
                                     │
                                     └─► Supabase restricted function
                                         (checkout, update_status, set_tracking, etc.)
```

Auth flows through Supabase SSR cookies, refreshed by `lib/proxy.ts`. The browser never touches the database directly — all queries run inside server actions or server components behind the `jawda_backend` restricted role.
