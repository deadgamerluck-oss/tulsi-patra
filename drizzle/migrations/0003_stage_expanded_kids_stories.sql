CREATE TABLE public.kids_story_rewrite_stage (chapter_id uuid PRIMARY KEY, book_slug text NOT NULL, chapter_slug text NOT NULL, title jsonb NOT NULL, summary jsonb NOT NULL, body jsonb NOT NULL);
ALTER TABLE public.kids_story_rewrite_stage ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.kids_story_rewrite_stage FROM anon, authenticated;
COMMENT ON TABLE public.kids_story_rewrite_stage IS 'Private one-off staging for expanded Sanatan Kids story import; no application access.';