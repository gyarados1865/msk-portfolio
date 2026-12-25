-- About, skills and contact become editable. Each has exactly one record,
-- whose slug equals its kind.
alter table public.content_items
  drop constraint content_items_kind_check,
  add constraint content_items_kind_check
    check (kind in ('project', 'certification', 'experience', 'about', 'skills', 'contact')),
  add constraint content_items_single_records
    check (kind not in ('about', 'skills', 'contact') or slug = kind);

-- PDF is allowed for the CV.
update storage.buckets
set allowed_mime_types = array['image/png', 'image/jpeg', 'image/webp', 'image/avif', 'application/pdf']
where id = 'content-media';
