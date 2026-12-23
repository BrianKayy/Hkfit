create table public.stripe_paid_orders (
  session_id text primary key,
  amount_total bigint not null check (amount_total >= 0),
  live_mode boolean not null,
  recorded_at timestamptz not null default now()
);
alter table public.stripe_paid_orders enable row level security;
revoke all on public.stripe_paid_orders from public, anon, authenticated;
grant select, insert, update on public.stripe_paid_orders to service_role;
