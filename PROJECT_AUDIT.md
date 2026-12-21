# Tawabil Aljawda Alyadawiya · Technical and functional audit

**After the baseline audit** the owner supplied the logo, contact details and
19 product photographs, including one duplicate. The new catalog maps the
18 distinct images to Supabase drafts. Storage verification requires a
signed-in staff member. See [photo import](README.md#official-photos-and-business-settings).
The original score and findings below describe the earlier snapshot.

## Decision and scope

**Hold public launch.** Baseline at `e1815ad`, fetched and checked against both GitHub heads on 20 December 2026. Compared the original 19-section development brief, later bilingual Contact requirements and Git workflow against code, SQL, hosted state and observed browser behavior. The approved contact numbers and Instagram handle supersede earlier unknowns.

The baseline score is **57.4%**. Each of the 27 requested areas gets equal weight. F earns 1, I earns 0.75 for working paths with coverage gaps, P earns 0.5 for a functional subset with known gaps, M and B earn 0. Baseline calculation is (4 + 8 × 0.75 + 11 × 0.5) / 27. Only **4/27** passed the full defined checks at baseline. This is a feature coverage estimate. A single launch blocker still prevents release.

- **F** Fully implemented and tested within the stated scope and environment
- **I** Implemented but not fully tested
- **P** Partially implemented
- **M** Missing
- **B** Blocked by missing business information or credentials

## Current assessment after remediation

**78.7% weighted completion** using the same rubric as the baseline. Calculation is (15 + 7 × 0.75 + 2 × 0.5) / 27. **15 of 27 areas** passed their functional checks, 7 have verification gaps, 2 remain partial and 3 are blocked. No wholly missing area remains. The baseline and its original issues are preserved below for comparison.

The functional grades cover the implementation in the environments stated. For example, catalog behavior can pass using isolated fixtures while real merchandise is blocked. Neither this score nor passing CI is a go-live decision.

| # | Area | Grade | Current evidence and open work |
|---|---|---|---|
|1|Identity and About|B|Owner-supplied logo, history and team materials still required. Preserve the current text fallback until approved.|
|2|Photography|B|No real product or packaging assets in the repository or shop bucket. No assets inferred from social media.|
|3|Catalog and categories|F|Both category links and catalog drawer lead to filtered results. Detail, quick view, zoom, availability and related recipe items exercised with fixtures.|
|4|Variants, MAD and inventory|F|Verified price rejection, stock caps, stale-edit detection, weight switching, cancellation and cleanup. Migration 20261220225439 prevents deleting reserved SKUs while allowing edits that retain them. Live inventory remains empty.|
|5|Home and responsive design|I|Corrected sprite coordinates in RTL and stopped mirroring uploaded campaign artwork. Rechecked desktop and mobile layouts. Owner-provided imagery and physical devices pending.|
|6|French and Arabic RTL|I|Localized route states, dialog names, navigation and admin fields. Keyboard skip link, direction, language preference and both 404 pages checked. Native-language editorial review pending.|
|7|Search and filters|F|Tested paging, Arabic search, category, weight, price boundaries, combined promotion and stock, sort controls and filtered weight on detail. Product uses the selected gram value if available.|
|8|Cart and wishlist|F|Verified guest and account favorites, recent items, cart count, mobile removal, overstock adjustment, quantity limits, persistence, coupon rejection and discount totals.|
|9|Guest and signed-in COD|F|Reproduced then fixed missing city after refresh. Guest and saved-address orders reached confirmation. Server repriced and atomically adjusted inventory in isolation. No hosted purchases.|
|10|Tracking|F|Unknown and valid UUID lookups tested through the Arabic form. Signed-in history and staff status updates exercised.|
|11|WhatsApp|F|Approved fallback now applies across storefront, detail and checkout. Intercepted both language drafts in Chrome and verified number, customer, city, address, weight, quantity and total. External delivery outside scope.|
|12|Customer authentication|I|Auth settings endpoint returned 200 with email and signup available. Saved address, profile and wishlist passed under preview identity. No live confirmation email or second customer session tested.|
|13|Admin access|I|Redirect, preview login and logout and SQL denial tests passed. Hosted application role cannot grant admin or delete orders. No hosted staff user available.|
|14|Dashboard and analytics|F|Verified delivered revenue, order and customer counts, average basket, monthly value and best seller using a single isolated sale. Inspected low-stock and recent-order sections. Tested order search, filtering, CSV download and status transitions.|
|15|Catalog and inventory administration|I|Stock editing and import rollback passed. New records can no longer overwrite existing coupons, collections, zones, recipes, banners or gallery links. Verified duplicate coupon rejection and explicit edit. Live multi-image uploads and complete content CRUD coverage pending.|
|16|Contact and inbox|F|Hosted restricted-role write and read succeeded inside a rollback transaction. Confirmed no test message persisted. Browser and local SQL suite exercised form, inbox and throttles.|
|17|Customer reviews|F|Delivery-gated submission and staff publication remain green. Homepage now loads up to six verified reviews, most recent orders first.|
|18|Recipes|F|Verified listing, detail, instructions and related add-to-cart in both languages. Confirmed localized empty states against the hosted empty catalog. Official recipes still required.|
|19|Instagram|F|Manual integration tested with the approved profile URL and isolated preview media. Invalid host rejected. Added, displayed and removed the gallery entry locally. No Meta connection required for this mode.|
|20|Supabase PostgreSQL|F|TLS pooler read and rollback write verified. Hosted counts after testing were zero products, zones, orders, contact messages and subscribers.|
|21|Supabase Storage|I|Confirmed 8 MiB shop bucket, four image MIME types and staff-only insertion via authenticated profile. Await staff and customer sessions for upload and denial testing.|
|22|Migrations and RLS|F|Six migration versions matched after remediation. Replayed all locally. Hosted deferred guard enabled with no anonymous execute grant. RLS and grants reviewed separately.|
|23|Security|P|Restricted customer payloads to account and checkout, kept subscriber pages behind staff(), tested public-role denial, and checked dependencies. Two platform function warnings and real-session checks remain.|
|24|SEO and accessibility|I|Runtime robots, localized canonical and alternate URLs, OG locale, heading structure and private URL exclusion tested. Preview noindex passed. Public rich-result validation, assistive technology and real content checks remain.|
|25|Performance|P|Skipped editorial queries away from home, reduced account data and loaded only IDs for the sitemap. Public product lists and admin order history still scale with total dataset. No live field data.|
|26|Git and CI|F|Added read-only CI for pushes, PRs and manual runs with Node 22 and isolated Chromium. Checked GitHub job steps and synchronized both heads after each milestone.|
|27|Production readiness|B|Release still requires approved assets, operational data, hosted staff access, policies, domain, staging acceptance and explicit publication approval.|

### Additional acceptance checks

- The newsletter now handles errors and retries, ignores duplicate addresses case-insensitively and checks a honeypot. Staff can inspect 20 addresses per page. Guest responses do not include subscriber addresses. Tested both languages, rejection, retry, duplicate, staff list and SQL access controls. No mailing provider connected.
- Terms, live pricing, delivery fees and food information cannot be derived from the preview. No orders, reviews, subscribers or inventory were seeded on the hosted project. No publication, external messages or payment processing occurred.
- The original exact brand artwork and live catalog are missing. The manual social gallery is the specified fallback. Credential-dependent tests include real Supabase registration, email delivery, separate customer sessions and Storage writes. Online payment is outside the approved COD launch scope. A provider-specific payment adapter and webhook flow are absent.

### Final validation

| Check | Result |
|---|---|
| ESLint and TypeScript | Passed with no findings after excluding the external local Modernize runtime from project lint. |
| npm audit --omit=dev | Zero known production dependency vulnerabilities in the registry response at audit time. |
| npm run dbtest | 1/1 database suite passed with six migrations, permission denials and transactional inventory assertions. |
| npm run build | Passed. Both robots and sitemap are dynamic. Parent lockfile warning remains external to the repository. |
| npm test | 23/23 Playwright tests passed in Chrome. Final run used a 30 second per-test timeout. Test data stayed in PGlite. |
| Loopback smoke checks | 48/48 HTTP 200. Home, Contact, Recipes, Catalog, Account and About in both database modes at FR 375/1440 and AR 390/1280. Correct direction, heading present, no horizontal overflow, correct support target and noindex. Reviewed home and Contact screenshots again. |
| Hosted integration | Auth endpoint, restricted grants and contact rollback passed. No real customer account or public launch. |
| GitHub Actions | Application and test revision `caff336` passed on [main](https://github.com/Ahmadkl123/tawabil-aljawda-alyadawiya/actions/runs/50692591669) and [codex/spice-catalog](https://github.com/Ahmadkl123/tawabil-aljawda-alyadawiya/actions/runs/50692589024). Superseded intermediate workflows can be cancelled by branch concurrency. |

The checks use a single Playwright worker. The suite uses the preview account and controlled fixture data. The device checks used desktop Chrome with different viewport widths. Safari, Firefox, real mobile devices and authenticated Supabase Storage uploads still require independent acceptance.

## Findings before remediation

| # | Area | Grade | Observed evidence and limitations |
|---|---|---|---|
|1|Identity and About|B|Green and ivory theme, Playfair Display, DM Sans, Tajawal, bilingual text brand. No logo in settings or authorized original among project files. History, process and team slots use fallbacks.|
|2|Photography|B|Storage had zero shop objects. Local WebP artwork and demo contact sheets are illustrative. No verified packaging or product assets.|
|3|Catalog and categories|I|Demo cards, bilingual search, linked category tiles, product details and collection drawer worked. Hosted products and categories empty. Zoom and related products need checks.|
|4|Variants, MAD and inventory|P|Switched weights and quantities. Database rejected oversell and price changes and restored cancellations. Deleting a pending line's variant can silently prevent restocking. No approved live SKUs.|
|5|Home and responsive design|P|Hero, navigation, announcement, collections, CTAs, editorial blocks, FAQ, newsletter and conditional sections. Four viewport checks passed. Arabic sprite cropping showed wrong or blank tiles. French CSS mirrors custom artwork.|
|6|French and Arabic RTL|P|Language cookie, direction and mobile menu worked. Mixed fallback pages, dialog names and Arabic order total. Bilingual product names explicitly requested.|
|7|Search and filters|P|Arabic term in French catalog and mobile category passed. Weight, price, promotion, availability and sort predicates inspected. Filtered weight lost on product detail link.|
|8|Cart and wishlist|I|Drawer, dedicated cart, persisted rows, weight edit, coupon, city and guest favorite passed. Account sync, deletion, recent products need exercise.|
|9|Guest and signed-in COD|P|Both checkout paths reached UUID confirmations. Refresh with saved city reproduced “Ville requise” despite selected Rabat. COD only. Online payment intentionally disabled pending provider.|
|10|Tracking|I|Confirmation and staff status changes worked. UUID lookup returns status only. Separate tracking form needs valid and invalid reference tests.|
|11|WhatsApp|P|Contact links pass. No floating, inquiry or ordering links with empty hosted settings. Arabic total includes French. No external messages sent.|
|12|Customer authentication|I|Supabase sign-up, verification prompt, login, cookie refresh and logout paths reviewed. Local tests use an isolated identity. No live users to exercise sessions or mail.|
|13|Admin access|I|Guest redirected, preview staff login and logout passed. Admin page checks profile and mutations call staff(). Hosted role assignment and consumer denial need real sessions.|
|14|Dashboard and analytics|I|Overview rendered. Revenue and AOV use delivered orders. Monthly meters, counts, low stock, seller ranking and recent orders need numeric verification. Customer notes available.|
|15|Catalog and inventory administration|P|Stock and settings edits passed. Import rollback and stale stock rejected. Unsafe deletion gap in #4. Media and content editors need wider tests.|
|16|Contact and inbox|F|Local FR/AR desktop and mobile layout, validation, success, interrupted retry, honeypot, email and source limits, deduplication, staff inbox and SQL permission checks passed. Hosted table empty.|
|17|Customer reviews|F|Local signed-in delivery, review submission, pre-approval exclusion, moderation and publication verified. No production reviews or invented testimonials.|
|18|Recipes|P|Demo list rendered. Live /ar/recettes had empty main content. Recipe, steps, duration and linked-product actions need end-to-end tests and approved content.|
|19|Instagram|I|Official profile link checked. Manual image and post URL editor is the permitted fallback. No authorized posts in hosted database or Meta credentials.|
|20|Supabase PostgreSQL|F|Production build read the hosted store on loopback in four browser configurations. Server-only pool with CA verification, no demo fallback with DATABASE_URL. No hosted orders placed.|
|21|Supabase Storage|I|Public shop bucket and staff_upload insert policy observed. Server checks staff, allowed MIME and 8 MiB limit. No authenticated media transfer tested.|
|22|Migrations and RLS|F|All five migration names and versions matched. All 19 public tables have RLS, 21 public-schema policies. Clean replay and permission tests passed in PGlite.|
|23|Security|P|Zod, parameterized SQL, scoped identities, restricted backend grants, server repricing, deduplication and frame denial present. See risks below.|
|24|SEO and accessibility|P|Localized titles and alternates, OG, conditional product/recipe JSON-LD, sitemap, robots, keyboard focus and form labels. Missing canonical and product h1, build-time robots disagrees with runtime demo. No screen-reader signoff.|
|25|Performance|P|Lazy images and WebP, request memoization. Every route receives the full store. Admin loads all orders and customers. No production traffic or field measurements.|
|26|Git and CI|M|Both heads equal and worktree clean. No tracked Actions workflow at baseline.|
|27|Production readiness|B|Build succeeds. No sellable inventory, delivery zones, administrator, approved launch domain or release authorization.|

## Baseline reproduction and tests

- Ran npm scripts on Node 20.20.2 with Next.js 16.5.3. Lint exited 0 with four unused-variable warnings in the local Modernize runtime. Type generation and strict TypeScript passed. Production webpack build passed with an unrelated parent lockfile warning.
- Database suite passed 1/1. It replays migrations in an in-memory PostgreSQL engine with simulated auth and storage schemas. It tests backend and client grants, import rollback, order totals, discount codes, stock, free shipping, idempotency, cancellation and contact throttles.
- Playwright passed 14/14 on the production build with isolated fixtures. Inspected home captures at FR 1440 and 375, AR 1280 and 390, plus full Contact captures at 1440 and 390 in both languages. No horizontal overflow. The Contact form preserved its 58 px inputs, 24 px gaps, RTL alignment and mobile stacking.
- Separate browser runs on loopback checked the hosted empty store and fixture preview. All eight home responses were 200. Observed load events of 216–888 ms with hosted reads and 113–1827 ms with fixtures. Transfer ranged from 356–711 KiB and 1618–2033 KiB respectively. Single runs include cache and startup effects. No inference about mobile networks or Core Web Vitals.
- Reproduced the checkout bug by choosing Buy now, selecting Rabat, reloading, completing required fields and confirming in the isolated preview. No customer or order data written to Supabase.

## Security and operational risks

1. **Fixed.** Pending orders require the original SKU for cancellation. A deferred database guard rejects its removal while allowing normal same-weight edits.
2. Supabase security advisor reported two EXECUTE warnings for the pre-existing public.rls_auto_enable event trigger function (anonymous and authenticated). It returns event_trigger, is owned by postgres and is bound to one event trigger. I left the database-wide hook unchanged. Review grants with the database owner. No evidence of exposure of shop rows. Performance advisor reported nine unused indexes on empty tables. Retain them pending traffic.
3. The backend role can access rows across customers. Each handler must enforce owner or staff scope. Keep its password and session material server-side. Validate real customer, staff and anonymous boundaries before opening access. Use only public marketing assets in the public bucket.
4. Contact source throttling depends on the trusted Vercel header. Configure equivalent edge controls elsewhere. Review abuse controls for guest orders and newsletter submissions, retention, monitoring, restore procedures and email verification before launch.

## Missing business inputs and launch checklist

- [ ] Obtain the exact original logo, cooperative story, mission, process and team imagery with usage rights.
- [ ] Confirm categories, FR/AR names and descriptions, package photos, weights, stock, MAD prices, promotions, ingredients, allergens, origin, preparation, dishes, storage and shelf life. Import only owner-approved records.
- [ ] Approve delivery cities, fees, free-delivery policy, COD operations, return terms, privacy and newsletter consent. Confirm public email, approved recipes and manual Instagram posts. Keep online payments disabled.
- [ ] Provision the first owner-controlled staff account, verify signup and mail delivery, test staff-only image uploads and access denial as a customer. Check order through delivery, rollback and inbox with authorized staging identities.
- [ ] Set production SITE_URL, auth redirects, server-only connection settings, rate secret and backups. Check DNS, TLS, logs, restore drill, mobile field performance, keyboard and screen reader flows with real content.
- [ ] Confirm required CI checks pass on the release commit and obtain explicit owner approval before deployment. Keep local previews private.

## Priorities

**P0 before accepting orders** Resolve launch inputs, staff access and staging checks. Checkout rehydration and stock integrity regressions are now covered.

**P1 before release** Review event-trigger grants with the database owner, test real identities, review consent and rate limits, complete mobile accessibility and editorial checks. WhatsApp, RTL media, variant selection, recipes, tracking and CI have been addressed.

**P2 with approved content** Measure query plans and page weight under representative load. Paginate large staff datasets on the server and verify CDN image sizing with real packaging. Review analytics against reconciled sales and test restoration.
