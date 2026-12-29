# Project Overview — Produits Jawda Yadaouia

## Brand

**French:** Produits Jawda Yadaouia  
**Arabic:** منتوجات الجودة اليدوية للتوابل والكسكس

A Moroccan cooperative selling traditional handmade spices, couscous, spice blends and artisan food products. The cooperative identity is rooted in authentic Moroccan culinary heritage, presented through a premium bilingual e-commerce website.

## Business

- Products: ground spices, whole spices, floral waters, vinegars, grains, legumes and specialty food items
- Payment: cash on delivery only (MAD/DH), no payment processor integrated
- Delivery: manual order fulfillment, OzonExpress as official carrier (API deferred by owner)
- Languages: French (LTR, default) and Arabic (RTL), routes `/fr/*` and `/ar/*`
- Currency: Moroccan dirham, stored as integer centimes, displayed as `X DH`

## Contact information

| Channel | Value |
|---|---|
| WhatsApp | +212 697 002 018 |
| Telephone | +212 666 503 562 (displays as 06 66 50 35 62) |
| Instagram | https://www.instagram.com/hanane_t_j_l/ |
| Facebook | https://www.facebook.com/twabl.aljwdt.alydwyt/ |

All contact values are admin-editable but hardcoded as defaults in `lib/contact.ts` and `lib/business.ts`.

## Technology stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16.5.3 App Router |
| Runtime | React 19 |
| Language | TypeScript 5 (strict mode) |
| Styling | Tailwind 4 + local CSS |
| Database | Supabase PostgreSQL (hosted) + PGlite (local demo) |
| Auth/Storage | Supabase SSR + Supabase JS |
| State | Zustand 5 |
| Animation | Framer Motion 15 |
| Testing | Playwright 1.66 (browser) + Node test runner (database) |

## Repository

- **URL:** https://github.com/Ahmadkl123/tawabil-aljawda-alyadawiya
- **Active branch:** `codex/spice-catalog`
- **Last commit:** `68a07de` — docs: record the hosted verification SHA
- Both `origin/main` and `origin/codex/spice-catalog` are at `68a07de`

## Development commands

| Command | Purpose | Port |
|---|---|---|
| `npm run dev` | Demo mode with hot reload (PGlite, no Supabase) | 3001 |
| `npm run demo` | Built isolated demo, restart resets data | 3001 |
| `npm run dev:supabase` | Hosted Supabase dev server (real writes) | 3002 |
| `npm run build` | Production webpack bundle | — |
| `npm test` | Playwright browser test suites | 3188 + 3189 |
| `npm run dbtest` | Node database test suite | — |
| `npm run lint` | ESLint 9 | — |
| `npm run typecheck` | Next typegen + TypeScript noEmit | — |
| `npm start` | Production server (requires .env.local) | — |

## Current status

| Area | State |
|---|---|
| Local demo | Fully functional. 20 products, 11 delivery zones, coupon DEMO10, complete checkout. |
| Hosted Supabase | Connected. 10 migrations applied. 20 product drafts. 18 bundled photos (not yet uploaded to Storage). Zero live products, zero orders, zero delivery zones. |
| GitHub Actions | Passing on `main` and `codex/spice-catalog`. |
| **Release** | **BLOCKED** — pending admin setup, photo import and owner-approved commercial data. No deployment without explicit owner approval. |

## Immediate blockers before launch

1. **Admin access:** Owner must grant `profiles.is_admin` to the verified hosted account via the Supabase SQL editor.
2. **Photo import:** Staff must run **Produits → Importer et vérifier les photos officielles** from the authenticated dashboard to upload the 18 originals to Supabase Storage.
3. **Commercial data:** Owner must confirm product identities, real prices, formats, delivery zones and fees through the admin dashboard.
4. **Migration history:** If `supabase_migrations.schema_migrations` lacks version `20261223120000`, the owner should insert it once via the SQL editor.

See `docs/launch.md` for the full launch checklist.
