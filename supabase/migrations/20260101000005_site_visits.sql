-- Daily visit totals. Nothing about an individual visitor is stored: no IP
-- address, device or identifier, only how many views and visitors there were.
create table public.site_visits (
  day date not null,
  path text not null,
  source text not null,
  views integer not null default 0,
  visitors integer not null default 0,
  primary key (day, path, source)
);

alter table public.site_visits enable row level security;
revoke all on public.site_visits from public, anon, authenticated;
grant select on public.site_visits to authenticated;
grant all on public.site_visits to service_role;

create policy "owner can read visits"
  on public.site_visits for select to authenticated
  using (public.is_owner());

-- The only way to add a visit. Unknown pages and sources are ignored or
-- grouped, so strangers cannot fill the table with made-up rows.
create function public.count_visit(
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
      visitors = visit.visitors + excluded.visitors;
end;
$$;

revoke all on function public.count_visit(text, text, boolean) from public;
grant execute on function public.count_visit(text, text, boolean) to anon, authenticated;
