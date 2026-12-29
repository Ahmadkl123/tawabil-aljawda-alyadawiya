# Supabase Authentication

## Overview

Authentication uses Supabase Auth (email + password). No social login.
SSR cookies are managed by `@supabase/ssr` via `proxy.ts` middleware.

## Application auth flow

```
1. Customer submits email + password
2. app/actions.ts login() → supabase.auth.signInWithPassword()
3. Supabase sets SSR session cookies
4. proxy.ts middleware refreshes session on every request
5. lib/auth.ts identity() → reads session → queries profiles
6. lib/auth.ts staff() → calls identity() → redirects if not admin
```

## lib/auth.ts functions

**identity() → Profile | null**
Returns the authenticated user's profile (id, name, phone, is_admin, email),
or null for unauthenticated requests. Queries profiles table.

**staff() → Profile**
Calls identity() and throws a Next.js redirect to `/{lang}/compte` if the user
is not authenticated or not an admin. Used at the top of every admin server action.

**supabase() → SupabaseClient**
Returns an SSR Supabase client for Auth and Storage operations.

## Demo authentication (isolated only)

In demo mode (no DATABASE_URL), login() checks:
- Email: `admin@example.test`
- Password: must match `DEMO_ADMIN_PASSWORD` environment variable
- Sets a preview httpOnly cookie (sameSite: strict, maxAge: 3600)

The demo admin password is generated once at demo startup and stored in `.env.demo.local`.
**It is NEVER valid on the hosted Supabase instance.**

## First admin setup (hosted)

The owner must do this once to create the admin account:

**Step 1:** Register at the account page (hosted-connected server):
```
npm run dev:supabase
# Visit http://127.0.0.1:3002/fr/compte
# Click "Créer un compte"
# Enter email and password (min 8 chars)
# Confirm email via the Supabase Auth email
# Sign in
```

**Step 2:** Find the UUID in Supabase dashboard:
```
Supabase Dashboard → Authentication → Users
→ Find the registered email → Copy the UUID
```

**Step 3:** Grant admin in SQL editor (with owner Supabase credentials — NOT jawda_backend):
```sql
INSERT INTO public.profiles (id, is_admin)
VALUES ('<verified-user-uuid>'::uuid, true)
ON CONFLICT (id) DO UPDATE SET is_admin = true;
```

**Step 4:** Verify:
- Refresh the account page at http://127.0.0.1:3002/fr/compte
- "Administration" link should appear in the navigation
- Visit http://127.0.0.1:3002/fr/admin — admin dashboard should load

**Security notes:**
- Never grant is_admin based on email alone — always verify the UUID
- Never use the demo admin@example.test account on hosted Supabase
- Keep admin account identity out of project memory and Git

## Customer registration

Standard email+password via Supabase Auth:
1. Customer registers at `/fr/compte` → Créer un compte
2. Supabase sends a confirmation email
3. Customer confirms email, then signs in
4. Profile row is created automatically on first profile mutation
5. Customers can only read/write their own data

## Auth configuration required before launch

In Supabase Dashboard → Authentication → URL Configuration:
- Site URL: `https://yourdomain.com`
- Redirect URLs: `https://yourdomain.com/**`

Review email templates for French/Arabic cooperative branding.
