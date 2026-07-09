-- BolemiRui — core schema
-- Multi-tenant model: every authenticated user owns (or belongs to) one farm.
-- All operational data is scoped by farm_id and protected by row-level security.

create extension if not exists "pgcrypto";

-- ─────────────────────────────────────────────────────────────────────────
-- Farms & profiles
-- ─────────────────────────────────────────────────────────────────────────

create table farms (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'My Farm',
  owner_id uuid not null references auth.users(id) on delete cascade,
  unit_system text not null default 'kg' check (unit_system in ('kg', 'lb')),
  currency text not null default 'USD',
  created_at timestamptz not null default now()
);

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  farm_id uuid references farms(id) on delete cascade,
  full_name text,
  role text not null default 'owner' check (role in ('owner', 'manager', 'worker')),
  created_at timestamptz not null default now()
);

-- Gestation/incubation lengths are configurable per farm, not hardcoded.
create table species_settings (
  id uuid primary key default gen_random_uuid(),
  farm_id uuid not null references farms(id) on delete cascade,
  species text not null check (species in ('cattle', 'goat', 'sheep', 'chicken', 'other')),
  gestation_days int,
  incubation_days int,
  unique (farm_id, species)
);

-- ─────────────────────────────────────────────────────────────────────────
-- Animals & batches (poultry/group tracking)
-- ─────────────────────────────────────────────────────────────────────────

create table animals (
  id uuid primary key default gen_random_uuid(),
  farm_id uuid not null references farms(id) on delete cascade,
  tag_id text not null,
  species text not null check (species in ('cattle', 'goat', 'sheep', 'chicken', 'other')),
  breed text,
  sex text check (sex in ('male', 'female', 'unknown')) default 'unknown',
  dob date,
  dob_estimated boolean not null default false,
  status text not null default 'active' check (status in ('active', 'sold', 'deceased', 'culled')),
  location text,
  dam_id uuid references animals(id) on delete set null,
  sire_id uuid references animals(id) on delete set null,
  purchase_price numeric(12, 2),
  sale_price numeric(12, 2),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (farm_id, tag_id)
);

create table animal_photos (
  id uuid primary key default gen_random_uuid(),
  animal_id uuid not null references animals(id) on delete cascade,
  storage_path text not null,
  created_at timestamptz not null default now()
);

create table weight_logs (
  id uuid primary key default gen_random_uuid(),
  animal_id uuid not null references animals(id) on delete cascade,
  date date not null default current_date,
  weight_kg numeric(10, 2) not null,
  notes text,
  created_at timestamptz not null default now()
);

