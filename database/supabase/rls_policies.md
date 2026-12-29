# Row Level Security Policies

RLS is **enabled** on all 19 public tables (from migration 20261220150104_jawda_store.sql).

## jawda_backend — server_access (all tables)

Applied to every table in migration `20261220150749_jawda_backend.sql`:

```sql
CREATE POLICY server_access ON public.<table>
  FOR ALL TO jawda_backend
  USING (true)
  WITH CHECK (true);
```

The application role bypasses all row-level filters. This is intentional — the
restriction comes from column-level grants and function-level business logic,
not from row visibility. The role cannot run DDL, change policies or access
tables not in its grant list.

## authenticated — own_profile (profiles only)

```sql
CREATE POLICY own_profile ON public.profiles
  FOR SELECT TO authenticated
  USING (id = (SELECT auth.uid()));
```

Authenticated customers can read only their own profile row via Supabase Auth.
No insert, update or delete policies — mutations go through `save_customer_details()`.

## storage.objects — staff_upload

```sql
CREATE POLICY staff_upload ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'shop' AND
    EXISTS (
      SELECT FROM public.profiles
      WHERE id = (SELECT auth.uid()) AND is_admin
    )
  );
```

Only users with `profiles.is_admin = true` can upload to the `shop` bucket.

## Implicit denials (no policy = no access)

The base migration revokes all privileges from `anon` and `authenticated`:

```sql
REVOKE ALL ON public.<table> FROM anon, authenticated;
```

Then grants are added selectively via the backend migration. Because RLS is enabled
and no policy exists for `anon`/`authenticated` on most tables, those roles see
exactly zero rows and can perform zero mutations on the application tables
(except the `own_profile` SELECT for authenticated users).

## Security invariants

| Capability | anon | authenticated (customer) | jawda_backend |
|---|---|---|---|
| Read own profile | ✗ | ✓ (own row only) | ✓ |
| Read orders | ✗ | ✗ (via function only) | ✓ |
| Write orders | ✗ | ✗ (via checkout() only) | ✓ |
| Upload to Storage | ✗ | ✗ | ✓ (is_admin only) |
| Execute checkout() | ✗ | ✗ | ✓ |
| Execute set_tracking() | ✗ | ✗ | ✓ |
| Read newsletter | ✗ | ✗ | ✓ |
| Read contact_messages | ✗ | ✗ | ✓ |
| Read product_drafts | ✗ | ✗ | ✓ |

## Never change these without owner approval

- Never drop any existing RLS policy
- Never disable RLS on any table
- Never create a policy that grants anon INSERT/UPDATE/DELETE
- Never create a policy that exposes one customer's data to another
