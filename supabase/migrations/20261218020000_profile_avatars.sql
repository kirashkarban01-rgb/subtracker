begin;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('subtracker-avatars', 'subtracker-avatars', false, 262144, array['image/jpeg']);

create policy "Users upload their own SubTracker avatars"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'subtracker-avatars'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
  and array_length(storage.foldername(name), 1) = 1
  and storage.extension(name) = 'jpg'
);

create policy "Users read their own SubTracker avatars"
on storage.objects for select to authenticated
using (
  bucket_id = 'subtracker-avatars'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

create policy "Users delete their own SubTracker avatars"
on storage.objects for delete to authenticated
using (
  bucket_id = 'subtracker-avatars'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

commit;
