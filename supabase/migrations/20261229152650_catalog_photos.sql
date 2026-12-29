-- New owner batch. Source numbers refer to PRODUCT_IMAGES_REPORT.md.
-- Preserve IDs, order history, sales data and any manually chosen images.
begin;
do $$ begin
  if exists(select from public.product_drafts where storage_url is not null) then
    raise exception 'Reconcile existing Storage links before replacing the photo set';
  end if;
end $$;

alter table public.product_drafts drop constraint draft_association,
  add constraint draft_association check (
    ((id ~ '^photo-[0-9]{2}$' or id='catalog-18') and image is not null and cardinality(sources)>0)
    or (id='catalog-10' and image is null and storage_url is null and cardinality(sources)=0)
  ) not valid;

insert into public.categories(id,name,image,position) values
  ('couscous','{"fr":"Couscous","ar":"الكسكس"}','/images/products/couscous-ble.webp',2),
  ('fruits-secs','{"fr":"Fruits secs","ar":"الفواكه الجافة"}','/images/products/amandes.webp',15),
  ('tartinables','{"fr":"Pâtes à tartiner","ar":"زبدة المكسرات وأملو"}','/images/products/amlou.webp',16),
  ('epicerie','{"fr":"Épicerie","ar":"مواد غذائية"}','/images/products/olives.webp',17)
on conflict (id) do nothing;

update public.categories set image='/images/products/'||new_slug||'.webp'
from (values
  ('melanges','melange-epices-rouge','epices-poulet-djaj'),
  ('cereales','qamh-moumas-ble-grille','ble-grille')
) c(category,old_slug,new_slug)
where id=category and image='/images/products/'||old_slug||'.webp';

-- Remove only the automatic secondary links from 20261224100000, which
-- referenced misnamed files. Never replace a staff-selected gallery.
delete from public.product_images i using public.product_drafts d,
(values (1,'cumin-moulu'), (5,'curcuma-moulu'), (6,'cannelle-moulue'),
  (7,'eau-de-rose-distillee'), (8,'vinaigre-de-cidre'), (11,'noix-de-muscade'),
  (12,'produits-en-tubes'), (15,'graines-boustani'), (17,'anis-vert'),
  (18,'feves-decortiquees'), (19,'haricots-blancs')) a(num,slug)
where i.product=d.id and d.catalog_no=a.num and i.position=1
  and i.url='/images/products/'||a.slug||'.webp';

with replacements(sku,source_no,slug) as (values
  ('photo-02', 74, 'cumin-graines'),
  ('photo-03', 37, 'sachet-epices-37'),
  ('photo-04', 8, 'paprika-moulu'),
  ('photo-05', 69, 'gingembre-moulu'),
  ('photo-06', 40, 'curcuma-moulu'),
  ('photo-07', 38, 'cannelle-moulue'),
  ('photo-08', 26, 'eau-de-rose-distillee'),
  ('photo-09', 30, 'vinaigre-de-cidre'),
  ('photo-10', 52, 'eau-fleur-oranger'),
  ('photo-11', 28, 'noix-de-muscade'),
  ('photo-12', 41, 'produits-en-tubes'),
  ('photo-13', 88, 'sel-rose-himalaya'),
  ('photo-14', 92, 'graines-fenouil'),
  ('photo-15', 48, 'graines-boustani'),
  ('photo-16', 79, 'lentilles'),
  ('photo-17', 51, 'anis-vert'),
  ('catalog-18', 4, 'feves-decortiquees'),
  ('photo-19', 23, 'haricots-blancs'),
  ('photo-20', 68, 'pois-chiches')
), mapped as (
  update public.product_drafts d
  set image='/images/products/'||r.slug||'.webp', sources=array[r.source_no]::smallint[]
  from replacements r where d.id=r.sku returning d.id,d.image
)
update public.product_images i set url=m.image from mapped m
where i.product=m.id and i.url='/images/official/'||right(m.id,2)||'.webp';
alter table public.product_drafts validate constraint draft_association;
insert into public.product_images(product,url,position)
select d.id,d.image,0 from public.product_drafts d join public.products p on p.id=d.id
where d.id='catalog-18' and not exists(select from public.product_images where product=d.id);

