# Technical and Business Decisions

## 2026-12-29 · New catalog

Preserve original IDs and map them to the owner’s replacement files. Use one canonical copy per unique approved file. Keep only test prices in demo/fixtures.sql and hold provisional descriptions for review.

## Architecture decisions

**D1: Single dynamic route**  
All storefront pages use `app/[lang]/[[...path]]/page.tsx`. Avoids duplicating layout code, centralizes metadata generation and route validation. Admin uses a separate `app/[lang]/admin/page.tsx` for security separation.

**D2: PGlite for local demo**  
`lib/db.ts` automatically initializes PGlite (in-memory PostgreSQL) when DATABASE_URL is absent in development or LOCAL_PREVIEW=1. This allows development without Supabase credentials and powers the isolated demo (port 3001) and test environments (ports 3188, 3189). PGlite is never used on hosted/Vercel environments.

**D3: Restricted database role**  
Application connects as `jawda_backend`, not as the postgres owner. This role has precise column-level grants, cannot read migration history, cannot modify RLS policies and cannot read admin-only columns. This limits blast radius if the connection string leaks.

**D4: Integer centimes for monetary values**  
All prices stored as INTEGER centimes (100ths of MAD). Eliminates floating-point arithmetic errors. Displayed as DH via Intl.NumberFormat. Admin forms accept DH and convert on save.

**D5: Ticket + advisory lock for checkout**  
`checkout()` uses `pg_advisory_xact_lock(hashtextextended(ticket::text,0))` to serialize retries for the same basket. Prevents double-orders from network retries. The ticket UUID is generated client-side once per checkout session.

**D6: Deferred OzonExpress API**  
Owner explicitly instructed: do not integrate OzonExpress API endpoints, do not create parcels automatically, do not store merchant credentials. Tracking numbers are entered manually. This decision can be revisited when the owner provides API access.

**D7: Demonstration environment isolation**  
`demo/start.mjs` explicitly clears DATABASE_URL, SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY before launching the demo. This prevents demo orders from accidentally reaching the hosted database. Demo banner clearly labels the environment.

**D8: SHA256-keyed official photos**  
Photo importer keys files as `official/photo-NN-<sha256>.webp`. SHA256 of file bytes ensures idempotent uploads (same file = same key) and allows safe retries. overwrite=false prevents overwriting existing verified uploads.

## Business decisions

**B1: No online payment at launch**  
Cash on delivery only. Online payment requires a Moroccan payment provider, server-side session, webhook handling and owner approval. Infrastructure is prepared (payment field exists in orders) but no processor is connected.

**B2: Free delivery threshold: 500 MAD**  
Applied after coupon discount but before delivery fee. Admin-configurable via settings.free_at. Demo uses 50000 centimes.

**B3: Keep hosted zones empty until owner approval**  
Live delivery zones stay empty. Demo zones (11 cities with demo fees) exist only in isolated fixture SQL. Owner must supply real OzonExpress rates before zones go live.

**B4: Never invent commercial data**  
No invented prices, descriptions, certifications, formats, quantities, allergens or reviews. All commercial data must come from the owner. Drafts without owner confirmation remain unpublished.
