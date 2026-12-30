-- ============================================================================
-- SURY PRATAP SINGH PORTFOLIO — SUPABASE POSTGRESQL SCHEMA
-- Migration: 001_initial_schema.sql
-- ============================================================================

create extension if not exists "pgcrypto";

-- Helper trigger for automatic updated_at timestamps
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================================================================
-- 1. PROFILES
-- ============================================================================
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid unique,
  full_name text not null,
  headline text not null,
  tagline text not null,
  bio text not null,
  roles text[] not null default '{}',
  avatar_url text,
  location text,
  availability_text text default 'Open to AI/ML Internships & Collaborations',
  availability_active boolean not null default true,
  email text not null,
  github_username text not null default 'Surypratapsingh872',
  github_url text not null default 'https://github.com/Surypratapsingh872',
  linkedin_url text not null default 'https://www.linkedin.com/in/sury-pratap-singh-139aa9326/',
  technical_interests text[] not null default '{}',
  status text not null default 'published' check (status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

-- ============================================================================
-- 2. PROJECTS
-- ============================================================================
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id) on delete set null,
  slug text unique,
  title text not null,
  short_description text not null,
  description text not null,
  category text not null default 'AI/ML' check (category in ('AI/ML', 'PYTHON', 'BACKEND', 'WEB DEVELOPMENT', 'OTHER')),
  technologies text[] not null default '{}',
  thumbnail_url text,
  github_url text,
  live_demo_url text,
  featured boolean not null default false,
  display_order int not null default 0,
  highlights text[] not null default '{}',
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_projects_status_order on public.projects (status, featured desc, display_order asc);
create index if not exists idx_projects_category on public.projects (category);

create trigger trg_projects_updated_at
  before update on public.projects
  for each row execute function public.handle_updated_at();

-- ============================================================================
-- 3. CERTIFICATIONS
-- ============================================================================
create table if not exists public.certifications (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id) on delete set null,
  title text not null,
  issuing_organization text not null,
  issue_date date,
  category text not null default 'Professional Certifications' check (
    category in (
      'Professional Certifications',
      'Hackathons & Competitions',
      'Internships',
      'Training',
      'Recognition'
    )
  ),
  credential_id text,
  verification_url text,
  file_url text,
  file_type text check (file_type in ('image', 'pdf')),
  description text,
  source text not null default 'manual' check (source in ('manual', 'gdrive')),
  external_file_id text unique,
  ocr_raw_text text,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_certifications_status on public.certifications (status, category, issue_date desc);
create index if not exists idx_certifications_external_id on public.certifications (external_file_id);

create trigger trg_certifications_updated_at
  before update on public.certifications
  for each row execute function public.handle_updated_at();

-- ============================================================================
-- 4. ACHIEVEMENTS
-- ============================================================================
create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id) on delete set null,
  title text not null,
  event_name text not null,
  organization text,
  year int not null,
  category text not null default 'Hackathons & Competitions' check (
    category in (
      'Professional Certifications',
      'Hackathons & Competitions',
      'Internships',
      'Training',
      'Recognition'
    )
  ),
  participation_status text not null default 'Participant',
  description text,
  document_url text,
  verification_url text,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_achievements_status_year on public.achievements (status, year desc);

create trigger trg_achievements_updated_at
  before update on public.achievements
  for each row execute function public.handle_updated_at();

-- ============================================================================
-- 5. INTERNSHIPS
-- ============================================================================
create table if not exists public.internships (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id) on delete set null,
  title text not null,
  organization text not null,
  role text not null,
  domain text,
  participation_status text not null default 'Completed',
  start_date date,
  end_date date,
  year_label text,
  description text,
  certificate_id uuid references public.certifications(id) on delete set null,
  document_url text,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_internships_status on public.internships (status, start_date desc);

create trigger trg_internships_updated_at
  before update on public.internships
  for each row execute function public.handle_updated_at();

-- ============================================================================
-- 6. EDUCATION
-- ============================================================================
create table if not exists public.education (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id) on delete set null,
  title text not null,
  institution text not null,
  location text,
  period text not null,
  score_label text,
  description text,
  category text not null default 'Education',
  display_order int not null default 0,
  status text not null default 'published' check (status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_education_status_order on public.education (status, display_order asc);

create trigger trg_education_updated_at
  before update on public.education
  for each row execute function public.handle_updated_at();

-- ============================================================================
-- 7. SKILLS
-- ============================================================================
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id) on delete set null,
  title text not null,
  category text not null check (category in ('PROGRAMMING', 'AI/ML', 'BACKEND', 'DATABASE', 'FRONTEND', 'TOOLS')),
  description text,
  display_order int not null default 0,
  status text not null default 'published' check (status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_skills_category on public.skills (category, display_order asc);

create trigger trg_skills_updated_at
  before update on public.skills
  for each row execute function public.handle_updated_at();

-- ============================================================================
-- 8. RESUMES
-- ============================================================================
create table if not exists public.resumes (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id) on delete set null,
  title text not null default 'Sury Pratap Singh — Resume',
  description text,
  category text not null default 'Resume',
  file_url text not null,
  file_name text not null,
  file_size_bytes bigint,
  version_label text,
  is_active boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_resumes_active on public.resumes (status, is_active desc, updated_at desc);

create trigger trg_resumes_updated_at
  before update on public.resumes
  for each row execute function public.handle_updated_at();

-- ============================================================================
-- 9. CONTACT MESSAGES (PRIVATE — OWNER READ ONLY, PUBLIC INSERT VIA API)
-- ============================================================================
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  category text not null default 'Contact Inquiry',
  ip_hash text,
  is_read boolean not null default false,
  status text not null default 'unread' check (status in ('unread', 'read', 'replied', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_contact_messages_status on public.contact_messages (status, created_at desc);

create trigger trg_contact_messages_updated_at
  before update on public.contact_messages
  for each row execute function public.handle_updated_at();

-- ============================================================================
-- 10. INTEGRATIONS (PRIVATE — OWNER ONLY)
-- ============================================================================
create table if not exists public.integrations (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  provider text not null unique check (provider in ('github', 'google_drive', 'linkedin', 'email')),
  category text not null default 'Integration',
  description text,
  config_public jsonb not null default '{}'::jsonb,
  connected boolean not null default false,
  last_synced_at timestamptz,
  last_status text not null default 'idle' check (last_status in ('idle', 'running', 'success', 'error')),
  last_error text,
  status text not null default 'published' check (status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_integrations_updated_at
  before update on public.integrations
  for each row execute function public.handle_updated_at();

-- ============================================================================
-- 11. SYNC LOGS (PRIVATE — OWNER ONLY)
-- ============================================================================
create table if not exists public.sync_logs (
  id uuid primary key default gen_random_uuid(),
  integration_id uuid references public.integrations(id) on delete cascade,
  title text not null,
  provider text not null,
  category text not null default 'Sync',
  description text,
  items_processed int not null default 0,
  items_created int not null default 0,
  items_skipped int not null default 0,
  status text not null default 'success' check (status in ('running', 'success', 'partial', 'error')),
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_sync_logs_provider_created on public.sync_logs (provider, created_at desc);

create trigger trg_sync_logs_updated_at
  before update on public.sync_logs
  for each row execute function public.handle_updated_at();
