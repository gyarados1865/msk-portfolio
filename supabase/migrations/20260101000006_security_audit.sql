-- Stops scripts from inflating the visitor numbers without end. A page counts
-- at most 1,000 views per source each day, far above real traffic here.
create or replace function public.count_visit(
  page text,
  came_from text default 'Direct',
  new_visitor boolean default false
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if page is null or not (
    page in ('/', '/about', '/projects', '/experience', '/certifications', '/skills', '/contact')
    or exists (
      select 1 from public.content_items
      where is_published
        and page = case kind
          when 'project' then '/projects/'
          when 'experience' then '/experience/'
          when 'certification' then '/certifications/'
        end || slug
    )
  ) then
    return;
  end if;
  insert into public.site_visits as visit (day, path, source, views, visitors)
  values (
    (now() at time zone 'Asia/Karachi')::date,
    page,
    case
      when came_from in ('Direct', 'Google', 'LinkedIn', 'GitHub', 'WhatsApp', 'Instagram', 'Facebook')
      then came_from
      else 'Other'
    end,
    1,
    case when new_visitor then 1 else 0 end
  )
  on conflict (day, path, source) do update
  set views = visit.views + 1,
      visitors = visit.visitors + excluded.visitors
  where visit.views < 1000;
end;
$$;

-- The function already names every schema it uses.
alter function public.is_owner() set search_path = '';
