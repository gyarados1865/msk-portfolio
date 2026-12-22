insert into storage.buckets (id, name, public)
values ('content-media', 'content-media', true)
on conflict (id) do update set public = excluded.public;

create policy "public can read content media"
  on storage.objects for select
  using (bucket_id = 'content-media');

create policy "owner can upload content media"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'content-media' and public.is_owner());

create policy "owner can update content media"
  on storage.objects for update to authenticated
  using (bucket_id = 'content-media' and public.is_owner())
  with check (bucket_id = 'content-media' and public.is_owner());

create policy "owner can delete content media"
  on storage.objects for delete to authenticated
  using (bucket_id = 'content-media' and public.is_owner());
