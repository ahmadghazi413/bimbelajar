ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS avatar_path text;
COMMENT ON COLUMN public.profiles.avatar_path IS 'Path foto profil privat milik pengguna; URL akses dibuat sementara saat dibutuhkan.';

CREATE POLICY "users upload own profile photo" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'profile-photos' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "users read own profile photo" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'profile-photos' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "users delete own profile photo" ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'profile-photos' AND (storage.foldername(name))[1] = auth.uid()::text);