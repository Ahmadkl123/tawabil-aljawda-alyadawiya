# Supabase Database Documentation

This directory documents the hosted Supabase PostgreSQL instance.

## Critical environment separation

| Environment | Database | Write with | Safe for real data? |
|---|---|---|---|
| Demo port 3001 | PGlite in-memory + demo/fixtures.sql | Only for local testing | No |
| Test ports 3188/3189 | PGlite in-memory + regression/demo sql | Only for automated tests | No |
| Dev Supabase port 3002 | Real hosted Supabase | Supabase SQL editor | Yes (careful) |
| Production npm start | Real hosted Supabase | Supabase SQL editor | Yes |

**NEVER** run `demo/fixtures.sql` or `tests/regression.sql` against the hosted database.

## Hosted database state (verified 2026-12-23)

| Item | Count | Notes |
|---|---|---|
| Migrations applied | 10 | Last: 20261223120000_delivery_orders_tracking.sql |
| delivery_zones | 0 | Empty by owner decision — real rates pending |
| orders | 0 | No live orders |
| products (active) | 0 | No published products |
| product_drafts | 20 | 18 with photos, 0 linked to Supabase Storage |
| profiles | 1 | Owner account, is_admin = false |
| Storage shop/official/ | 0 objects | Photo import not yet run |

## Connection details (never expose values)

- Application role: `jawda_backend` (restricted — column-level grants only, cannot run DDL)
- TLS required: `supabase/prod-ca-2021.crt` (review before April 2031)
- Pooler mode: transaction, `prepare: false`, max connections: 3, pipeline: 1
- Required env vars: `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`

## Directory contents

| File | Purpose |
|---|---|
| README.md | This file — overview and state |
| schema.md | All 19 tables with every column, type and constraint |
| relationships.md | Mermaid ERD + relationship descriptions |
| rls_policies.md | All Row Level Security policies |
| storage.md | Storage bucket policies and official photo importer |
| authentication.md | Auth flow, first admin setup, demo auth |
| database_functions.md | All 6 functions with parameters, returns and side effects |
| migration_history.md | All 10 migrations with status and verification notes |
| backup_restore.md | Backup strategy and restore procedures |
| environment_setup.md | How to provision a new Supabase environment |

## Authoritative migration files

Located in `supabase/migrations/` — do not duplicate them here.
Never modify an existing migration file. Always add new ones.

## Never
- Disable RLS on any table
- Create anonymous upload permissions
- Apply migrations as the `jawda_backend` role (it cannot run DDL)
- Apply migrations without reviewing the file first
- Run demo or test SQL against hosted data
