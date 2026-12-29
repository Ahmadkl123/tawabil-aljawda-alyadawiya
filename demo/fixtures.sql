-- In-memory PGlite only. Use the draft ID as the product ID so promoting
-- a draft never adds a second card or changes its original photo association.
insert into profiles(id,is_admin) values ('00000000-0000-4000-8000-000000000001',true);
update categories set image='/images/products/'||slug||'.webp' from (values
  ('epices','assortiment-epices'),('eaux-florales','eau-de-rose-distillee'),
  ('vinaigres','vinaigre-de-cidre'),('graines','graines-boustani'),
  ('legumineuses','haricots-blancs'),('sels','sel-rose-himalaya')
) c(category,slug) where categories.id=c.category;

-- New real product photographs: descriptive-name copies in public/images/products/
-- These replace the demo sprite keys for matched catalog products wherever a real
-- photograph is now available. All commercial values remain demo-only.
do $$
declare r record;
begin
  for r in
    select d.id,d.category,d.image,t.*
    from (values
      (1,  'Cumin moulu',                       'الكمون',              100, 'g',    1, 15),
      (2,  'Poivre noir',                        'الإبزار',             100, 'g',    1, 25),
      (3,  'Paprika',                            'التحميرة',            100, 'g',    1, 15),
      (4,  'Gingembre',                          'سكينجبير',            100, 'g',    1, 15),
      (5,  'Curcuma',                            'الخرقوم',             100, 'g',    1, 12),
      (6,  'Cannelle',                           'القرفة',              100, 'g',    1, 20),
      (7,  'Eau de rose',                        'ماء الورد',           250, 'ml',   1, 25),
      (8,  'Vinaigre de cidre',                  'خل التفاح',           250, 'ml',   1, 30),
      (9,  'Eau de fleur d''oranger',            'ماء الزهر',           250, 'ml',   1, 25),
      (10, 'Duo eau de rose et fleur d''oranger','ماء الورد والزهر',    250, 'ml',   2, 45),
      (11, 'Noix de muscade',                    'الكوزة',               50, 'g',    1, 25),
      (12, 'Produits en tubes à identifier',     'منتوجات قيد التحديد',  1, 'unit', 1, 20),
      (13, 'Sel rose de l''Himalaya',            'ملح الهيمالايا',      500, 'g',    1, 25),
      (14, 'Graines de fenouil',                 'النافع',              100, 'g',    1, 12),
      (15, 'Graines Boustani',                   'البستاني',            100, 'g',    1, 15),
      (16, 'Lentilles',                          'العدس',               500, 'g',    1, 15),
      (17, 'Anis vert',                          'حبة حلاوة',           100, 'g',    1, 15),
      (18, 'Fèves décortiquées',                 'الفول المقشر',        500, 'g',    1, 18),
      (19, 'Haricots blancs',                    'اللوبيا البيضاء',     500, 'g',    1, 20),
      (20, 'Pois chiches',                       'الحمص',               500, 'g',    1, 18)
    ) t(num,fr,ar,amount,unit,pack,mad)
    join product_drafts d on d.catalog_no=t.num
  loop
    insert into products(id,name,category,description,featured,created_at)
    values(r.id,jsonb_build_object('fr',r.fr,'ar',r.ar,'unit',r.unit,'pack',r.pack),
      r.category,'{"fr":"Offre de démonstration uniquement.","ar":"عرض للتجربة فقط."}',
      r.num in (1,3,7,16),now()-r.num*interval '1 second');
    if r.image is not null then
      insert into product_images values(r.id,r.image,0);
    elsif r.num=10 then
      -- The duo uses the two individual bottles, never a fabricated pack shot.
      insert into product_images select r.id,image,case catalog_no when 7 then 0 else 1 end
        from product_drafts where catalog_no in (7,9);
    end if;
    insert into product_variants(id,product,grams,price,stock)
    values(r.id||'-'||r.amount,r.id,r.amount,r.mad*100,100);
  end loop;
end $$;
-- Additional owner photos. Repeatable test prices, 10–49 DH per test unit.
-- No commercial defaults are written to the hosted database.
insert into products(id,name,category,description,created_at)
select id,name || '{"unit":"unit","pack":1}'::jsonb,category,
  '{"fr":"Offre de démonstration uniquement.","ar":"عرض للتجربة فقط."}'::jsonb,
  now()-catalog_no*interval '1 second'
from product_drafts where catalog_no between 21 and 90;
insert into product_images select id,image,0 from product_drafts where catalog_no between 21 and 90;
insert into product_images values('photo-52','/images/products/orge-grille-autre.webp',1);
insert into product_variants(id,product,grams,price,stock)
select id||'-1',id,1,(10 + get_byte(decode(md5(id),'hex'),0)%40)*100,100
from product_drafts where catalog_no between 21 and 90;
insert into delivery_zones values
  ('casablanca', '{"fr":"Casablanca","ar":"الدار البيضاء"}', 2500),
  ('rabat', '{"fr":"Rabat","ar":"الرباط"}', 3000),
  ('sale', '{"fr":"Salé","ar":"سلا"}', 3000),
  ('fes', '{"fr":"Fès","ar":"فاس"}', 3500),
  ('taza', '{"fr":"Taza","ar":"تازة"}', 3500),
  ('meknes', '{"fr":"Meknès","ar":"مكناس"}', 3500),
  ('tanger', '{"fr":"Tanger","ar":"طنجة"}', 4000),
  ('marrakech', '{"fr":"Marrakech","ar":"مراكش"}', 4000),
  ('agadir', '{"fr":"Agadir","ar":"أكادير"}', 4500),
  ('oujda', '{"fr":"Oujda","ar":"وجدة"}', 4500),
  ('other', '{"fr":"Autres villes du Maroc","ar":"مدن مغربية أخرى"}', 4000);
-- Demonstration delivery estimates only; hosted zones stay empty until approved.
update delivery_zones set eta='{"fr":"24–48 h","ar":"24–48 ساعة"}';
insert into coupons values('DEMO10',10,true);
update settings set free_at=50000;
insert into recipes values ('couscous-legumes','{"fr":"Couscous aux sept légumes","ar":"كسكس بسبع خضر"}','collections:3',60,
'{"fr":"300 g de couscous\n200 g de pois chiches cuits\nCarotte, courgette, navet, chou, potiron, tomate et oignon\nHuile d’olive, sel et ras el-hanout","ar":"٣٠٠ غ كسكس\n٢٠٠ غ حمص مطبوخ\nجزر وكوسة ولفت وملفوف وقرع وطماطم وبصل\nزيت الزيتون والملح ورأس الحانوت"}',
'{"fr":"Faire revenir l’oignon et la tomate dans l’huile avec les épices.\nAjouter les légumes fermes coupés et couvrir d’eau. Laisser mijoter 25 minutes.\nAjouter la courgette, le potiron et les pois chiches. Prolonger la cuisson jusqu’à tendreté.\nPréparer le couscous selon son emballage, égrener et servir avec les légumes et le bouillon.","ar":"نقلب البصل والطماطم في الزيت مع التوابل.\nنضيف الخضر الصلبة المقطعة والماء ونطهو لمدة ٢٥ دقيقة.\nنضيف الكوسة والقرع والحمص ونواصل الطهي حتى تنضج الخضر.\nنحضر الكسكس حسب التعليمات ونفصل الحبات ثم نقدمه مع الخضر والمرق."}','["photo-20","photo-13"]');
