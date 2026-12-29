# Migration History

Ten migrations were verified on 2026-12-23. Check hosted history before applying
20261224100000_new_product_photographs.sql and 20261229152650_catalog_photos.sql
in order. Both passed locally. Hosted still has the earlier 20 drafts on 2026-12-29.
The second file corrects the first file’s image assignments and adds 70 unpublished drafts.
Files are in `supabase/migrations/` — do not duplicate SQL here.
Never modify existing migration files. Add new files only.

## Applied migrations

| # | Filename | Applied to hosted | Contents |
|---|---|---|---|
| 1 | `20261220150104_jawda_store.sql` | ✅ | Foundation: 19 tables, RLS on all, Storage bucket, checkout(), update_status(), base grants |
| 2 | `20261220150421_jawda_import.sql` | ✅ | write_products() — transactional bulk product/variant/image upsert |
| 3 | `20261220150504_jawda_catalog_indexes.sql` | ✅ | by_collection, customer_history, order_queue, customer_orders, sales indexes |
| 4 | `20261220150749_jawda_backend.sql` | ✅ | jawda_backend role, column-level grants, server_access policies on all 19 tables |
| 5 | `20261220152729_contact_messages.sql` | ✅ | contact_messages table, submit_contact() with rate limiting |
| 6 | `20261220225439_keep_reserved_variant.sql` | ✅ | keep_reserved_variant() deferred constraint trigger |
| 7 | `20261221213324_official_product_drafts.sql` | ✅ | product_drafts table with sources, images, SEO, confirmation flags |
| 8 | `20261221224557_bilingual_catalog.sql` | ✅ | 20 product_drafts rows — bilingual catalog data |
| 9 | `20261222164903_customer_addresses.sql` | ✅ | addresses: postal_code, instructions, is_default columns; save_customer_details() |
| 10 | `20261223120000_delivery_orders_tracking.sql` | ✅ Owner ran via SQL editor 2026-12-23 | delivery_zones.active + eta, orders.tracking, returned status, restocking update_status(), set_tracking(), active-zone gate in checkout(), reserved-variant closure for returned orders |

## Verification status (2026-12-23)

Migration 10 was verified via restricted role checks:
- `delivery_zones.active` column: ✅ default true
- `delivery_zones.eta` column: ✅ default {}
- `orders.tracking` column: ✅ default ''
- `orders_status_check` constraint: ✅ includes 'returned'
- `orders_tracking_check` constraint: ✅ regex ^[A-Za-z0-9._/-]{1,64}$
- `update_status` function body: ✅ matches migration
- `set_tracking` function body: ✅ matches migration
- `checkout` function body: ✅ includes active-zone predicate
- `keep_reserved_variant` trigger: ✅ includes returned in exempt statuses
- `jawda_backend` execute on `set_tracking`: ✅
- `anon`/`authenticated` execute on `set_tracking`: ✅ denied

## Migration history table

`supabase_migrations.schema_migrations` is NOT accessible to `jawda_backend`.

If migration 10 is missing from the history table, run once with **owner credentials** in the SQL editor:
```sql
INSERT INTO supabase_migrations.schema_migrations(version)
VALUES ('20261223120000')
ON CONFLICT DO NOTHING;
```

## Adding new migrations

1. Create `supabase/migrations/YYYYMMDDHHMMSS_descriptive_name.sql`
2. Wrap in `BEGIN; ... COMMIT;`
3. Include REVOKE ALL ON FUNCTION ... FROM public, anon, authenticated
4. Include GRANT EXECUTE ON FUNCTION ... TO jawda_backend
5. Add a database test in `tests/database.mjs`
6. Run `npm run dbtest` — all 8 tests must pass
7. Apply to hosted Supabase via SQL editor with **owner** credentials
8. Update this file and ahmed.md
