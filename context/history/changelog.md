# Changelog

## 2026-12-29 · New catalog

Replaced the retired numbered photos with 91 exact named copies, corrected catalog associations and added 70 demo offers with editable sample prices. All 90 cards loaded across five pages on French desktop and Arabic mobile. npm run verify passed (env, context, lint, TypeScript, 8/8 database tests, production build and read-only hosted check). Playwright passed 57/57. Extended admin price test passed separately (1/1). Confirmed 91 byte-identical WebPs and two duplicate pairs.

Format: `[commit-sha] type: description — test results`

## 2026-12-23
- `68a07de` docs: record hosted verification SHA — docs only
- `638198d` docs: verify hosted delivery schema, history and connection — docs only
- `b06eb48` docs: record delivery milestone SHA — docs only
- `f9e9349` feat(delivery): delivery cities with delays+activation, manual OzonExpress tracking, returned order status — 8/8 dbtest, 55/55 Playwright

## 2026-12-22
- `2971557` feat(account): customer profiles, saved delivery addresses, city picker — 53/53 Playwright, 7/7 dbtest
- `2d2bda7` fix(storage): verify official photo associations before reporting success — 49/49 Playwright, 6/6 dbtest

## Earlier (codex/spice-catalog)
- `128dc79` docs: establish persistent project memory and development instructions
- `4ca7b38` fix: restore correct cart before enabling purchase controls
- `8895984` fix: route local storefront visits to one isolated demo catalog
- `4ab6860` test: validate full multi-product checkout workflow
- `4c5cdcd` fix: keep mobile WhatsApp shortcut clear of purchase buttons
- `6d54bb3` fix: enable complete buy now and cart workflows
- `ba31071` feat: configure demo delivery zones and shipping fees
- `021dfd9` feat: populate all 20 products with demonstration variants
- `def794f` fix: make buy now and add-to-cart workflow fully functional
- `dd766b2` feat: implement buy now and add-to-cart buttons on product cards
- `7ad03b0` feat: replace temporary product names with bilingual names
- `45cd021` feat(storage): verify and link official photo imports
- `9a46059` feat(catalog): associate official package photos with product drafts
- `aa50107` feat(brand): use official logo and editable bilingual contact channels
- Earlier commits: home page, navigation, checkout, cart, admin dashboard, Supabase migrations
