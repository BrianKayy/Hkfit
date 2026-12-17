begin;
create table hk_private.dashboard_owner (
  singleton boolean primary key default true check (singleton),
  user_id uuid unique not null references auth.users(id) on delete cascade
);
alter table hk_private.dashboard_owner enable row level security;
revoke all on hk_private.dashboard_owner from public, anon, authenticated;

do $$
declare owner_id uuid;
begin
  select id into strict owner_id from auth.users
    where lower(email) = 'info@hkfitness.ae' and email_confirmed_at is not null;
  insert into hk_private.dashboard_owner(user_id) values (owner_id);
end $$;

create or replace function public.hk_is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from hk_private.dashboard_owner o join auth.users u on u.id = o.user_id
    where o.user_id = auth.uid() and u.email_confirmed_at is not null
      and lower(u.email) = 'info@hkfitness.ae'
  )
$$;
commit;
