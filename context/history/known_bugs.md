# Known Bugs and Limitations

## Active limitations (not bugs — by design)

**L1: Migration history unreadable by application role**  
`supabase_migrations.schema_migrations` returns `permission denied for schema supabase_migrations` when queried via the restricted `jawda_backend` role. This is expected. Owner must reconcile history via SQL editor with owner credentials.

**L2: Real password/email changes not end-to-end tested**  
Customer password and email change via Supabase Auth re-authentication works in code but has not been tested against a real Supabase Auth instance. Functions send confirmation emails; local testing cannot verify email delivery.

**L3: Local development uses Node 20.20.2 (CI uses Node 22)**  
Minor discrepancy. Use `nvm use 22` or install Node 22 LTS for full parity. Known since initial setup.

**L4: Cart memory fallback cannot survive refresh**  
When both localStorage and sessionStorage are unavailable (private browsing, some Safari settings), the cart persists only in memory. User is warned via a status message in the cart.

**L5: OzonExpress tracking number is manually entered**  
No automatic status sync. Staff must check OzonExpress portal and update manually.

## Open concerns (investigate before launch)

**C1: UUID-named images in public/images/official/**  
94 untracked UUID-named files and 18 deleted NN.webp originals. Owner's uncommitted work. Must be resolved before next commit touching that directory. Do NOT commit without owner instruction.

**C2: Watermarked image present**  
`public/images/official/watermarked_img_9252278925889054583.webp` is an untracked file with a watermark — likely from an external source. Must NOT be used as a product image without rights clearance.

**C3: Supabase advisor warnings (from earlier audit)**  
Advisor may flag `rls_auto_enable` event trigger grants and leaked-password protection. Review with owner before launch.

## Resolved bugs

See context/history/resolved_bugs.md.
