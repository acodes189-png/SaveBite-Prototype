-- SaveBite Supabase Postgres Schema
-- Paste and run this entire script in: Supabase Dashboard -> SQL Editor

create table if not exists public.savebite_vendors (
  id text primary key,
  owner_uid text,
  name text not null,
  area text not null,
  local_zone text,
  distance_km double precision not null default 1.0,
  preset_distance_km double precision not null default 1.0,
  lat double precision not null,
  lng double precision not null,
  is_seeded boolean not null default false,
  category_focus text not null default 'Bakery & Meals',
  admin_pin text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.savebite_listings (
  id text primary key,
  vendor_id text not null references public.savebite_vendors(id) on delete cascade,
  title text not null,
  category text not null,
  dietary text not null,
  original_price integer not null,
  discounted_price integer not null,
  stock integer not null,
  initial_stock integer not null,
  created_at bigint not null,
  expires_at bigint not null,
  list_time_sec double precision not null default 15.0,
  status text not null default 'active'
);

create table if not exists public.savebite_reservations (
  id text primary key,
  device_id text not null,
  user_uid text,
  listing_id text not null references public.savebite_listings(id) on delete cascade,
  vendor_id text not null references public.savebite_vendors(id) on delete cascade,
  title text not null,
  vendor_name text not null,
  area text not null,
  category text not null,
  dietary text not null,
  original_price integer not null,
  discounted_price integer not null,
  status text not null,
  pickup_pin text,
  created_at bigint not null,
  paid_at bigint,
  collected_at bigint,
  lock_expires_at bigint not null,
  pickup_expires_at bigint not null
);

-- Enable Row Level Security with prototype policies
alter table public.savebite_vendors enable row level security;
alter table public.savebite_listings enable row level security;
alter table public.savebite_reservations enable row level security;

drop policy if exists "Public read/write vendors" on public.savebite_vendors;
create policy "Public read/write vendors"
  on public.savebite_vendors for all
  using (true)
  with check (true);

drop policy if exists "Public read/write listings" on public.savebite_listings;
create policy "Public read/write listings"
  on public.savebite_listings for all
  using (true)
  with check (true);

drop policy if exists "Public read/write reservations" on public.savebite_reservations;
create policy "Public read/write reservations"
  on public.savebite_reservations for all
  using (true)
  with check (true);

-- Enable Realtime updates across Consumer and Vendor Portals
alter publication supabase_realtime add table public.savebite_vendors;
alter publication supabase_realtime add table public.savebite_listings;
alter publication supabase_realtime add table public.savebite_reservations;
