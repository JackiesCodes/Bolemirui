-- Row-level security: every farm's data is only visible/writable by its members.
-- `profiles.farm_id` is the source of truth for membership (ready for the
-- future multi-user/roles phase — just add more profile rows per farm).

create or replace function current_farm_id()
returns uuid as $$
  select farm_id from profiles where id = auth.uid();
$$ language sql stable security definer set search_path = public;

alter table farms enable row level security;
alter table profiles enable row level security;
alter table species_settings enable row level security;
alter table animals enable row level security;
alter table animal_photos enable row level security;
alter table weight_logs enable row level security;
alter table batches enable row level security;
alter table health_events enable row level security;
alter table breeding_events enable row level security;
alter table births enable row level security;
alter table feed_items enable row level security;
alter table feed_logs enable row level security;
alter table equipment_items enable row level security;
alter table financial_transactions enable row level security;
alter table reminders enable row level security;

-- farms
create policy "members can view their farm" on farms
  for select using (id = current_farm_id());
create policy "owner can update their farm" on farms
  for update using (owner_id = auth.uid());

-- profiles
create policy "members can view profiles on their farm" on profiles
  for select using (farm_id = current_farm_id());
create policy "users can update their own profile" on profiles
  for update using (id = auth.uid());

-- species_settings
create policy "members can manage species settings" on species_settings
  for all using (farm_id = current_farm_id()) with check (farm_id = current_farm_id());

-- animals
create policy "members can manage animals" on animals
  for all using (farm_id = current_farm_id()) with check (farm_id = current_farm_id());

-- animal_photos (scoped via parent animal's farm)
create policy "members can manage animal photos" on animal_photos
  for all using (
    exists (select 1 from animals a where a.id = animal_photos.animal_id and a.farm_id = current_farm_id())
  ) with check (
    exists (select 1 from animals a where a.id = animal_photos.animal_id and a.farm_id = current_farm_id())
  );

-- weight_logs
create policy "members can manage weight logs" on weight_logs
  for all using (
    exists (select 1 from animals a where a.id = weight_logs.animal_id and a.farm_id = current_farm_id())
  ) with check (
    exists (select 1 from animals a where a.id = weight_logs.animal_id and a.farm_id = current_farm_id())
  );

-- batches
create policy "members can manage batches" on batches
  for all using (farm_id = current_farm_id()) with check (farm_id = current_farm_id());

-- health_events
create policy "members can manage health events" on health_events
  for all using (farm_id = current_farm_id()) with check (farm_id = current_farm_id());

-- breeding_events
create policy "members can manage breeding events" on breeding_events
  for all using (farm_id = current_farm_id()) with check (farm_id = current_farm_id());

-- births (scoped via dam's farm)
create policy "members can manage births" on births
  for all using (
    exists (select 1 from animals a where a.id = births.dam_id and a.farm_id = current_farm_id())
  ) with check (
    exists (select 1 from animals a where a.id = births.dam_id and a.farm_id = current_farm_id())
  );

-- feed_items
create policy "members can manage feed items" on feed_items
  for all using (farm_id = current_farm_id()) with check (farm_id = current_farm_id());

-- feed_logs
create policy "members can manage feed logs" on feed_logs
  for all using (farm_id = current_farm_id()) with check (farm_id = current_farm_id());

-- equipment_items
create policy "members can manage equipment items" on equipment_items
  for all using (farm_id = current_farm_id()) with check (farm_id = current_farm_id());

-- financial_transactions
create policy "members can manage financial transactions" on financial_transactions
  for all using (farm_id = current_farm_id()) with check (farm_id = current_farm_id());

-- reminders
create policy "members can manage reminders" on reminders
  for all using (farm_id = current_farm_id()) with check (farm_id = current_farm_id());
