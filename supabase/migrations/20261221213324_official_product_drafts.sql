-- Source numbers refer to the original submission, including duplicate 18.
-- Only names and weights clearly printed on the retail packaging are prefilled.
create table public.product_drafts (
  id text primary key check (id ~ '^photo-[0-9]{2}$'),
  sources smallint[] not null check (cardinality(sources) > 0),
  name jsonb,
  grams integer check (grams > 0),
  image text not null unique,
  storage_url text unique check (storage_url like 'https://%/storage/v1/object/public/shop/official/%.webp')
);

alter table public.product_drafts enable row level security;
revoke all on public.product_drafts from public, anon, authenticated;
grant select, update(storage_url) on public.product_drafts to jawda_backend;
create policy backend_read on public.product_drafts for select to jawda_backend using (true);
create policy backend_link on public.product_drafts for update to jawda_backend
  using (storage_url is null) with check (storage_url is not null);

insert into public.product_drafts (id,sources,name,grams,image) values
  ('photo-02', '{2}', null, null, '/images/official/02.webp'),
  ('photo-03', '{3}', null, null, '/images/official/03.webp'),
  ('photo-04', '{4}', null, null, '/images/official/04.webp'),
  ('photo-05', '{5}', null, null, '/images/official/05.webp'),
  ('photo-06', '{6}', null, null, '/images/official/06.webp'),
  ('photo-07', '{7}', null, null, '/images/official/07.webp'),
  ('photo-08', '{8}', '{"fr":"Eau de rose distillée","ar":"ماء الورد المقطر"}', null, '/images/official/08.webp'),
  ('photo-09', '{9}', '{"fr":"Vinaigre de pomme","ar":"خل التفاح"}', null, '/images/official/09.webp'),
  ('photo-10', '{10}', '{"fr":"Eau de fleur d’oranger distillée","ar":"ماء الزهر المقطر"}', null, '/images/official/10.webp'),
  ('photo-11', '{11}', null, null, '/images/official/11.webp'),
  ('photo-12', '{12}', null, null, '/images/official/12.webp'),
  ('photo-13', '{13}', '{"fr":"Sel rose de l’Himalaya","ar":"ملح الهيمالايا الوردي"}', 500, '/images/official/13.webp'),
  ('photo-14', '{14}', null, null, '/images/official/14.webp'),
  ('photo-15', '{15}', null, null, '/images/official/15.webp'),
  ('photo-16', '{16}', null, null, '/images/official/16.webp'),
  ('photo-17', '{17,18}', null, null, '/images/official/17.webp'),
  ('photo-19', '{19}', null, null, '/images/official/19.webp'),
  ('photo-20', '{20}', null, null, '/images/official/20.webp');
