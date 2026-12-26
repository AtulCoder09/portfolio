-- =============================================================================
-- Atul Kankal Portfolio — Supabase Database, RLS & Storage Schema
-- Run this entire script in the Supabase SQL Editor (Dashboard -> SQL Editor).
-- =============================================================================

create extension if not exists "pgcrypto";

-- 1. Admin allowlist table (single admin only; public sign-ups disabled in Auth)
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
      and lower(email) = 'atulkankal57@gmail.com'
  );
$$;

drop policy if exists "Admin can view own admin record" on public.admin_users;
create policy "Admin can view own admin record"
  on public.admin_users
  for select
  to authenticated
  using (auth.uid() = user_id);

-- Shared updated_at trigger function
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 2. Projects table
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) >= 2),
  description text not null check (char_length(trim(description)) >= 10),
  key_finding text,
  category text not null check (char_length(trim(category)) >= 2),
  technologies text[] not null default '{}',
  github_url text,
  live_url text,
  thumbnail_url text,
  screenshots text[] not null default '{}',
  completion_date date,
  sort_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Ensure sort_order and key_finding exist if upgrading from an earlier schema run
alter table public.projects
  add column if not exists sort_order integer not null default 0;
alter table public.projects
  add column if not exists key_finding text;

create index if not exists idx_projects_status on public.projects (status);
create index if not exists idx_projects_sort_order on public.projects (sort_order asc, completion_date desc nulls last);

drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at
  before update on public.projects
  for each row
  execute function public.set_updated_at();

alter table public.projects enable row level security;

drop policy if exists "Public can view published projects" on public.projects;
create policy "Public can view published projects"
  on public.projects
  for select
  to anon, authenticated
  using (status = 'published');

drop policy if exists "Admin can view all projects" on public.projects;
create policy "Admin can view all projects"
  on public.projects
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admin can insert projects" on public.projects;
create policy "Admin can insert projects"
  on public.projects
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admin can update projects" on public.projects;
create policy "Admin can update projects"
  on public.projects
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admin can delete projects" on public.projects;
create policy "Admin can delete projects"
  on public.projects
  for delete
  to authenticated
  using (public.is_admin());

-- 3. Skill Categories table
create table if not exists public.skill_categories (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) >= 2),
  description text not null default '',
  skills text[] not null default '{}',
  sort_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_skill_categories_order on public.skill_categories (sort_order asc, created_at asc);

drop trigger if exists trg_skill_categories_updated_at on public.skill_categories;
create trigger trg_skill_categories_updated_at
  before update on public.skill_categories
  for each row
  execute function public.set_updated_at();

alter table public.skill_categories enable row level security;

drop policy if exists "Public can view published skill categories" on public.skill_categories;
create policy "Public can view published skill categories"
  on public.skill_categories
  for select
  to anon, authenticated
  using (status = 'published');

drop policy if exists "Admin can view all skill categories" on public.skill_categories;
create policy "Admin can view all skill categories"
  on public.skill_categories
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admin can insert skill categories" on public.skill_categories;
create policy "Admin can insert skill categories"
  on public.skill_categories
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admin can update skill categories" on public.skill_categories;
create policy "Admin can update skill categories"
  on public.skill_categories
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admin can delete skill categories" on public.skill_categories;
create policy "Admin can delete skill categories"
  on public.skill_categories
  for delete
  to authenticated
  using (public.is_admin());

-- 4. Experiences table
create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  role text not null check (char_length(trim(role)) >= 2),
  organization text not null check (char_length(trim(organization)) >= 2),
  location text not null default '',
  period text not null check (char_length(trim(period)) >= 2),
  highlights text[] not null default '{}',
  sort_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_experiences_order on public.experiences (sort_order asc, created_at asc);

drop trigger if exists trg_experiences_updated_at on public.experiences;
create trigger trg_experiences_updated_at
  before update on public.experiences
  for each row
  execute function public.set_updated_at();

alter table public.experiences enable row level security;

drop policy if exists "Public can view published experiences" on public.experiences;
create policy "Public can view published experiences"
  on public.experiences
  for select
  to anon, authenticated
  using (status = 'published');

drop policy if exists "Admin can view all experiences" on public.experiences;
create policy "Admin can view all experiences"
  on public.experiences
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admin can insert experiences" on public.experiences;
create policy "Admin can insert experiences"
  on public.experiences
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admin can update experiences" on public.experiences;
create policy "Admin can update experiences"
  on public.experiences
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admin can delete experiences" on public.experiences;
create policy "Admin can delete experiences"
  on public.experiences
  for delete
  to authenticated
  using (public.is_admin());

