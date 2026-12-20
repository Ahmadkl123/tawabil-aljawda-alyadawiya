begin;
create table public.profiles (
 id uuid primary key references auth.users on delete cascade,
 name text not null default '', phone text not null default '', is_admin boolean not null default false
);
create table public.addresses (
 id uuid primary key default gen_random_uuid(), owner uuid not null references profiles on delete cascade,
 city text not null, address text not null, unique(owner,city,address)
);
create table public.categories (
 id text primary key, name jsonb not null, image text not null, position int not null default 0
);
create table public.products (
 id text primary key, name jsonb not null, description jsonb not null, details jsonb not null default '{}',
 category text not null references categories, active boolean not null default true, featured boolean not null default false,
 created_at timestamptz not null default now(), check (id ~ '^[a-z0-9-]+$')
);
create index by_collection on products(category,active);
create table public.product_variants (
 id text primary key, product text not null references products on delete cascade,
 grams integer not null check(grams>0), price integer not null check(price>0),
 sale integer check(sale>0 and sale<price), stock integer not null check(stock>=0), unique(product,grams)
);
create table public.product_images (
 product text not null references products on delete cascade, url text not null, position int not null, primary key(product,position)
);
create table public.wishlists (
 owner uuid references profiles on delete cascade, product text references products on delete cascade, primary key(owner,product)
);
create table public.customers (
 id uuid primary key default gen_random_uuid(), phone text unique not null, name text not null, email text, notes text not null default ''
);
create table public.coupons (id text primary key, percent integer not null check(percent between 1 and 100), active boolean not null default true);
create table public.delivery_zones (id text primary key, name jsonb not null, fee integer not null check(fee>=0));
create table public.settings (
 id integer primary key default 1 check(id=1), data jsonb not null default '{}',
 free_at int check(free_at>0)
);
insert into settings default values;
create table public.orders (
 id uuid primary key default gen_random_uuid(), request_id uuid not null unique,
 owner uuid references profiles on delete set null, customer uuid not null references customers,
 created_at timestamptz not null default now(), status text not null default 'pending' check(status in ('pending','confirmed','preparing','sent','delivered','cancelled')),
 shipping jsonb not null, subtotal int not null check(subtotal>0), fee int not null check(fee>=0), discount int not null check(discount between 0 and subtotal),
 total int generated always as (subtotal+fee-discount) stored, coupon text, payment text not null default 'cod' check(payment='cod')
);
create index customer_history on orders(owner,created_at desc);
create index order_queue on orders(status,created_at desc);
create index customer_orders on orders(customer);
create table public.order_items (
 order_id uuid references orders on delete cascade, variant text not null, product text not null, name jsonb not null,
 grams int not null, quantity int not null check(quantity between 1 and 99), price int not null check(price>0), primary key(order_id,variant)
);
create index sales on order_items(product);
create table public.reviews (
 id uuid primary key default gen_random_uuid(), product text not null references products on delete cascade,
 order_id uuid not null references orders, author text not null, body jsonb not null, rating integer check(rating between 1 and 5) not null, verified boolean default false, unique(order_id,product)
);
create table public.recipes (
 id text primary key, name jsonb not null, image text not null, minutes integer not null check(minutes>0),
 ingredients jsonb not null, steps jsonb not null, products jsonb not null
);
create table public.instagram (id text primary key, image text not null, url text not null);
create table public.banners (id text primary key, name jsonb not null, image text not null, category text references categories on delete cascade);
create table public.newsletter (email text primary key, created_at timestamptz default now());

-- Storefront reads and mutations go through the Next.js server only.
do $$declare t text;
begin
 foreach t in array array['profiles','addresses','categories','products','product_variants','product_images','wishlists','customers','coupons','delivery_zones','settings','orders','order_items','reviews','recipes','instagram','banners','newsletter']
 loop
 execute format('alter table public.%I enable row level security',t);
 execute format('revoke all on public.%I from anon, authenticated',t);
 end loop;
end$$;
grant select on profiles to authenticated;
create policy own_profile on profiles for select to authenticated using (id=(select auth.uid()));
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 values ('shop','shop',true,8388608,array['image/webp','image/jpeg','image/png','image/avif']);
create policy staff_upload on storage.objects for insert to authenticated with check(
 bucket_id='shop' and exists(select from public.profiles where id=(select auth.uid()) and is_admin)
);

-- Monetary values are integer centimes. Never trust totals or identifiers supplied by a browser.
create function public.checkout(ticket uuid, account uuid, contact jsonb, basket jsonb, code text, expected int)
returns uuid language plpgsql set search_path=public,pg_temp as $$
declare
 ref uuid; buyer uuid; line record; v record; amount integer:=0; shipping_fee integer;
 reduction integer:=0; threshold int; snapshot jsonb:='[]';
begin
 perform pg_advisory_xact_lock(hashtextextended(ticket::text,0));
 select id into ref from orders where request_id=ticket;
 if found then return ref; end if;
 if jsonb_array_length(basket) not between 1 and 50 then raise exception 'basket'; end if;
 select fee into strict shipping_fee from delivery_zones where id=contact->>'city' for share;
 select free_at into threshold from settings where id=1 for share;
 for line in select item->>'id' as id, sum((item->>'qty')::int) as qty from jsonb_array_elements(basket) item group by 1 order by 1
 loop
  select p.name, pv.product,pv.grams,coalesce(pv.sale,pv.price) as price,pv.stock into v
   from product_variants pv join products p on p.id=pv.product where pv.id=line.id and p.active for update of pv,p;
  if not found or line.qty not between 1 and 99 or line.qty>v.stock then raise exception 'stock'; end if;
  update product_variants set stock=stock-line.qty where id=line.id;
  amount:=amount+line.qty*v.price;
  snapshot:=snapshot||jsonb_build_object('variant',line.id,'product',v.product,'name',v.name,'price',v.price,'quantity',line.qty,'grams',v.grams);
 end loop;
 if nullif(code,'') is not null then
  select round(amount::numeric*percent/100) into reduction from coupons where id=code and active for share;
  if not found then raise exception 'coupon'; end if;
 end if;
 if amount-reduction>=threshold then shipping_fee:=0; end if;
 if expected is distinct from amount-reduction+shipping_fee then raise exception 'price'; end if;
 insert into customers(phone,name,email) values(contact->>'phone',contact->>'name',contact->>'email')
 on conflict(phone) do update set name=excluded.name,email=excluded.email returning id into buyer;
 insert into orders(request_id,owner,customer,shipping,subtotal,fee,discount,coupon)
 values(ticket,account,buyer,contact,amount,shipping_fee,reduction,nullif(code,'')) returning id into ref;
 insert into order_items select ref,* from jsonb_to_recordset(snapshot) as x(variant text, product text,name jsonb, grams int,quantity int,price int);
 return ref;
end $$;
revoke all on function public.checkout from public,anon,authenticated;
create function public.update_status(ref uuid, next_status text) returns void language plpgsql set search_path=public,pg_temp as $$
declare prev text;
begin
 select status into strict prev from orders where id=ref for update;
 if prev=next_status then return; end if;
 if prev in ('delivered','cancelled') then raise exception 'closed'; end if;
 if next_status='cancelled' then
 update product_variants v set stock=stock+i.quantity from order_items i where i.order_id=ref and v.id=i.variant and v.product=i.product and v.grams=i.grams;
 end if;
 update orders set status=next_status where id=ref;
end $$;
revoke all on function public.update_status from public,anon,authenticated;
commit;
