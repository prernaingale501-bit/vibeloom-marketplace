-- Supabase PostgreSQL Schema & Row Level Security (RLS) for VIBE // LOOM
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'customer' check (role in ('customer', 'vendor', 'admin')),
  created_at timestamptz default now()
);

create table if not exists public.vendors (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  store_name text not null,
  gstin text,
  commission_rate numeric(5,2) not null default 12.00,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.vendors(id) on delete cascade,
  title text not null,
  brand text not null,
  category text not null,
  price numeric(10,2) not null,
  mrp numeric(10,2) not null,
  stock integer not null default 0,
  approved boolean not null default false,
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;
alter table public.vendors enable row level security;
alter table public.products enable row level security;

-- Only approved products from approved vendors are publicly readable
create policy "Public read approved products"
on public.products for select
using (
  approved = true
  and exists (
    select 1 from public.vendors v
    where v.id = products.vendor_id and v.status = 'approved'
  )
);

-- Only approved vendors can insert their own products
create policy "Approved vendors publish products"
on public.products for insert
with check (
  exists (
    select 1 from public.vendors v
    where v.id = products.vendor_id
      and v.owner_id = auth.uid()
      and v.status = 'approved'
  )
);

-- Admins have full access
create policy "Admins full access products"
on public.products for all
using (
  exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  )
);
