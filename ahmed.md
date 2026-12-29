# Tawabil Aljawda Alyadawiya • project memory

Read [AGENTS.md](AGENTS.md) and this entire file before making changes. This is the shared handoff for **Produits Jawda Yadaouia** (منتوجات الجودة اليدوية للتوابل والكسكس). Continue the existing Moroccan cooperative storefront and its administration tools. The goal is a working, bilingual shopping experience from product discovery to cash on delivery and fulfillment.

## Where to resume

| Item | Verified state on 2026-12-23 |
|---|---|
| Repository | [Ahmadkl123/tawabil-aljawda-alyadawiya](https://github.com/Ahmadkl123/tawabil-aljawda-alyadawiya.git) on `origin` |
| Checkout | `codex/spice-catalog`. Local and remote feature and `main` heads matched `2971557` before the delivery management milestone. |
| Last verified application | `f9e9349` added the delivery cities, delays, tracking and returned-order features with 8/8 database and 55/55 browser tests. `638198d` records the hosted verification of that schema, privileges and real restricted connection. |
| Local demo | [French](http://127.0.0.1:3001/fr/produits) and [Arabic](http://127.0.0.1:3001/ar/produits). Start the launcher first. All 20 offers are test data. |
| Hosted Supabase | Ten applied migrations: the owner ran the delivery/tracking file in the SQL editor on 2026-12-23 and restricted-role checks verified the columns, `returned` constraint, tracking format check, all four function bodies, backend-only grants and zero zones/orders. `supabase_migrations.schema_migrations` is unreadable by the application role, so reconcile a missing `20261223120000` history row with the owner instead of re-running the file. Verified 20 drafts, 18 bundled photos, no Storage links or official objects, no staff profile and no delivery zones. Last inventory check found no active offers, variants, recipes or Instagram entries. Recheck before launch. |
| Release | **BLOCKED.** Real sales are unavailable. No public deployment authorized. Do not deploy from a Git push or treat a passing demo as launch approval. |
| Next task | With the owner, grant `profiles.is_admin` to the verified hosted account (exactly one non-staff profile currently exists), then sign in as staff and run the official photo importer for the 18 bundled originals. If the migration history table lacks the new version, insert that single row with the owner. OzonExpress merchant API access remains unused by owner instruction. |

### Persistent context system

Detailed documentation is organized in the `context/` and `database/` directories added in `docs: establish persistent project context and AI development roles`. Future sessions should use `files/preprompt.txt` as their startup checklist. See `files/organisation.txt` for a quick directory guide.

| Directory | Purpose |
|---|---|
| `context/general_context/` | Permanent project knowledge (stack, brand, security, business rules) |
| `context/history/` | Living state: current_state.md, pending_tasks.md, changelog, decisions, bugs, test results |
| `context/history/sessions/` | Per-session development reports |
| `context/roles/` | AI development role instructions for 10 specialist roles |
| `database/supabase/` | Schema, functions, policies, migration history, storage docs |
| `files/` | preprompt.txt, organisation.txt, templates, deployment checklist |
| `scripts/` | Health check scripts: check:env, check:db, check:health, check:context, verify |

### Uncommitted owner work (PRESERVE)

The `public/images/official/` directory has uncommitted changes that must be preserved:
- **18 original NN.webp files** (02.webp–20.webp): deleted from disk, still tracked in git as `D`. Owner decision required.
- **94 UUID-named .webp files**: untracked, appear to be owner-added photo copies. NOT related to the official importer (which uses SHA256 naming). Must NOT be committed without owner instruction.
- **1 watermarked image** (`watermarked_img_*.webp`): untracked, external source, do NOT use without rights clearance.
- To restore the original NN.webp files for the photo importer: `git checkout HEAD -- public/images/official/`

### Continuity and source priority

1. Inspect `git status -sb`, `git fetch origin`, `git branch -vv` and `git log --oneline --decorate -15`. Find the commit carrying this memory with `git log -1 --format="%h %s" -- ahmed.md`. Check subsequent diffs and reconcile others’ changes before editing.
2. The newest explicit owner decisions below refine the [original Master Prompt](#original-master-prompt). The historical prompts preserve intent. Check source, migrations, actual screens and tests for implementation. Correct any outdated entries here. Do not infer completion from a component, route, table or document.
3. Read the relevant installed `node_modules/next/dist/docs/` guide before coding. Keep the existing design and working features. Fix errors and exercise real interactions. For every meaningful milestone update this file immediately with decisions, files, evidence, limitations and next tasks. Include it in the same descriptive Conventional Commit. Record the last verified SHA and identify the current change by subject until its SHA exists.
4. Routine repository work and synchronization are authorized. Push each tested feature to its branch on `origin`, then fast-forward `main` when allowed. Use a PR if protected. Verify both with `git ls-remote --heads origin codex/spice-catalog main` and inspect Actions. Preserve concurrent work. Never force push, delete remote branches, expose secrets or publicly deploy without explicit approval.

This documentation milestone, `docs: establish persistent project memory and development instructions`, adds `ahmed.md` and extends `AGENTS.md`. It changes no application behavior or hosted data. Future sessions should recover context here without asking for the prompts again.

## Owner decisions and visual standards

- Preserve the exact round tagine logo from attachment 1, [jawda.webp](public/images/jawda.webp), including both scripts, colors and illustration. Replace temporary wordmarks wherever encountered. Official product assets and associations are below.
- Use [Twin Fragrance](https://twinfragrance.shop/) for navigation, collections, animations, responsive layout and shopping interaction inspiration only. Preserve the original Moroccan identity, premium split photography, restrained spacing, readable type, keyboard focus and mobile usability. See [design plan](docs/plan.md), [photography notes](docs/photography.md) and `app/style.css`.
- Forest green `#174C2D`, cream `#F7F7E8`, page `#FFFEF9`, clay `#AA512D`, gold `#D69A28`, ink `#241E1B`, borders `#DEDED1`. Bundled Playfair Display headings, DM Sans body and Tajawal for Arabic. French LTR and Arabic RTL throughout, including states and validation. Preserve the chosen language and basket across navigation. Keep each interface in one language, with the language switch and owner-specified BUY label.
- Use [WhatsApp +212 697 002 018](https://wa.me/212697002018), [telephone +212 666 503 562](tel:+212666503562), [Instagram @hanane_t_j_l](https://www.instagram.com/hanane_t_j_l/) and [Facebook](https://www.facebook.com/twabl.aljwdt.alydwyt/). Settings must remain admin-editable. Reuse validated values in footer, mobile menu, Contact and applicable support and order links.
- Contact reference 1 shows an ivory split hero with Moroccan spice photography, compact responsive spacing and **Contactez-nous** or **اتصل بنا**. Reference 2 guides the bold Contact heading and minimalist form directly below. Limit width to 1400 px. Pair name and email on desktop. Use full rows for phone and message and stack all fields on mobile. Keep 58 px inputs, at least 140 px textarea, 24 px gaps, rounded light ivory fields, thin borders and smooth accessible focus. Dark green submit aligns left in French and right in Arabic. Use Nom, E-mail, Numéro de téléphone, Commentaire, ENVOYER and الاسم الكامل، البريد الإلكتروني، رقم الهاتف، الرسالة، إرسال respectively. Place working contact links below.
- Product cards keep photo, bold localized name, format, price, then full-width **BUY** / **اشتر الآن** and **AJOUTER AU PANIER** / **أضف إلى السلة** in that order. Preserve green 56 px primary with white bag icon, 10 px corners and 50 px outlined ivory secondary. Reuse across listings, related products, home and search. Do not redesign the buttons or change names or images to fix behavior.
- A click must act or explain the specific problem in the selected language. Show loading, retry, error and success states. Require explicit confirmation before placing an order. Preserve the existing cart for direct purchases. Require server validation even when client checks pass.
- OzonExpress is the official delivery partner, but the owner explicitly deferred its API. Do not integrate carrier endpoints, create parcels or send orders automatically. Staff type tracking numbers by hand, deactivate or reactivate cities, set each city fee and bilingual estimated delivery time from the dashboard, and pick order statuses including Retournée. Keep hosted delivery zones empty until the owner supplies approved rates and delays; demo-only fees, thresholds and delay labels stay isolated and are never published.

## Catalog and asset register

The latest 20-offer demonstration supersedes the first cumin-only test. [Draft migration](supabase/migrations/20261221224557_bilingual_catalog.sql) supplies the owner’s bilingual catalog. [Fixtures](demo/fixtures.sql) supply the shorter demo labels and **all temporary commercial values**. The confirmation column is the database identity flag. Even a “No” requires approval of commercial terms and publication. Photo numbers refer to source attachments. A dash means no matching photograph.

| No. | Draft ID | Photo | Draft FR | Draft AR | Category | Confirm identity | Demo FR / AR | Demo size | Demo MAD | Demo stock |
|---:|---|---|---|---|---|---|---|---:|---:|---:|
| 1 | `photo-02` | 02 | Cumin moulu | الكمون المطحون | epices | Yes | Cumin moulu / الكمون | 100 g | 15 | 100 |
| 2 | `photo-03` | 03 | Poivre noir moulu | الإبزار المطحون | epices | Yes | Poivre noir / الإبزار | 100 g | 25 | 100 |
| 3 | `photo-04` | 04 | Paprika moulu | التحميرة | epices | Yes | Paprika / التحميرة | 100 g | 15 | 100 |
| 4 | `photo-05` | 05 | Gingembre moulu | سكينجبير | epices | Yes | Gingembre / سكينجبير | 100 g | 15 | 100 |
| 5 | `photo-06` | 06 | Curcuma moulu | الخرقوم | epices | Yes | Curcuma / الخرقوم | 100 g | 12 | 100 |
| 6 | `photo-07` | 07 | Cannelle moulue | القرفة المطحونة | epices | Yes | Cannelle / القرفة | 100 g | 20 | 100 |
| 7 | `photo-08` | 08 | Eau de rose distillée | ماء الورد المقطر | eaux-florales | No | Eau de rose / ماء الورد | 250 ml | 25 | 100 |
| 8 | `photo-09` | 09 | Vinaigre de cidre | خل التفاح | vinaigres | No | Vinaigre de cidre / خل التفاح | 250 ml | 30 | 100 |
| 9 | `photo-10` | 10 | Eau de fleur d'oranger distillée | ماء الزهر المقطر | eaux-florales | No | Eau de fleur d'oranger / ماء الزهر | 250 ml | 25 | 100 |
| 10 | `catalog-10` | — | Duo eau de rose et fleur d'oranger | ماء الورد وماء الزهر | eaux-florales | Yes | Duo eau de rose et fleur d'oranger / ماء الورد والزهر | 2 × 250 ml | 45 | 100 |
| 11 | `photo-11` | 11 | Noix de muscade | الكوزة | epices | No | Noix de muscade / الكوزة | 50 g | 25 | 100 |
| 12 | `photo-12` | 12 | Produits en tubes à identifier | منتوجات خاص تحديدها | a-identifier | Yes | Produits en tubes à identifier / منتوجات قيد التحديد | 1 unit | 20 | 100 |
| 13 | `photo-13` | 13 | Sel rose de l'Himalaya 500 g | ملح الهيمالايا الوردي | sels | No | Sel rose de l'Himalaya / ملح الهيمالايا | 500 g | 25 | 100 |
| 14 | `photo-14` | 14 | Graines de fenouil | النافع | graines | Yes | Graines de fenouil / النافع | 100 g | 12 | 100 |
| 15 | `photo-15` | 15 | Graines Boustani | البستاني | graines | Yes | Graines Boustani / البستاني | 100 g | 15 | 100 |
| 16 | `photo-16` | 16 | Lentilles | العدس | legumineuses | No | Lentilles / العدس | 500 g | 15 | 100 |
| 17 | `photo-17` | 17 + 18 | Anis vert | حبة حلاوة | graines | Yes | Anis vert / حبة حلاوة | 100 g | 15 | 100 |
| 18 | `catalog-18` | — | Fèves sèches décortiquées | الفول المقشر | legumineuses | No | Fèves décortiquées / الفول المقشر | 500 g | 18 | 100 |
| 19 | `photo-19` | 19 | Haricots blancs | اللوبيا البيضاء | legumineuses | No | Haricots blancs / اللوبيا البيضاء | 500 g | 20 | 100 |
| 20 | `photo-20` | 20 | Pois chiches | الحمص | legumineuses | No | Pois chiches / الحمص | 500 g | 18 | 100 |

### What is confirmed

- 20 supplied files consist of 1 logo and 19 product submissions. Sources 17 and 18 show the same photograph, retained as one `photo-17` record with both source numbers. This yields **18 distinct product images** in `public/images/official/NN.webp`. No duplicate SKU or manufactured image belongs to the second source. Catalog entries 10 and 18 have no photo. Preserve the mapping, URLs, original dimensions, names, packaging, backgrounds and order links. The existing versions of 11 and 12 exclude surrounding phone editor controls.
- The owner’s latest preservation rule overrides the initial optimization request. Never crop, resize, regenerate, retouch, recolor, stretch, rename or replace originals without explicit owner authorization. Fit the whole package in its frame with zoom. Keep illustrative campaign assets separate. Never identify an unlabeled spice by color. Check 1–6, 10, 12, 14, 15 and 17 with the owner. The duo requires approval and the tubes require identification. Both are explicitly for testing. The salt label shows 500 g. Confirm every sellable format with the owner.
- Keep draft IDs when promoting. No invented product, review, price, stock, weight, fee, discount, claim or policy. Never seed the hosted catalog with fixtures, test accounts or test orders. Let staff replace commercial data through the dashboard without source edits.

### Demo economics only

Each row starts active with one variant keyed by draft ID plus a hyphen and the numeric amount, for example `photo-02-100`. `product_variants.grams` holds the amount per piece. Bilingual `products.name` carries the unit (g, ml or unit) and pack count (default one). A duo quantity of one means two 250 ml bottles at one pack price. Store integer centimes, display MAD/DH, use the sale price when present.

| Destination keys | Demo fee in MAD |
|---|---:|
| casablanca | 25 |
| rabat, sale | 30 |
| fes, taza, meknes | 35 |
| tanger, marrakech, other | 40 |
| agadir, oujda | 45 |

`DEMO10` deducts 10%. Free shipping starts at 500 MAD **after** discounts. Cumin to Casablanca totals 40 MAD, two with the coupon total 52 MAD. One of each totals 410 + 25 = 435 MAD there. A 500 MAD basket with the coupon to Taza totals 450 + 35 = 485 MAD. Cash on delivery only. WhatsApp drafts must be clearly labeled as tests. Never send automatically. Demo zone rows now also carry an `active` flag and a demonstration-only bilingual delay label (`eta`); neither exists on the hosted project, whose zones remain empty by owner decision.

## Runtime and repository map

The last local verification used Windows PowerShell, Node 20.20.2 and npm 10.8.2. Use Node 22 LTS as in CI, `npm ci` and `npx playwright install chromium`. Respect `package-lock.json`. This is Next.js 16.5.3 App Router with webpack, React 19, strict TypeScript 5, Tailwind 4, local CSS, Fontsource, Framer Motion, Lucide, Zustand, React Hook Form, Zod, Supabase JS/SSR, postgres.js and PGlite. See [README](README.md) for setup.

| Command | Operation |
|---|---|
| `npm run dev` | Loopback demonstration with hot reload, even with hosted credentials present |
| `npm run build` | Compile production bundle with webpack. Run before the built demo or browser suite. |
| `npm run demo` | Built isolated demo. Restart to reset in-memory data. |
| `npm run dev:supabase` | Separate development server on 127.0.0.1:3002. Verify configuration first. With real credentials, writes affect the hosted project. |
| `npm start` | Next production server. Requires real configuration. Keep separate from the demo. |
| `npm run lint` | ESLint |
| `npm run typecheck` | Next type generation and TypeScript without emit |
| `npm run dbtest` | Node tests in `tests/database.mjs` |
| `npm test` | Playwright browser suites. `playwright.config.ts` uses separate regression and 20-offer servers on 3188 and 3189. |

### Server and browser responsibilities

- `demo/start.mjs` refuses hosted Vercel or CI launches, clears database and Supabase variables for its child and uses `demo/entry.mjs` for port 3000. GET and HEAD redirect to the fixed 127.0.0.1:3001 origin. Stale POSTs there on 3000 return 405. Reload old tabs, check the demo banner and 20 unfiltered cards. The browser cart can survive a database restart. Use a private window for clean tests.
- `lib/db.ts` is server-only. Without a database URL outside Vercel, development or explicit local preview initializes PGlite from `demo/bootstrap.sql`, sorted migrations and either `demo/fixtures.sql` or `tests/regression.sql`. Hosted queries use a restricted role and TLS. React cache shares store reads. Active products include sorted variants, images and delivered sales. Exclude already promoted drafts. Keep admin reads separate, limit personal data and avoid unused editorial queries.
- `app/[lang]/layout.tsx` sets language and direction. `app/[lang]/[[...path]]/page.tsx` performs dynamic server reads, metadata, structured data and route validation. `components/shop.tsx` owns the interactive shell, drawer and hydration. `lib/model.ts` supplies shared translations, types, price and WhatsApp helpers. Keep `loading.tsx`, `error.tsx` and `not-found.tsx` localized.
- Prefix public routes with `/fr` or `/ar`. Use `/produits` with `categorie` and `q`, `/produit/<id>` with `poids`, `/favoris`, `/panier`, `/commande`, `/confirmation/<ref>`, `/compte`, `/contact`, `/a-propos`, `/recettes` and `/recettes/<id>`. Staff enter `/admin`. Check `app/actions.ts`, `app/admin-actions.ts` and `app/contact-actions.ts` for server-side validation and access checks.
- `components/purchase-buttons.tsx` checks selected format and availability. Validate current product, active variant association, stock and price on the server. BUY goes to `/fr/commande` or `/ar/commande` with `achat=<variant>&quantite=<n>`. Display the selected product, picture if available, amount, quantity and price. Keep this separate from cart items. Add merges by variant up to stock and 99, updates the badge and subtotal, reports success and opens the drawer. Allow edits, removal, continued shopping, coupon, delivery, checkout and WhatsApp.
- `components/state.ts` persists variant quantities, likes, recent products, city and code. With `skipHydration`, `restoreBag` selects `jawda-demo-cart-1` or `jawda-cart-1` before rehydrating. Restore in the layout effect before enabling controls or writing recently viewed data. Validate persisted data. Fall back to session then memory and warn when persistence is limited.
- `components/checkout.tsx` collects full name, phone, delivery city, address and optional instructions. Server quotes and final submission recompute subtotal, discounts, zone fee and final total; only active zones are quoted and sold. The selected city also shows its staff-configured estimated delivery time. Reject stale offers or changed totals. On success show the order reference, status and any saved tracking number, clear only the purchased basket when appropriate and refresh staff orders. WhatsApp ordering via `?via=whatsapp` prepares an encoded, localized summary with items, formats, quantities and totals for customer review. It creates no order or stock reservation. Staff reconcile sales separately.
- `app/[lang]/admin/page.tsx`, `lib/admin.ts`, `components/dashboard.tsx`, `components/dashboard.css`, `components/editor.tsx` and `app/admin-actions.ts` handle protected tabs, editing and reporting. Visible overview and order tabs check for orders every three seconds. Manage names, price, promotion, unit, pack, stock, availability, publication, delivery zones, fees, estimated delays, activation and free threshold through the UI. The Livraison tab adds, edits, deletes, activates and deactivates cities; deactivated cities keep historical orders readable while disappearing from quotes and checkout. Each order row shows the Africa/Casablanca date and time (`lib/model.ts` `moment`), reference, customer phone and email, address with postal code, city, item lines with bilingual snapshots, subtotal, delivery fee, discount, total, cash-on-delivery payment, status and the saved tracking number. Staff change status through a locally controlled select plus quick **Confirmer la commande** and **Annuler la commande** buttons; final states are Livrée, Annulée and Retournée. A per-order input saves the manual OzonExpress tracking number through the restricted `set_tracking` function. CSV export now carries the Casablanca timestamp, itemized amounts, payment method, status and tracking column. Admin forms use DH, JSON imports use centimes. See [import example](docs/import-example.json). Require unique lowercase IDs, bilingual text and accurate product details including ingredients, allergens, origin, preparation, suggested dishes, storage and expiry.
- `components/account.tsx` keeps profile, addresses, favorites and password sections, and its Mes commandes section lists each order with the Africa/Casablanca date and time, total, status, cash-on-delivery payment method, delivery city and the staff-saved OzonExpress tracking number. Reference lookup returns the status together with that tracking number and stays available to guests.

## Database and security

Apply only pending files from [supabase/migrations](supabase/migrations), in filename order after reviewing the target. Preserve deployed migration history. Never run demo or regression SQL against hosted data. These ten files account for the checked versions.

| Migration | Tables, functions and invariant |
|---|---|
| `20261220150104_jawda_store.sql` | Auth users and `profiles`, `addresses`, `wishlists`, `customers`, `categories`, `products`, `product_variants`, `product_images`, `coupons`, `delivery_zones`, `settings`, `orders`, `order_items`, `reviews`, `recipes`, `instagram`, `banners`, `newsletter`. Base RLS, Storage, `checkout` and `update_status`. |
| `20261220150421_jawda_import.sql` | `write_products` applies product, image and variant changes transactionally with prior-stock checks. Respect the 100-product and 2 MB import bounds. |
| `20261220150504_jawda_catalog_indexes.sql` | Catalog and relationship indexes. |
| `20261220150749_jawda_backend.sql` | Restricted `jawda_backend` privileges and access policies. Provision login separately. |
| `20261220152729_contact_messages.sql` | Protected `contact_messages` and rate-limited `submit_contact`. |
| `20261220225439_keep_reserved_variant.sql` | Deferred `keep_reserved_variant` trigger protects variants needed by open orders. Turn availability off to stop selling. |
| `20261221213324_official_product_drafts.sql` | `product_drafts` records sources, bundled images, known details, upload links and access rules. |
| `20261221224557_bilingual_catalog.sql` | Stable numbers, names, categories, search, SEO, confirmation flags and two entries without images. |
| `20261222164903_customer_addresses.sql` | Adds postal code, instructions, a unique default per owner and backend-only `save_customer_details`. Applied to hosted Supabase. |
| `20261223120000_delivery_orders_tracking.sql` | Adds `delivery_zones.active` and bilingual `eta`, `orders.tracking` with a strict character check, the `returned` status, restocking `update_status`, restricted `set_tracking`, an active-zone gate in `checkout` and reserved-variant closure for returned orders. Applied to hosted Supabase by the owner through the SQL editor; restricted-role reads verified every effect. |

**Order integrity.** The database checkout groups basket lines, checks bounds (1–50 lines, 1–99 per variant), serializes retries with a ticket and advisory lock, locks products and variants in stable order, checks active status, stock, current sale price, coupon and active delivery rules, and compares the expected total. Stock decrement, phone-based customer upsert, COD order with UUID reference and line snapshots commit together or roll back. Keep the ticket stable on retry. Status progresses from pending through confirmed, preparing and sent to delivered; cancellation and the new returned state each restore reserved stock exactly once, and delivered, cancelled and returned are final. `orders.tracking` stays an empty string until staff save a manual carrier reference through `set_tracking`; the column check limits it to simple identifier characters. Keep tracking limited to the intended information.

**Access boundary.** `proxy.ts` refreshes Supabase SSR sessions. `lib/auth.ts` verifies users and checks `profiles.is_admin`. Enforce staff authorization on every privileged server action and owner scope on account queries. The server role has cross-customer access, so browser visibility alone cannot enforce privacy. Preserve RLS, authenticated own-profile access, restricted functions (`checkout`, `update_status`, `set_tracking`, `write_products`, `save_customer_details`), staff-only inbox and media writes, and the column-level backend grants that still deny order amounts and tracking writes outside the functions. No anonymous upload windows, policy changes, RLS bypass or service key in the browser. Keep all secrets and private customer data out of Git, logs, reports and this file.

| Environment names | Configuration |
|---|---|
| `DATABASE_URL` | Dedicated application login through the Supabase transaction pooler. Keep its secret only in ignored `.env.local` locally. No change to owner credentials. Use URL encoding, verified hostname and `supabase/prod-ca-2021.crt`. Review CA before April 2031. Pool uses `prepare: false`, max 3, pipeline 1 and JSONB serialization without double encoding. |
| `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` | Same authorized project as PostgreSQL. HTTPS project URL alone cannot authenticate database access. Follow `.env.example`. Never expose the database URI in public variables. |
| `CONTACT_RATE_SECRET`, `SITE_URL` | Configure a separate server-only key for source throttling and the canonical site origin without trailing slash. Review Auth redirects and indexing before launch. |
| `DEMO_ADMIN_PASSWORD` | Generated locally in ignored `.env.demo.local`. Use README demo login at `/fr/compte`, then `/fr/admin`. Never reuse in hosted Auth. |
| `NODE_ENV`, `LOCAL_PREVIEW`, `REGRESSION_FIXTURES`, `CI`, `VERCEL`, `VERCEL_ENV`, `NEXT_TELEMETRY_DISABLED` | Runtime, isolation, indexing and CI flags. Never enable test fixtures or local preview on a hosted server. |

### Secure first admin and Storage handoff

1. Check the intended project, approved owner and Auth email redirects. With the hosted configuration present run `npm run dev:supabase` and visit [the account page](http://127.0.0.1:3002/fr/compte). Register the intended account if needed, confirm email and sign in. Use only the owner’s verified identity.
2. The trusted project owner verifies the account UUID in Supabase Authentication → Users and follows the [README admin setup](README.md#supabase-configuration) to grant `profiles.is_admin` to that verified user. Refresh the account and open Administration. Do not infer admin from an email or grant it to a demo account.
3. Use **Produits → Importer et vérifier les photos officielles** with an authenticated staff session. An authorized secure server script is acceptable only with existing permissions. Leave current Storage policies unchanged. The public-read `shop` bucket permits staff inserts for JPEG, PNG, WebP and AVIF up to 8 MiB, subject to host request limits.
4. `components/official-upload.tsx`, `app/admin-actions.ts` and `lib/official-upload.mjs` use `official/photo-NN-<sha256>.webp` keys. Keep overwrite off. Check existing objects on conflict and verify downloaded bytes before linking `product_drafts.storage_url` and matching `product_images` for promoted IDs. Verify all 18 associations, both duplicate sources and two empty entries. Check retry, unauthorized denial and image display. Report actual counts. Stop on a mismatch and preserve originals.

## Development ledger

The [original audit](PROJECT_AUDIT.md) (`001d8f2`, `355df41`) started at `e1815ad`. Its scores and outstanding items are historical. On a fresh audit fetch GitHub, compare all 27 areas below against the full requirements, report a new evidence-based completion percentage with denominator, completed, incomplete and missing work, bugs, security, business gaps, tests, launch checks and prioritized fixes in that file. Continue independent technical work without guessing missing information.

**COMPLETED AND TESTED** applies only to the specific verified scope named in a row. **IMPLEMENTED BUT NOT FULLY TESTED** flags outstanding integration or coverage. **IN PROGRESS** indicates partial delivery. **PENDING** indicates remaining work. **BLOCKED** identifies an external dependency. Browser test names below resolve to `tests/<name>.spec.ts`. Database evidence comes from `tests/database.mjs`. Paths for UI files are relative to `components/` unless qualified.

| Area | Status | Implementation, evidence and remaining limits | Git |
|---|---|---|---|
| 1. Identity | COMPLETED AND TESTED | Official logo, bilingual business defaults and editable channels in `ui.tsx`, `business-links.tsx` and `lib/business.ts`. Navigation, contact and home coverage. Check owner edits before launch. | `aa50107` |
| 2. Local photographs | COMPLETED AND TESTED | `photo-gallery.tsx`, `products.tsx` and draft mapping show linked assets without sale assumptions. Photos and demo suites verify both languages, associations and missing-photo cases. Remote import is separate. | `9a46059`, `7ad03b0` |
| 3. Products and categories | COMPLETED AND TESTED | Bilingual catalog numbers, unique IDs, categories, active listings and draft completion. Catalog, photos, demo and database tests. Pending owner decisions remain draft-only. | `7ad03b0`, `021dfd9` |
| 4. Variant pricing and inventory | COMPLETED AND TESTED | Demo formats, pack totals, sale prices, quantity caps, stock changes and exact cancellation restock in `editor.tsx`, `products.tsx` and SQL. Workflow, demo and database tests. | `b5fbdcc`, `9b4ed92`, `6d54bb3` |
| 5. Home and responsive navigation | COMPLETED AND TESTED | `home.tsx`, `shop.tsx` and `ui.tsx` render announcement, hero, categories, featured, delivered best sellers, new, sale, editorial and recent sections according to data. Store and navigation suites cover browser layouts. Campaign content still needs approval. | `0e8141c`, `4c5cdcd` |
| 6. Localization | COMPLETED AND TESTED | Locale layout, translated controls, RTL imagery, language changes, purchase and contact flows passed navigation, contact, purchase and demo suites. Review future owner copy in both languages. | `17c1aad`, `5288504` |
| 7. Search and filters | COMPLETED AND TESTED | `products.tsx` handles search, category, combined variant filters, sorting, pagination, selected size, detail zoom and recent items. Catalog and store tests. | `b5fbdcc` |
| 8. Cart and wishlist | COMPLETED AND TESTED | `state.ts`, `shop.tsx`, `purchase-buttons.tsx` and `account.tsx` handle drawer, hydration, guest likes and account favorites. Cart, storage, store, purchase and fulfillment passed. Memory-only fallback cannot survive refresh. | `caff336`, `dd766b2`, `4ca7b38` |
| 9. Checkout and COD | COMPLETED AND TESTED | Direct and basket checkout, guest and signed-in orders, fees, coupons, references and atomic inventory validated locally by workflow, purchase, fulfillment, demo and database tests. Hosted sales remain blocked. | `15782dd`, `def794f`, `ba31071`, `4ab6860` |
| 10. Tracking | COMPLETED AND TESTED | `app/actions.ts`, confirmation route, account history and dashboard expose status plus the staff-entered OzonExpress tracking number. Demo, fulfillment and database tests verify status changes, single cancellation or returned restock and final-state locks. | `0975238`, `3b9e881` and the delivery milestone below |
| 11. WhatsApp | IMPLEMENTED BUT NOT FULLY TESTED | `lib/model.ts`, `checkout.tsx` and support links generate messages. WhatsApp and demo suites check number, totals and draft text. No message sent. Check physical app handoff. | `d809c13`, `4c5cdcd` |
| 12. Customer authentication | IMPLEMENTED BUT NOT FULLY TESTED | Profile and address persistence, checkout defaults, history, favorites, logout and owner isolation tested locally. Real password and email changes need an end-to-end check with a designated account. | `0e8141c`, `57daedc` and profile milestone |
| 13. Staff authentication | IMPLEMENTED BUT NOT FULLY TESTED | Staff gates and role checks in server page and actions. Admin and contact suites cover local protection. The hosted project now holds exactly one non-staff profile; the owner still has to set `profiles.is_admin` for the verified account before staff flows are exercised there. | `757b566`, `e8f1923` and the hosted verification below |
| 14. Dashboard | COMPLETED AND TESTED | `dashboard.tsx` handles overview, sales, incoming orders with Casablanca timestamps, itemized amounts, payment method, manual tracking entry, quick confirm/cancel actions and the returned status, plus customers, notes and CSV with the new columns. Admin, fulfillment, workflow and demo suites verify local orders, status, tracking, export and metrics. Check scale separately. | `757b566`, `3b9e881`, `6d54bb3` and the delivery milestone below |
| 14b. Delivery zones administration | COMPLETED AND TESTED | `app/admin-actions.ts`, `components/editor.tsx` and the Livraison tab add, edit, delete, activate and deactivate cities with bilingual names, DH fees and bilingual estimated delays. `lib/db.ts`, `quote` and the `checkout` function ignore inactive zones; checkout shows the configured delay and keeps the searchable selector and 500 MAD threshold. Fulfillment and database suites cover the lifecycle end to end. Hosted zones remain empty pending approved rates. | the delivery milestone below |
| 15. Catalog administration | IMPLEMENTED BUT NOT FULLY TESTED | `editor.tsx`, `app/admin-actions.ts` and `write_products` cover edits, import, duplicate rejection and inventory. Admin, content, photos, workflow and database tests. Verify full hosted media and import flow. | `757b566`, `f40e5f2`, `021dfd9` |
| 16. Contact and inbox | COMPLETED AND TESTED | `contact.tsx`, `contact.css`, `lib/contact.ts`, `app/contact-actions.ts`, `contact-inbox.tsx`. Zod, honeypot, no-JS field protection, retry, paginated staff access, 60-second duplicate check, 3 submissions per email and 10 per keyed Vercel source per 15 minutes. Contact suite passed locally. Check hosted proxy keying separately. | `59d3c50`, `44f771e`, `e1815ad` |
| 17. Reviews | COMPLETED AND TESTED | Delivered purchase eligibility and moderation gate public reviews. `app/actions.ts`, admin actions and `lib/db.ts`. Fulfillment suite passed. Never add fictional testimonials. | `315b009`, `3b9e881` |
| 18. Recipes | IN PROGRESS | `home.tsx` and editor support translated recipes, ingredients, steps and related products. Local fixture exercises display. Hosted collection empty. Confirm editorial material and end-to-end publishing. | `0e8141c`, `5288504` |
| 19. Instagram and Facebook | IN PROGRESS | Official links and staff-curated Instagram gallery in `business-links.tsx`, `home.tsx` and editor. Content suite checks selected links. No hosted posts or verified automatic feed. Obtain authorized media. | `aa50107`, `f40e5f2` |
| 20. Supabase PostgreSQL | IMPLEMENTED BUT NOT FULLY TESTED | `lib/db.ts` handles TLS, JSON and pooler constraints. The restricted login read and matched all 20 hosted draft mappings. Local SQL tests passed. Test realistic concurrent writes in isolation. | `15782dd`, `32d9444` |
| 21. Supabase Storage | BLOCKED | Staff importer verifies source numbers, draft links and promoted product galleries. Isolated policy and importer tests passed. Hosted read-only checks still show zero `official/` objects and zero linked drafts; the single hosted profile is not staff yet. Follow the secure handoff above. | `45cd021` and the milestones below |
| 22. Migrations and RLS | IMPLEMENTED BUT NOT FULLY TESTED | All ten local files are applied hosted: nine earlier plus the owner-run delivery/tracking change whose columns, constraint, functions and role grants were re-verified through the restricted login. The application role cannot read the migration history table. Recheck the hosted role matrix and event trigger grants without changing policies. | `88a8989`, `e8f1923`, `9b4ed92` and the hosted verification below |
| 23. Security | IN PROGRESS | Session checks, Zod, SQL controls, restricted backend and contact throttling tested in parts. Review guest checkout and registration abuse controls, backups and monitoring before launch. | `e8f1923`, `32d9444`, `e1815ad` |
| 24. SEO and accessibility | IMPLEMENTED BUT NOT FULLY TESTED | `lib/seo.ts`, `app/robots.ts`, `app/sitemap.ts` and locale route implement metadata, localized canonicals, structured data and private/preview indexing controls. Metadata and navigation passed. Check production origin, assistive technology, focus and contrast. | `3c12b72`, `5288504` |
| 25. Performance | IN PROGRESS | Scoped account history, cached reads, indexes and conditional editorial fetches. Functional regression passed. Measure real mobile performance and evaluate server pagination for large catalogs and order lists. | `57daedc`, `88a8989`, `7a3d26d` |
| 26. GitHub and CI | COMPLETED AND TESTED | `.github/workflows/verify.yml` runs on main, codex branches, PRs and manual dispatch with read-only contents. Both baseline heads passed. Verify anew after every push. | `2d5e6e0`, `88e8f67`, `39aafd6` |
| 27. Production launch | BLOCKED | Build verified. Missing commercial data, admin setup, external verification and explicit owner release approval. See [launch checklist](docs/launch.md). | `eaad8f1`, `355df41` |
| Newsletter | COMPLETED AND TESTED | `app/actions.ts` records signup. Staff paginated subscriber list, retry and deduplication passed newsletter suite. No outbound mail automation. | `c126cd0` |
| Public deployment | PENDING | Keep deployment disabled pending explicit owner approval. GitHub synchronization is authorized separately. | `eaad8f1` |

## Verification and open work

### Hosted delivery/tracking verification and connection • 2026-12-23

**COMPLETED AND TESTED** against the real cooperative project; no hosted rows were created, changed or deleted and the migration SQL was never executed a second time. Documentation-only change references this milestone.

- The owner applied `supabase/migrations/20261223120000_delivery_orders_tracking.sql` manually in the Supabase SQL editor. A throwaway read-only script (deleted afterwards) connected as the restricted `jawda_backend` login over TLS with the pinned Supabase CA and confirmed: `delivery_zones.active` defaults true with a jsonb `eta` default `{}`; `orders.status` defaults pending and `orders.tracking` defaults empty; the `orders_status_check` constraint lists the seven states ending in `returned`; `orders_tracking_check` enforces `^[A-Za-z0-9._/-]{1,64}$`; and the deployed bodies of `update_status`, `set_tracking`, `checkout` and `keep_reserved_variant` match the local migration, including the active-zone predicate in `checkout`, returned-state restock and reserved-variant closure.
- Privilege probes passed: the backend role may execute `checkout`, `update_status` and `set_tracking` and update only the `orders.tracking` column, while amount-column updates stay denied and `anon`/`authenticated` cannot execute `set_tracking`. Hosted counts remained `delivery_zones` 0, `orders` 0, drafts 20 with 18 photos and 0 storage links, products and gallery rows 0, and the public `shop` bucket still lists 0 `official/` objects. Exactly one hosted profile exists and is not staff; keep identities and emails out of this file.
- Migration history cannot be reconciled by the application role: reading `supabase_migrations.schema_migrations` fails with `permission denied for schema supabase_migrations`. The owner should run, once, `insert into supabase_migrations.schema_migrations(version) values('20261223120000') on conflict do nothing;` in the SQL editor if that version is missing after the manual application. Do not re-run the migration file.
- The production server was started against the hosted configuration on an isolated loopback port and returned HTTP 200 for `/fr/produits`, `/ar/produits`, `/fr/compte` and `/ar/admin` (redirecting signed-out staff traffic to the account page), exercising the real restricted connection end to end. The process was stopped immediately after the smoke checks.

### Delivery cities, delays, tracking and returned orders • 2026-12-23

**COMPLETED AND TESTED** locally for the application; hosted database application is pending. Commit `f9e9349` updates `lib/model.ts`, `lib/db.ts`, `lib/admin.ts`, `app/actions.ts`, `app/admin-actions.ts`, `components/dashboard.tsx`, `components/editor.tsx`, `components/checkout.tsx`, `components/account.tsx`, `components/shop.tsx`, `demo/fixtures.sql`, `tests/regression.sql`, `tests/database.mjs`, `tests/fulfillment.spec.ts`, `README.md`, `supabase/migrations/20261223120000_delivery_orders_tracking.sql` and this file.

- OzonExpress stays the official partner without any API call, automatic parcel creation or credential storage by explicit owner instruction. Staff maintain cities, DH fees, bilingual estimated delays and activation in the Livraison tab; deactivated cities disappear from quotes and checkout while stored history remains readable. Orders gain a manual tracking input saved through the restricted `set_tracking` function, a Retournée status that restores stock exactly once, Africa/Casablanca timestamps, itemized subtotal/fee/discount/total lines and the cash-on-delivery payment label. Customers see the timestamp, status, payment method and tracking number in Mes commandes, reference lookup and the confirmation page. Checkout keeps the searchable selector, zone fee quotes, the 500 MAD free threshold after discounts and now prints the configured estimated delay.
- `supabase/migrations/20261223120000_delivery_orders_tracking.sql` adds `delivery_zones.active` and `eta`, `orders.tracking` with `^[A-Za-z0-9._/-]{1,64}$`, the `returned` status, restock-on-return in `update_status`, an active-zone predicate inside the replaced `checkout`, closure of reserved variants for returned orders, `grant update(tracking)` for `jawda_backend` and revoked public execute on `set_tracking`. Local demo and regression fixtures carry demo-only delay labels; hosted zones stay empty by owner decision, so no unapproved rate or delay is published.
- Checks passed locally after the fixes: ESLint, Next type generation with strict TypeScript, the webpack production build, `npm run dbtest` **8/8** including a new SQL test for inactive-zone denial, tracking validation/clearing, returned single restock and final locks, and the Playwright suites **55/55** on both isolated servers. Two new browser scenarios cover manual tracking with the returned flow and account visibility, and the zone lifecycle with fee, delay, activation, checkout selection and deletion; the existing fulfillment scenario now ends on Livrée and filters through the Statut control. During development three regressions were fixed: the stale uncontrolled status select after refreshes (now a locally controlled per-order row), disabling Valider as soon as a final status was merely selected (locks now follow the stored status), and an obsolete exact-name selector that targeted the disabled order select instead of the Statut filter.
- Nothing hosted changed: no migration run, no zone seeded, no order created and no credential exposed. The tracked environment names are unchanged; the change adds no environment variable. Stale local preview processes that blocked `.next` cleanup were stopped before rebuilding.

### Customer profile and saved addresses • 2026-12-22

**Owner decision.** Keep real Supabase delivery zones empty until further instructions. Never copy demo rates to the hosted shop. The [Supabase account](http://127.0.0.1:3002/fr/compte) explains when delivery is unavailable and still allows contact updates. Use the [isolated demo](http://127.0.0.1:3001/fr/compte) for delivery tests.

- The old dropdown reflected zero hosted zones and never selected a saved address. During development, a query expected new columns before migration and the open page returned “Service indisponible”. Restored the old read, applied and verified the migration, then switched to the new query. Apply compatible schema additions before activating dependent reads in future.
- `components/account.tsx`, `components/profile.tsx` and `components/city-picker.tsx` separate profile, orders, addresses, favorites, password and logout in French and Arabic. Search configured zones by French name, Arabic name or ID. The profile edits the default address. Customers can add, edit, delete and choose a default. Five-digit postal code and delivery instructions are optional.
- `app/account-actions.ts` replaces the previous profile mutations in `app/actions.ts`. Bind ownership to the verified session. Validate with Zod, check zones and lock the profile for transactional changes. Email and password changes use Supabase Auth with current password verification. `lib/auth.ts`, `lib/model.ts` and `lib/db.ts` scope personal reads and include the demo email. `components/checkout.tsx` fills contact details and default delivery information, respecting an explicit basket city. `components/dashboard.tsx` includes postal codes in order details and CSV.
- `supabase/migrations/20261222164903_customer_addresses.sql` preserves existing addresses, RLS and Storage policies. Hosted column and function privilege checks passed. `.gitignore` excludes Supabase CLI cache. No real address or credential was changed in testing.
- `tests/database.mjs` checks two owners, denied direct access, rollback on an invalid zone, defaults and contact-only updates. `tests/profile.spec.ts` and `tests/fulfillment.spec.ts` exercise search, keyboard input, save, reload, editing, default switching, deletion, checkout, fulfillment and reviews. Verified the hosted signed-in page and no-zones notice. Credential changes, reauthentication failures, mismatched identity and pending confirmation were simulated. Live email delivery and password changes remain unverified. Review existing Supabase advisor warnings for leaked-password protection and definer functions before launch.

- Local checks for `feat(account): manage customer profiles and saved delivery addresses` passed lint, TypeScript, production build, 7/7 database and redirect tests and 51/51 browser tests. After expanding profile coverage, all four profile scenarios passed at 390 and 1440 px in both languages, bringing the suite to 53 cases. Lint and type checks passed again. The isolated demo listed 11 cities and “fes” matched Fès alone in both languages. Guest checkout retains the manually selected city across a direct purchase. Signed-in checkout keeps saved address details out of the guest basket.

### Official gallery verification • 2026-12-22

**IMPLEMENTED BUT NOT FULLY TESTED** on hosted Storage. The change titled `fix(storage): verify official photo associations before reporting success` updates `lib/official-upload.mjs`, `app/admin-actions.ts`, `components/official-upload.tsx`, `tests/database.mjs`, `README.md` and this file.

- The previous importer counted a correct draft URL even when the promoted product no longer referenced its photo. The regression reproduced that false success. Before upload, check the catalog number, source list and gallery. After checking downloaded bytes, link only the expected local image and verify the exact remote reference. An interrupted edit can restore a local URL. Retrying repairs that URL without re-uploading or modifying other gallery entries. Missing or duplicate references and conflicting content stop the batch and identify the affected file.
- Read-only hosted checks verified all 20 draft IDs, source arrays and paths with the restricted application role. The 18 distinct bundled photos still await authenticated import. Storage RLS is enabled with the staff insert policy. No anonymous insert policy was found. The account page and signed-out admin redirect were exercised in French and Arabic on port 3002. Confirm the intended account with the owner before granting privileges. Keep identities and credentials out of project memory.
- Local checks passed lint, TypeScript, production build and 6/6 database and redirect tests. PGlite exercised the existing staff policy with two isolated profiles and simulated Storage, including denial, byte mismatch, duplicate, stale and concurrent gallery edits. Isolated Chrome checks in French and Arabic used simulated action results to verify the stop message, accurate count and successful retry. No hosted policies, original images or commercial data changed.

- All 49 existing Playwright tests passed locally on the production build.

### Previous application baseline

At `4ca7b38` lint, Next type generation, TypeScript and the production webpack build passed. `npm run dbtest` passed **4/4** (three isolated SQL tests and one entry redirect test). `npm test` passed **49/49** Chromium tests. GitHub Actions succeeded for [main](https://github.com/Ahmadkl123/tawabil-aljawda-alyadawiya/actions/runs/51022096159) and [feature](https://github.com/Ahmadkl123/tawabil-aljawda-alyadawiya/actions/runs/51022087658). These results belong to the application baseline. Run the checks on each new revision.

- `tests/demo.spec.ts` exercised both buttons on all 20 offers in French and Arabic at 390 and 1440 px. Purchase coverage also includes 360, 820 and 1440 px. Local browser verification through the entry redirect produced 20 distinct test references, each variant fell from 100 to 99 and all 64 observed POSTs returned HTTP 200. After reset the demo had zero orders and 100 of each. Final smoke checks recorded 44 successful POSTs without browser errors. This involved no real orders or outgoing WhatsApp sends.
- The persistent-memory milestone passed 4/4 local database and redirect tests. Documentation checks confirmed the original and mandatory agent instructions, exact Master Prompt and two later catalog prompts, 20 SQL-derived entries, 18 local photos, 8 migration filenames, 13 relative file links, 43 Git references and all 9 npm scripts. The sensitive-value pattern check found no matches. Both files keep the same runtime baseline.

### Known issues and regression procedure

- The previous purchasing failure had two distinct causes. Local navigation could reach the inactive hosted catalog or split carts across origins. `8895984` unified the default local demo. Early cart writes before hydration could overwrite stored items or use the wrong key. `4ca7b38` fixed restoration order and feedback. The mobile support shortcut previously overlapped controls (`4c5cdcd`). The hosted catalog still correctly prevents sale with no active offers or zones.
- If symptoms recur, confirm URL, process, banner, publication status, product and variant IDs, current price, stock and zones before changing handlers. Reproduce with Playwright. Inspect console, failed network responses, React client boundaries, disabled reasons, Zustand key and hydration order, overlay hit targets, live server validation and localized checkout URL. Never bypass RLS, simulate a click with a database write or weaken production checks.
- Recheck all 20 cards, correct photo or explicit absence, name, price, size, drawer, counter, quantity controls, notifications, stock limits, removal, persistence after refresh and language switch, direct checkout keeping prior cart, coupons, delivery, COD confirmation, reference, tracking, inventory decrement, immediate staff visibility, fulfillment and single cancellation restock. Test errors as well as success. Keep physical devices, real Auth, Storage, hosted concurrency and production performance marked unverified until exercised.

### Priorities for the next session

1. **Owner access and media.** Grant `profiles.is_admin` to the single verified hosted account through the [README admin snippet](README.md#supabase-configuration), optionally inserting the missing migration-history version row in the same SQL editor batch. Then sign in as that staff account and run **Produits → Importer et vérifier les photos officielles** to upload and link the 18 originals without modifying them. Verify hosted Auth redirects, two-account isolation and ordinary-user denial, and review any `rls_auto_enable` event trigger grants with the owner. Keep existing Storage policies unchanged.
2. **Carrier decision.** OzonExpress merchant API access remains deferred by the owner. Ask before integrating endpoints, importing official city lists or tariffs, or storing carrier credentials in server environment variables; never send real orders automatically and never publish invented rates or delays.
3. **Business approval.** Obtain outstanding identities and photos, real formats, prices, sale terms, quantities, categories, availability, zones, fees, delays, threshold, discount codes and explicit publication decisions. Obtain business email, approved history, team and preparation information, campaign photos, recipes, social posts, consent, terms, shipping and privacy copy. Do not infer these from demos or screenshots.
4. **Release checks.** Verify real restricted-role connectivity, isolated concurrency and restore procedures, traffic limits, monitoring, mobile and keyboard/screen-reader access, performance and WhatsApp handoff. Recheck domain, canonical metadata, sitemap, indexing, backups and CI. Use [docs/launch.md](docs/launch.md). Record new evidence with each change. Wait for explicit approval to deploy.

## Original Master Prompt

The following historical owner text is preserved for recovery. Read it alongside the later instructions. Completed one-time requests remain historical. The approved demo values apply only in isolation. The latest contact details, asset preservation, access rules, testing and Git instructions above continue to apply.

<details>
<summary>Original specification, sections 1–19</summary>

```text
Act as a senior full-stack developer, professional UI/UX designer, and e-commerce specialist.

Build a complete, production-ready e-commerce website for a Moroccan cooperative specializing in traditional spices, handmade couscous, spice blends, and other authentic Moroccan food products.

# 1. Project information

Brand name: Produits Jawda Yadaouia

Arabic brand name: منتوجات الجودة اليدوية للتوابل والكسكس

Design reference:
https://twinfragrance.shop/

Official Instagram account:
https://www.instagram.com/hanane_t_j_l/

The attached image is the official cooperative logo. Use this exact supplied logo throughout the website. Preserve its original colors, Arabic lettering, French lettering, and illustration. Do not redesign or replace it.

Before starting development:

- Analyze the reference website's navigation, layout, collections, product presentation, shopping experience, animations, and mobile responsiveness.
- Use its premium e-commerce experience as inspiration while creating an original, visually distinctive interface for Jawda Yadaouia.
- Analyze the cooperative's Instagram posts and identify the real products, packaging, descriptions, available weights, and prices whenever accessible.
- Use the cooperative's own product photographs from supplied or authorized assets.
- If Instagram is inaccessible, create a product import workflow and request screenshots, photographs, or a product list.
- Do not invent real products, prices, customer reviews, certifications, or business information.

Do not create a perfume website. Adapt the entire experience to traditional Moroccan food products.

# 2. Visual design

Create a modern, elegant, premium Moroccan e-commerce experience that combines traditional craftsmanship with contemporary web design.

Use the following brand colors:

- Forest green: #174C2D
- Ivory cream: #F7F7E8
- Terracotta: #AA512D
- Saffron gold: #D69A28
- Dark brown: #241E1B

Design requirements:

- Clean and luxurious editorial layout.
- Large immersive banners.
- Warm and natural product photography.
- Elegant typography.
- Subtle Moroccan decorative details.
- Generous white space.
- Professional product cards.
- Smooth transitions.
- Subtle scroll animations.
- Consistent spacing throughout the website.
- Fully responsive mobile-first design.
- Avoid excessive gradients, excessive rounded cards, and generic AI-generated layouts.

Use Playfair Display for elegant French headings, DM Sans for body text, and Tajawal for Arabic text.

The result must look like a real, established Moroccan food brand.

# 3. Technology stack

Use:

- Next.js with App Router.
- TypeScript.
- Tailwind CSS.
- Framer Motion.
- Lucide React icons.
- Supabase PostgreSQL database.
- Supabase Authentication.
- Supabase Storage.
- Zustand for shopping cart state.
- React Hook Form and Zod.
- Vercel-compatible deployment.

Use the existing project architecture if one already exists.

# 4. Homepage

Build the following sections:

## Announcement bar

Create a small configurable announcement bar for delivery information, promotions, and new products.

## Navigation header

Include:

- Official cooperative logo.
- Accueil.
- Nos produits.
- Épices.
- Couscous.
- Mélanges d'épices.
- Packs et coffrets.
- À propos.
- Contact.
- Search icon.
- Customer account icon.
- Wishlist icon.
- Shopping cart icon with live product count.
- French/Arabic language selector.
- Responsive mobile menu.

Only display product categories that are confirmed by the cooperative.

## Hero section

Create a large, visually impressive campaign featuring authentic Moroccan spices, traditional tagines, handmade couscous, or actual cooperative products.

French headline:

"L'authenticité des saveurs marocaines"

French description:

"Découvrez nos épices et spécialités traditionnelles, inspirées du savoir-faire marocain."

Arabic headline:

"أصالة النكهة المغربية"

Primary CTA: Découvrir nos produits

Secondary CTA: Notre savoir-faire

Use natural colors, elegant typography, and realistic photography.

## Product categories

Create an editorial category collection with large photographic tiles.

Suggested categories, subject to confirmation from the actual catalog:

- Épices — التوابل
- Couscous — الكسكس
- Mélanges d'épices — خلطات التوابل
- Produits du terroir — المنتجات البلدية
- Packs et coffrets — العروض والمجموعات

Each category must link to its filtered catalog page.

## Best sellers

Create a beautiful responsive product grid.

Each product card must include:

- Actual product photograph.
- Product name.
- Available weight.
- Price in MAD.
- Promotional price when applicable.
- Availability.
- Add-to-cart button.
- Wishlist button.
- Quick-view functionality.

Show best sellers using real sales data or administrator-selected featured products.

## Additional homepage sections

- Featured products.
- New arrivals.
- Special offers.
- Traditional Moroccan product collections.
- Promotional editorial banners.
- Discover our cooperative.
- Our traditional craftsmanship.
- Recipe inspiration using cooperative products.
- Customer reviews when verified.
- Instagram gallery.
- Frequently asked questions.
- Newsletter subscription.
- Contact and footer.

# 5. Product catalog

Build a complete catalog with:

- Product search in French and Arabic.
- Category filters.
- Price range filters.
- Weight filters.
- Availability filters.
- Promotion filters.
- Sorting by price, popularity, and new arrivals.
- Responsive product grid.
- Mobile filter drawer.
- Pagination.
- Loading and empty states.

Support product weights such as 50g, 100g, 250g, 500g, and 1kg when actually available.

Each variant must have its own price and stock quantity.

# 6. Product details page

Create a dedicated product page containing:

- Large product image gallery.
- Image zoom.
- Product name in French and Arabic.
- Detailed product description.
- Price in MAD.
- Weight selection.
- Quantity selection.
- Stock availability.
- Add-to-cart button.
- Buy-now button.
- WhatsApp inquiry button.
- Related products.

Include food-specific information when verified:

- Ingredients.
- Allergen information.
- Net weight.
- Origin.
- Preparation and usage instructions.
- Recommended dishes.
- Storage instructions.
- Shelf life or expiry information.

Never invent nutritional information, organic certifications, or health benefits.

# 7. Recipe section

Create a recipe section showcasing traditional Moroccan cuisine.

Possible recipe categories:

- Tajine.
- Couscous.
- Rfissa.
- Harira.
- Traditional Moroccan dishes.

Every recipe page should have:

- Recipe photograph.
- Preparation time.
- Ingredients.
- Step-by-step instructions.
- Related cooperative products.
- Add relevant products to the shopping cart.

# 8. Shopping cart

Create a premium sliding cart drawer and a dedicated shopping cart page.

Implement:

- Add products.
- Remove products.
- Modify quantities.
- Modify product variants.
- Automatic subtotal calculation.
- Delivery fee calculation.
- Discount codes.
- Persistent cart.
- Configurable free-delivery threshold.
- Checkout button.

Ensure cart data remains available after refreshing the website.

# 9. Checkout adapted to Morocco

Allow guest checkout without requiring account registration.

Collect:

- Full name.
- Phone number.
- City.
- Delivery address.
- Optional email.
- Additional delivery instructions.

Display:

- Ordered products.
- Product weights.
- Quantities.
- Subtotal.
- Delivery fees.
- Discount.
- Total price in MAD.

Support cash on delivery as the initial payment method.

Prepare optional online payment integration but keep it disabled until a real provider is configured.

Generate a unique order reference and save the order securely in the database.

Display an order confirmation page.

# 10. WhatsApp integration

Add a floating WhatsApp contact button.

Create a WhatsApp order option that generates a formatted message containing:

- Customer name.
- Selected products.
- Product weights.
- Quantities.
- Total price.
- City and address, when provided.

Make the cooperative's WhatsApp number configurable from the admin dashboard.

Do not use a fabricated phone number.

# 11. About the cooperative

Create a dedicated page presenting the cooperative.

Include:

- Official logo.
- Cooperative history.
- Mission.
- Traditional know-how.
- Preparation process.
- Product photography.
- Cooperative team photographs when provided.
- Moroccan cultural heritage.
- Contact information.

Do not fabricate the cooperative's founding date, location, number of members, or certifications.

# 12. Instagram integration

Official account:
https://www.instagram.com/hanane_t_j_l/

Create an attractive Instagram section showcasing authorized product photographs and posts.

Include a CTA inviting visitors to follow the cooperative.

Use the official Meta API if credentials and permissions are available. Otherwise, allow administrators to manually select and upload authorized photographs or link posts.

Do not bypass Instagram authentication or access restrictions.

# 13. Admin dashboard

Build a secure, professional admin dashboard with a visually distinct administrative interface.

Include:

## Dashboard overview

- Total revenue.
- Total orders.
- Total customers.
- Average order value.
- Best-selling products.
- Monthly sales chart.
- Recent orders.
- Low-stock alerts.

## Product management

- Add, edit, and delete products.
- Upload multiple product photographs.
- French and Arabic product names.
- Product descriptions.
- Categories.
- Ingredients.
- Available weights.
- Prices.
- Promotional prices.
- Stock quantities.
- Product availability.

## Order management

Manage orders using the following statuses:

- En attente.
- Confirmée.
- En préparation.
- Expédiée.
- Livrée.
- Annulée.

Allow order search, filtering, and CSV export.

## Other administration features

- Customer management.
- Category management.
- Discount codes.
- Recipe management.
- Homepage banner management.
- Delivery fees by city.
- Instagram gallery management.
- WhatsApp number configuration.
- Cooperative contact information.
- Website settings.

Protect all administrative pages and operations with server-side role authorization.

# 14. Customer experience

Implement:

- Customer registration and login.
- Guest checkout.
- Customer profile.
- Wishlist.
- Order history.
- Order tracking.
- Saved addresses.
- Recently viewed products.

# 15. Languages

The website must be fully bilingual:

- French.
- Arabic.

Implement complete RTL support for Arabic.

Translate navigation, checkout, buttons, forms, validation messages, product information, and all interface elements.

Allow visitors to switch languages at any time and persist their preference.

All prices must use Moroccan dirhams (MAD/DH).

# 16. Database

Create database migrations and relationships for:

- Users.
- Profiles.
- Products.
- Product variants.
- Product images.
- Categories.
- Orders.
- Order items.
- Customers.
- Addresses.
- Wishlists.
- Reviews.
- Recipes.
- Coupons.
- Delivery zones.
- Instagram gallery.
- Homepage banners.
- Website settings.

Configure Row Level Security, indexes, relationships, and validation constraints.

Validate order prices and stock quantities on the server.

# 17. SEO and performance

Implement:

- SEO-friendly URLs.
- Dynamic metadata.
- Product structured data.
- Recipe structured data.
- Open Graph images.
- Sitemap.xml.
- Robots.txt.
- Optimized WebP or AVIF images.
- Lazy loading.
- Accessible forms and navigation.
- Fast mobile performance.

# 18. Security and development requirements

- Use clean reusable components.
- Use strict TypeScript.
- Keep sensitive credentials on the server.
- Provide a .env.example file.
- Validate user inputs.
- Implement secure authentication.
- Add proper loading, success, and error states.
- Avoid broken links and non-functional buttons.
- Never expose Supabase service-role credentials to the frontend.
- Do not fabricate business policies or commercial claims.
- Clearly distinguish sample data from verified cooperative products.
- Do not publish the website automatically without owner approval.

# 19. Final instructions

Do not stop after building a landing page or a visual mockup.

Build the complete e-commerce application, including the storefront, shopping cart, checkout, database, and functional administration dashboard.

First, inspect the existing project and create an implementation plan. Then implement the website directly, step by step.

Test the website on desktop and mobile screen sizes, run linting, TypeScript checks, and the production build, and fix all detected errors.

Provide a README.md containing setup instructions, environment variables, database configuration, admin setup, and Vercel deployment instructions.

The final product must be a beautiful, elegant, functional Moroccan e-commerce website that represents Produits Jawda Yadaouia and its authentic products.
```

</details>

## Subsequent catalog instructions

<details>
<summary>Bilingual names, image preservation and purchase buttons</summary>

```text
Update the existing Tawabil Aljawda Alyadawiya e-commerce website.

I want to replace temporary product names such as "Photo 01", "Photo 02", and "Photo 03" with real French and Arabic product names and add two functional purchase buttons to every available product card.

# 1. Product catalog

Use the following bilingual product catalog:

| No. | French name | Arabic name |
|---|---|---|
| 01 | Cumin moulu | الكمون المطحون |
| 02 | Poivre noir moulu | الإبزار المطحون |
| 03 | Paprika moulu | التحميرة |
| 04 | Gingembre moulu | سكينجبير |
| 05 | Curcuma moulu | الخرقوم |
| 06 | Cannelle moulue | القرفة المطحونة |
| 07 | Eau de rose distillée | ماء الورد المقطر |
| 08 | Vinaigre de cidre | خل التفاح |
| 09 | Eau de fleur d'oranger distillée | ماء الزهر المقطر |
| 10 | Duo eau de rose et fleur d'oranger | ماء الورد وماء الزهر |
| 11 | Noix de muscade | الكوزة |
| 12 | Produits en tubes à identifier | منتوجات خاص تحديدها |
| 13 | Sel rose de l'Himalaya 500 g | ملح الهيمالايا الوردي |
| 14 | Graines de fenouil | النافع |
| 15 | Graines Boustani | البستاني |
| 16 | Lentilles | العدس |
| 17 | Anis vert | حبة حلاوة |
| 18 | Fèves sèches décortiquées | الفول المقشر |
| 19 | Haricots blancs | اللوبيا البيضاء |
| 20 | Pois chiches | الحمص |

The numbering above represents the original attachment order. Inspect the actual photographs and existing database associations before assigning names.

Products 1–6, 12, 14, 15, and 17 require owner confirmation. Maintain their draft status until confirmed.

The combined floral water photograph should only become a purchasable bundle if confirmed by the owner.

# 2. Preserve original product photographs

This is a strict requirement.

- Keep all existing product photographs exactly as they currently appear.
- Do not generate new photographs.
- Do not replace existing photographs.
- Do not remove or change backgrounds.
- Do not crop, retouch, recolor, or stretch photographs.
- Do not change the original packaging.
- Preserve existing image dimensions, framing, zoom functionality, and Supabase Storage URLs.

Only modify the product information and the content displayed below the photographs.

# 3. Product card structure

Every product card must contain the following elements in this exact order:

1. Existing original product photograph.
2. Actual product name.
3. Product weight or volume, when available.
4. Product price in Moroccan dirhams.
5. BUY button.
6. AJOUTER AU PANIER button.

Remove temporary Photo XX titles.

Use bold and readable product names.

Display prices dynamically from Supabase without inventing prices.

Maintain consistent product card heights and button alignment.

# 4. First button — BUY

Create a large primary purchase button.

Design:

- Full width.
- Dark forest green background: #174C2D.
- White text.
- White shopping bag icon.
- Height: 56px.
- Border radius: 10px.
- Bold typography.
- Subtle hover animation.

French interface: BUY

Arabic interface: اشتر الآن

Functionality:

- Select the appropriate product variant.
- Validate availability and stock.
- Redirect the customer directly to checkout with the selected product.
- Preserve other existing shopping cart contents.
- Do not automatically confirm the order.

# 5. Second button — AJOUTER AU PANIER

Place this button directly below the BUY button.

Design:

- Full width.
- Ivory or white background.
- Dark forest green border.
- Dark forest green text.
- Height: 50px.
- Professional typography.
- Smooth hover animation.

French interface: AJOUTER AU PANIER

Arabic interface: أضف إلى السلة

Functionality:

- Add the selected product and variant to the shopping cart.
- Update the cart counter immediately.
- Display a success notification.
- Allow customers to continue shopping.
- Preserve the shopping cart after page refresh.

Both buttons must be fully functional, not decorative.

Disable purchasing when a product is out of stock, unpublished, or missing essential commercial information.

# 6. Database integration

Update the existing Supabase product records.

- French product names.
- Arabic product names.
- Search metadata.
- SEO metadata.
- Product categories.

Preserve:

- Existing product IDs.
- Original photographs.
- Image URLs.
- Product variants.
- Existing prices.
- Stock quantities.
- Existing order relationships.

Do not create duplicate products.

# 7. Apply changes everywhere

Update the reusable product card component across:

- Homepage.
- Product catalog.
- Category pages.
- Search results.
- Featured products.
- Best sellers.
- Promotional products.
- Related products.

Support French LTR and Arabic RTL.

Ensure the design works on mobile, tablet, and desktop.

# 8. Testing and GitHub

Test:

- Product names in French.
- Product names in Arabic.
- Original photograph preservation.
- Product variants.
- BUY button.
- Add-to-cart button.
- Checkout.
- Cart persistence.
- Mobile responsiveness.

Run ESLint, TypeScript checks, automated tests, and the production build.

Automatically commit and push the completed changes to:

https://github.com/Ahmadkl123/tawabil-aljawda-alyadawiya.git

Suggested commits:

feat: replace temporary product names with bilingual names

feat: implement buy now and add-to-cart buttons on product cards

Do not redesign the entire website.

Implement these changes now.
```

</details>

<details>
<summary>Twenty-offer demo and delivery instructions</summary>

```text
I want to test the complete Jawda Yadaouia e-commerce website with all 20 existing products, not just cumin.

Populate the isolated demonstration environment with temporary prices, weights, stock quantities, and delivery zones.

Make all 20 product cards purchasable in the demonstration environment so I can test the entire website.

# 1. Temporary product catalog

| Product | Weight or volume | Price MAD | Stock |
|---|---|---:|---:|
| Cumin moulu — الكمون | 100 g | 15 | 100 |
| Poivre noir — الإبزار | 100 g | 25 | 100 |
| Paprika — التحميرة | 100 g | 15 | 100 |
| Gingembre — سكينجبير | 100 g | 15 | 100 |
| Curcuma — الخرقوم | 100 g | 12 | 100 |
| Cannelle — القرفة | 100 g | 20 | 100 |
| Eau de rose — ماء الورد | 250 ml | 25 | 100 |
| Vinaigre de cidre — خل التفاح | 250 ml | 30 | 100 |
| Eau de fleur d'oranger — ماء الزهر | 250 ml | 25 | 100 |
| Duo eau de rose et fleur d'oranger — ماء الورد والزهر | 2 × 250 ml | 45 | 100 |
| Noix de muscade — الكوزة | 50 g | 25 | 100 |
| Unidentified tube products — منتوجات قيد التحديد | 1 unit | 20 | 100 |
| Sel rose de l'Himalaya — ملح الهيمالايا | 500 g | 25 | 100 |
| Graines de fenouil — النافع | 100 g | 12 | 100 |
| Graines Boustani — البستاني | 100 g | 15 | 100 |
| Lentilles — العدس | 500 g | 15 | 100 |
| Anis vert — حبة حلاوة | 100 g | 15 | 100 |
| Fèves décortiquées — الفول المقشر | 500 g | 18 | 100 |
| Haricots blancs — اللوبيا البيضاء | 500 g | 20 | 100 |
| Pois chiches — الحمص | 500 g | 18 | 100 |

Use these values as demonstration data only.

Convert MAD prices into integer centimes according to the existing database architecture.

For example, 15 MAD = 1500 centimes.

# 2. Preserve all product photographs

Keep the actual existing product photographs exactly as they currently appear.

Do not crop, regenerate, resize, retouch, recolor, replace, or modify any product image.

Preserve existing image URLs, framing, dimensions, packaging, and product associations.

Do not create duplicate product records.

# 3. Activate all 20 products in demo mode

- Create the necessary purchasable variants.
- Set temporary prices and stock.
- Enable all 20 product cards in the demonstration environment.
- Remove unnecessary draft-related button restrictions in demo mode only.
- Preserve production publication and validation requirements.
- Keep the unconfirmed tube products and floral water bundle clearly marked as test entries.

# 4. Make both buttons fully functional

Every demonstration product must have two working buttons:

BUY:

- Redirect directly to checkout.
- Include the selected product, weight, quantity, and price.
- Allow guest checkout.
- Preserve existing cart contents.

AJOUTER AU PANIER:

- Add the product to the persistent shopping cart.
- Update the cart counter immediately.
- Open the cart drawer.
- Allow quantity changes and product removal.
- Allow the customer to continue shopping.

Arabic translations:

- BUY: اشتر الآن
- AJOUTER AU PANIER: أضف إلى السلة

Preserve the current button design.

# 5. Temporary delivery zones

Configure the following demonstration delivery fees:

- Casablanca: 25 MAD
- Rabat: 30 MAD
- Salé: 30 MAD
- Fès: 35 MAD
- Taza: 35 MAD
- Meknès: 35 MAD
- Tanger: 40 MAD
- Marrakech: 40 MAD
- Agadir: 45 MAD
- Oujda: 45 MAD
- Other Moroccan cities: 40 MAD

Temporary free-delivery threshold: 500 MAD.

Payment method: Cash on delivery.

# 6. Complete checkout

Allow me to test:

- Buying a single product.
- Adding multiple different products to the cart.
- Increasing and decreasing quantities.
- Removing products.
- Selecting delivery cities.
- Calculating shipping fees.
- Calculating discounts.
- Calculating the final total.
- Confirming an order.
- Generating an order reference.
- Viewing the confirmation page.
- Tracking an order.
- Viewing the order in the admin dashboard.
- Updating order status.
- Updating inventory.
- Cancelling an order.
- Restoring inventory correctly.

# 7. Admin dashboard

Make all commercial information editable from the admin dashboard:

- Product names.
- Prices.
- Promotional prices.
- Weights.
- Volumes.
- Stock quantities.
- Product availability.
- Publication status.
- Delivery fees.
- Delivery zones.
- Free-delivery threshold.

I must be able to replace temporary commercial data with actual business information later without modifying the source code.

# 8. WhatsApp integration

Ensure WhatsApp ordering works with all demonstration products.

Official WhatsApp number: +212 697 002 018.

Prepare the order message with product names, weights, quantities, subtotal, delivery fees, and total.

Clearly identify demonstration orders as tests and do not send them automatically.

# 9. Security and environment separation

All temporary commercial values must remain isolated in the existing demonstration environment.

Do not publish unverified products in the real production catalog.

Do not mix demonstration orders with actual customer orders.

Do not disable RLS or weaken database security.

Preserve the existing Supabase configuration.

# 10. Testing and GitHub

Test all 20 product cards and both purchasing buttons.

Test French and Arabic interfaces on mobile and desktop.

Run:

- npm run lint
- npm run typecheck
- npm run dbtest
- npm test
- npm run build

Fix all detected issues.

Automatically commit and push the changes to the authorized GitHub repository.

Suggested commits:

feat: populate all 20 products with demonstration variants

feat: configure demonstration delivery zones and shipping fees

fix: enable complete buy now and cart workflows

test: validate full multi-product checkout workflow

Provide the working local demonstration URL after completing the implementation.

Implement everything now without waiting for real commercial prices.
```

</details>
