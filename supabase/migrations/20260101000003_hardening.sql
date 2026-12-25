-- The bucket is public, so images load by URL without a select policy. A
-- public select policy would also let anyone list files for hidden records.
drop policy "public can read content media" on storage.objects;

create policy "owner can list content media"
  on storage.objects for select to authenticated
  using (bucket_id = 'content-media' and public.is_owner());

update storage.buckets
set file_size_limit = 5242880,
    allowed_mime_types = array['image/png', 'image/jpeg', 'image/webp', 'image/avif']
where id = 'content-media';

-- Reject rows that would otherwise break the site build.
alter table public.content_items
  add constraint content_items_slug_format
    check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  add constraint content_items_payload_object
    check (jsonb_typeof(payload) = 'object'),
  add constraint content_items_published_is_verified
    check (not is_published or coalesce(payload -> 'verified' = 'true'::jsonb, false));

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke all on function public.touch_updated_at() from public, anon, authenticated;

create trigger content_items_touch_updated_at
  before update on public.content_items
  for each row execute function public.touch_updated_at();
