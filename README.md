# Tawabil Aljawda Alyadawiya

French and Arabic storefront for **Produits Jawda Yadaouia** · منتوجات الجودة اليدوية للتوابل والكسكس.

Next.js App Router, strict TypeScript, Tailwind, Framer Motion, Lucide, Zustand,
React Hook Form, Zod and Supabase PostgreSQL, Auth and Storage.

## Local preview

Use Node 22 LTS and npm. From the project root run

```sh
npm ci
npm run dev -- --hostname 127.0.0.1
```

Open [French](http://127.0.0.1:3000/fr) or [Arabic](http://127.0.0.1:3000/ar).
Without a database URL, development uses PostgreSQL in memory through PGlite.
Demo orders and edits disappear when the process restarts. The browser retains
the cart, guest favorites, locale and recent products. Try coupon `DEMO10`.
No real payments, messages or orders are sent.

For the local admin preview, copy `.env.example` to `.env.local` and set
`DEMO_ADMIN_PASSWORD` to a private value of at least 16 characters before
starting. Sign in at `/fr/compte` as `admin@example.test`, then open
`/fr/admin`. Demo sign-in is unavailable with a database URL or on Vercel.
Registration and media uploads require Supabase.

## Supabase configuration

Use a dedicated project. Inspect existing tables before running migrations.
Apply the SQL files in [supabase/migrations](supabase/migrations) once in
filename order, using the dashboard SQL editor or a linked Supabase CLI.
Do not execute the files under `demo/` on a hosted database.

| Server variable | Value |
| --- | --- |
| `DATABASE_URL` | Supabase [transaction pooler URI](https://supabase.com/docs/guides/database/connecting-to-postgres) for the server, with the database password URL-encoded. Use a role authorized for the store tables and functions. |
| `SUPABASE_URL` | Project HTTPS URL |
| `SUPABASE_PUBLISHABLE_KEY` | Project publishable key |
| `SITE_URL` | Store origin without a trailing slash for sitemap and metadata |

Keep secrets in untracked `.env.local` or the platform's encrypted environment.
No service-role API key is required. Use the same project for all three
Supabase variables. Never prefix database credentials with `NEXT_PUBLIC_`.

Enable password sign-in and configure Auth site and redirect URLs for the
intended origin. Register, verify the account email, then sign in. Copy the
intended administrator's UUID from Authentication → Users. In the SQL editor,
replace the placeholder with that verified UUID and run

```sql
insert into public.profiles (id, is_admin)
values ('<verified-user-uuid>'::uuid, true)
on conflict (id) do update set is_admin = true;
```

Refresh the account page to open administration. The server checks the
authenticated user and the database role on each admin action. The public
`shop` bucket accepts staff uploads. Only publish approved photos.

See the [content and launch checklist](docs/launch.md) and
[import template](docs/import-example.json) before accepting real orders.
Configure cities and fees before testing checkout. Amounts in PostgreSQL and
imports are MAD centimes. Order references expose only the current status.

## Verification

```sh
npm run lint
npm run typecheck
npm run dbtest
npm run build
npm test
```

Playwright starts a local production build on port 3188 with an isolated test
database. Tests use Chrome locally. For CI, install Playwright Chromium with
`npx playwright install --with-deps chromium` and set `CI=true`.
The database suite runs the migrations with local stand-ins for Supabase Auth
and Storage. Verify both services separately in staging.

## Vercel deployment

Publish only with owner approval. Select this repository, the reviewed branch,
the root directory and the [Next.js preset](https://vercel.com/docs/frameworks/full-stack/nextjs).
Use the Node.js runtime, npm lockfile, `npm run build` and the default output.
Set the four server variables above for the intended environment. Omit
`LOCAL_PREVIEW` and `DEMO_ADMIN_PASSWORD`. Use a separate database for
staging. Check authentication redirects, image uploads and the order lifecycle
against that environment before routing production traffic.

## Development workflow

Start from the latest `main` on [GitHub](https://github.com/Ahmadkl123/tawabil-aljawda-alyadawiya).
Use a feature branch and preserve work already in progress. Test each feature,
commit relevant changes using Conventional Commits and push the branch to
`origin`. Respect branch protections and never force push or commit credentials.
