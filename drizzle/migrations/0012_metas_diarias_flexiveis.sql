CREATE TABLE public.metas_diarias (data date PRIMARY KEY, quantidade integer NOT NULL CHECK (quantidade > 0));
GRANT SELECT ON public.metas_diarias TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.metas_diarias TO authenticated;
GRANT ALL ON public.metas_diarias TO service_role;
ALTER TABLE public.metas_diarias ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Consultar metas diarias" ON public.metas_diarias FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admin define metas diarias" ON public.metas_diarias FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin altera metas diarias" ON public.metas_diarias FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin restaura meta automatica" ON public.metas_diarias FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE FUNCTION public.meta_diaria_painel(_data date) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
 SELECT jsonb_build_object('data', _data, 'meta_mensal', (public.painel_mes(date_trunc('month', _data)::date)->>'meta')::numeric, 'vendido_antes', COALESCE((SELECT SUM(quantidade) FROM public.vendas WHERE data >= date_trunc('month', _data)::date AND data < _data), 0), 'vendido_hoje', COALESCE((SELECT SUM(quantidade) FROM public.vendas WHERE data = _data), 0), 'ajuste', (SELECT quantidade FROM public.metas_diarias WHERE data = _data));
$$;
REVOKE EXECUTE ON FUNCTION public.meta_diaria_painel(date) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.meta_diaria_painel(date) TO anon, authenticated, service_role;