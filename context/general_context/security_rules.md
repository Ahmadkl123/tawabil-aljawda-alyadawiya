# Security Rules

## 1. Secrets and credentials

- `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` and `CONTACT_RATE_SECRET` live in server-only environment variables. No `NEXT_PUBLIC_` prefix.
- None of these values may appear in client components, browser network responses, Git history, logs, error messages, documentation or this file.
- The database URI (`DATABASE_URL`) cannot be substituted by the Supabase project URL — they serve different purposes.
- No service role key exists in the application. The `jawda_backend` restricted role is used instead.

## 2. Database — Row Level Security

RLS is enabled on all 19 tables. The `jawda_backend` role has explicit column-level grants, not table-level owner access. This means:
- Application code cannot read or write columns that are not explicitly granted.
- Order amount columns and tracking writes are blocked outside the designated functions.
- Cross-customer data access is impossible for authenticated users through RLS policies.

TLS is enforced on all connections using `supabase/prod-ca-2021.crt`. Verify CA validity before April 2031.

## 3. Restricted database functions

The following functions are revoked from `public`, `anon` and `authenticated` roles. Only `jawda_backend` may execute them:

| Function | Purpose |
|---|---|
| `checkout` | Atomic order placement with stock lock and total verification |
| `update_status` | Order status transitions with stock restoration |
| `set_tracking` | Saves manual OzonExpress tracking number to `orders.tracking` |
| `write_products` | Transactional product, image and variant import |
| `save_customer_details` | Updates customer address and profile data |
| `submit_contact` | Rate-limited contact message insertion |

Browser-submitted data is never trusted for final totals, stock checks or status changes. The server recomputes everything.

## 4. Staff authorization gate

Every server action in `app/admin-actions.ts` calls `lib/auth.ts` `staff()` before executing. `staff()` verifies both the Supabase SSR session and `profiles.is_admin = true`. A valid session without `is_admin` returns null and the action refuses. Browser-visible auth state alone grants no database access.

## 5. Storage

- Bucket: `shop` (public-read, staff-insert only).
- Insert policy checks `profiles.is_admin = true`. No anonymous upload policy.
- Maximum file size: 8 MiB per object.
- Allowed MIME types: `image/webp`, `image/jpeg`, `image/png`, `image/avif`.
- Storage key format for official photos: `official/photo-NN-<sha256>.webp`.
- Overwrite is disabled in the official importer — hash conflicts are detected before upload.

## 6. Input validation

All server action inputs are validated with Zod before any database interaction.

| Input type | Validation rule |
|---|---|
| Product/zone slug | `^[a-z0-9-]{1,80}$` |
| Phone number | `^(?:0|\+?212)[567]\d{8}$` |
| Tracking number | `^[A-Za-z0-9._/-]{0,64}$` (empty string allowed until staff enters a value) |
| Postal code | `^(?:[0-9]{5})?$` (optional, 5 digits when present) |
| Coupon code | Uppercase, 1–40 characters |
| Email | RFC-compliant or empty string (optional in checkout) |
| Contact message | name ≥ 2 chars, address ≥ 5 chars, notes ≤ 500 chars |

Phone numbers are normalized to `0XXXXXXXXX` format before storage.

## 7. Contact rate limiting

The `submit_contact` function enforces three independent limits:
- 60-second duplicate check: same name + phone + email combination rejected within 60 seconds.
- 3 submissions per email address per 15 minutes.
- 10 submissions per keyed source (IP or `CONTACT_RATE_SECRET`-derived key) per 15 minutes.

The honeypot field (`_hp`) must be empty. A no-JS protection field (`_js`) must be absent or empty. Neither is visible to real users.

## 8. Order integrity

Duplicate order prevention uses a combination of:
- A client-generated ticket UUID submitted with the order.
- A PostgreSQL advisory lock keyed to that ticket.
- Row-level locks on products and variants acquired in stable (alphabetical) order to prevent deadlocks.

If the advisory lock cannot be acquired, the checkout retries with the same ticket, ensuring at-most-once semantics.

Final totals (subtotal, delivery fee, discount, grand total) are recomputed entirely on the server. The browser-submitted expected total is compared to the server total and the order is rejected on mismatch.

## 9. HTTP security headers

Applied to all routes via `next.config.ts`:

```
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Referrer-Policy: strict-origin-when-cross-origin
```

## 10. What is never permitted

- RLS bypass (`SET LOCAL row_security = off` or `SECURITY DEFINER` without explicit review)
- Service role key in any application code or environment variable readable by the browser
- Anonymous upload policy on any Storage bucket
- Parameterized query substitution with string interpolation (all queries use tagged `sql\`\`` templates with positional parameters)
- Force push to any remote branch
- Deployment to any public host without explicit owner approval
- Demo or test data seeded into hosted Supabase (fixtures, test orders, test accounts)

## 11. Customer data handling

Customer names, phone numbers, email addresses, delivery addresses and order details:
- Are never written to Git, source code, documentation or logs.
- Are scoped to the authenticated user via RLS in `lib/db.ts` `account()`.
- Are included in CSV exports only as authorized staff downloads.
- Phone numbers appear in truncated form in dashboard views when full detail is not needed.
- Email confirmation links and password reset emails are handled entirely by Supabase Auth — no custom email sending.
