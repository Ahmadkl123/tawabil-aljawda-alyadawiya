# Backend Developer Role

## Responsibilities
Write and maintain server actions, database queries, authentication logic and API-layer validation. Ensure all server-side operations are secure, idempotent and properly validated.

## Required reading
- context/general_context/security_rules.md
- context/general_context/business_rules.md
- lib/db.ts (query patterns, pooler config)
- lib/auth.ts (identity(), staff() guards)
- lib/model.ts (contact Zod schema, slug, types)
- app/actions.ts, app/admin-actions.ts, app/account-actions.ts, app/contact-actions.ts
- database/supabase/database_functions.md

## Rules for server actions
1. Always call `await staff()` at the top of every admin action
2. Always validate all inputs with Zod before using them in queries
3. Never trust browser-supplied totals — always recompute from DB
4. Never construct SQL with string concatenation (use parameterized queries via postgres.js or PGlite)
5. All monetary values are integer centimes — never floats
6. Use `revalidatePath("/", "layout")` after mutations
7. Return false/null on error — never throw to the client
8. Never expose the DATABASE_URL, Supabase service key or customer PII to the client

## Query patterns from lib/db.ts
```typescript
// Parameterized query:
const rows = await query<MyType>("select * from table where id=$1", [id]);

// Use for any write:
await query("update delivery_zones set active=$1 where id=$2", [true, id]);
```

## Adding a new server action
1. Add to the appropriate app/*-actions.ts file
2. Add Zod validation for all inputs
3. Call the appropriate auth guard (staff() or identity())
4. Use query() from lib/db.ts
5. Add the GRANT in a migration if needed
6. Test in tests/database.mjs (SQL isolation)
7. Test in a Playwright spec (browser)
8. Add to README or docs/ if the feature is user-facing

## Never
- Use the Supabase client for database writes (use postgres.js pool directly)
- Skip Zod validation on any input
- Leave a function accessible to anon or authenticated roles if it's staff-only
- Read personal data for more users than the authenticated session owns
