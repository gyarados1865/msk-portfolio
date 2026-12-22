create table if not exists public.content_items (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('project', 'certification', 'experience')),
  slug text not null unique,
  payload jsonb not null default '{}'::jsonb,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.content_items enable row level security;

create table if not exists public.admin_owner (
  user_id uuid primary key
);

alter table public.admin_owner enable row level security;

create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admin_owner where user_id = auth.uid());
$$;

revoke all on function public.is_owner() from public;
grant execute on function public.is_owner() to anon, authenticated;

create policy "published content is public"
  on public.content_items for select
  using (is_published = true or public.is_owner());

create policy "owner can insert content"
  on public.content_items for insert
  with check (public.is_owner());

create policy "owner can update content"
  on public.content_items for update
  using (public.is_owner())
  with check (public.is_owner());

create policy "owner can delete content"
  on public.content_items for delete
  using (public.is_owner());
