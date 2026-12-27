-- Apply only to the verified HYRAM project. No OWNER is assigned automatically.
begin;
create schema if not exists hyram_internal;
revoke all on schema hyram_internal from public, anon, authenticated;
grant usage on schema hyram_internal to authenticated;
create table if not exists public.hyram_admin_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'owner' check (role = 'owner'),
  owner_slot smallint not null default 1 unique check (owner_slot = 1),
  granted_at timestamptz not null default now()
);
alter table public.hyram_admin_members enable row level security;
revoke all on table public.hyram_admin_members from public, anon, authenticated;
grant select, insert, update, delete on table public.hyram_admin_members to service_role;
-- Internal schema must remain outside the Data API exposed schemas.
create or replace function hyram_internal.is_owner()
returns boolean language sql stable security definer set search_path = ''
as $$
  select auth.uid() is not null
    and not coalesce((auth.jwt()->>'is_anonymous')::boolean,false)
    and exists (
      select 1 from public.hyram_admin_members m
      where m.user_id=auth.uid() and m.role='owner'
    )
$$;
revoke all on function hyram_internal.is_owner() from public, anon, authenticated;
grant execute on function hyram_internal.is_owner() to authenticated;
create or replace function public.hyram_is_owner()
returns boolean language sql stable security invoker set search_path = ''
as $$ select hyram_internal.is_owner() $$;
revoke all on function public.hyram_is_owner() from public, anon, authenticated;
grant execute on function public.hyram_is_owner() to authenticated;
notify pgrst, 'reload schema';
commit;
-- No customer PII or payment access is granted. OWNER enrollment requires explicit identity confirmation.
