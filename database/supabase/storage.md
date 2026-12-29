# Supabase Storage

## Bucket: shop

| Property | Value |
|---|---|
| Visibility | Public read (no authentication required to view) |
| Upload policy | Staff only (profiles.is_admin = true via authenticated session) |
| File size limit | 8 MiB |
| Allowed types | image/webp, image/jpeg, image/png, image/avif |

## Official product photos path

```
shop/official/{draft-id}-{sha256hex}.webp
```

Example: `official/photo-02-a3f8c1d2e4b56789...webp`

The SHA256 hash of the file bytes is computed locally before upload.
This design ensures:
- Idempotent uploads: same content → same key → safe to retry
- Tamper detection: downloaded bytes must hash to the same value
- No overwriting: `upsert: false` prevents replacing verified uploads

## Photo importer (official-upload)

Implemented in `lib/official-upload.mjs`, `app/admin-actions.ts` (uploadOfficial action),
`components/official-upload.tsx` (admin UI panel).

**Flow for each of the 89 primary photos after migration 20261229152650**

1. Match draft ID, catalog number and source against lib/catalog-photos.json.
2. Verify the exact named path from the manifest.
3. Read bytes from public/images/products.
4. Compute SHA256 → build key `official/{draft-id}-{hash}.webp`
5. Check existing association in `product_drafts.storage_url`
6. If already uploaded: verify bytes match, skip re-upload
7. Upload to Storage bucket (upsert: false)
8. Update `product_drafts.storage_url`
9. If product is promoted: verify `product_images` references the URL
10. Stop on any mismatch — never overwrite

**Error handling:**
- `PhotoAssociationError` = mismatch in gallery association → stop batch, report affected file
- 409 conflict = already uploaded → verify bytes and proceed
- 403 error = not staff → reject immediately
- Byte mismatch → `PhotoAssociationError` (file integrity violation)

## Current state on 2026-12-29

Hosted has 20 drafts, 18 photo rows, zero Storage links and one admin.
Reconcile migrations before authenticated import. Never restore the retired numbered files.
See [the register](../../PRODUCT_IMAGES_REPORT.md) for new sources and exclusions.

## Other uploaded content (future)

Staff can upload other product, banner and campaign images via:
- **Products tab**: upload a file → get a Storage HTTPS URL → paste into image field
- **Settings tab**: upload logo, hero, team images

These use `app/admin-actions.ts upload()` which generates a UUID filename
and places files directly in the bucket root (not under `official/`).
