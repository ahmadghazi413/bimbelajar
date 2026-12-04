CREATE OR REPLACE FUNCTION public.handle_enrollment_paid_activation()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = ''
AS $function$
BEGIN
  IF NEW.status = 'paid' AND (OLD.status IS DISTINCT FROM 'paid') THEN
    NEW.paid_at := pg_catalog.now();
    IF NEW.package_type = 'monthly' THEN
      NEW.expires_at := pg_catalog.now() + INTERVAL '30 days';
    END IF;
  END IF;
  RETURN NEW;
END;
$function$;

ALTER POLICY "read referral settings"
ON public.referral_settings
USING (enabled IS TRUE);

DROP POLICY "authenticated read qris" ON storage.objects;
CREATE POLICY "authenticated read qris"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'payment-proofs'
  AND (storage.foldername(name))[1] = 'qris'
  AND EXISTS (
    SELECT 1
    FROM public.settings AS s
    WHERE s.key = 'qris_image_url'
      AND s.value = storage.objects.name
  )
);

DROP POLICY "teacher read session materials" ON storage.objects;