begin;
alter table hk_private.inventory add column sizes text[];
create function public.hk_save_inventory(p_slug text,p_price integer,p_units integer,p_revision integer,p_availability text,p_sizes text[]) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.hk_is_staff() then raise insufficient_privilege; end if;
  if cardinality(p_sizes)>32 or exists(select from unnest(p_sizes) s where s is null or length(trim(s)) not between 1 and 32 or s<>trim(s) or position(',' in s)>0)
    or exists(select from unnest(p_sizes) s group by lower(s) having count(*)>1) then raise exception 'Invalid size list'; end if;
  perform public.hk_save_inventory(p_slug,p_price,p_units,p_revision,p_availability);
  update hk_private.inventory set sizes=p_sizes where slug=p_slug;
end $$;
drop function public.hk_catalog();
create function public.hk_catalog() returns table(slug text,price_minor integer,sold_out boolean,availability text,sizes text[])
language sql stable security definer set search_path = '' as $$
  select i.slug,i.price_minor,coalesce(i.units=0,false) or i.availability in ('unavailable','sold_out'),
    case when i.units=0 and i.availability <> 'unavailable' then 'sold_out' else i.availability end,i.sizes
  from hk_private.inventory i
$$;
revoke all on function public.hk_catalog(),public.hk_save_inventory(text,integer,integer,integer,text,text[]) from public,anon,authenticated;
grant execute on function public.hk_catalog() to anon,authenticated;
grant execute on function public.hk_save_inventory(text,integer,integer,integer,text,text[]) to authenticated;
commit;
