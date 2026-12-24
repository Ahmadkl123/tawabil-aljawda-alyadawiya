-- Delivery management and manual OzonExpress tracking.
-- OzonExpress is the delivery partner, but no carrier API is integrated yet:
-- staff maintain cities, fees, delivery times, statuses and tracking numbers.
begin;
alter table public.delivery_zones
  add column if not exists active boolean not null default true,
  add column if not exists eta jsonb not null default '{}'::jsonb;
alter table public.orders
  add column if not exists tracking text not null default ''
  check (tracking = '' or tracking ~ '^[A-Za-z0-9._/-]{1,64}$');
alter table public.orders drop constraint if exists orders_status_check;
alter table public.orders add constraint orders_status_check
  check (status in ('pending','confirmed','preparing','sent','delivered','cancelled','returned'));
create or replace function public.update_status(ref uuid, next_status text) returns void
language plpgsql set search_path=public,pg_temp as $$
declare prev text;
begin
 select status into strict prev from orders where id=ref for update;
 if prev=next_status then return; end if;
 if prev in ('delivered','cancelled','returned') then raise exception 'closed'; end if;
 -- A cancelled or returned parcel brings its goods back into stock exactly once.
 if next_status in ('cancelled','returned') then
  update product_variants v set stock=stock+i.quantity from order_items i
   where i.order_id=ref and v.id=i.variant and v.product=i.product and v.grams=i.grams;
 end if;
 update orders set status=next_status where id=ref;
end $$;
revoke all on function public.update_status(uuid,text) from public,anon,authenticated;
grant execute on function public.update_status(uuid,text) to jawda_backend;
-- Staff type the carrier tracking number manually; no automatic shipment exists.
create function public.set_tracking(ref uuid, value text) returns void
language plpgsql set search_path=public,pg_temp as $$
declare
 current text;
begin
 select tracking into strict current from orders where id=ref for update;
 if length(value) > 64 or value !~ '^[A-Za-z0-9._/-]*$' then raise exception 'invalid tracking'; end if;
 update orders set tracking=value where id=ref;
end $$;
revoke all on function public.set_tracking(uuid,text) from public,anon,authenticated;
grant execute on function public.set_tracking(uuid,text) to jawda_backend;
grant update(tracking) on public.orders to jawda_backend;
create or replace function public.checkout(ticket uuid, account uuid, contact jsonb, basket jsonb, code text, expected int)
returns uuid language plpgsql set search_path=public,pg_temp as $$
declare
 ref uuid; buyer uuid; line record; v record; amount integer:=0; shipping_fee integer;
 reduction integer:=0; threshold int; snapshot jsonb:='[]';
begin
 perform pg_advisory_xact_lock(hashtextextended(ticket::text,0));
 select id into ref from orders where request_id=ticket;
 if found then return ref; end if;
 if jsonb_array_length(basket) not between 1 and 50 then raise exception 'basket'; end if;
 -- Only an active city can be sold to; deactivated zones are absent at checkout.
 select fee into strict shipping_fee from delivery_zones where id=contact->>'city' and active for share;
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
revoke all on function public.checkout(uuid,uuid,jsonb,jsonb,text,int) from public,anon,authenticated;
grant execute on function public.checkout(uuid,uuid,jsonb,jsonb,text,int) to jawda_backend;
create or replace function public.keep_reserved_variant() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
  if not exists (
    select from public.product_variants v
    where (v.id, v.product, v.grams) = (old.id, old.product, old.grams)
  ) and exists (
    select from public.order_items i join public.orders o on o.id=i.order_id
    where i.product = old.product and i.variant = old.id and i.grams = old.grams
      and o.status not in ('delivered', 'cancelled', 'returned')
  ) then
    raise exception 'variant reserved by an open order' using errcode = '23503';
  end if;
  return null;
end;
$$;
revoke all on function public.keep_reserved_variant() from public, anon, authenticated;
commit;
