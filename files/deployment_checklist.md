# Deployment Checklist

**IMPORTANT:** No public deployment without explicit owner approval.
This checklist is for reference only. Complete P0 items first.

## P0 — Required before any live order can be placed

### Database and admin
- [ ] 10 migrations verified on hosted Supabase
- [ ] profiles.is_admin = true for the owner's verified UUID
- [ ] Official photo importer run: 18/18 photos in Supabase Storage
- [ ] Delivery zones configured with real approved fees and delays
- [ ] All 20 products confirmed and published (or confirmed as still-draft)

### Environment
- [ ] DATABASE_URL set in deployment environment (Vercel/server)
- [ ] SUPABASE_URL set
- [ ] SUPABASE_PUBLISHABLE_KEY set
- [ ] SITE_URL set to production domain (https://yourdomain.com)
- [ ] CONTACT_RATE_SECRET set (min 16 chars, unique)
- [ ] NODE_ENV=production
- [ ] No LOCAL_PREVIEW=1 in production
- [ ] No REGRESSION_FIXTURES in production

### Auth
- [ ] Supabase Auth Site URL set to production domain
- [ ] Supabase Auth Redirect URLs include production domain
- [ ] Email templates reviewed

### Content
- [ ] Business email confirmed and entered in settings
- [ ] WhatsApp number verified on a real device
- [ ] All social media links verified
- [ ] Announcement bar content approved

## P1 — Before going public

### Business
- [ ] Privacy notice reviewed and published
- [ ] Shipping policy reviewed and published
- [ ] Return policy (if applicable) reviewed and published

### Technical
- [ ] Production build verified: npm run build
- [ ] All 55 Playwright tests passing
- [ ] All 8 database tests passing
- [ ] npm run check:env passing
- [ ] npm run check:db passing on production credentials

### Security
- [ ] Two-account isolation tested on hosted instance
- [ ] Admin denial tested (unauthenticated → redirect to /compte)
- [ ] Storage upload denial tested for non-staff users
- [ ] No secrets in Git history (check with git log -S SECRET)

### Performance and accessibility
- [ ] Mobile performance tested with real images
- [ ] LCP and CLS measured
- [ ] Keyboard navigation tested
- [ ] Screen reader test on key pages

### SEO
- [ ] robots.txt returns correct content (not noindex for production)
- [ ] sitemap.xml accessible
- [ ] Canonical metadata correct on product pages

## P2 — After launch

- [ ] Monitoring configured (errors, uptime)
- [ ] Supabase point-in-time recovery enabled
- [ ] Google Search Console configured
- [ ] First real order tested end-to-end

## Final step

**Owner gives explicit go-live approval** → then deploy.
Document the approval in ahmed.md under "Release decision".
