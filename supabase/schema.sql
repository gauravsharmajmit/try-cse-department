-- =====================================================================
-- JMIT CSE Department Website — Supabase PostgreSQL Schema & Security
-- =====================================================================
-- INSTRUCTIONS:
-- 1. Replace 'hod.cse@jmit.ac.in' below (in every policy) with the exact
--    email address of the single authorized HOD administrator account.
-- 2. Run this entire script inside the Supabase SQL Editor.
-- 3. In Supabase Dashboard -> Authentication -> Providers -> Email:
--    - Disable "Allow new users to sign up" (no public registration).
-- 4. In Supabase Dashboard -> Authentication -> Users:
--    - Click "Add user" -> "Create new user" using that exact HOD email
--      and a strong password (check "Auto Confirm User").
-- =====================================================================

-- ---------------------------------------------------------------------
-- TABLE 1: overview
-- Stores About Department, Vision, Mission, and related overview items.
-- ---------------------------------------------------------------------
create table if not exists public.overview (
  id bigint generated always as identity primary key,
  title text not null,
  description text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- TABLE 2: faculty
-- Stores department faculty directory profiles.
-- ---------------------------------------------------------------------
create table if not exists public.faculty (
  id bigint generated always as identity primary key,
  name text not null,
  designation text,
  qualification text,
  photo_url text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- TABLE 3: gallery
-- Stores department photograph titles and public storage URLs.
-- ---------------------------------------------------------------------
create table if not exists public.gallery (
  id bigint generated always as identity primary key,
  title text,
  image_url text not null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- ENABLE ROW LEVEL SECURITY (RLS) ON ALL THREE TABLES
-- ---------------------------------------------------------------------
alter table public.overview enable row level security;
alter table public.faculty enable row level security;
alter table public.gallery enable row level security;

-- ---------------------------------------------------------------------
-- TABLE PRIVILEGES (required alongside RLS for Supabase anon/auth roles)
-- ---------------------------------------------------------------------
grant select on public.overview, public.faculty, public.gallery to anon, authenticated;
grant insert, update, delete on public.overview, public.faculty, public.gallery to authenticated;

-- ---------------------------------------------------------------------
-- PUBLIC READ POLICIES (SELECT ONLY)
-- Visitors can read published website content without signing in.
-- ---------------------------------------------------------------------
drop policy if exists "Public can read overview" on public.overview;
create policy "Public can read overview"
  on public.overview
  for select
  using (true);

drop policy if exists "Public can read faculty" on public.faculty;
create policy "Public can read faculty"
  on public.faculty
  for select
  using (true);

drop policy if exists "Public can read gallery" on public.gallery;
create policy "Public can read gallery"
  on public.gallery
  for select
  using (true);

-- ---------------------------------------------------------------------
-- HOD-ONLY WRITE POLICIES (INSERT, UPDATE, DELETE)
-- Replace 'hod.cse@jmit.ac.in' with the authorized HOD email address.
-- ---------------------------------------------------------------------
-- overview
drop policy if exists "HOD can insert overview" on public.overview;
create policy "HOD can insert overview"
  on public.overview
  for insert
  to authenticated
  with check (lower(auth.jwt() ->> 'email') = lower('hod.cse@jmit.ac.in'));

drop policy if exists "HOD can update overview" on public.overview;
create policy "HOD can update overview"
  on public.overview
  for update
  to authenticated
  using (lower(auth.jwt() ->> 'email') = lower('hod.cse@jmit.ac.in'))
  with check (lower(auth.jwt() ->> 'email') = lower('hod.cse@jmit.ac.in'));

drop policy if exists "HOD can delete overview" on public.overview;
create policy "HOD can delete overview"
  on public.overview
  for delete
  to authenticated
  using (lower(auth.jwt() ->> 'email') = lower('hod.cse@jmit.ac.in'));

-- faculty
drop policy if exists "HOD can insert faculty" on public.faculty;
create policy "HOD can insert faculty"
  on public.faculty
  for insert
  to authenticated
  with check (lower(auth.jwt() ->> 'email') = lower('hod.cse@jmit.ac.in'));

drop policy if exists "HOD can update faculty" on public.faculty;
create policy "HOD can update faculty"
  on public.faculty
  for update
  to authenticated
  using (lower(auth.jwt() ->> 'email') = lower('hod.cse@jmit.ac.in'))
  with check (lower(auth.jwt() ->> 'email') = lower('hod.cse@jmit.ac.in'));

drop policy if exists "HOD can delete faculty" on public.faculty;
create policy "HOD can delete faculty"
  on public.faculty
  for delete
  to authenticated
  using (lower(auth.jwt() ->> 'email') = lower('hod.cse@jmit.ac.in'));

-- gallery
drop policy if exists "HOD can insert gallery" on public.gallery;
create policy "HOD can insert gallery"
  on public.gallery
  for insert
  to authenticated
  with check (lower(auth.jwt() ->> 'email') = lower('hod.cse@jmit.ac.in'));

drop policy if exists "HOD can update gallery" on public.gallery;
create policy "HOD can update gallery"
  on public.gallery
  for update
  to authenticated
  using (lower(auth.jwt() ->> 'email') = lower('hod.cse@jmit.ac.in'))
  with check (lower(auth.jwt() ->> 'email') = lower('hod.cse@jmit.ac.in'));

drop policy if exists "HOD can delete gallery" on public.gallery;
create policy "HOD can delete gallery"
  on public.gallery
  for delete
  to authenticated
  using (lower(auth.jwt() ->> 'email') = lower('hod.cse@jmit.ac.in'));

-- ---------------------------------------------------------------------
-- STORAGE BUCKET: department-gallery
-- Stores both faculty photographs (/faculty/*) and gallery photos (/gallery/*)
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'department-gallery',
  'department-gallery',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Public read access to images in department-gallery
drop policy if exists "Public can view department-gallery files" on storage.objects;
create policy "Public can view department-gallery files"
  on storage.objects
  for select
  using (bucket_id = 'department-gallery');

-- HOD-only upload, update, and delete inside department-gallery
drop policy if exists "HOD can upload to department-gallery" on storage.objects;
create policy "HOD can upload to department-gallery"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'department-gallery'
    and lower(auth.jwt() ->> 'email') = lower('hod.cse@jmit.ac.in')
  );

drop policy if exists "HOD can update department-gallery files" on storage.objects;
create policy "HOD can update department-gallery files"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'department-gallery'
    and lower(auth.jwt() ->> 'email') = lower('hod.cse@jmit.ac.in')
  )
  with check (
    bucket_id = 'department-gallery'
    and lower(auth.jwt() ->> 'email') = lower('hod.cse@jmit.ac.in')
  );

drop policy if exists "HOD can delete department-gallery files" on storage.objects;
create policy "HOD can delete department-gallery files"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'department-gallery'
    and lower(auth.jwt() ->> 'email') = lower('hod.cse@jmit.ac.in')
  );
