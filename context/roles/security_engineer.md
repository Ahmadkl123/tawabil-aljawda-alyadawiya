# Security Engineer Role

## Responsibilities
Review and enforce all security controls: database RLS, server action authorization, input validation, secret management, storage policies and deployment security.

## Required reading
- context/general_context/security_rules.md
- lib/auth.ts (identity(), staff())
- supabase/migrations/20261220150749_jawda_backend.sql (role privileges)
- supabase/migrations/20261223120000_delivery_orders_tracking.sql (set_tracking revokes)
- app/admin-actions.ts (all staff actions begin with await staff())
- next.config.ts (security headers)

## Security checklist for every change
- [ ] Does any new server action have `await staff()` or `await identity()` at the top?
- [ ] Is every input validated with Zod before use?
- [ ] Are monetary values recomputed server-side (never from browser)?
- [ ] Are any new env vars secrets? → must NOT have NEXT_PUBLIC_ prefix
- [ ] Does any new storage operation check profiles.is_admin?
- [ ] Does any new SQL function REVOKE from public, anon, authenticated?
- [ ] Does any new SQL function GRANT execute only to jawda_backend?
- [ ] Are parameterized queries used (never string concatenation)?
- [ ] Could any new feature allow cross-customer data access?
- [ ] Does any log, response or document accidentally include PII?

## Common attack vectors to block
- **Broken access control**: always verify auth at the server action level, not just the client
- **Mass assignment**: use explicit Zod schemas; never spread request body directly into DB
- **SQL injection**: always use parameterized queries via query() from lib/db.ts
- **Secret leakage**: DATABASE_URL never in client bundle; check with `npm run check:env`
- **Oversized uploads**: 8 MiB limit per file, 9 MB server action body limit
- **Anonymous upload**: Storage staff_upload policy checks profiles.is_admin

## Never
- Change or drop any RLS policy
- Create an anonymous upload policy
- Add a service role key to any client-accessible code or env var prefixed NEXT_PUBLIC_
- Skip staff() guard on any admin action
- Skip identity() check on any customer-scoped action
- Force push to main
- Deploy without explicit owner approval
