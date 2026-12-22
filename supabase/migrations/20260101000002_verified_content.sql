-- Anonymous access must enforce the same verification gate as the build.
alter policy "published content is public" on public.content_items
  using (
    (is_published and payload -> 'verified' = 'true'::jsonb)
    or public.is_owner()
  );

revoke all on public.admin_owner from anon, authenticated;
revoke all on public.content_items from anon, authenticated;
grant select on public.content_items to anon;
grant select, insert, update, delete on public.content_items to authenticated;
