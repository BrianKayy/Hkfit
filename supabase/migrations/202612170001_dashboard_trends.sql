begin;
alter table hk_private.inventory add column availability text;
update hk_private.inventory set availability = case when units = 0 then 'sold_out' else 'available' end;
alter table hk_private.inventory alter column availability set default 'available',
  alter column availability set not null,
  add constraint inventory_availability check (availability in ('available','unavailable','sold_out','limited'));

create or replace function public.hk_dashboard() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  today date := (now() at time zone 'Asia/Dubai')::date;
  result jsonb;
begin
  if not public.hk_is_staff() then raise insufficient_privilege; end if;
  with days as (select today - n as day from generate_series(0,29) n),
  accounts as (
    select (email_confirmed_at at time zone 'Asia/Dubai')::date as day, count(*) as registrations
    from auth.users where email_confirmed_at >= ((today-29)::timestamp at time zone 'Asia/Dubai') group by 1
  ), feedback as (
    select (created_at at time zone 'Asia/Dubai')::date as day, count(*) as reviews, sum(rating) as stars
    from public.store_reviews where created_at >= ((today-29)::timestamp at time zone 'Asia/Dubai') group by 1
  )
  select jsonb_build_object(
    'inventory',(select coalesce(jsonb_agg(to_jsonb(i)),'[]') from hk_private.inventory i),
    'registrations',coalesce(sum(registrations),0),'reviews',coalesce(sum(reviews),0),
    'rating',round(sum(stars)/nullif(sum(reviews),0),1),
    'days',jsonb_agg(jsonb_build_object('day',day,'registrations',coalesce(registrations,0),
      'reviews',coalesce(reviews,0),'rating',round(stars::numeric/nullif(reviews,0),1)) order by day)
  ) into result from days left join accounts using(day) left join feedback using(day);
  return result;
end $$;

drop function public.hk_catalog();
create function public.hk_catalog() returns table(slug text, price_minor integer, sold_out boolean, availability text)
language sql stable security definer set search_path = '' as $$
  select i.slug,i.price_minor,coalesce(i.units=0,false) or i.availability in ('unavailable','sold_out'),
    case when i.units=0 and i.availability <> 'unavailable' then 'sold_out' else i.availability end
  from hk_private.inventory i
$$;
create function public.hk_save_inventory(p_slug text,p_price integer,p_units integer,p_revision integer,p_availability text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.hk_is_staff() then raise insufficient_privilege; end if;
  if p_units=0 and p_availability in ('available','limited') then
    raise exception 'Available items require positive or untracked stock.';
  end if;
  perform public.hk_save_inventory(p_slug,p_price,p_units,p_revision);
  update hk_private.inventory set availability=p_availability where slug=p_slug;
end $$;
revoke all on function public.hk_catalog(),public.hk_save_inventory(text,integer,integer,integer,text) from public,anon,authenticated;
grant execute on function public.hk_catalog() to anon,authenticated;
grant execute on function public.hk_save_inventory(text,integer,integer,integer,text) to authenticated;
commit;
