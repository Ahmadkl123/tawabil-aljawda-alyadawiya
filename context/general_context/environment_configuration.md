# Environment Configuration

## Environment variables

| Variable | Required for | Purpose |
|---|---|---|
| `DATABASE_URL` | Supabase production, hosted dev | Supabase transaction pooler URI. User: `jawda_backend.<project-ref>`. Must use TLS with `supabase/prod-ca-2021.crt`. Pool settings: `prepare: false`, `max: 3`, `pipeline: 1`. JSONB serialized as plain string to avoid double-encoding. Never expose in public variables or client code. |
| `SUPABASE_URL` | Hosted auth and Storage | Project HTTPS URL (`https://<ref>.supabase.co`). Used by Supabase JS client for Auth and Storage only. This is not a database connection — it cannot substitute for `DATABASE_URL`. |
| `SUPABASE_PUBLISHABLE_KEY` | Hosted auth and Storage | Anon / publishable key for the Supabase JS client. Never the service role key. Never in `NEXT_PUBLIC_` prefix. |
| `CONTACT_RATE_SECRET` | Contact rate limiting | Server-only key used to key per-source contact throttling. Minimum 16 characters. Optional — if absent, source-based rate limiting falls back to no-key mode. |
| `SITE_URL` | SEO, Auth redirects, sitemap | Canonical origin without trailing slash. Example: `https://yourdomain.com`. Required for production indexing and correct Auth email redirect URLs. |
| `DEMO_ADMIN_PASSWORD` | Demo only | Auto-generated in `.env.demo.local` on first demo launch. Used for the demo admin account at `/fr/compte`. Never reuse this value in hosted Supabase Auth. |
| `NODE_ENV` | Framework | Set automatically by Next.js (`development`, `production`, `test`). Do not override manually. |
| `LOCAL_PREVIEW` | Environment isolation | Set to `"1"` to force PGlite demo database in `next start`. Never set on a hosted server or Vercel deployment. |
| `REGRESSION_FIXTURES` | Test isolation | `"1"` causes the test server on port 3188 to load `tests/regression.sql`. `"0"` loads `demo/fixtures.sql` for the server on port 3189. Set automatically by `playwright.config.ts`. |
| `CI` | Demo launcher guard | Disables the demo launcher's check that prevents starting on a CI host. Set automatically by GitHub Actions. |
| `VERCEL` | Demo launcher guard | Prevents `demo/start.mjs` from running on Vercel. Set automatically by Vercel. |
| `VERCEL_ENV` | Indexing control | `"production"` enables search engine indexing in `lib/seo.ts`. Other values or absence disables it. Set automatically by Vercel. |
| `NEXT_TELEMETRY_DISABLED` | Privacy | Set to `"1"` in CI to suppress Next.js telemetry. |

---

## Environment files

### `.env.example` (committed)

Template showing all required variable names with placeholder values. Contains no secrets. Must stay up to date when new variables are added.

### `.env.local` (in `.gitignore`)

Real credentials for development against hosted Supabase. Contains:
- `DATABASE_URL` — Supabase transaction pooler URI with the restricted `jawda_backend` role
- `SUPABASE_URL` — hosted project URL
- `SUPABASE_PUBLISHABLE_KEY` — anon key
- `CONTACT_RATE_SECRET` — rate limit key
- `SITE_URL` — canonical origin

**Never commit this file.** Never copy its values into source code or logs.

### `.env.demo.local` (in `.gitignore`)

Contains only `DEMO_ADMIN_PASSWORD`. Generated on first demo launch. Never reuse this password in hosted Auth.

---

## Runtime environments

### Demo — port 3001

```
npm run dev    # hot reload
npm run demo   # built, restart resets data
```

- `demo/start.mjs` clears `DATABASE_URL` and all Supabase variables before spawning Next.js.
- Database: PGlite initialized from `demo/bootstrap.sql` + sorted migration files + `demo/fixtures.sql`.
- 20 demo products, 11 delivery zones (with `eta` labels), coupon `DEMO10`, free threshold 500 MAD.
- Demo banner shown on all pages.
- Safe for testing — no external connections, no real orders.
- WhatsApp drafts must be clearly labeled as tests. Never send automatically.

### Hosted dev — port 3002

```
npm run dev:supabase
```

- Requires `.env.local` with real credentials.
- **Writes affect the live hosted Supabase project.** Use only for verified development tasks.
- Do not create test products, test orders or test accounts in the hosted database.
- Zero delivery zones and zero live products currently — hosted checkout will correctly refuse orders until the owner adds zones.

### Test — ports 3188 and 3189

```
npm test
```

- `playwright.config.ts` starts two isolated Next.js processes automatically.
- Port 3188: `REGRESSION_FIXTURES=1` — loads `tests/regression.sql`.
- Port 3189: `REGRESSION_FIXTURES=0` — loads `demo/fixtures.sql`.
- Both use PGlite. No external connections. No real credentials needed.
- Tests must remain isolated from production data at all times.

### Production

```
npm start
```

- Requires `.env.local` with real Supabase credentials.
- `VERCEL_ENV=production` or `SITE_URL` present and `LOCAL_PREVIEW` absent for search indexing.
- Do not start in production without explicit owner approval and all launch checks complete.
- No deployment has been authorized at time of writing.

---

## CA certificate

`supabase/prod-ca-2021.crt` is the Supabase root CA used for TLS verification in `DATABASE_URL` connections. Bundled into the server build via `outputFileTracingIncludes`. Review before April 2031 for expiry.
