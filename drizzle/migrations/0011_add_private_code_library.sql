CREATE TABLE public.code_snippets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  language text NOT NULL DEFAULT 'text',
  content text NOT NULL DEFAULT '',
  source_name text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT code_snippets_title_length CHECK (char_length(title) BETWEEN 1 AND 200),
  CONSTRAINT code_snippets_language_length CHECK (char_length(language) BETWEEN 1 AND 50),
  CONSTRAINT code_snippets_content_length CHECK (char_length(content) <= 1000000)
);

CREATE INDEX code_snippets_updated_at_idx ON public.code_snippets (updated_at DESC, id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.code_snippets TO authenticated;
GRANT ALL ON public.code_snippets TO service_role;

ALTER TABLE public.code_snippets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage code snippets"
ON public.code_snippets
FOR ALL
TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)))
WITH CHECK ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));