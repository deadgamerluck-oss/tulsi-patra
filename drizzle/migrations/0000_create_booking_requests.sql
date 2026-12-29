CREATE TABLE public.booking_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
  phone text NOT NULL CHECK (char_length(phone) BETWEEN 6 AND 20),
  email text CHECK (email IS NULL OR char_length(email) <= 255),
  city text NOT NULL CHECK (char_length(city) BETWEEN 1 AND 100),
  service text NOT NULL CHECK (char_length(service) <= 60),
  preferred_dates text CHECK (preferred_dates IS NULL OR char_length(preferred_dates) <= 120),
  audience text CHECK (audience IS NULL OR char_length(audience) <= 60),
  message text CHECK (message IS NULL OR char_length(message) <= 1500),
  language text NOT NULL DEFAULT 'en' CHECK (language IN ('en','hi','gu')),
  status text NOT NULL DEFAULT 'new',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.booking_requests TO anon, authenticated;
GRANT ALL ON public.booking_requests TO service_role;
ALTER TABLE public.booking_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can send a booking request" ON public.booking_requests
  FOR INSERT TO anon, authenticated WITH CHECK (status = 'new');