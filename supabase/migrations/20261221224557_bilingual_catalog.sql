-- Catalog numbers differ from attachment numbers. Never renumber existing assets.
insert into public.categories (id,name,image,position) values
  ('epices','{"fr":"Épices","ar":"التوابل"}','',1),
  ('eaux-florales','{"fr":"Eaux florales","ar":"المياه العطرية"}','',4),
  ('vinaigres','{"fr":"Vinaigres","ar":"الخل"}','',5),
  ('sels','{"fr":"Sels","ar":"الأملاح"}','',6),
  ('graines','{"fr":"Graines","ar":"البذور"}','',7),
  ('legumineuses','{"fr":"Légumineuses","ar":"القطاني"}','',8),
  ('a-identifier','{"fr":"À identifier","ar":"قيد التحديد"}','',9)
on conflict (id) do nothing;

alter table public.product_drafts
  add column catalog_no smallint unique,
  add column category text references public.categories(id),
  add column requires_confirmation boolean not null default false,
  add column search_text text,
  add column seo jsonb,
  alter column image drop not null,
  drop constraint product_drafts_id_check,
  drop constraint product_drafts_sources_check,
  add constraint draft_association check (
    (id ~ '^photo-[0-9]{2}$' and image is not null and cardinality(sources)>0)
    or (id in ('catalog-10','catalog-18') and image is null and storage_url is null and cardinality(sources)=0)
  );
create index product_drafts_category_idx on public.product_drafts(category);

-- The two unpictured items are admin-only. No manufactured source numbers.
insert into public.product_drafts (id,sources) values ('catalog-10','{}'),('catalog-18','{}');

with catalog(num,id,fr,ar,category,pending) as (values
  (1, 'photo-02', 'Cumin moulu', 'الكمون المطحون', 'epices', true),
  (2, 'photo-03', 'Poivre noir moulu', 'الإبزار المطحون', 'epices', true),
  (3, 'photo-04', 'Paprika moulu', 'التحميرة', 'epices', true),
  (4, 'photo-05', 'Gingembre moulu', 'سكينجبير', 'epices', true),
  (5, 'photo-06', 'Curcuma moulu', 'الخرقوم', 'epices', true),
  (6, 'photo-07', 'Cannelle moulue', 'القرفة المطحونة', 'epices', true),
  (7, 'photo-08', 'Eau de rose distillée', 'ماء الورد المقطر', 'eaux-florales', false),
  (8, 'photo-09', 'Vinaigre de cidre', 'خل التفاح', 'vinaigres', false),
  (9, 'photo-10', 'Eau de fleur d''oranger distillée', 'ماء الزهر المقطر', 'eaux-florales', false),
  (10, 'catalog-10', 'Duo eau de rose et fleur d''oranger', 'ماء الورد وماء الزهر', 'eaux-florales', true),
  (11, 'photo-11', 'Noix de muscade', 'الكوزة', 'epices', false),
  (12, 'photo-12', 'Produits en tubes à identifier', 'منتوجات خاص تحديدها', 'a-identifier', true),
  (13, 'photo-13', 'Sel rose de l''Himalaya 500 g', 'ملح الهيمالايا الوردي', 'sels', false),
  (14, 'photo-14', 'Graines de fenouil', 'النافع', 'graines', true),
  (15, 'photo-15', 'Graines Boustani', 'البستاني', 'graines', true),
  (16, 'photo-16', 'Lentilles', 'العدس', 'legumineuses', false),
  (17, 'photo-17', 'Anis vert', 'حبة حلاوة', 'graines', true),
  (18, 'catalog-18', 'Fèves sèches décortiquées', 'الفول المقشر', 'legumineuses', false),
  (19, 'photo-19', 'Haricots blancs', 'اللوبيا البيضاء', 'legumineuses', false),
  (20, 'photo-20', 'Pois chiches', 'الحمص', 'legumineuses', false)
)
update public.product_drafts d set
  catalog_no=c.num, name=jsonb_build_object('fr',c.fr,'ar',c.ar),
  category=c.category, requires_confirmation=c.pending,
  search_text=concat_ws(' ',c.fr,c.ar,k.name->>'fr',k.name->>'ar',d.name->>'fr',d.name->>'ar'),
  seo=jsonb_build_object('fr',c.fr || ' · ' || (k.name->>'fr'), 'ar',c.ar || ' · ' || (k.name->>'ar'))
from catalog c join public.categories k on k.id=c.category
where d.id=c.id;
alter table public.product_drafts alter column catalog_no set not null,
  alter column category set not null, alter column name set not null,
  alter column search_text set not null, alter column seo set not null;
