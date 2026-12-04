DROP POLICY IF EXISTS "Consultar metas diarias" ON public.metas_diarias;
REVOKE SELECT ON public.metas_diarias FROM anon;
CREATE POLICY "Admin vê metas diarias" ON public.metas_diarias FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role));