-- 5. Education table
create table if not exists public.education (
  id uuid primary key default gen_random_uuid(),
  degree text not null check (char_length(trim(degree)) >= 2),
  institution text not null check (char_length(trim(institution)) >= 2),
  period text not null check (char_length(trim(period)) >= 2),
  location text not null default '',
  highlights text[] not null default '{}',
  sort_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_education_order on public.education (sort_order asc, created_at asc);

drop trigger if exists trg_education_updated_at on public.education;
create trigger trg_education_updated_at
  before update on public.education
  for each row
  execute function public.set_updated_at();

alter table public.education enable row level security;

drop policy if exists "Public can view published education" on public.education;
create policy "Public can view published education"
  on public.education
  for select
  to anon, authenticated
  using (status = 'published');

drop policy if exists "Admin can view all education" on public.education;
create policy "Admin can view all education"
  on public.education
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admin can insert education" on public.education;
create policy "Admin can insert education"
  on public.education
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admin can update education" on public.education;
create policy "Admin can update education"
  on public.education
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admin can delete education" on public.education;
create policy "Admin can delete education"
  on public.education
  for delete
  to authenticated
  using (public.is_admin());

-- 6. Dynamic site_profile table (About text, hero, contact, avatar & resume URL)
create table if not exists public.site_profile (
  id text primary key default 'main',
  data jsonb not null,
  status text not null default 'published' check (status in ('draft', 'published')),
  updated_at timestamptz not null default now()
);

alter table public.site_profile
  add column if not exists status text not null default 'published' check (status in ('draft', 'published'));

drop trigger if exists trg_site_profile_updated_at on public.site_profile;
create trigger trg_site_profile_updated_at
  before update on public.site_profile
  for each row
  execute function public.set_updated_at();

alter table public.site_profile enable row level security;

drop policy if exists "Public can view site profile" on public.site_profile;
drop policy if exists "Public can view published site profile" on public.site_profile;
create policy "Public can view published site profile"
  on public.site_profile
  for select
  to anon, authenticated
  using (status = 'published');

drop policy if exists "Admin can view all site profile" on public.site_profile;
create policy "Admin can view all site profile"
  on public.site_profile
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admin can insert site profile" on public.site_profile;
create policy "Admin can insert site profile"
  on public.site_profile
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admin can update site profile" on public.site_profile;
create policy "Admin can update site profile"
  on public.site_profile
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admin can delete site profile" on public.site_profile;
create policy "Admin can delete site profile"
  on public.site_profile
  for delete
  to authenticated
  using (public.is_admin());

-- 7. Contact messages table (visitors can only insert; only admin can read/update/delete)
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 120),
  email text not null check (char_length(trim(email)) between 5 and 200),
  subject text not null check (char_length(trim(subject)) between 2 and 200),
  message text not null check (char_length(trim(message)) between 10 and 5000),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.contact_messages enable row level security;

drop policy if exists "Public can submit contact messages" on public.contact_messages;
create policy "Public can submit contact messages"
  on public.contact_messages
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Admin can read contact messages" on public.contact_messages;
create policy "Admin can read contact messages"
  on public.contact_messages
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admin can update contact messages" on public.contact_messages;
create policy "Admin can update contact messages"
  on public.contact_messages
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admin can delete contact messages" on public.contact_messages;
create policy "Admin can delete contact messages"
  on public.contact_messages
  for delete
  to authenticated
  using (public.is_admin());

-- 8. Supabase Storage buckets: project-media (images) and resume-files (PDFs)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'project-media',
    'project-media',
    true,
    5242880, -- 5 MB per image
    array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
  ),
  (
    'resume-files',
    'resume-files',
    true,
    10485760, -- 10 MB per PDF
    array['application/pdf']
  )
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Storage RLS policies for both buckets
drop policy if exists "Public can view project media" on storage.objects;
drop policy if exists "Public can view portfolio assets" on storage.objects;
create policy "Public can view portfolio assets"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id in ('project-media', 'resume-files'));

drop policy if exists "Admin can upload project media" on storage.objects;
drop policy if exists "Admin can upload portfolio assets" on storage.objects;
create policy "Admin can upload portfolio assets"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id in ('project-media', 'resume-files') and public.is_admin());

drop policy if exists "Admin can update project media" on storage.objects;
drop policy if exists "Admin can update portfolio assets" on storage.objects;
create policy "Admin can update portfolio assets"
  on storage.objects
  for update
  to authenticated
  using (bucket_id in ('project-media', 'resume-files') and public.is_admin())
  with check (bucket_id in ('project-media', 'resume-files') and public.is_admin());

drop policy if exists "Admin can delete project media" on storage.objects;
drop policy if exists "Admin can delete portfolio assets" on storage.objects;
create policy "Admin can delete portfolio assets"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id in ('project-media', 'resume-files') and public.is_admin());

-- 9. Enable Realtime updates across all dynamic portfolio tables
do $$
declare
  tbl text;
begin
  foreach tbl in array array['projects', 'skill_categories', 'experiences', 'education', 'site_profile']
  loop
    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = tbl
    ) then
      execute format('alter publication supabase_realtime add table public.%I', tbl);
    end if;
  end loop;
end $$;

-- 10. Authorize atulkankal57@gmail.com once created in Supabase Authentication -> Users
insert into public.admin_users (user_id, email)
select id, email
from auth.users
where lower(email) = 'atulkankal57@gmail.com'
on conflict (user_id) do update set email = excluded.email;
