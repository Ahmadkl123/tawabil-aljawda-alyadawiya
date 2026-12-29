-- New product photographs: real images discovered in public/images/products/
-- This migration adds new CATEGORIES only, and links the new real photographs
-- as secondary gallery images (position 1) to EXISTING products on the hosted
-- database. It never inserts products or variants — those require owner approval
-- through the admin dashboard.
--
-- The images themselves are static files in public/images/products/ — they are
-- served by Next.js without any database change and appear in the demo immediately
-- via the updated demo/fixtures.sql which references them directly.
--
-- New products (new spice blends, oils, cereals, etc.) remain UNPUBLISHED drafts
-- to be created by the owner through the admin dashboard once commercial
-- information (price, weight, description) is confirmed.
begin;

-- New categories for the expanded product range.
-- Only add; never modify existing category IDs.
insert into public.categories (id, name, image, position) values
  ('melanges',
   '{"fr":"Mélanges d''épices","ar":"خلطات التوابل"}',
   '/images/products/melange-epices-rouge.webp', 10),
  ('huiles',
   '{"fr":"Huiles naturelles","ar":"زيوت طبيعية"}',
   '/images/products/huiles-collection-argan-jojoba.webp', 11),
  ('cereales',
   '{"fr":"Céréales et farines","ar":"حبوب ودقيق"}',
   '/images/products/qamh-moumas-ble-grille.webp', 12),
  ('douceurs',
   '{"fr":"Douceurs","ar":"منتجات حلوة"}',
   '/images/products/sirop-dattes-tahalawt.webp', 13),
  ('eaux-naturelles',
   '{"fr":"Eaux naturelles","ar":"مياه طبيعية"}',
   '/images/products/eau-camomille-babonj.webp', 14)
on conflict (id) do nothing;

-- Link new real photographs as secondary gallery images (position 1) to
-- existing catalog products where a real photo is now available.
-- Only inserts when the product already exists in the products table;
-- does nothing on a fresh hosted database that has no promoted products yet.
-- Uses on conflict do nothing so this is safe to run more than once.
insert into public.product_images (product, url, position)
select d.id, t.real_img, 1
from (values
  (1,  '/images/products/cumin-moulu.webp'),
  (5,  '/images/products/curcuma-moulu.webp'),
  (6,  '/images/products/cannelle-moulue.webp'),
  (7,  '/images/products/eau-de-rose-distillee.webp'),
  (8,  '/images/products/vinaigre-de-cidre.webp'),
  (11, '/images/products/noix-de-muscade.webp'),
  (12, '/images/products/produits-en-tubes.webp'),
  (15, '/images/products/graines-boustani.webp'),
  (17, '/images/products/anis-vert.webp'),
  (18, '/images/products/feves-decortiquees.webp'),
  (19, '/images/products/haricots-blancs.webp')
) t(catalog_no, real_img)
join public.product_drafts d on d.catalog_no = t.catalog_no
where exists (select from public.products p where p.id = d.id)
on conflict (product, position) do nothing;

commit;
