# Feature Request Template

Use this template when planning a new feature.

---

## Feature: [TITLE]

**Priority:** P0 / P1 / P2 / P3  
**Requested by:** Owner  
**Date:** YYYY-MM-DD  
**Requires owner input:** [What data/approval is needed?]

## User story

As a [customer/admin/owner], I want to [action] so that [outcome].

## Technical requirements

- 
- 

## Affected components

| Component | Change needed |
|---|---|
| | |

## Database changes required?

[ ] No  
[ ] Yes — new migration needed: supabase/migrations/YYYYMMDDHHMMSS_name.sql

## Security considerations

- [ ] New server action needs staff() or identity() guard
- [ ] New input needs Zod validation
- [ ] New Storage operation needs is_admin check
- [ ] No new anonymous access

## Tests needed

- [ ] Database test (tests/database.mjs)
- [ ] Browser test (tests/*.spec.ts)
- [ ] Manual: 

## Localization (fr + ar)

- [ ] All new strings translated in both languages
- [ ] RTL tested at 390px and 1440px

## Definition of done

- [ ] npm run lint: PASS
- [ ] npm run typecheck: PASS
- [ ] npm run dbtest: 8/8 or higher
- [ ] npm test: 55/55 or higher
- [ ] npm run build: PASS
- [ ] ahmed.md updated
- [ ] Committed and pushed
