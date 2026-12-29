# Completed Tasks

## 2026-12-29 · New catalog

Replaced the retired numbered photos with 91 exact named copies, corrected catalog associations and added 70 demo offers with editable sample prices. All 90 cards loaded across five pages on French desktop and Arabic mobile.

All entries verified against Git history and test results. Git SHA references are from the main commit log on codex/spice-catalog.

## Foundation (commits up to aa50107)
- ✅ Project setup: Next.js 16.5.3 App Router, TypeScript strict, Tailwind 4, ESLint 9, Playwright
- ✅ Supabase schema: 19 tables, RLS on all, restricted jawda_backend role, Storage bucket
- ✅ Bilingual routing: /fr/* and /ar/* with correct lang/dir HTML attributes
- ✅ Official logo: jawda.webp with Arabic + French branding, editable contact channels
- ✅ Database functions: checkout(), update_status(), write_products(), submit_contact()
- ✅ Security headers: X-Content-Type-Options, X-Frame-Options, Referrer-Policy

## Catalog and products (up to 7ad03b0)
- ✅ 20 bilingual product drafts from owner-supplied catalog
- ✅ 18 official product photos bundled in public/images/official/NN.webp
- ✅ Photo gallery component with zoom, RTL, missing-photo fallback
- ✅ Bilingual French/Arabic names, categories, SEO metadata, search text

## Shopping (up to 4ca7b38)
- ✅ Demo fixtures: all 20 products, 11 delivery zones, coupon DEMO10, 500 MAD threshold
- ✅ BUY and AJOUTER AU PANIER buttons on all product cards
- ✅ Cart drawer: quantity controls, variant switching, persist across refresh
- ✅ Wishlist: guest favorites + account sync
- ✅ Direct purchase (BUY): isolated from basket
- ✅ Checkout: COD, city selector, delivery fee calculation, free threshold
- ✅ WhatsApp order: localized draft message, no stock reservation
- ✅ Order confirmation: UUID reference, status display
- ✅ Order tracking: guest reference lookup + account history
- ✅ Atomic inventory: checkout locks products + variants, cart delta after cancellation

## Administration (up to 2971557)
- ✅ Protected admin dashboard with 14 tabs
- ✅ Product editor: weight/price/stock/images/details/variants
- ✅ JSON bulk import with duplicate rejection
- ✅ Official photo importer: SHA256 keying, association checks, retry safety
- ✅ Delivery zones: add/edit/delete with fee (DH)
- ✅ Coupons, categories, banners, recipes, Instagram, settings management
- ✅ Order management: status update, CSV export
- ✅ Contact inbox with pagination and rate limiting
- ✅ Newsletter subscriber list
- ✅ Customer profiles with saved delivery addresses (migration 20261222164903)

## Delivery and tracking (f9e9349)
- ✅ Delivery zone activation/deactivation (checkout blocks inactive cities)
- ✅ Bilingual estimated delivery time per zone (eta field)
- ✅ Manual OzonExpress tracking number per order (set_tracking function)
- ✅ Returned order status (restores stock exactly once)
- ✅ Africa/Casablanca timestamps on all orders
- ✅ OrderRow component: controlled status select, tracking input, quick confirm/cancel
- ✅ Itemized order display: subtotal, fee, discount, total, payment method
- ✅ Customer account: order list with timestamps, tracking, payment method

## Hosted verification (638198d, 68a07de)
- ✅ All 10 migrations verified on hosted Supabase via restricted role
- ✅ Function bodies, constraints, column types all match local migration files
- ✅ Privilege matrix verified: backend can execute functions, anon/authenticated cannot
- ✅ Production server smoke test: 4 routes returned HTTP 200
