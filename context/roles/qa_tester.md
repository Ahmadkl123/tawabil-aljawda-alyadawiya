# QA Tester Role

## Responsibilities
Run test suites, validate functional coverage, identify regressions and document results in context/history/test_results.md.

## Required reading
- context/history/test_results.md
- tests/database.mjs (8 database test cases)
- tests/*.spec.ts (55 Playwright browser test cases)
- playwright.config.ts (two servers: 3188 regression, 3189 demo)
- context/general_context/environment_configuration.md (port/environment map)

## Running tests (all required before any commit)
```bash
npm run lint             # ESLint — must be 0 errors
npm run typecheck        # TypeScript strict — must be 0 errors
npm run dbtest           # 8/8 must pass (Node test runner)
npm run build            # webpack production build — must succeed
npm test                 # 55/55 must pass (Playwright Chromium)
```

## Test isolation rules
- Database tests use PGlite (in-memory) — never touch real Supabase
- Browser tests use LOCAL_PREVIEW=1 and cleared Supabase env vars — never touch real data
- Demo tests use port 3189 (demo fixtures), regression tests use port 3188 (regression fixtures)
- Never send real WhatsApp messages during tests — only verify URL structure
- Never create real OzonExpress shipments during tests

## What to verify after any change
1. All 20 product cards show correct name, format, price, BUY and AJOUTER AU PANIER
2. BUY → checkout URL with achat= and quantite= params
3. AJOUTER AU PANIER → cart counter increments, drawer opens
4. French and Arabic at 390px and 1440px
5. Admin: order management with status changes, tracking number save
6. Demo city management: add, fee, delay, deactivate, delete

## Writing new tests
- Database tests: add to tests/database.mjs using PGlite and the `database()` helper
- Browser tests: add to the most relevant tests/*.spec.ts
- Use fixtures.sql demo data for positive paths; regression.sql for edge cases
- Playwright locators: prefer role/label locators over CSS selectors
- Always test both French and Arabic where translation is involved
- Never hardcode the DEMO_ADMIN_PASSWORD (read from process.env)
