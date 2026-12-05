ALTER TABLE public.class_sessions
  ADD COLUMN task_prompt text NOT NULL DEFAULT '',
  ADD CONSTRAINT class_sessions_task_prompt_length CHECK (char_length(task_prompt) <= 5000);

CREATE TABLE public.session_text_answers (
  session_id uuid NOT NULL REFERENCES public.class_sessions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  answer_text text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (session_id, user_id),
  CONSTRAINT session_text_answers_length CHECK (char_length(btrim(answer_text)) BETWEEN 1 AND 5000)
);
GRANT SELECT, INSERT, UPDATE ON public.session_text_answers TO authenticated;
GRANT ALL ON public.session_text_answers TO service_role;
ALTER TABLE public.session_text_answers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "read own session answers" ON public.session_text_answers
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() AND public.session_allowed(auth.uid(), session_id));
CREATE POLICY "admin or teacher read session answers" ON public.session_text_answers
  FOR SELECT TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin')
    OR EXISTS (
      SELECT 1 FROM public.class_sessions s
      WHERE s.id = session_text_answers.session_id AND public.is_teacher(s.class_id)
    )
  );
CREATE POLICY "student insert own session answer" ON public.session_text_answers
  FOR INSERT TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    AND public.session_allowed(auth.uid(), session_id)
    AND char_length(btrim(answer_text)) BETWEEN 1 AND 5000
  );
CREATE POLICY "student update own session answer" ON public.session_text_answers
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid() AND public.session_allowed(auth.uid(), session_id))
  WITH CHECK (
    user_id = auth.uid()
    AND public.session_allowed(auth.uid(), session_id)
    AND char_length(btrim(answer_text)) BETWEEN 1 AND 5000
  );

DROP POLICY IF EXISTS "insert own submission" ON public.session_submissions;
CREATE POLICY "insert own submission" ON public.session_submissions
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() AND public.session_allowed(auth.uid(), session_id));
DROP POLICY IF EXISTS "update own submission" ON public.session_submissions;
CREATE POLICY "update own submission" ON public.session_submissions
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid() AND public.session_allowed(auth.uid(), session_id))
  WITH CHECK (user_id = auth.uid() AND public.session_allowed(auth.uid(), session_id));

DROP POLICY IF EXISTS "student upload assignment" ON storage.objects;
CREATE POLICY "student upload assignment" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'assignments'
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND lower(name) ~ '\\.(pdf|jpe?g|png|webp|docx?|mp3|m4a|wav|ogg|aac|webm|mp4|mov|m4v|mkv)$'
    AND (storage.foldername(name))[2] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    AND public.session_allowed(auth.uid(), ((storage.foldername(name))[2])::uuid)
  );