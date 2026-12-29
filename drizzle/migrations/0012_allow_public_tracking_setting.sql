ALTER POLICY "Anyone reads public site settings"
ON public.site_settings
USING (key = ANY (ARRAY['top_bar', 'subscribe_popup', 'katha_popup', 'home_hero', 'form_text', 'tracking']));