-- v3 CMS media bucket. Public bucket: files are served via public URLs without a SELECT policy.
-- Listing, uploading, replacing and deleting objects is restricted to admins.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio', 'portfolio', true, 5242880,
  array['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml', 'image/x-icon', 'application/pdf']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "portfolio: admin list" on storage.objects
  for select to authenticated
  using (bucket_id = 'portfolio' and (select public.is_admin()));

create policy "portfolio: admin upload" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'portfolio' and (select public.is_admin()));

create policy "portfolio: admin update" on storage.objects
  for update to authenticated
  using (bucket_id = 'portfolio' and (select public.is_admin()))
  with check (bucket_id = 'portfolio' and (select public.is_admin()));

create policy "portfolio: admin delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'portfolio' and (select public.is_admin()));
