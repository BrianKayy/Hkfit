begin;
create schema if not exists hk_private;
create table hk_private.staff (
  email text primary key check (email = lower(email)),
  role text not null check (role in ('admin','developer'))
);
insert into hk_private.staff values ('info@hkfitness.ae','admin');
create table hk_private.inventory (
  slug text primary key check (length(trim(slug)) between 1 and 200),
  price_minor integer check (price_minor > 0),
  units integer check (units >= 0),
  revision integer not null default 1
);
alter table hk_private.staff enable row level security;
alter table hk_private.inventory enable row level security;
revoke all on schema hk_private from public, anon, authenticated;
revoke all on all tables in schema hk_private from public, anon, authenticated;

create function public.hk_is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select from auth.users u join hk_private.staff s on s.email = lower(u.email)
    where u.id = auth.uid() and u.email_confirmed_at is not null)
$$;
create function public.hk_catalog() returns table(slug text, price_minor integer, sold_out boolean)
language sql stable security definer set search_path = '' as $$
  select i.slug, i.price_minor, coalesce(i.units = 0,false) from hk_private.inventory i
$$;
create function public.hk_dashboard() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.hk_is_staff() then raise insufficient_privilege; end if;
  return jsonb_build_object(
    'inventory', (select coalesce(jsonb_agg(to_jsonb(i)), '[]') from hk_private.inventory i),
    'registrations', (select count(*) from auth.users where email_confirmed_at >= now() - interval '30 days'),
    'reviews', (select count(*) from public.store_reviews where created_at >= now() - interval '30 days'),
    'rating', (select round(avg(rating),1) from public.store_reviews where created_at >= now() - interval '30 days')
  );
end $$;
create function public.hk_save_inventory(p_slug text, p_price integer, p_units integer, p_revision integer)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.hk_is_staff() then raise insufficient_privilege; end if;
  if p_revision = 0 then
    insert into hk_private.inventory(slug,price_minor,units) values(p_slug,p_price,p_units);
  else
    update hk_private.inventory set price_minor=p_price,units=p_units,revision=revision+1
      where slug=p_slug and revision=p_revision;
    if not found then raise exception 'Inventory changed. Reload before saving.'; end if;
  end if;
end $$;
revoke all on function public.hk_is_staff(), public.hk_catalog(), public.hk_dashboard(), public.hk_save_inventory(text,integer,integer,integer) from public,anon,authenticated;
grant execute on function public.hk_catalog() to anon,authenticated;
grant execute on function public.hk_is_staff(),public.hk_dashboard(),public.hk_save_inventory(text,integer,integer,integer) to authenticated;
commit;
