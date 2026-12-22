-- Server actions supply the authenticated profile ID, never a form owner.
alter table public.addresses
  add column postal_code text not null default '' check (postal_code = '' or postal_code ~ '^[0-9]{5}$'),
  add column instructions text not null default '' check (char_length(instructions) <= 500),
  add column is_default boolean not null default false;

-- Preserve existing addresses. Prefer a supported city for the initial default.
update public.addresses set is_default=true where id in (
  select distinct on (a.owner) a.id from public.addresses a
  left join public.delivery_zones z on z.id=a.city
  order by a.owner, (z.id is null), a.id
);
create unique index addresses_one_default on public.addresses(owner) where is_default;

create function public.save_customer_details(actor uuid, operation text, target uuid, payload jsonb)
returns void language plpgsql security invoker set search_path=public,pg_temp as $$
declare
  was_default boolean := false;
  choose boolean;
begin
  -- Serialize default changes and profile writes for one owner.
  perform 1 from profiles where id=actor for update;
  if not found then raise exception 'missing profile'; end if;
  if target is not null then
    select is_default into strict was_default from addresses where id=target and owner=actor for update;
  end if;
  if operation='delete' then
    delete from addresses where id=target and owner=actor;
    if not found then raise exception 'missing address'; end if;
    if was_default then
      update addresses set is_default=true where owner=actor and id=(
        select a.id from addresses a left join delivery_zones z on z.id=a.city
        where a.owner=actor order by (z.id is null), a.id limit 1
      );
    end if;
    return;
  end if;
  if operation='default' then
    perform 1 from addresses a join delivery_zones z on z.id=a.city
      where a.owner=actor and a.id=target for share of z;
    if not found then raise exception 'invalid address'; end if;
    update addresses set is_default=false where owner=actor and is_default;
    update addresses set is_default=true where owner=actor and id=target;
    return;
  end if;
  if operation='profile' then
    update profiles set name=payload->>'name', phone=payload->>'phone' where id=actor;
    if not (payload ? 'city') then return; end if;
    if target is not null and not was_default then raise exception 'default changed'; end if;
  elsif operation <> 'address' then
    raise exception 'invalid operation';
  end if;

  perform 1 from delivery_zones where id=payload->>'city' for share;
  if not found then raise exception 'invalid zone'; end if;
  choose := operation='profile' or was_default or coalesce((payload->>'makeDefault')::boolean,false)
    or not exists(select from addresses where owner=actor and is_default);
  if choose then
    update addresses set is_default=false where owner=actor and is_default;
  end if;
  if target is null then
    insert into addresses(owner,city,address,postal_code,instructions,is_default)
    values(actor,payload->>'city',payload->>'address',payload->>'postalCode',payload->>'notes',choose);
  else
    update addresses set city=payload->>'city',address=payload->>'address',
      postal_code=payload->>'postalCode',instructions=payload->>'notes',is_default=choose
      where owner=actor and id=target;
  end if;
end $$;
revoke all on function public.save_customer_details(uuid,text,uuid,jsonb) from public,anon,authenticated;
grant execute on function public.save_customer_details(uuid,text,uuid,jsonb) to jawda_backend;
