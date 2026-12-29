# Current Project State

**Last updated:** 2026-12-23  
**Branch:** `codex/spice-catalog` (HEAD = 68a07de)  
**Remote heads:** Both `codex/spice-catalog` and `main` at `68a07de`

## Application status

| Environment | Status |
|---|---|
| Local demo (port 3001) | Fully functional. 20 products, 11 zones, coupon DEMO10. `npm run dev` |
| Hosted Supabase (port 3002) | Connected. 10 migrations applied. Zero live products/zones. `npm run dev:supabase` |
| Production | BLOCKED — pending admin setup, photo import, approved commercial data |
| CI (GitHub Actions) | Passing on latest push |

## Hosted database state (verified 2026-12-23)
- 10 migrations applied (last: 20261223120000_delivery_orders_tracking.sql)
- delivery_zones: 0 rows (empty by owner decision)
- orders: 0 rows
- products: 0 active rows
- product_drafts: 20 rows, 18 with photos, 0 linked to Storage
- profiles: 1 row (owner account, is_admin = false)
- Storage shop bucket: 0 official/ objects

## Last test results
- npm run lint: PASS
- npm run typecheck: PASS
- npm run dbtest: 8/8 PASS
- npm test (Playwright): 55/55 PASS
- npm run build: PASS

## Uncommitted working-tree changes (PRESERVE — do NOT overwrite)
- public/images/official/02.webp through 20.webp: DELETED from disk (tracked in git as D)
- public/images/official/<uuid>.webp: 94 untracked files (owner-added photos)
- These are the owner's local photo work. Owner must decide: restore originals or commit UUID files.

## Immediate blockers
1. Owner must set profiles.is_admin = true for the verified account in Supabase SQL editor
2. Run official photo importer (Produits → Importer et vérifier les photos officielles)
3. Owner must supply real delivery zones with approved fees and delays
4. Owner must confirm product identity and commercial data for all 20 items
5. No public deployment authorized
