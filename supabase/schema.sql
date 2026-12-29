-- Layung Coffee Roastery — PostgreSQL / Supabase Production Schema
-- Paste and run in Supabase SQL Editor or Neon/PostgreSQL when database is ready.

create extension if not exists "pgcrypto";

-- 1. Admin Users (RBAC: superadmin vs admin_operasional)
create table if not exists admin_users (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  name text not null,
  role text not null check (role in ('superadmin', 'admin_operasional')),
  password_hash text not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Cafe Tables (T01 - T12)
create table if not exists cafe_tables (
  id text primary key,
  table_number text not null unique,
  zone text not null check (zone in ('Indoor', 'Bar', 'Outdoor')),
  capacity integer not null default 2,
  status text not null default 'available' check (status in ('available', 'occupied', 'billing')),
  updated_at timestamptz not null default now()
);

-- 3. Menu Items
create table if not exists menu_items (
  id text primary key,
  name text not null,
  category text not null,
  description text not null default '',
  price integer not null check (price >= 0),
  image text not null default '',
  tag text null,
  available boolean not null default true,
  customizable boolean not null default false,
  extra_shot_price integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Orders (QR Table + POS + Payment Proof Verification)
create table if not exists orders (
  id text primary key,
  order_number text not null unique,
  source text not null check (source in ('table_qr', 'pos_dine_in', 'pos_takeaway')),
  table_id text null references cafe_tables(id) on delete set null,
  table_number text null,
  customer_name text not null,
  items jsonb not null default '[]'::jsonb,
  subtotal integer not null,
  tax_rate numeric(4,2) not null default 0.10,
  tax_amount integer not null,
  payment_fee integer not null default 0,
  total integer not null,
  status text not null default 'pending' check (status in ('pending', 'preparing', 'ready', 'completed', 'cancelled')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'pending_verification', 'paid', 'rejected')),
  payment_method text null check (payment_method in ('cash', 'qris', 'card', 'manual_transfer')),
  payment_channel text null,
  payment_proof_url text null,
  payment_rejection_reason text null,
  amount_paid integer null,
  change_amount integer null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  paid_at timestamptz null
);

create index if not exists idx_orders_table_id on orders(table_id);
create index if not exists idx_orders_status on orders(status);
create index if not exists idx_orders_payment_status on orders(payment_status);
create index if not exists idx_orders_created_at on orders(created_at desc);

-- 5. Event Bookings
create table if not exists event_bookings (
  id text primary key,
  booking_code text not null unique,
  pic_name text not null,
  organization_name text not null default '',
  phone text not null,
  email text not null default '',
  event_type text not null,
  event_date date not null,
  start_time text not null default '10:00',
  duration_hours integer not null default 3,
  guest_count integer not null,
  preferred_space text not null,
  catering_package text not null,
  notes text not null default '',
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'completed', 'declined')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. Store CMS & Payment Settings (singleton row id = 1)
create table if not exists cms_settings (
  id integer primary key default 1 check (id = 1),
  brand_full_name text not null,
  address text not null,
  hours text not null,
  hours_short text not null,
  is_open_now boolean not null default true,
  announcement_text text not null default '',
  spotlight_title text not null default '',
  spotlight_description text not null default '',
  spotlight_price integer not null default 0,
  instagram_handle text not null default '',
  whatsapp_url text not null default '',
  payment_config jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 7. Career Job Openings & Applications (for rapid / urgent hiring)
create table if not exists career_jobs (
  id text primary key,
  title text not null,
  department text not null,
  employment_type text not null,
  location text not null default 'Arcamanik, Bandung',
  urgent boolean not null default false,
  is_open boolean not null default true,
  summary text not null default '',
  responsibilities jsonb not null default '[]'::jsonb,
  requirements jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists career_applications (
  id text primary key,
  job_id text null references career_jobs(id) on delete set null,
  job_title text not null,
  full_name text not null,
  phone text not null,
  email text not null default '',
  experience_summary text not null default '',
  cv_url text not null default '',
  availability text not null default '',
  status text not null default 'new' check (status in ('new', 'reviewing', 'interview', 'hired', 'declined')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
