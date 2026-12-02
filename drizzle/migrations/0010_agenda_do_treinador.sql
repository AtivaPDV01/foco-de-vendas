CREATE TABLE public.agenda_lojas (
  loja text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.agenda_lojas TO authenticated;
GRANT ALL ON public.agenda_lojas TO service_role;
ALTER TABLE public.agenda_lojas ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin gerencia lojas da agenda" ON public.agenda_lojas FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

INSERT INTO public.agenda_lojas (loja)
SELECT DISTINCT loja FROM (
  SELECT loja FROM public.vendas
  UNION SELECT loja FROM public.metas_loja
  UNION SELECT loja FROM public.gerentes
) conhecidas
WHERE loja IS NOT NULL AND btrim(loja) <> ''
ON CONFLICT (loja) DO NOTHING;

CREATE OR REPLACE FUNCTION public.registrar_loja_agenda()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.agenda_lojas (loja) VALUES (NEW.loja) ON CONFLICT (loja) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TRIGGER registrar_loja_agenda_ao_importar
AFTER INSERT ON public.vendas
FOR EACH ROW EXECUTE FUNCTION public.registrar_loja_agenda();

CREATE TABLE public.agenda_visitas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  loja text NOT NULL REFERENCES public.agenda_lojas(loja) ON UPDATE CASCADE ON DELETE CASCADE,
  data date NOT NULL,
  hora time,
  realizada boolean NOT NULL DEFAULT false,
  realizada_em timestamptz,
  anotacao text NOT NULL DEFAULT '',
  exposicao_produtos boolean NOT NULL DEFAULT false,
  alinhamento_vendedores boolean NOT NULL DEFAULT false,
  materiais_aplicados boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX agenda_visitas_loja_data_idx ON public.agenda_visitas (loja, data DESC);
CREATE INDEX agenda_visitas_data_idx ON public.agenda_visitas (data);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.agenda_visitas TO authenticated;
GRANT ALL ON public.agenda_visitas TO service_role;
ALTER TABLE public.agenda_visitas ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin gerencia visitas" ON public.agenda_visitas FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE TABLE public.agenda_pendencias (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  loja text NOT NULL REFERENCES public.agenda_lojas(loja) ON UPDATE CASCADE ON DELETE CASCADE,
  descricao text NOT NULL,
  prioritaria boolean NOT NULL DEFAULT false,
  concluida boolean NOT NULL DEFAULT false,
  concluida_em timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX agenda_pendencias_loja_idx ON public.agenda_pendencias (loja, concluida, prioritaria);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.agenda_pendencias TO authenticated;
GRANT ALL ON public.agenda_pendencias TO service_role;
ALTER TABLE public.agenda_pendencias ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin gerencia pendências" ON public.agenda_pendencias FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE TABLE public.agenda_materiais (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  titulo text NOT NULL,
  link text,
  tema text NOT NULL DEFAULT '',
  anotacoes text NOT NULL DEFAULT '',
  loja text REFERENCES public.agenda_lojas(loja) ON UPDATE CASCADE ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.agenda_materiais TO authenticated;
GRANT ALL ON public.agenda_materiais TO service_role;
ALTER TABLE public.agenda_materiais ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin gerencia materiais" ON public.agenda_materiais FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE TABLE public.agenda_material_arquivos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  material_id uuid NOT NULL REFERENCES public.agenda_materiais(id) ON DELETE CASCADE,
  nome text NOT NULL,
  caminho text NOT NULL UNIQUE,
  url text NOT NULL,
  tipo text NOT NULL,
  tamanho integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX agenda_material_arquivos_material_idx ON public.agenda_material_arquivos (material_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.agenda_material_arquivos TO authenticated;
GRANT ALL ON public.agenda_material_arquivos TO service_role;
ALTER TABLE public.agenda_material_arquivos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin gerencia arquivos de materiais" ON public.agenda_material_arquivos FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admin lê arquivos da agenda" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'agenda-materiais' AND public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admin envia arquivos da agenda" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'agenda-materiais' AND public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admin altera arquivos da agenda" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'agenda-materiais' AND public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (bucket_id = 'agenda-materiais' AND public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admin apaga arquivos da agenda" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'agenda-materiais' AND public.has_role(auth.uid(), 'admin'::app_role));

CREATE OR REPLACE FUNCTION public.evolucao_loja(_loja text, _visita date, _dias integer DEFAULT 7)
RETURNS json
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _hoje date := (now() AT TIME ZONE 'America/Sao_Paulo')::date;
  _janela integer := GREATEST(1, LEAST(COALESCE(_dias, 7), 30));
  _antes integer;
  _depois integer;
  _dias_depois integer;
  _media_antes numeric;
  _media_depois numeric;
  _variacao numeric;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin'::app_role) THEN
    RAISE EXCEPTION 'Acesso restrito ao admin';
  END IF;

  SELECT COALESCE(sum(quantidade), 0)::integer INTO _antes
    FROM public.vendas
   WHERE loja = _loja AND data >= _visita - _janela AND data < _visita;
  SELECT COALESCE(sum(quantidade), 0)::integer INTO _depois
    FROM public.vendas
   WHERE loja = _loja AND data >= _visita AND data < _visita + _janela AND data <= _hoje;

  _dias_depois := LEAST(_janela, GREATEST(0, _hoje - _visita + 1));
  _media_antes := _antes::numeric / _janela;
  _media_depois := CASE WHEN _dias_depois > 0 THEN _depois::numeric / _dias_depois ELSE 0 END;
  _variacao := CASE
    WHEN _media_antes > 0 THEN round(((_media_depois / _media_antes) - 1) * 100, 1)
    ELSE NULL
  END;

  RETURN json_build_object(
    'loja', _loja,
    'visita', _visita,
    'dias', _janela,
    'antes', json_build_object('total', _antes, 'media', round(_media_antes, 1), 'dias_com_venda', (
      SELECT count(DISTINCT data) FROM public.vendas WHERE loja = _loja AND data >= _visita - _janela AND data < _visita
    )),
    'depois', json_build_object('total', _depois, 'media', round(_media_depois, 1), 'dias_com_venda', (
      SELECT count(DISTINCT data) FROM public.vendas WHERE loja = _loja AND data >= _visita AND data < _visita + _janela AND data <= _hoje
    )),
    'variacao_media', _variacao
  );
END;
$$;
REVOKE ALL ON FUNCTION public.evolucao_loja(text, date, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.evolucao_loja(text, date, integer) TO authenticated, service_role;