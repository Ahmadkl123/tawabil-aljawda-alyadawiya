# Project Roadmap

## P0 — Critical (must complete before any real orders)

1. **Admin account setup**: profiles.is_admin for the owner's verified UUID
2. **Official photo import**: 18 originals → Supabase Storage shop/official/
3. **Delivery zones**: Owner supplies OzonExpress city list, fees and delays
4. **Product catalog approval**: Owner confirms all 20 items (names, formats, prices, descriptions)
5. **Image file decision**: Resolve 94 UUID files vs 18 deleted NN.webp originals in public/images/official/
6. **Email Auth configuration**: Supabase redirect URLs for production domain

## P1 — Essential e-commerce features

7. **Business content**: cooperative history, team, preparation story, About page
8. **Recipes**: Minimum 3 real Moroccan recipes with cooperative product links
9. **Campaign imagery**: Hero, collection tiles, editorial banners from owner
10. **Privacy and terms**: Review with owner, display on site
11. **Domain setup**: SITE_URL, canonical metadata, sitemap, robots.txt
12. **Two-account isolation testing**: Verify customer data privacy on hosted instance

## P2 — UX and performance improvements

13. **Accessibility audit**: Keyboard navigation, contrast ratios, screen reader testing
14. **Mobile performance**: Measure with real images and LCP/CLS metrics
15. **Instagram gallery**: Authorized post URLs entered by staff
16. **Newsletter outbound**: Consider Supabase Edge Functions + email provider
17. **FAQ section**: Common questions in both languages

## P3 — Advanced and future

18. **Online payment**: Moroccan provider (CMI/PayDunya), server-side sessions, webhooks
19. **OzonExpress API**: Parcel creation + status sync (requires merchant API access)
20. **Analytics**: Privacy-respecting usage analytics
21. **Catalog expansion**: New product categories as business grows
22. **Progressive Web App**: Offline support, home screen install

## Completion estimate
Current: **~78.7%** weighted by feature area (from PROJECT_AUDIT.md)  
Launch-ready requires: completing P0 items + P1 items 7-12  
Estimated remaining: 8-15 hours of owner content work + 4-6 hours of technical configuration
