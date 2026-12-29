# Test Results

## 2026-12-29 · New catalog

npm run verify passed (env, context, lint, TypeScript, 8/8 database tests, production build and read-only hosted check). Playwright passed 57/57. Extended admin price test passed separately (1/1). Confirmed 91 byte-identical WebPs and two duplicate pairs. Mocked Storage covered 89 draft links. No hosted writes.

## Previous verified results (commit 68a07de, 2026-12-23)

### Database tests: 8/8 PASS
Run: `npm run dbtest`

| # | Test | Result |
|---|---|---|
| 1 | Local entry redirect and stale POST handling | PASS |
| 2 | Demo maps each original record once and preserves all 18 available images | PASS |
| 3 | All demo shipping rates, threshold after discount, and cancellation restock | PASS |
| 4 | Deactivated cities unbuyable, returned orders restock once, manual tracking validation | PASS |
| 5 | Shop upload policy admits staff only, respects profile isolation | PASS |
| 6 | Official photo import verifies associations and recovers stale local links | PASS |
| 7 | Profile transactions validate zones and isolate address ownership | PASS |
| 8 | Checkout and access boundaries (price rejection, coupon, stock, roles) | PASS |

### Browser tests: 55/55 PASS
Run: `npm test` (requires `npm run build` first; two Playwright servers on 3188/3189)

| Suite | Tests | Result |
|---|---|---|
| admin.spec.ts | 1 | PASS |
| cart.spec.ts | varies | PASS |
| catalog.spec.ts | varies | PASS |
| contact.spec.ts | 4 | PASS |
| content.spec.ts | varies | PASS |
| demo.spec.ts | ~8 | PASS |
| fulfillment.spec.ts | 3 | PASS |
| metadata.spec.ts | varies | PASS |
| navigation.spec.ts | varies | PASS |
| newsletter.spec.ts | 1 | PASS |
| photos.spec.ts | 4 | PASS |
| profile.spec.ts | 4 | PASS |
| purchase.spec.ts | varies | PASS |
| storage.spec.ts | varies | PASS |
| store.spec.ts | varies | PASS |
| whatsapp.spec.ts | varies | PASS |
| workflow.spec.ts | 5 | PASS |

### Build/lint/types
- `npm run lint`: PASS (ESLint 9, no errors)
- `npm run typecheck`: PASS (TypeScript strict, no errors)
- `npm run build`: PASS (webpack production build)

### Not tested against hosted environment
- Real customer registration and email confirmation
- Concurrent orders under load
- Real WhatsApp message send
- Physical mobile device rendering
- Production payment flow (N/A — COD only)
