-- Isolated preview fixtures. Never apply to a cooperative database.
insert into profiles(id,is_admin) values ('00000000-0000-4000-8000-000000000001',true);
insert into categories values
('epices','{"fr":"Épices","ar":"التوابل"}','collections:0',1),
('couscous','{"fr":"Couscous","ar":"الكسكس"}','collections:1',2),
('melanges','{"fr":"Mélanges d’épices","ar":"خلطات التوابل"}','collections:2',3)
on conflict (id) do update set image=excluded.image;
do $$declare r record;
begin
for r in select * from (values
('paprika','Paprika doux','فلفل أحمر حلو','epices','spices:2',1800,true),
('couscous-fin','Couscous fin','كسكس رقيق','couscous','collections:1',3000,true),
('curcuma','Curcuma moulu','كركم مطحون','epices','spices:0',1600,true),
('ras-el-hanout','Ras el-hanout','رأس الحانوت','melanges','spices:4',3200,false),
('poivre','Poivre noir','فلفل أسود','epices','spices:3',2600,false),
('cannelle','Cannelle moulue','قرفة مطحونة','epices','blends:4',1900,false),
('cardamome','Cardamome','هيل','epices','spices:1',4000,false),
('grillades','Mélange pour grillades','بهارات المشاوي','melanges','blends:1',2000,false),
('curry','Curry','كاري','melanges','blends:5',1900,false)
) as t(id,fr,ar,cat,img,price,featured) loop
insert into products(id,name,category,description,featured,created_at) values
(r.id,jsonb_build_object('fr',r.fr,'ar',r.ar),r.cat,'{"fr":"Fiche de démonstration. Les poids, tarifs et photographies sont illustratifs.","ar":"مثال توضيحي. الأوزان والأسعار والصور للتجربة فقط."}',r.featured,clock_timestamp());
insert into product_images values(r.id,r.img,0);
insert into product_variants select r.id||'-'||g,r.id,g,r.price*n,case when r.id in ('paprika','curry') then r.price*n-200 end, case when r.id='curry' then 0 else 12 end from
(values (case when r.cat='couscous' then 500 else 100 end,1),(case when r.cat='couscous' then 1000 else 250 end,2)) as a(g,n);
end loop; end $$;
insert into product_images values ('paprika','collections:0',1);
-- Owner-provided test offer. Reuse the exact name and package photo, never the live stock.
insert into products(id,name,category,description,featured,created_at)
select 'cumin', name, category, '{"fr":"Offre de démonstration uniquement.","ar":"عرض للتجربة فقط."}', true, clock_timestamp()
from product_drafts where catalog_no=1;
insert into product_images select 'cumin', image, 0 from product_drafts where catalog_no=1;
insert into product_variants values ('cumin-100','cumin',100,1500,null,100);
insert into delivery_zones values ('rabat','{"fr":"Rabat","ar":"الرباط"}',2000),('casablanca','{"fr":"Casablanca","ar":"الدار البيضاء"}',2500);
-- Isolated delivery estimates for local preview only.
update delivery_zones set eta='{"fr":"24–48 h","ar":"24–48 ساعة"}';
insert into coupons values('DEMO10',10,true);
update settings set free_at=30000;
insert into recipes values ('couscous-legumes','{"fr":"Couscous aux sept légumes","ar":"كسكس بسبع خضر"}','collections:3',60,
'{"fr":"300 g de couscous\n200 g de pois chiches cuits\nCarotte, courgette, navet, chou, potiron, tomate et oignon\nHuile d’olive, sel et ras el-hanout","ar":"٣٠٠ غ كسكس\n٢٠٠ غ حمص مطبوخ\nجزر وكوسة ولفت وملفوف وقرع وطماطم وبصل\nزيت الزيتون والملح ورأس الحانوت"}',
'{"fr":"Faire revenir l’oignon et la tomate dans l’huile avec les épices.\nAjouter les légumes fermes coupés et couvrir d’eau. Laisser mijoter 25 minutes.\nAjouter la courgette, le potiron et les pois chiches. Prolonger la cuisson jusqu’à tendreté.\nPréparer le couscous selon son emballage, égrener et servir avec les légumes et le bouillon.","ar":"نقلب البصل والطماطم في الزيت مع التوابل.\nنضيف الخضر الصلبة المقطعة والماء ونطهو لمدة ٢٥ دقيقة.\nنضيف الكوسة والقرع والحمص ونواصل الطهي حتى تنضج الخضر.\nنحضر الكسكس حسب التعليمات ونفصل الحبات ثم نقدمه مع الخضر والمرق."}','["couscous-fin","ras-el-hanout"]');
