DROP POLICY "Anyone reads public site settings" ON public.site_settings;
CREATE POLICY "Anyone reads public site settings" ON public.site_settings FOR SELECT TO anon, authenticated
 USING (key IN ('top_bar', 'subscribe_popup', 'katha_popup', 'home_hero'));