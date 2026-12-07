-- ============================================================================
-- PORTOFOLIO BENTO
-- Supabase PostgreSQL schema + RLS + Storage policies + Realtime publication
-- Run this entire file once in Supabase Dashboard > SQL Editor > New query.
-- Designed for a NEW, dedicated Supabase project.
-- No personal records, awards, experiences, or sample content are inserted.
-- ============================================================================

begin;

grant usage on schema public to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 1. ADMIN ALLOWLIST
-- Only the Auth user whose UUID is inserted here can manage portfolio content.
-- Add the admin UUID manually AFTER creating the Auth user in the Dashboard.
-- ---------------------------------------------------------------------------
create table if not exists public.portfolio_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.portfolio_admins enable row level security;
revoke all on table public.portfolio_admins from anon, authenticated;
grant select on table public.portfolio_admins to authenticated;

drop policy if exists "portfolio_admins_read_own_record" on public.portfolio_admins;
create policy "portfolio_admins_read_own_record"
  on public.portfolio_admins
  for select
  to authenticated
  using (user_id = (select auth.uid()));

-- SECURITY INVOKER is intentional. The function can only see the caller's own
-- allowlist row because portfolio_admins has its own RLS policy above.
create or replace function public.is_portfolio_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select exists (
    select 1
    from public.portfolio_admins as pa
    where pa.user_id = (select auth.uid())
  );
$$;

grant execute on function public.is_portfolio_admin() to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 2. PROFILE (one row only)
-- ---------------------------------------------------------------------------
create table if not exists public.site_profile (
  id smallint primary key default 1 check (id = 1),
  full_name text,
  headline text,
  tagline text,
  about text,
  location text,
  email text,
  phone text,
  whatsapp text,
  linkedin_url text,
  github_url text,
  instagram_url text,
  website_url text,
  profile_image_path text,
  resume_path text,
  marquee_text text,
  is_published boolean not null default true,
  updated_at timestamptz not null default now()
);

