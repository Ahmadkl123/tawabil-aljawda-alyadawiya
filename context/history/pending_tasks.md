# Pending Tasks

## P0 — Critical blockers (must complete before launch)

- [ ] **Admin setup**: Owner grants profiles.is_admin to verified hosted account via SQL editor. See README "Supabase configuration" section.
- [ ] **Migration history**: If 20261223120000 is missing from supabase_migrations.schema_migrations, insert it once: `insert into supabase_migrations.schema_migrations(version) values('20261223120000') on conflict do nothing;`
- [ ] **Photo import**: Authenticated staff runs Produits → Importer et vérifier les photos officielles. Verifies 18/18 original images. Zero hosted Storage objects currently.
- [ ] **Uncommitted image files**: Owner must decide what to do with 94 UUID-named photos in public/images/official/ and 18 deleted NN.webp originals.
- [ ] **Delivery zones**: Owner supplies approved Moroccan city list with real OzonExpress fees and delivery times. Admin enters these via dashboard.
- [ ] **Product approval**: Owner confirms identity, description, format, price and category for all 20 catalog items.
- [ ] **Business content**: Cooperative history, preparation process, team photos (if available), recipe content, campaign images — all owner-approved.

## P1 — Essential before sales

- [ ] **Email configuration**: Supabase Auth email redirect URLs for the production domain
- [ ] **Domain and sitemap**: Configure SITE_URL env var. Verify canonical metadata and robots.txt for production domain.
- [ ] **Privacy and terms**: Owner reviews shipping policy, privacy notice, return terms.
- [ ] **WhatsApp test on real device**: Verify draft message opens correctly with correct number.
- [ ] **Two-account isolation test**: Verify that customer A cannot see customer B's orders.
- [ ] **Performance review**: Measure real mobile performance with approved product images.
- [ ] **OzonExpress API (deferred)**: If owner decides to integrate, requires merchant API credentials. NOT to be implemented without explicit instruction.

## P2 — UX and content

- [ ] **Recipes**: Enter real Moroccan recipes with cooperative product links in admin.
- [ ] **Instagram gallery**: Enter authorized post URLs in admin → Instagram tab.
- [ ] **Campaign images**: Owner provides hero, collection and banner images for home page.
- [ ] **FAQ and About**: Complete cooperative history, team information, preparation story.
- [ ] **Newsletter outbound**: Currently records signups only. Consider outbound mail provider if needed.
- [ ] **Review moderation**: First real orders and reviews.

## P3 — Future improvements

- [ ] **Online payment**: Requires a Moroccan payment provider (CMI, PayDunya, etc.), separate payment state, server-side session and verified webhook handling.
- [ ] **Automated OzonExpress integration**: Parcel creation, status sync. Requires merchant API access.
- [ ] **Performance pagination**: Large catalog/order list server-side pagination.
- [ ] **Monitoring and backups**: Configure Supabase point-in-time recovery and application monitoring.
- [ ] **Social media automation**: Authorized Instagram API feed.
- [ ] **Mobile app**: Not currently planned.
