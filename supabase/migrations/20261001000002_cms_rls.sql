-- v3 CMS row level security.
-- Visitors (anon) may read published content. Only users listed in admin_users may write.

alter table public.admin_users     enable row level security;
alter table public.site_settings   enable row level security;
alter table public.hero            enable row level security;
alter table public.about           enable row level security;
alter table public.contact_section enable row level security;
alter table public.page_sections   enable row level security;
alter table public.nav_links       enable row level security;
alter table public.social_links    enable row level security;
alter table public.tech_stack      enable row level security;
alter table public.projects        enable row level security;
alter table public.experiences     enable row level security;
alter table public.certifications  enable row level security;

-- admin_users: a signed-in user can only see their own row; no client writes at all.
create policy "admin_users: read own row" on public.admin_users
  for select to authenticated
  using (user_id = (select auth.uid()));

-- anon needs SELECT so is_admin() (security invoker) can run inside public read policies;
-- RLS still returns zero rows to anon because no policy targets that role.
grant select on public.admin_users to anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- Singletons: everyone reads, admins update (and insert, so a missing row can be recreated).
do $$
declare t text;
begin
  foreach t in array array['site_settings', 'hero', 'about', 'contact_section', 'page_sections'] loop
    execute format('create policy "%1$s: public read" on public.%1$I
                      for select to anon, authenticated using (true)', t);
    execute format('create policy "%1$s: admin insert" on public.%1$I
                      for insert to authenticated with check ((select public.is_admin()))', t);
    execute format('create policy "%1$s: admin update" on public.%1$I
                      for update to authenticated
                      using ((select public.is_admin())) with check ((select public.is_admin()))', t);
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('grant insert, update on public.%I to authenticated', t);
  end loop;
end $$;

-- Collections: published rows are public, admins see drafts and have full CRUD.
do $$
declare t text;
begin
  foreach t in array array['nav_links', 'social_links', 'tech_stack', 'projects', 'experiences', 'certifications'] loop
    execute format('create policy "%1$s: read published or admin" on public.%1$I
                      for select to anon, authenticated
                      using (is_published or (select public.is_admin()))', t);
    execute format('create policy "%1$s: admin insert" on public.%1$I
                      for insert to authenticated with check ((select public.is_admin()))', t);
    execute format('create policy "%1$s: admin update" on public.%1$I
                      for update to authenticated
                      using ((select public.is_admin())) with check ((select public.is_admin()))', t);
    execute format('create policy "%1$s: admin delete" on public.%1$I
                      for delete to authenticated using ((select public.is_admin()))', t);
    execute format('create index %1$s_sort_idx on public.%1$I (sort_order)', t);
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('grant insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;
