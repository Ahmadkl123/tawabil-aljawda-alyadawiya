# Tawabil Aljawda Alyadawiya

French and Arabic storefront for **Produits Jawda Yadaouia** · منتوجات الجودة اليدوية للتوابل والكسكس.

Next.js App Router, strict TypeScript, Tailwind, Framer Motion, Lucide, Zustand,
React Hook Form, Zod and Supabase PostgreSQL, Auth and Storage.

## Local preview

### Isolated checkout demo

Run `npm run build` then `npm run demo` to start the loopback-only preview.
Both `npm run demo` and `npm run dev` reserve port 3000 and redirect local page
visits to 127.0.0.1:3001. This keeps one cart and database even with Supabase
credentials in the project. Reload tabs opened before the change. Look for
the demonstration banner and 20 cards on the unfiltered catalog.
The launcher sets the database
URL and Supabase settings to empty values for the child process. Restarting
resets the in-memory database. Use a private browser window for a fresh cart.

Open the [French catalog](http://127.0.0.1:3001/fr/produits) or
[Arabic catalog](http://127.0.0.1:3001/ar/produits). All 20 offers start with
100 units each. The floral-water duo and tubes are marked as tests.
The duo and peeled fava beans have no corresponding photo.
Delivery is free from 500 MAD after discounts. Select Casablanca to add
25 MAD delivery below that threshold. One 100 g cumin pack totals 40 MAD.
Two packs with `DEMO10` total 52 MAD. WhatsApp opens a labeled test draft.
Do not send test data. Browser storage for the demo cart is separate.

For staff testing, [sign in locally](http://127.0.0.1:3001/fr/compte)
as `admin@example.test` with the generated password in the ignored
`.env.demo.local` file. Open [Administration](http://127.0.0.1:3001/fr/admin).
Use **Produits → Modifier** for weight, price, stock and **Actif**, and
**Livraison → Ajouter / Modifier / Supprimer** for delivery cities: bilingual
name, fee, estimated delivery time and activation. A deactivated city stays
stored for past orders but disappears from checkout and quotes. **Commandes**
and **Vue générale** check for new orders every three seconds while visible.
Each order row shows the Casablanca date and time, contact, city, address,
items, subtotal, delivery fee, discount, total and payment method. Staff set
statuses manually, including **Retournée** which restores stock once, and type
the OzonExpress tracking number by hand; no carrier API is called. Customers
see the status and tracking number in their account and reference lookup.

The product editor saves the selling unit (g, ml or piece) and pack count
on the bilingual product label. Each variant size is the amount per piece,
stored in the existing integer `grams` field. A duo uses ml, pack count 2 and
size 250. Order lines retain a snapshot of the original format. Existing labels
without format data default to one pack measured in grams.
When real details are confirmed, enter them separately in the production
admin. Demo changes never update the production catalog.

### Development

Use Node 22 LTS and npm. From the project root run

```sh
npm ci
npm run dev
```

Open [French](http://127.0.0.1:3000/fr) or [Arabic](http://127.0.0.1:3000/ar).
Development uses PostgreSQL in memory through PGlite.
Demo orders and edits disappear when the process restarts. The browser retains
the cart, guest favorites, locale and recent products. Try coupon `DEMO10`.
No real payments, messages or orders are sent.

Use the same generated admin credentials as the demo above. For work that
specifically needs the configured Supabase project, stop the local demo and
use `npm run dev:supabase` on port 3002. Changes there affect the configured
database. Registration and media uploads require Supabase. The production
`npm start` command and publication checks are unchanged.

## Supabase configuration

Use a dedicated project. Inspect existing tables before running migrations.
Apply only pending files in [supabase/migrations](supabase/migrations) once in
filename order using a linked Supabase CLI. The cooperative project already
has the store, contact, reserved-variant, photo draft, bilingual catalog and
customer address migrations, plus the owner-applied delivery/tracking
migration adding `delivery_zones.active`, `delivery_zones.eta`,
`orders.tracking`, the `returned` status and the restricted `set_tracking`
function. The application role cannot read `supabase_migrations`, so if that
history table lacks `20261223120000` after the manual SQL editor run, insert
that single version row with `on conflict do nothing` instead of re-running the
file. The backend migration creates a restricted role named
`jawda_backend`. For a new installation, provision a unique password and enable
LOGIN for this role separately. Keep the password out of SQL files, shell
history, logs and source control. The connection uses the [Supabase root CA](https://supabase-downloads.s3-ap-southeast-1.amazonaws.com/prod/ssl/prod-ca-2021.crt)
and checks the pooler hostname. Review the CA before its April 2031 expiry.
Do not execute the files under `demo/` on a hosted database.

| Server variable | Value |
| --- | --- |
| `DATABASE_URL` | Supabase [transaction pooler URI](https://supabase.com/docs/guides/database/connecting-to-postgres) for the server, with username `jawda_backend.<project-ref>` and its URL-encoded password. |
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
imports are MAD centimes. Order references expose only the current status and,
once staff save it, the OzonExpress tracking number.

## Official photos and business settings

Image 1 is the logo. Product files 2–20 include an exact duplicate at
17 and 18. One row retains both source numbers. The 18 WebPs preserve the
packaging. Files 11 and 12 exclude the surrounding phone editor controls.
The catalog displays the approved photos separately from offers. Drafts
have no stock, price, checkout or product detail route.

1. Sign in to the database-backed storefront at `/fr/compte` with the
   verified administrator account above. Open **Administration → Produits**.
2. Choose **Importer et vérifier les photos officielles**. The server checks
   the staff session for each file and uses the existing Storage policy.
   It writes without overwriting, compares the downloaded bytes with the
     bundled WebP and verifies the draft link. For an existing product, it
     also checks that exactly one gallery entry points to the verified photo.
     A mismatch stops the batch and identifies the photo. Check its source
     numbers, catalog entry and gallery before retrying with the same button.
     A retry verifies existing uploads and repairs a stale local reference
     for the same product without replacing any other gallery images.
3. Confirm **18 / 18** before launch. Local photos remain available until
   each transfer succeeds. Only the approved photos belong in this public bucket.
4. Create approved collections, then use **Brouillons photo → Compléter**.
   Catalog numbers 1–9 correspond to photos 02–10 because the first attachment
   was the logo. The duo (10) and peeled fava beans (18) have no matching
   photo and appear only in the dashboard. All 20 entries have supplied names.
   Only the salt has a confirmed weight. Confirm the packaging and identity
   of 1–6, 10, 12, 14, 15 and 17 before completing those drafts. Bulk imports
   of these IDs also require `ownerConfirmed: true`. Replace both provisional
   tube labels and choose its actual collection. Supply all commercial data.
   A saved product replaces its photo entry. Activate it only when ready.
5. Edit the brand names, WhatsApp, telephone, social profiles and optional
   email under **Paramètres**. The built-in official logo is used when
   the custom logo field is empty.

## Contact and inbox

The French and Arabic Contact forms require an email and a message.
Name and phone are optional. The server validates all fields, checks a
honeypot and submits through the restricted database role. Only staff can
open **Messages** or **الرسائل** in the dashboard. Use the email and phone
links to reply. No customer message is forwarded automatically.

The database accepts up to three messages per email in 15 minutes.
On Vercel it also limits submissions to ten per network address in that
window. The network identifier is a keyed digest. Set a server-only
`CONTACT_RATE_SECRET` to keep it independent of database credential rotation.
Outside Vercel the form ignores forwarding headers and uses the email limit.

## Verification

See [PROJECT_AUDIT.md](PROJECT_AUDIT.md) for the audited baseline, fixes,
test scope and release blockers. GitHub Actions runs the checks below on
main, codex branches and pull requests without hosted database secrets.
The workflow does not deploy. The sitemap and indexing require an HTTPS
SITE_URL outside of demo mode and a production environment on Vercel.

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
`origin`. After each tested feature, also fast-forward `main` if branch rules
allow it. Verify both remote heads. Respect branch protections and never force
push or commit credentials. Publishing the site requires separate approval.
