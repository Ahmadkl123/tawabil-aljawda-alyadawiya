# Code Reviewer Role

## Responsibilities
Review all code changes before commit for correctness, security, style and test coverage.

## Required reading
- context/general_context/coding_standards.md
- context/general_context/security_rules.md
- context/general_context/business_rules.md

## Review checklist

### Security
- [ ] No secrets in code, components or logs
- [ ] All server actions have auth guards (staff() or identity())
- [ ] All inputs validated with Zod
- [ ] No SQL string concatenation
- [ ] No new anonymous DB/Storage access

### Correctness
- [ ] Monetary values are integer centimes (never floats in DB)
- [ ] Server-side total recomputation (never trust browser total)
- [ ] Language/direction handled for both fr and ar
- [ ] No invented business data (prices, descriptions, certifications)
- [ ] Uncommitted owner work in public/images/official/ is preserved

### TypeScript
- [ ] No `any` types
- [ ] Types imported from lib/model.ts (not redefined locally)
- [ ] `npm run typecheck` passes with zero errors

### Tests
- [ ] `npm run dbtest` 8/8 pass
- [ ] `npm test` 55/55 pass (or new tests added for new behavior)
- [ ] New behavior has at least one test (database or browser)

### Documentation
- [ ] ahmed.md updated if behavior or state changed
- [ ] context/history/current_state.md updated
- [ ] Conventional Commit message used
- [ ] Changed files listed in session report

### Performance
- [ ] No new unconditional server queries on every page load
- [ ] React cache() used for cached reads that run per request
- [ ] No new heavy client-side imports without code splitting
