# Database Functions

All functions set `search_path = public, pg_temp` (triggers use `''`).
All revoked from `public`, `anon`, `authenticated`. All granted to `jawda_backend`.

---

## checkout(ticket, account, contact, basket, code, expected)

```sql
checkout(
  ticket   uuid,      -- idempotency key (client-generated per checkout session)
  account  uuid,      -- profile UUID (NULL for guest checkout)
  contact  jsonb,     -- {name, phone, email, city, address, postalCode, notes}
  basket   jsonb,     -- [{id: variant_id, qty: int}, ...]
  code     text,      -- coupon code (empty string if none)
  expected int        -- expected total in centimes (must match server computation)
)
RETURNS uuid          -- the new order UUID (or existing UUID on retry)
```

**Flow:**
1. Advisory lock on ticket to serialize retries
2. Return existing order ID if ticket already used
3. Validate basket size (1–50 lines)
4. Fetch delivery fee from delivery_zones WHERE active = true
5. For each basket line: lock variant+product, check stock, decrement stock
6. Apply coupon reduction if code provided
7. Apply free-shipping threshold if subtotal - discount >= free_at
8. Compare to expected total — raise 'price' if mismatch
9. Upsert customer by phone, insert order + order_items atomically

**Raises:** `'basket'` | `'stock'` | `'coupon'` | `'price'` | Postgres errors

---

## update_status(ref, next_status)

```sql
update_status(ref uuid, next_status text) RETURNS void
```

**Status transitions:**
- pending → confirmed → preparing → sent → delivered (final)
- Any non-final → cancelled (final, restores stock)
- Any non-final → returned (final, restores stock)
- delivered / cancelled / returned → anything raises `'closed'`

**Stock restoration:** Both cancelled and returned restore variant stock (once — final state prevents re-entry).

---

## set_tracking(ref, value)

```sql
set_tracking(ref uuid, value text) RETURNS void
```

Saves a manual OzonExpress tracking number on an order.
- Validates: `length(value) <= 64` AND `value ~ '^[A-Za-z0-9._/-]*$'`
- Empty string is valid (clears tracking number)
- Raises `'invalid tracking'` on format violation
- Uses FOR UPDATE to prevent concurrent edits

---

## write_products(batch, previous_stock)

```sql
write_products(
  batch          jsonb,  -- array of product objects (matches admin-actions.ts schema)
  previous_stock jsonb   -- {variant_id: stock_at_edit_time, ...} or NULL for new
)
RETURNS void
```

Transactional product + variant + image upsert. Single product at a time for edits (previous_stock set), batch for imports (previous_stock NULL).

**Protections:**
- Maximum 100 products per batch
- Duplicate ID within batch rejected
- previous_stock mismatch raises 'changed' (concurrent edit detection)
- Draft gate: requires_confirmation products blocked without ownerConfirmed flag

---

## save_customer_details(actor, operation, target, payload)

```sql
save_customer_details(
  actor     uuid,    -- authenticated profile UUID
  operation text,    -- 'profile' | 'address' | 'default' | 'delete'
  target    uuid,    -- address UUID (NULL for new address or profile-only update)
  payload   jsonb    -- address fields or profile fields
)
RETURNS void
```

Ownership enforced: actor must own the target address.
City validated against delivery_zones.
Profile update locks the profile row to prevent concurrent edits.

---

## submit_contact(name, email, phone, body, lang, source)

```sql
submit_contact(name, email, phone, body, lang, source) RETURNS boolean
```

Rate limits:
- 60-second duplicate: same normalized email + same body
- 3 submissions per email per window
- 10 submissions per source (hashed Vercel IP) per 15 minutes

Returns true if accepted, false if rate-limited.
Only callable by jawda_backend (not by anon or authenticated directly).

---

## keep_reserved_variant() TRIGGER

**Type:** CONSTRAINT TRIGGER AFTER DELETE OR UPDATE OF id, product, grams  
**On:** public.product_variants  
**Timing:** DEFERRABLE INITIALLY DEFERRED (fires at end of transaction)

Raises exception `'variant reserved by an open order'` (errcode 23503) if:
- The variant row was deleted or key-changed AND
- An open order (status NOT IN ('delivered','cancelled','returned')) references this variant

This allows normal product edits (which replace variants atomically within a transaction) while preventing accidental deletion of variants with pending sales.
