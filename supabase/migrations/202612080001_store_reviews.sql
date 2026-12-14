begin;

create table public.store_reviews (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null default auth.uid() unique references auth.users(id) on delete cascade,
  display_name text not null check (length(trim(display_name)) between 1 and 50),
  rating smallint not null check (rating between 1 and 5),
  body text not null check (length(trim(body)) between 1 and 1000),
  created_at timestamptz not null default now()
);

alter table public.store_reviews enable row level security;
revoke all on public.store_reviews from public, anon, authenticated;
grant select (id, display_name, rating, body, created_at) on public.store_reviews to anon, authenticated;
grant insert (display_name, rating, body) on public.store_reviews to authenticated;
create policy read_store_reviews on public.store_reviews for select to anon, authenticated using (true);
create policy submit_own_review on public.store_reviews for insert to authenticated
  with check (author_id = (select auth.uid()));

commit;
