# Tawabil Aljawda Alyadawiya · Technical and functional audit

## Decision and scope

**Hold public launch.** Baseline at `e1815ad`, fetched and checked against both GitHub heads on 20 December 2026. Compared the original 19-section development brief, later bilingual Contact requirements and Git workflow against code, SQL, hosted state and observed browser behavior. The approved contact numbers and Instagram handle supersede earlier unknowns.

The baseline score is **57.4%**. Each of the 27 requested areas gets equal weight. F earns 1, I earns 0.75 for working paths with coverage gaps, P earns 0.5 for a functional subset with known gaps, M and B earn 0. Baseline calculation is (4 + 8 × 0.75 + 11 × 0.5) / 27. Only **4/27** passed the full defined checks at baseline. This is a feature coverage estimate. A single launch blocker still prevents release.

- **F** Fully implemented and tested within the stated scope and environment
- **I** Implemented but not fully tested
- **P** Partially implemented
- **M** Missing
- **B** Blocked by missing business information or credentials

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

## Reproduction and tests

- Ran npm scripts on Node 20.20.2 with Next.js 16.5.3. Lint exited 0 with four unused-variable warnings in the local Modernize runtime. Type generation and strict TypeScript passed. Production webpack build passed with an unrelated parent lockfile warning.
- Database suite passed 1/1. It replays migrations in an in-memory PostgreSQL engine with simulated auth and storage schemas. It tests backend and client grants, import rollback, order totals, discount codes, stock, free shipping, idempotency, cancellation and contact throttles.
- Playwright passed 14/14 on the production build with isolated fixtures. Inspected home captures at FR 1440 and 375, AR 1280 and 390, plus full Contact captures at 1440 and 390 in both languages. No horizontal overflow. The Contact form preserved its 58 px inputs, 24 px gaps, RTL alignment and mobile stacking.
- Separate browser runs on loopback checked the hosted empty store and fixture preview. All eight home responses were 200. Observed load events of 216–888 ms with hosted reads and 113–1827 ms with fixtures. Transfer ranged from 356–711 KiB and 1618–2033 KiB respectively. Single runs include cache and startup effects. No inference about mobile networks or Core Web Vitals.
- Reproduced the checkout bug by choosing Buy now, selecting Rabat, reloading, completing required fields and confirming in the isolated preview. No customer or order data written to Supabase.

## Security and operational risks

1. Pending orders require the original SKU for cancellation. Preserve referenced variants until fulfillment or cancellation. A sale must remain atomic under concurrent changes.
2. Supabase security advisor reported two EXECUTE warnings for the pre-existing public.rls_auto_enable event trigger function (anonymous and authenticated). It returns event_trigger. Review platform ownership and grants separately. No evidence of exposure of shop rows. Performance advisor reported nine unused indexes on empty tables. Retain them pending traffic.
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

**P0** Fix checkout rehydration and stock integrity. Resolve launch inputs, staff access and staging checks before accepting orders.

**P1** Restore WhatsApp across the store, fix RTL media and localization, retain variant selection, handle empty states, verify tracking and add CI.

**P2** Improve metadata, keyboard navigation, media delivery, analytics coverage and data loading. Reassess with a realistic approved catalog and measured traffic.
