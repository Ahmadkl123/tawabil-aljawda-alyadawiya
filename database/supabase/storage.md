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
shop/official/photo-{id}-{sha256hex}.webp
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

**Flow for each of the 18 photo IDs:**
1. Validate photo ID (must match `photo-(0[2-9]|1[0-79]|20)`)
2. Validate local image path (`/images/official/NN.webp`)
3. Read file bytes from `public/images/official/NN.webp`
4. Compute SHA256 → build key `official/photo-{id}-{hash}.webp`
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

## Current state (verified 2026-12-23)

- `official/` path: **0 objects** — photo import not yet run
- `product_drafts.storage_url`: NULL for all 18 photo records

## Image file status (IMPORTANT)

| Path | Status | Notes |
|---|---|---|
| `public/images/official/02.webp` through `20.webp` | **Deleted from disk** (tracked as D in git) | 18 original files. Owner decision required. |
| `public/images/official/<uuid>.webp` | 94 untracked files | Owner-added local copies. NOT committed. |
| `public/images/official/watermarked_img_*.webp` | 1 untracked file | Watermarked image. Do NOT use without rights clearance. |

**To run the photo importer, the original NN.webp files must be present:**
```bash
git checkout HEAD -- public/images/official/
```
This restores the 18 original numbered files. Run only with owner's awareness.

## Other uploaded content (future)

Staff can upload other product, banner and campaign images via:
- **Products tab**: upload a file → get a Storage HTTPS URL → paste into image field
- **Settings tab**: upload logo, hero, team images

These use `app/admin-actions.ts upload()` which generates a UUID filename
and places files directly in the bucket root (not under `official/`).
