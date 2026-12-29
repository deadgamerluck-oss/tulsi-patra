CREATE TABLE public.gallery_albums (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title jsonb NOT NULL DEFAULT '{}'::jsonb,
  video_url text,
  position integer NOT NULL DEFAULT 0,
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.gallery_photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  album_id uuid NOT NULL REFERENCES public.gallery_albums(id) ON DELETE CASCADE,
  asset_key text,
  url text,
  alt jsonb NOT NULL DEFAULT '{}'::jsonb,
  width integer NOT NULL DEFAULT 1200,
  height integer NOT NULL DEFAULT 1600,
  position integer NOT NULL DEFAULT 0,
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT gallery_photo_source_required CHECK (asset_key IS NOT NULL OR url IS NOT NULL)
);

CREATE INDEX gallery_albums_position_idx ON public.gallery_albums (position, id);
CREATE INDEX gallery_photos_album_position_idx ON public.gallery_photos (album_id, position, id);

GRANT SELECT ON public.gallery_albums, public.gallery_photos TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.gallery_albums, public.gallery_photos TO authenticated;
GRANT ALL ON public.gallery_albums, public.gallery_photos TO service_role;

ALTER TABLE public.gallery_albums ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_photos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage gallery albums" ON public.gallery_albums
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "Anyone reads published gallery albums" ON public.gallery_albums
  FOR SELECT TO anon, authenticated USING (published);

CREATE POLICY "Admins manage gallery photos" ON public.gallery_photos
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "Anyone reads published gallery photos" ON public.gallery_photos
  FOR SELECT TO anon, authenticated
  USING (published AND EXISTS (
    SELECT 1 FROM public.gallery_albums a
    WHERE a.id = gallery_photos.album_id AND a.published
  ));

ALTER POLICY "Anyone reads public site settings" ON public.site_settings
  USING (key = ANY (ARRAY['top_bar'::text, 'subscribe_popup'::text, 'katha_popup'::text, 'home_hero'::text, 'form_text'::text]));

INSERT INTO public.gallery_albums (slug, title, video_url, position) VALUES
  ('snehalji', '{"en":"Pujya Snehalbhai Thaker Ji","hi":"पूज्य स्नेहलभाई ठाकर जी","gu":"પૂજ્ય સ્નેહલભાઈ ઠાકરજી"}'::jsonb, NULL, 1),
  ('chitralekha', '{"en":"Meeting with Shri Devi Chitralekha Ji","hi":"श्री देवी चित्रलेखा जी से भेंट","gu":"શ્રી દેવી ચિત્રલેખાજી સાથે મુલાકાત"}'::jsonb, 'https://www.instagram.com/p/DWJk-mqldjv/', 2),
  ('sarveshwar', '{"en":"Meeting with Dr. Sarveshwar Ji","hi":"डॉ. सर्वेश्वर जी से भेंट","gu":"ડૉ. સર્વેશ્વરજી સાથે મુલાકાત"}'::jsonb, NULL, 3),
  ('shivjyotishanand', '{"en":"Meeting with Dr. Shri Swami Shivjyotishanand Ji Maharaj","hi":"डॉ. श्री स्वामी शिवज्योतिषानंद जी महाराज से भेंट","gu":"ડૉ. શ્રી સ્વામી શિવજ્યોતિષાનંદજી મહારાજ સાથે મુલાકાત"}'::jsonb, NULL, 4),
  ('yagya', '{"en":"Shri Hanuman Yagya","hi":"श्री हनुमान यज्ञ","gu":"શ્રી હનુમાન યજ્ઞ"}'::jsonb, 'https://www.instagram.com/p/DVKrQHwjyhE/', 5);

INSERT INTO public.gallery_photos (album_id, asset_key, width, height, position)
SELECT a.id, v.asset_key, v.width, v.height, v.position
FROM public.gallery_albums a
JOIN (VALUES
  ('snehalji', 'snehalji-1', 1600, 898, 1),
  ('snehalji', 'snehalji-2', 1600, 1066, 2),
  ('snehalji', 'snehalji-3', 1200, 1600, 3),
  ('snehalji', 'snehalji-4', 1200, 1600, 4),
  ('snehalji', 'snehalji-5', 1200, 1600, 5),
  ('snehalji', 'snehalji-6', 1200, 1600, 6),
  ('snehalji', 'snehalji-7', 1200, 1600, 7),
  ('snehalji', 'snehalji-8', 1200, 1600, 8),
  ('snehalji', 'snehalji-9', 1200, 1600, 9),
  ('snehalji', 'snehalji-10', 1200, 1600, 10),
  ('snehalji', 'snehalji-11', 1600, 1066, 11),
  ('snehalji', 'snehalji-12', 1600, 1066, 12),
  ('snehalji', 'snehalji-13', 1068, 1600, 13),
  ('snehalji', 'snehalji-14', 1068, 1600, 14),
  ('snehalji', 'snehalji-15', 1068, 1600, 15),
  ('snehalji', 'snehalji-16', 1068, 1600, 16),
  ('snehalji', 'snehalji-17', 1068, 1600, 17),
  ('snehalji', 'snehalji-18', 1024, 1536, 18),
  ('snehalji', 'snehalji-19', 1471, 1600, 19),
  ('snehalji', 'snehalji-20', 1464, 1600, 20),
  ('snehalji', 'snehalji-21', 1139, 1599, 21),
  ('snehalji', 'snehalji-22', 1300, 1600, 22),
  ('snehalji', 'snehalji-23', 1427, 1600, 23),
  ('snehalji', 'snehalji-24', 739, 1600, 24),
  ('snehalji', 'snehalji-25', 739, 1600, 25),
  ('snehalji', 'snehalji-26', 1600, 900, 26),
  ('snehalji', 'snehalji-27', 1600, 900, 27),
  ('snehalji', 'snehalji-28', 1600, 900, 28),
  ('snehalji', 'snehalji-29', 1600, 900, 29),
  ('snehalji', 'snehalji-30', 1600, 900, 30),
  ('snehalji', 'snehalji-31', 1600, 900, 31),
  ('snehalji', 'snehalji-32', 1600, 900, 32),
  ('snehalji', 'snehalji-33', 1600, 900, 33),
  ('snehalji', 'snehalji-34', 1600, 900, 34),
  ('chitralekha', 'chitralekha-1', 1200, 1600, 1),
  ('chitralekha', 'chitralekha-2', 1200, 1600, 2),
  ('chitralekha', 'chitralekha-3', 1200, 1600, 3),
  ('chitralekha', 'chitralekha-4', 1200, 1600, 4),
  ('chitralekha', 'chitralekha-5', 1200, 1600, 5),
  ('sarveshwar', 'sarveshwar-1', 819, 1024, 1),
  ('shivjyotishanand', 'shivjyotishanand-1', 819, 1024, 1),
  ('yagya', 'yagya-1', 1024, 1536, 1),
  ('yagya', 'yagya-2', 1200, 1523, 2),
  ('yagya', 'yagya-3', 900, 1600, 3)
) AS v(album_slug, asset_key, width, height, position) ON a.slug = v.album_slug;