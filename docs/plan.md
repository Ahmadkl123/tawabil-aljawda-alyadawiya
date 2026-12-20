# Implementation plan

The existing repository was empty. The [reference shop](https://twinfragrance.shop/) uses a narrow announcement strip, mobile menu and cart drawers, collection images, quick navigation and a catalog with filters. Its markup includes sliders, animated entries and layout changes near 750 and 990 px. Adapt these patterns to a bilingual food store with a quieter campaign, culinary photography, keyboard-friendly dialogs and reduced motion.

1. Set up strict Next.js and Supabase. Test stock locking, order totals, cancellation and access restrictions in PostgreSQL.
2. Implement French and Arabic storefronts with collections, filters, product details, wishlist, persistent cart, guest checkout, recipes and cooperative pages. Check desktop and mobile rendering.
3. Add Supabase accounts, protected administration, media, import and reporting. Test permissions, editing and the order lifecycle.
4. Verify lint, types, build and end-to-end flows. Document configuration and release steps. Do not deploy.

Instagram did not expose posts to the public reader. Treat the entire development catalog and generated imagery as examples. Only use owner-confirmed inventory and authorized images in live mode. Use the supplied logo unchanged once received.
