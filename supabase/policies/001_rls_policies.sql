-- ============================================================================
-- SURY PRATAP SINGH PORTFOLIO — ROW LEVEL SECURITY (RLS) POLICIES
-- Policies: 001_rls_policies.sql
--
-- Security model:
--   - Public (anon) users can ONLY SELECT rows where status = 'published'.
--   - Private tables (contact_messages, integrations, sync_logs) have NO
--     public SELECT access.
--   - All INSERT / UPDATE / DELETE operations are strictly restricted to the
--     authenticated portfolio owner email (`surypratapsingh872@gmail.com`).
--   - Server-side Express API also validates ADMIN_ALLOWED_USER_ID and
--     ADMIN_EMAIL using Supabase JWT verification before any write action.
-- ============================================================================

-- Replace email below if owner email ever changes.
create or replace function public.is_portfolio_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select (
    auth.role() = 'authenticated'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'surypratapsingh872@gmail.com'
    and coalesce((auth.jwt() ->> 'email_confirmed_at'), '') <> ''
  );
$$;

-- Enable RLS on all 11 tables
alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.certifications enable row level security;
alter table public.achievements enable row level security;
alter table public.internships enable row level security;
alter table public.education enable row level security;
alter table public.skills enable row level security;
alter table public.resumes enable row level security;
alter table public.contact_messages enable row level security;
alter table public.integrations enable row level security;
alter table public.sync_logs enable row level security;

-- Helper macro style policies per table
-- PROFILES
create policy "Public can read published profiles"
  on public.profiles for select
  using (status = 'published' or public.is_portfolio_owner());

create policy "Owner can manage profiles"
  on public.profiles for all
  using (public.is_portfolio_owner())
  with check (public.is_portfolio_owner());

-- PROJECTS
create policy "Public can read published projects"
  on public.projects for select
  using (status = 'published' or public.is_portfolio_owner());

create policy "Owner can manage projects"
  on public.projects for all
  using (public.is_portfolio_owner())
  with check (public.is_portfolio_owner());

-- CERTIFICATIONS
create policy "Public can read published certifications"
  on public.certifications for select
  using (status = 'published' or public.is_portfolio_owner());

create policy "Owner can manage certifications"
  on public.certifications for all
  using (public.is_portfolio_owner())
  with check (public.is_portfolio_owner());

-- ACHIEVEMENTS
create policy "Public can read published achievements"
  on public.achievements for select
  using (status = 'published' or public.is_portfolio_owner());

create policy "Owner can manage achievements"
  on public.achievements for all
  using (public.is_portfolio_owner())
  with check (public.is_portfolio_owner());

-- INTERNSHIPS
create policy "Public can read published internships"
  on public.internships for select
  using (status = 'published' or public.is_portfolio_owner());

create policy "Owner can manage internships"
  on public.internships for all
  using (public.is_portfolio_owner())
  with check (public.is_portfolio_owner());

-- EDUCATION
create policy "Public can read published education"
  on public.education for select
  using (status = 'published' or public.is_portfolio_owner());

create policy "Owner can manage education"
  on public.education for all
  using (public.is_portfolio_owner())
  with check (public.is_portfolio_owner());

-- SKILLS
create policy "Public can read published skills"
  on public.skills for select
  using (status = 'published' or public.is_portfolio_owner());

create policy "Owner can manage skills"
  on public.skills for all
  using (public.is_portfolio_owner())
  with check (public.is_portfolio_owner());

-- RESUMES
create policy "Public can read published active resumes"
  on public.resumes for select
  using ((status = 'published' and is_active = true) or public.is_portfolio_owner());

create policy "Owner can manage resumes"
  on public.resumes for all
  using (public.is_portfolio_owner())
  with check (public.is_portfolio_owner());

-- CONTACT MESSAGES (strictly owner-only read/update/delete; public inserts go via server API with rate limiting)
create policy "Owner can manage contact messages"
  on public.contact_messages for all
  using (public.is_portfolio_owner())
  with check (public.is_portfolio_owner());

-- INTEGRATIONS (owner-only)
create policy "Owner can manage integrations"
  on public.integrations for all
  using (public.is_portfolio_owner())
  with check (public.is_portfolio_owner());

-- SYNC LOGS (owner-only)
create policy "Owner can manage sync logs"
  on public.sync_logs for all
  using (public.is_portfolio_owner())
  with check (public.is_portfolio_owner());

-- ============================================================================
-- STORAGE BUCKETS & POLICIES
-- Run after creating buckets: avatars, project-thumbnails, certificates, resumes
-- ============================================================================
-- insert into storage.buckets (id, name, public) values
--   ('avatars', 'avatars', true),
--   ('project-thumbnails', 'project-thumbnails', true),
--   ('certificates', 'certificates', true),
--   ('resumes', 'resumes', true)
-- on conflict (id) do nothing;

-- create policy "Public read portfolio assets"
--   on storage.objects for select
--   using (bucket_id in ('avatars', 'project-thumbnails', 'certificates', 'resumes'));

-- create policy "Owner upload portfolio assets"
--   on storage.objects for insert
--   with check (
--     bucket_id in ('avatars', 'project-thumbnails', 'certificates', 'resumes')
--     and public.is_portfolio_owner()
--   );

-- create policy "Owner update portfolio assets"
--   on storage.objects for update
--   using (
--     bucket_id in ('avatars', 'project-thumbnails', 'certificates', 'resumes')
--     and public.is_portfolio_owner()
--   );

-- create policy "Owner delete portfolio assets"
--   on storage.objects for delete
--   using (
--     bucket_id in ('avatars', 'project-thumbnails', 'certificates', 'resumes')
--     and public.is_portfolio_owner()
--   );
