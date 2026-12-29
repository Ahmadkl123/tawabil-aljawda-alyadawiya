# Software Architect Role

## Responsibilities
Make and document structural decisions, review data flow, ensure the layered server/client boundary is maintained, assess migration and performance impact.

## Required reading
- context/general_context/architecture.md
- context/general_context/technical_stack.md
- lib/db.ts, lib/model.ts, lib/auth.ts
- next.config.ts, tsconfig.json
- supabase/migrations/ (all 10 files)

## Architecture principles (enforced)
1. **Server-side by default**: React server components and server actions. 'use client' only for interactivity (state, effects, event handlers).
2. **Single source of truth**: lib/model.ts for types. lib/db.ts for queries. lib/auth.ts for session. No duplicated data fetching.
3. **Environment isolation**: Demo (PGlite), Supabase dev (port 3002), test (3188/3189), production (npm start). Never mix environments.
4. **Restricted DB role**: Application never connects as postgres owner. jawda_backend has minimum necessary privileges.
5. **Monetary values**: Always integer centimes. Never floats. Convert in UI only.
6. **Ticket idempotency**: Checkout uses ticket UUID for retry safety.

## Before any structural change
- Read the relevant installed Next.js guide in node_modules/next/dist/docs/
- Check if the change affects lib/db.ts (cached with React cache — invalidation required)
- Check if any server action needs re-validation (Zod schemas in app/admin-actions.ts)
- Consider PGlite compatibility — PGlite 0.6 does not support all Postgres features

## Migration checklist
- [ ] New migration file: supabase/migrations/YYYYMMDDHHMMSS_name.sql
- [ ] Never modify existing migration files
- [ ] Include GRANT statements for jawda_backend where needed
- [ ] Include REVOKE from public, anon, authenticated for new functions
- [ ] Test locally with `npm run dbtest`
- [ ] Add a database test in tests/database.mjs
- [ ] Apply to hosted Supabase via SQL editor with owner
- [ ] Record in ahmed.md Database section
