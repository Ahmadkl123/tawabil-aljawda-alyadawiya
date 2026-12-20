# Owner review before launch

The development preview has fictional test prices and stock, generated food photographs, test delivery fees and an illustrative recipe. None of these database fixtures belongs in the live database. [Image prompts and file paths](photography.md) describe the built-in image generation outputs. The fallback campaign is an illustration. The brand is rendered as text until the official logo is supplied.

## Content intake

1. Request the original cooperative logo and approved campaign, team, collection and product photos. Use Settings for the logo and campaign. Supply a campaign composed with open space on the text side. Check packaging lettering in both languages.
2. Enter the verified business email, WhatsApp international number, cooperative history, preparation process and announcements. Leave unconfirmed fields blank. The link to [Instagram](https://www.instagram.com/hanane_t_j_l/) works without an API key. Obtain permission before uploading any images. Enter the post URL and an authorized gallery photo under Instagram.
3. Create confirmed categories with unique lowercase slugs. Add delivery zones with fees in DH and an optional free delivery threshold calculated after the coupon. No zone means no checkout. Add codes in the Coupons section.
4. Upload photographs in Products or use authorized HTTPS links. For bulk creation, copy [the JSON template](import-example.json), replace every example field and import under Products. Import accepts a UTF-8 array of up to 100 products per file under 2 MB. Existing IDs and invalid rows reject the full batch. Product IDs use lowercase ASCII letters, numbers and hyphens. Categories must exist. Keep items inactive through review.
5. Product forms take DH. JSON imports take integer centimes, so 1500 represents 15 DH. Each weight in grams is unique within a product. Use a positive price, a lower promotional price or null, and a nonnegative stock count. Optional details accept bilingual objects with keys `fr` and `ar` under `ingredients`, `allergens`, `origin`, `preparation`, `dishes`, `storage` or `expiry`. Use only owner-confirmed information.
6. Select featured products. Best sellers count delivered units. Configure editorial banners, recipes and links to matching product IDs. Each recipe step goes on a separate line. Review submissions require a delivered purchase by a signed-in customer. Check the original text and pseudonym before making a review visible.
7. Test a guest and registered order on a staging database. Verify prices, inventory, fees, cancellation and stock restoration. Cancelled and delivered orders are final. The database prevents removing weights referenced by open orders. Use the availability toggle to stop new sales.

## Services and release

- Test account registration, email confirmation, sign-in, saved addresses, wishlist and private order history with two separate Supabase accounts. Check denial of staff pages and storage writes for ordinary users.
- Check uploads with a staff account and verify the public image URL. Only upload assets intended for public viewing. Keep individual files below the hosting provider's request limit.
- Test WhatsApp on a real device. The verified contact number is the fallback if Settings is blank. It opens a draft that the customer can review and send. It does not reserve inventory or duplicate a website order. Staff must reconcile chat sales. Newsletter signups are recorded in `newsletter` and visible in the staff subscriber tab. No marketing mail is sent automatically.
- Keep cash on delivery enabled. No payment processor is connected. A future provider requires a separate payment state, server-side session creation based on the stored order total, and verified, idempotent webhook handling before accepting paid orders.
- Review privacy notices, commercial terms and shipping information with the owner. Configure monitoring, database backups and traffic limits for guest checkout and registration. Verify the production domain, metadata, sitemap and mobile performance with approved media.
- Obtain explicit owner approval before publishing. Keep deployment disabled while preparing these materials.
