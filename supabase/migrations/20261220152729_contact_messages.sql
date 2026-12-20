create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  full_name text not null check (length(full_name) <= 120),
  email text not null check (length(email) between 3 and 254),
  phone text not null check (phone = '' or phone ~ '^[+]?[0-9]{8,15}$'),
  message text not null check (length(btrim(message)) between 3 and 4000),
  locale text not null check (locale in ('fr','ar')),
  source_key text check (length(source_key) = 64)
);
create index contact_inbox on public.contact_messages(created_at desc, id desc);
create index contact_by_email on public.contact_messages(email, created_at desc);
create index contact_by_source on public.contact_messages(source_key, created_at desc)
  where source_key is not null;

alter table public.contact_messages enable row level security;
revoke all on public.contact_messages from public, anon, authenticated;
grant select, insert(full_name,email,phone,message,locale,source_key)
  on public.contact_messages to jawda_backend;
create policy server_inbox on public.contact_messages for select
  to jawda_backend using (true);
create policy server_submission on public.contact_messages for insert
  to jawda_backend with check (true);

-- Serialize competing submissions before checking the rolling window.
-- Separate lock namespaces keep e-mail and network limits independent.
create function public.submit_contact(
  sender_name text, sender_email text, sender_phone text, content text,
  language_code text, network_key text
) returns boolean language plpgsql security invoker
set search_path = pg_catalog, pg_temp as $$
declare
  since timestamptz := now() - interval '15 minutes';
  address text := lower(btrim(sender_email));
begin
  perform pg_advisory_xact_lock(901, hashtext(address));
  if network_key is not null then
    perform pg_advisory_xact_lock(902, hashtext(network_key));
    if (select count(*) from public.contact_messages
        where source_key=network_key and created_at>=since) >= 10 then
      return false;
    end if;
  end if;
  if (select count(*) from public.contact_messages
      where email=address and created_at>=since) >= 3 then
    return false;
  end if;
  -- A retry immediately after a successful submission is idempotent.
  if exists (select 1 from public.contact_messages where email=address
      and created_at >= now() - interval '60 seconds'
      and message=content and phone=sender_phone and full_name=sender_name) then
    return true;
  end if;
  insert into public.contact_messages(full_name,email,phone,message,locale,source_key)
    values(sender_name,address,sender_phone,content,language_code,network_key);
  return true;
end $$;
revoke all on function public.submit_contact from public, anon, authenticated;
grant execute on function public.submit_contact to jawda_backend;
