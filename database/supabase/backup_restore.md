# Backup and Restore

## Current backup strategy

Supabase provides automatic daily backups on Pro plan and above.
Verify the backup schedule in the Supabase dashboard under Settings → Database.

## What needs backing up

| Data | Location | Backup method |
|---|---|---|
| PostgreSQL schema + data | Supabase hosted | Supabase automatic backup + manual pg_dump |
| Product photos (originals) | public/images/official/ (Git) | Git repository + owner's local copies |
| Uploaded product images | Supabase Storage shop/ | Supabase automatic backup |
| Environment variables | .env.local (local only) | Owner keeps securely — never in Git |

## Manual database backup (read-only)

Using the jawda_backend role, a read-only export of business-critical tables:

```bash
# Requires pg_dump and the DATABASE_URL env var
# Replace pooler URL with direct connection for pg_dump
pg_dump \
  --no-owner --no-privileges \
  --table=products --table=product_variants --table=product_images \
  --table=orders --table=order_items --table=customers \
  --table=delivery_zones --table=settings \
  "$DIRECT_DATABASE_URL" > backup-$(date +%Y%m%d).sql
```

Note: Use the **direct connection URL** (not the pooler) for pg_dump.

## Before applying a migration

1. Verify the target environment is correct
2. Create a manual backup or note the Supabase backup timestamp
3. Review the migration SQL carefully
4. Apply only the specific pending file (not all files)
5. Verify the migration took effect via restricted-role checks

## Restore procedure (disaster recovery)

1. Contact Supabase support or use the dashboard restore feature
2. Restore to a point-in-time before the incident
3. Verify data integrity: check product counts, order integrity, zone data
4. Re-apply any migrations that were added after the restore point
5. Notify the owner before restoring — it may roll back customer orders

## Important warnings

- Never restore production from demo/fixtures.sql or tests/regression.sql
- Never run pg_dump against the demo/test PGlite instances
- Keep the backup connection string separate from the application DATABASE_URL
- Review Supabase backup retention policy (varies by plan)
