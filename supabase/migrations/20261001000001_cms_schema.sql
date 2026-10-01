-- v3 CMS schema: singletons (one row each) + ordered, publishable collections.

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Admin allow-list
-- ---------------------------------------------------------------------------
create table public.admin_users (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Security invoker: the caller can only ever see their own admin_users row (see RLS),
-- so this returns true only for the signed-in admin.
create or replace function public.is_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_users where user_id = (select auth.uid())
  );
$$;

-- ---------------------------------------------------------------------------
-- Singletons (id is always 1)
-- ---------------------------------------------------------------------------
create table public.site_settings (
  id                 int primary key default 1 check (id = 1),
  site_title         text not null,
  site_description   text,
  brand_name         text not null,
  favicon_url        text,
  contact_email      text,
  formspree_endpoint text,
  updated_at         timestamptz not null default now()
);

create table public.hero (
  id             int primary key default 1 check (id = 1),
  headline       text not null,
  intro_prefix   text,
  highlight_name text,
  role_tags      text[] not null default '{}',
  updated_at     timestamptz not null default now()
);

create table public.about (
  id                int primary key default 1 check (id = 1),
  heading           text not null default 'About Me',
  bio_markdown      text not null,
  profile_image_url text,
  show_email        boolean not null default true,
  updated_at        timestamptz not null default now()
);

create table public.contact_section (
  id           int primary key default 1 check (id = 1),
  heading      text not null default 'Get in touch',
  blurb        text,
  subheading   text,
  submit_label text not null default 'Send',
  updated_at   timestamptz not null default now()
);

create table public.page_sections (
  key        text primary key check (key in ('tech_stack', 'projects', 'experience', 'certifications')),
  title      text not null,
  subtitle   text,
  is_visible boolean not null default true,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Collections
-- ---------------------------------------------------------------------------
create table public.nav_links (
  id           uuid primary key default gen_random_uuid(),
  label        text not null,
  href         text not null,
  is_external  boolean not null default false,
  sort_order   int not null default 0,
  is_published boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table public.social_links (
  id           uuid primary key default gen_random_uuid(),
  platform     text not null,
  href         text not null,
  icon_url     text not null,
  sort_order   int not null default 0,
  is_published boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table public.tech_stack (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  icon_url      text not null,
  icon_dark_url text,
  sort_order    int not null default 0,
  is_published  boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table public.projects (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  description  text,
  image_url    text,
  github_url   text,
  live_url     text,
  sort_order   int not null default 0,
  is_published boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table public.experiences (
  id           uuid primary key default gen_random_uuid(),
  role         text not null,
  company      text,
  logo_url     text,
  start_date   date,
  end_date     date,           -- null = "Present"
  date_label   text,           -- overrides the formatted date range when set
  link_url     text,
  sort_order   int not null default 0,
  is_published boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table public.certifications (
  id             uuid primary key default gen_random_uuid(),
  name           text not null,
  issuer         text,
  logo_url       text,
  issued_on      date,
  date_label     text,         -- overrides the formatted date when set
  credential_url text,
  sort_order     int not null default 0,
  is_published   boolean not null default true,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- updated_at triggers
do $$
declare t text;
begin
  foreach t in array array[
    'site_settings', 'hero', 'about', 'contact_section', 'page_sections',
    'nav_links', 'social_links', 'tech_stack', 'projects', 'experiences', 'certifications'
  ] loop
    execute format(
      'create trigger set_updated_at before update on public.%I
         for each row execute function public.set_updated_at()', t);
  end loop;
end $$;
