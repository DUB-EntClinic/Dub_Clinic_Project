-- Deploy upload-patient-picture before applying this migration and serving the new frontend.
begin;
-- Restrictive policies combine with every permissive policy, including legacy policies.
-- Only the service-role upload endpoint may insert, replace or remove these objects.
drop policy if exists "Patient pictures require validated endpoint" on storage.objects;
create policy "Patient pictures require validated endpoint" on storage.objects
as restrictive for insert to anon, authenticated
with check (bucket_id <> 'PatientRecordUploads');
drop policy if exists "Patient picture updates require service" on storage.objects;
create policy "Patient picture updates require service" on storage.objects
as restrictive for update to anon, authenticated
using (bucket_id <> 'PatientRecordUploads') with check (bucket_id <> 'PatientRecordUploads');
drop policy if exists "Patient picture deletes require service" on storage.objects;
create policy "Patient picture deletes require service" on storage.objects
as restrictive for delete to anon, authenticated using (bucket_id <> 'PatientRecordUploads');
update storage.buckets set public = false, file_size_limit = 1500000,
    allowed_mime_types = array['image/jpeg'] where id = 'PatientRecordUploads';
commit;