create table batches (
  id uuid primary key default gen_random_uuid(),
  farm_id uuid not null references farms(id) on delete cascade,
  name text not null,
  species text not null default 'chicken' check (species in ('cattle', 'goat', 'sheep', 'chicken', 'other')),
  count int not null default 0,
  location text,
  status text not null default 'active' check (status in ('active', 'sold', 'disbanded')),
  notes text,
  created_at timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────────────────
-- Health records (vaccination / treatment / vet visit / illness / death)
-- One unified, typed table keeps global + per-animal health log queries simple.
-- ─────────────────────────────────────────────────────────────────────────

create table health_events (
  id uuid primary key default gen_random_uuid(),
  farm_id uuid not null references farms(id) on delete cascade,
  animal_id uuid references animals(id) on delete cascade,
  batch_id uuid references batches(id) on delete cascade,
  type text not null check (type in ('vaccination', 'treatment', 'vet_visit', 'illness', 'death')),
  date date not null default current_date,

  -- vaccination
  vaccine_name text,
  next_due_date date,

  -- treatment
  medication text,
  dosage text,
  administered_by text,
  withdrawal_days int,
  withdrawal_until date,

  -- vet visit
  reason text,
  diagnosis text,
  cost numeric(12, 2),
  vet_contact text,

  -- illness
  description text,
  resolved boolean not null default false,

  -- death
  cause text,

  photos text[] not null default '{}',
  notes text,
  created_at timestamptz not null default now(),

  constraint health_event_target check (animal_id is not null or batch_id is not null)
);

-- ─────────────────────────────────────────────────────────────────────────
-- Breeding & pregnancy tracking
-- ─────────────────────────────────────────────────────────────────────────

create table breeding_events (
  id uuid primary key default gen_random_uuid(),
  farm_id uuid not null references farms(id) on delete cascade,
  dam_id uuid not null references animals(id) on delete cascade,
  sire_id uuid references animals(id) on delete set null,
  batch_id uuid references batches(id) on delete set null,
  date_bred date not null,
  method text not null default 'natural' check (method in ('natural', 'ai')),
  expected_due_date date,
  pregnancy_status text not null default 'unconfirmed'
    check (pregnancy_status in ('unconfirmed', 'confirmed', 'not_pregnant', 'birthed')),
  notes text,
  created_at timestamptz not null default now()
);

create table births (
  id uuid primary key default gen_random_uuid(),
  breeding_event_id uuid references breeding_events(id) on delete set null,
  dam_id uuid not null references animals(id) on delete cascade,
  date date not null default current_date,
  offspring_count int not null default 1,
  birth_weights numeric(10, 2)[] not null default '{}',
  complications text,
  notes text,
  created_at timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────────────────
-- Feed & inventory
-- ─────────────────────────────────────────────────────────────────────────

create table feed_items (
  id uuid primary key default gen_random_uuid(),
  farm_id uuid not null references farms(id) on delete cascade,
  name text not null,
  type text,
  quantity_on_hand numeric(12, 2) not null default 0,
  unit text not null default 'kg',
  low_stock_threshold numeric(12, 2),
  created_at timestamptz not null default now()
);

create table feed_logs (
  id uuid primary key default gen_random_uuid(),
  farm_id uuid not null references farms(id) on delete cascade,
  feed_item_id uuid not null references feed_items(id) on delete cascade,
  log_type text not null check (log_type in ('consumption', 'purchase')),
  quantity numeric(12, 2) not null,
  date date not null default current_date,
  animal_id uuid references animals(id) on delete set null,
  batch_id uuid references batches(id) on delete set null,
  group_name text,
  cost numeric(12, 2),
  supplier text,
  notes text,
  created_at timestamptz not null default now()
);

create table equipment_items (
  id uuid primary key default gen_random_uuid(),
  farm_id uuid not null references farms(id) on delete cascade,
  name text not null,
  quantity int not null default 1,
  notes text,
  created_at timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────────────────
-- Finances
-- ─────────────────────────────────────────────────────────────────────────

create table financial_transactions (
  id uuid primary key default gen_random_uuid(),
  farm_id uuid not null references farms(id) on delete cascade,
  txn_type text not null check (txn_type in ('expense', 'income')),
  category text not null,
  amount numeric(12, 2) not null,
  date date not null default current_date,
  animal_id uuid references animals(id) on delete set null,
  description text,
  created_at timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────────────────
-- Reminders
-- ─────────────────────────────────────────────────────────────────────────

create table reminders (
  id uuid primary key default gen_random_uuid(),
  farm_id uuid not null references farms(id) on delete cascade,
  title text not null,
  reminder_type text not null default 'custom'
    check (reminder_type in ('custom', 'vaccination', 'breeding', 'feed_restock', 'vet_visit')),
  due_date date not null,
  recurring boolean not null default false,
  recurrence_interval_days int,
  animal_id uuid references animals(id) on delete cascade,
  batch_id uuid references batches(id) on delete cascade,
  completed boolean not null default false,
  notes text,
  created_at timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────────────────
-- Indexes
-- ─────────────────────────────────────────────────────────────────────────

create index animals_farm_id_idx on animals(farm_id);
create index animals_status_idx on animals(farm_id, status);
create index animals_species_idx on animals(farm_id, species);
create index weight_logs_animal_id_idx on weight_logs(animal_id);
create index health_events_farm_id_idx on health_events(farm_id);
create index health_events_animal_id_idx on health_events(animal_id);
create index health_events_next_due_date_idx on health_events(next_due_date) where next_due_date is not null;
create index breeding_events_farm_id_idx on breeding_events(farm_id);
create index breeding_events_due_date_idx on breeding_events(expected_due_date);
create index feed_logs_farm_id_idx on feed_logs(farm_id);
create index financial_transactions_farm_id_idx on financial_transactions(farm_id);
create index reminders_farm_id_idx on reminders(farm_id, completed, due_date);
create index batches_farm_id_idx on batches(farm_id);

-- ─────────────────────────────────────────────────────────────────────────
-- updated_at trigger for animals
-- ─────────────────────────────────────────────────────────────────────────

create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger animals_set_updated_at
  before update on animals
  for each row execute function set_updated_at();

-- ─────────────────────────────────────────────────────────────────────────
-- New user → farm + profile + default species settings
-- ─────────────────────────────────────────────────────────────────────────

create or replace function handle_new_user()
returns trigger as $$
declare
  new_farm_id uuid;
begin
  insert into farms (name, owner_id)
  values (coalesce(new.raw_user_meta_data ->> 'farm_name', 'My Farm'), new.id)
  returning id into new_farm_id;

  insert into profiles (id, farm_id, full_name, role)
  values (new.id, new_farm_id, new.raw_user_meta_data ->> 'full_name', 'owner');

  insert into species_settings (farm_id, species, gestation_days, incubation_days)
  values
    (new_farm_id, 'cattle', 283, null),
    (new_farm_id, 'goat', 150, null),
    (new_farm_id, 'sheep', 152, null),
    (new_farm_id, 'chicken', null, 21);

  return new;
end;
$$ language plpgsql security definer set search_path = public;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();