-- Keep all additions as drafts. Only isolated demo fixtures create offers.
with batch(num,source_no,slug,category,fr,ar) as (values
  (21, 3, 'coriandre-moulue', 'epices', 'Coriandre moulue', 'قزبر مطحون'),
  (22, 25, 'ail-en-poudre', 'epices', 'Ail en poudre', 'ثوم مطحون'),
  (23, 42, 'zaatar', 'epices', 'Zaatar', 'زعتر'),
  (24, 50, 'soudania', 'epices', 'Soudania', 'سودانية'),
  (25, 89, 'tahmira', 'epices', 'Tahmira', 'تحميرة'),
  (26, 13, 'flfl-piment-seche', 'epices', 'Piment séché', 'فلفل مجفف'),
  (27, 18, 'nafe-moulu', 'epices', 'Nafe moulu', 'نافع مطحون'),
  (28, 12, 'anis-moulu', 'epices', 'Anis moulu', 'حبة حلاوة مطحونة'),
  (29, 47, 'graines-coriandre-ksbr', 'graines', 'Coriandre en grains', 'قزبر حب'),
  (30, 75, 'graines-moutarde', 'graines', 'Graines de moutarde', 'الخردل'),
  (31, 84, 'cresson', 'graines', 'Graines de cresson', 'حب الرشاد'),
  (32, 19, 'sesame-cru-janjlan', 'graines', 'Sésame lavé', 'جنجلان منقى ومغسول'),
  (33, 15, 'sesame-grille-janjlan', 'graines', 'Sésame grillé', 'جنجلان محمص'),
  (34, 21, 'melange-graines', 'graines', 'Mélange de graines', 'خليط البذور'),
  (35, 10, 'epices-harira', 'melanges', 'Épices pour harira', 'توابل الحريرة'),
  (36, 9, 'epices-poulet-djaj', 'melanges', 'Épices pour poulet', 'توابل الدجاج'),
  (37, 6, 'epices-poulet-grille', 'melanges', 'Épices pour poulet grillé', 'توابل الدجاج المشوي'),
  (38, 16, 'epices-poulet-citron', 'melanges', 'Épices pour poulet au citron', 'توابل الدجاج بالحامض'),
  (39, 22, 'epices-kefta', 'melanges', 'Épices pour kefta', 'توابل الكفتة'),
  (40, 14, 'epices-couscous', 'melanges', 'Épices pour couscous', 'توابل الكسكس'),
  (41, 31, 'curry', 'melanges', 'Curry', 'الكاري'),
  (42, 32, 'epices-kabsa', 'melanges', 'Épices pour kabsa', 'توابل الكبسة'),
  (43, 35, 'epices-valence', 'melanges', 'Mélange Valencia', 'توابل فالنسيا'),
  (44, 46, 'epices-tacos', 'melanges', 'Épices pour tacos', 'توابل الطاكوس'),
  (45, 58, 'epices-soupe', 'melanges', 'Épices pour soupe', 'توابل الشوربة'),
  (46, 59, 'herbes-pizza', 'melanges', 'Herbes pour pizza', 'أعشاب البيتزا'),
  (47, 62, 'epices-poisson', 'melanges', 'Épices pour poisson', 'توابل السمك'),
  (48, 70, 'epices-pommes-de-terre', 'melanges', 'Épices pour pommes de terre', 'توابل البطاطس'),
  (49, 71, 'epices-viande', 'melanges', 'Épices pour viande', 'توابل اللحم'),
  (50, 72, 'epices-shawarma', 'melanges', 'Épices pour chawarma', 'توابل الشاورما'),
  (51, 90, 'herbes-pates', 'melanges', 'Herbes pour pâtes', 'أعشاب المعكرونة'),
  (52, 7, 'orge-grille', 'cereales', 'Orge grillée', 'الشعير المحمص'),
  (53, 34, 'ble-grille', 'cereales', 'Blé grillé', 'القمح المحمص'),
  (54, 80, 'semoule-orge', 'cereales', 'Semoule d’orge', 'سميد الشعير'),
  (55, 29, 'farine-zemita', 'cereales', 'Farine de zemmita', 'دقيق زميتة'),
  (56, 86, 'semoule-zemita', 'cereales', 'Semoule de zemmita', 'سميد الزميتة'),
  (57, 85, 'couscous-ble', 'couscous', 'Couscous de blé', 'كسكس القمح'),
  (58, 24, 'eau-camomille-babonj', 'eaux-florales', 'Eau de camomille', 'ماء البابونج'),
  (59, 1, 'huile-hachich', 'huiles', 'Huile de cannabis', 'زيت الحشيش'),
  (60, 61, 'huile-argan', 'huiles', 'Huile d’argan', 'زيت أركان'),
  (61, 91, 'huile-jojoba', 'huiles', 'Huile de jojoba', 'زيت الجوجوبا'),
  (62, 93, 'huile-rose', 'huiles', 'Huile de rose', 'زيت الورد'),
  (63, 45, 'huiles-collection-argan-jojoba', 'huiles', 'Assortiment d’huiles', 'تشكيلة الزيوت'),
  (64, 33, 'rose-eau-huile', 'huiles', 'Eau et huile de rose', 'ماء الورد وزيت الورد'),
  (65, 49, 'amandes', 'fruits-secs', 'Amandes', 'لوز'),
  (66, 5, 'dattes-noix', 'fruits-secs', 'Dattes fourrées aux noix', 'تمر محشو بالجوز'),
  (67, 43, 'beurre-amande-zbda-louz', 'tartinables', 'Beurre d’amande', 'زبدة اللوز'),
  (68, 57, 'beurre-pistache', 'tartinables', 'Beurre de pistache', 'زبدة الفستق'),
  (69, 65, 'amlou', 'tartinables', 'Amlou aux amandes et à l’argan', 'أملو باللوز وأركان'),
  (70, 77, 'beurre-cacahuete', 'tartinables', 'Beurre de cacahuète', 'زبدة الكاوكاو'),
  (71, 17, 'sirop-dattes-tahalawt', 'douceurs', 'Sirop de dattes', 'دبس التمر'),
  (72, 67, 'sucre-dattes', 'douceurs', 'Sucre de dattes', 'سكر التمر'),
  (73, 44, 'gateaux-assortis', 'douceurs', 'Petits gâteaux assortis', 'تشكيلة حلويات'),
  (74, 64, 'biscuits-torsades', 'douceurs', 'Biscuits torsadés', 'بسكويت ملتوي'),
  (75, 66, 'briouates-marocaines', 'douceurs', 'Briouates', 'بريوات'),
  (76, 73, 'fekkas', 'douceurs', 'Fekkas', 'فقاص'),
  (77, 53, 'legumes-seches', 'epicerie', 'Légumes séchés', 'خضر مجففة'),
  (78, 60, 'olives', 'epicerie', 'Olives vertes', 'زيتون أخضر'),
  (79, 78, 'champignons-noirs', 'epicerie', 'Champignons noirs', 'الفطر الأسود'),
  (80, 82, 'harissa', 'epicerie', 'Harissa', 'الهريسة'),
  (81, 11, 'sachet-11', 'a-identifier', 'Sachet 11', 'كيس 11'),
  (82, 20, 'sachet-20', 'a-identifier', 'Sachet 20', 'كيس 20'),
  (83, 27, 'sachet-27', 'a-identifier', 'Sachet 27', 'كيس 27'),
  (84, 39, 'sachet-39', 'a-identifier', 'Sachet 39', 'كيس 39'),
  (85, 54, 'herbes-54', 'a-identifier', 'Herbes 54', 'أعشاب 54'),
  (86, 55, 'sachet-55', 'a-identifier', 'Sachet 55', 'كيس 55'),
  (87, 76, 'sachet-76', 'a-identifier', 'Sachet 76', 'كيس 76'),
  (88, 81, 'sachet-81', 'a-identifier', 'Sachet 81', 'كيس 81'),
  (89, 83, 'melange-83', 'a-identifier', 'Mélange 83', 'خليط 83'),
  (90, 87, 'sachet-87', 'a-identifier', 'Sachet 87', 'كيس 87')
)
insert into public.product_drafts(id,catalog_no,sources,image,category,name,requires_confirmation,search_text,seo)
select 'photo-'||b.num,b.num,array[b.source_no]::smallint[],'/images/products/'||b.slug||'.webp',
  b.category,jsonb_build_object('fr',b.fr,'ar',b.ar),true,
  concat_ws(' ',b.fr,b.ar,c.name->>'fr',c.name->>'ar'),
  jsonb_build_object('fr',b.fr,'ar',b.ar)
from batch b join public.categories c on c.id=b.category;
commit;
