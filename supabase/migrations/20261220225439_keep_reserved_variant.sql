-- A product edit replaces its variants in one transaction. Check the final
-- state so a retained weight can be edited while orders await fulfillment.
create function public.keep_reserved_variant() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if not exists (
    select from public.product_variants v
    where (v.id, v.product, v.grams) = (old.id, old.product, old.grams)
  ) and exists (
    select from public.order_items i join public.orders o on o.id = i.order_id
    where i.product = old.product and i.variant = old.id and i.grams = old.grams
      and o.status not in ('delivered', 'cancelled')
  ) then
    raise exception 'variant reserved by an open order' using errcode = '23503';
  end if;
  return null;
end;
$$;

revoke all on function public.keep_reserved_variant() from public, anon, authenticated;

create constraint trigger keep_reserved_variant
after delete or update of id, product, grams on public.product_variants
deferrable initially deferred for each row
execute function public.keep_reserved_variant();
