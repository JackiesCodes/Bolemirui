-- Storage bucket for animal & health-event photos.
-- Files are keyed as `{farm_id}/{animal_id}/{filename}` so RLS can check
-- the farm segment of the path against the caller's farm membership.

insert into storage.buckets (id, name, public)
values ('farm-photos', 'farm-photos', false)
on conflict (id) do nothing;

create policy "members can read their farm's photos" on storage.objects
  for select using (
    bucket_id = 'farm-photos'
    and (storage.foldername(name))[1] = current_farm_id()::text
  );

create policy "members can upload their farm's photos" on storage.objects
  for insert with check (
    bucket_id = 'farm-photos'
    and (storage.foldername(name))[1] = current_farm_id()::text
  );

create policy "members can delete their farm's photos" on storage.objects
  for delete using (
    bucket_id = 'farm-photos'
    and (storage.foldername(name))[1] = current_farm_id()::text
  );
