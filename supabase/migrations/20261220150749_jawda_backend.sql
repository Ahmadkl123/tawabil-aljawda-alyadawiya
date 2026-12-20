-- Provision a login separately. Never put its credential in migration history.
create role jawda_backend nologin noinherit;
grant usage on schema public to jawda_backend;
grant select, insert, update, delete on public.addresses, public.products,
  public.categories, public.product_variants, public.product_images,
  public.banners, public.coupons, public.delivery_zones, public.recipes,
  public.instagram to jawda_backend;
grant select, insert, delete on public.wishlists to jawda_backend;
grant select, insert on public.order_items to jawda_backend;
grant select, insert, update(status) on public.orders to jawda_backend;
grant select, insert, update(name,email,notes) on public.customers to jawda_backend;
grant select, insert(id), update(name,phone) on public.profiles to jawda_backend;
grant select, update(data,free_at) on public.settings to jawda_backend;
grant select, insert(order_id,product,author,body,rating), update(verified)
  on public.reviews to jawda_backend;
grant insert(email), select(email) on public.newsletter to jawda_backend;
grant execute on function public.checkout, public.update_status,
  public.write_products to jawda_backend;

-- Only the server connection can use these policies. Column grants above
-- keep role changes and immutable order values outside its permission set.
do $$
declare t text;
begin
  foreach t in array array['profiles','addresses','categories','products',
    'product_variants','product_images','wishlists','customers','coupons',
    'delivery_zones','settings','orders','order_items','reviews','recipes',
    'instagram','banners','newsletter']
  loop
    execute format('create policy server_access on public.%I for all to jawda_backend using (true) with check (true)', t);
  end loop;
end $$;