insert into public.site_profile (id)
values (1)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- 3. PORTFOLIO CONTENT TABLES
-- All content starts empty. sort_order ascending controls display order.
-- is_published=false keeps an entry as a private draft.
-- ---------------------------------------------------------------------------
create table if not exists public.education (
  id uuid primary key default gen_random_uuid(),
  institution text not null,
  degree text,
  field_of_study text,
  location text,
  start_date date,
  end_date date,
  grade text,
  description text,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  position text not null,
  company text not null,
  employment_type text,
  location text,
  start_date date,
  end_date date,
  is_current boolean not null default false,
  description text,
  highlights text,
  image_path text,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  organization text not null,
  role text,
  location text,
  start_date date,
  end_date date,
  is_current boolean not null default false,
  description text,
  highlights text,
  image_path text,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  issuer text,
  category text,
  achievement_date date,
  description text,
  credential_url text,
  image_path text,
  file_path text,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.certifications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  issuer text,
  issue_date date,
  expiry_date date,
  credential_id text,
  credential_url text,
  description text,
  image_path text,
  file_path text,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text,
  role text,
  start_date date,
  end_date date,
  description text,
  tools text,
  project_url text,
  repository_url text,
  image_path text,
  file_path text,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text,
  level text,
  icon text,
  description text,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.publications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  authors text,
  publication_name text,
  publication_type text,
  publication_date date,
  doi_url text,
  publication_url text,
  abstract text,
  file_path text,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.gallery (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  caption text,
  taken_at date,
  image_path text not null,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Small composite indexes keep published listing and admin ordering efficient.
create index if not exists idx_education_public_sort on public.education (is_published, sort_order, created_at desc);
create index if not exists idx_experiences_public_sort on public.experiences (is_published, sort_order, created_at desc);
create index if not exists idx_organizations_public_sort on public.organizations (is_published, sort_order, created_at desc);
create index if not exists idx_achievements_public_sort on public.achievements (is_published, sort_order, created_at desc);
create index if not exists idx_certifications_public_sort on public.certifications (is_published, sort_order, created_at desc);
create index if not exists idx_projects_public_sort on public.projects (is_published, sort_order, created_at desc);
create index if not exists idx_skills_public_sort on public.skills (is_published, sort_order, created_at desc);
create index if not exists idx_publications_public_sort on public.publications (is_published, sort_order, created_at desc);
create index if not exists idx_gallery_public_sort on public.gallery (is_published, sort_order, created_at desc);

-- ---------------------------------------------------------------------------
-- 4. UPDATED_AT TRIGGER
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- The profile table is a singleton and has its own update trigger.
drop trigger if exists set_site_profile_updated_at on public.site_profile;
create trigger set_site_profile_updated_at
before update on public.site_profile
for each row execute function public.set_updated_at();

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'education', 'experiences', 'organizations', 'achievements',
    'certifications', 'projects', 'skills', 'publications', 'gallery'
  ] loop
    execute format('drop trigger if exists set_%I_updated_at on public.%I', table_name, table_name);
    execute format(
      'create trigger set_%I_updated_at before update on public.%I for each row execute function public.set_updated_at()',
      table_name, table_name
    );
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------
-- 5. ROW LEVEL SECURITY + LEAST-PRIVILEGE GRANTS
-- Public visitors can SELECT published rows only.
-- The allowlisted admin can SELECT all rows and perform CRUD.
-- ---------------------------------------------------------------------------
revoke all on table
  public.site_profile,
  public.education,
  public.experiences,
  public.organizations,
  public.achievements,
  public.certifications,
  public.projects,
  public.skills,
  public.publications,
  public.gallery
from anon, authenticated;

grant select on table
  public.site_profile,
  public.education,
  public.experiences,
  public.organizations,
  public.achievements,
  public.certifications,
  public.projects,
  public.skills,
  public.publications,
  public.gallery
to anon, authenticated;

grant insert, update, delete on table
  public.site_profile,
  public.education,
  public.experiences,
  public.organizations,
  public.achievements,
  public.certifications,
  public.projects,
  public.skills,
  public.publications,
  public.gallery
to authenticated;

alter table public.site_profile enable row level security;
alter table public.education enable row level security;
alter table public.experiences enable row level security;
alter table public.organizations enable row level security;
alter table public.achievements enable row level security;
alter table public.certifications enable row level security;
alter table public.projects enable row level security;
alter table public.skills enable row level security;
alter table public.publications enable row level security;
alter table public.gallery enable row level security;

drop policy if exists "site_profile_public_read" on public.site_profile;
drop policy if exists "site_profile_admin_all" on public.site_profile;
create policy "site_profile_public_read" on public.site_profile
  for select to anon, authenticated using (is_published = true);
create policy "site_profile_admin_all" on public.site_profile
  for all to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

-- Content table policies are generated from this fixed allowlist.
do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'education', 'experiences', 'organizations', 'achievements',
    'certifications', 'projects', 'skills', 'publications', 'gallery'
  ] loop
    execute format('drop policy if exists %I on public.%I', table_name || '_public_read', table_name);
    execute format('drop policy if exists %I on public.%I', table_name || '_admin_all', table_name);
    execute format(
      'create policy %I on public.%I for select to anon, authenticated using (is_published = true)',
      table_name || '_public_read', table_name
    );
    execute format(
      'create policy %I on public.%I for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin())',
      table_name || '_admin_all', table_name
    );
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------
-- 6. STORAGE BUCKET
-- Public read is intentional for portfolio assets. Writes remain admin-only.
-- Use only non-sensitive documents intended to be publicly viewable.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio-assets',
  'portfolio-assets',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf']::text[]
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "portfolio_assets_public_read" on storage.objects;
drop policy if exists "portfolio_assets_admin_insert" on storage.objects;
drop policy if exists "portfolio_assets_admin_update" on storage.objects;
drop policy if exists "portfolio_assets_admin_delete" on storage.objects;

create policy "portfolio_assets_public_read"
  on storage.objects for select
  to public
  using (bucket_id = 'portfolio-assets');

create policy "portfolio_assets_admin_insert"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'portfolio-assets' and public.is_portfolio_admin());

create policy "portfolio_assets_admin_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'portfolio-assets' and public.is_portfolio_admin())
  with check (bucket_id = 'portfolio-assets' and public.is_portfolio_admin());

create policy "portfolio_assets_admin_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'portfolio-assets' and public.is_portfolio_admin());

-- ---------------------------------------------------------------------------
-- 7. ENABLE REALTIME FOR PUBLISHED CONTENT CHANGES
-- Public website listens for changes and refreshes the visible content.
-- If the publication is unavailable, the rest of the schema still succeeds.
-- ---------------------------------------------------------------------------
do $$
declare
  table_name text;
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    foreach table_name in array array[
      'site_profile', 'education', 'experiences', 'organizations', 'achievements',
      'certifications', 'projects', 'skills', 'publications', 'gallery'
    ] loop
      if not exists (
        select 1 from pg_publication_tables
        where pubname = 'supabase_realtime'
          and schemaname = 'public'
          and tablename = table_name
      ) then
        execute format('alter publication supabase_realtime add table public.%I', table_name);
      end if;
    end loop;
  end if;
end;
$$;

commit;

-- ---------------------------------------------------------------------------
-- AFTER RUNNING THIS FILE:
-- 1. Open Authentication > Users and create your own email/password user.
-- 2. Copy that user's UUID.
-- 3. Run this separately in SQL Editor, replacing the placeholder UUID:
--    insert into public.portfolio_admins (user_id)
--    values ('00000000-0000-0000-0000-000000000000');
-- 4. Never put a Supabase secret/service_role key in frontend code or Vercel
--    public build variables. The website uses only the publishable key.
-- ---------------------------------------------------------------------------
