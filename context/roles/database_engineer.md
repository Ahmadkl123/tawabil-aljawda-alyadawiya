# Database Engineer Role

## Responsibilities
Write and apply SQL migrations, maintain RLS policies, manage indexes and functions, verify hosted schema state.

## Required reading
- database/supabase/schema.md (complete table list with columns)
- database/supabase/rls_policies.md
- database/supabase/database_functions.md
- database/supabase/migration_history.md
- supabase/migrations/ (all 10 files, in order)

## Migration rules
1. Create new files in supabase/migrations/ as YYYYMMDDHHMMSS_descriptive_name.sql
2. Always wrap in BEGIN/COMMIT
3. Never modify existing migration files — only add new ones
4. Always include REVOKE ALL ON FUNCTION ... FROM public, anon, authenticated for new functions
5. Always include GRANT EXECUTE ON FUNCTION ... TO jawda_backend for new functions  
6. Always GRANT column-level permissions explicitly on new columns
7. Test locally: add test to tests/database.mjs, run npm run dbtest
8. Apply to hosted Supabase: SQL editor with owner credentials (not jawda_backend — it cannot run DDL)
9. Update database/supabase/migration_history.md after apply
10. Update ahmed.md Database section

## RLS principles
- RLS enabled on all 19 public tables
- jawda_backend has server_access policy (using true with check true) on all tables
- Customers have own_profile policy on profiles (using id=auth.uid())
- All other tables: no direct customer access — only through restricted functions
- Never: alter policy, disable RLS, create anonymous upload, service key in app

## Connection details (do not expose values)
- Application role: jawda_backend (nologin noinherit base, login enabled separately)
- Transport: TLS required, CA: supabase/prod-ca-2021.crt (review before April 2031)
- Pooler: Supabase transaction pooler, prepare:false, max:3, pipeline:1
- Never expose DATABASE_URL in logs, documentation or Git

## Hosted vs demo vs test
| Environment | Database | Write with |
|---|---|---|
| Demo port 3001 | PGlite in-memory + fixtures.sql | demo/fixtures.sql |
| Test port 3188 | PGlite + regression.sql | tests/regression.sql |
| Test port 3189 | PGlite + fixtures.sql | demo/fixtures.sql |
| Dev port 3002 | Real Supabase | Supabase SQL editor |
| Production | Real Supabase | Supabase SQL editor or migration |

NEVER: run demo/fixtures.sql or tests/regression.sql against the hosted database.
