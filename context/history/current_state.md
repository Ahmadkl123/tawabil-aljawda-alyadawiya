# Current Project State

Updated 2026-12-29 on codex/spice-catalog. Both remote branches matched edfaffb before this change.

## Application status

- Run npm run dev for the isolated preview at 127.0.0.1:3001. Replaced the retired numbered photos with 91 exact named copies, corrected catalog associations and added 70 demo offers with editable sample prices. All 90 cards loaded across five pages on French desktop and Arabic mobile.
- Entries 21–90 use test unit prices of 10–49 MAD and 100 stock. Produits → Modifier changes are in memory until the demo restarts.
- Hosted read-only check found 20 drafts with 18 images and zero Storage links, zero active products, zero orders, zero zones and one administrator. The new migration is pending.
- The local raw batch and scripts/image-inventory.json remain untracked. Only the named copies are used. See [the register](../../PRODUCT_IMAGES_REPORT.md).

## Verification

npm run verify passed (env, context, lint, TypeScript, 8/8 database tests, production build and read-only hosted check). Playwright passed 57/57. Extended admin price test passed separately (1/1). Confirmed 91 byte-identical WebPs and two duplicate pairs.

## Next steps

Reconcile hosted migrations before importing 89 primary photos as staff. Review provisional identities, five spice assignments, whole cumin photo and commercial terms. Keep live delivery zones empty. No public deployment.
