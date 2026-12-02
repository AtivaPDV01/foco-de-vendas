import { queryOptions, type QueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Evolucao, Pendencia, Visita } from "@/lib/agenda";

export type Material = {
  id: string;
  titulo: string;
  link: string | null;
  tema: string;
  anotacoes: string;
  loja: string | null;
  created_at: string;
};

export type MaterialArquivo = {
  id: string;
  material_id: string;
  nome: string;
  caminho: string;
  url: string;
  tipo: string;
  tamanho: number;
  created_at: string;
};

export type Gerente = { id: string; loja: string; primeiro_nome: string; telefone: string; ativo: boolean };

export type AgendaDados = {
  lojas: string[];
  visitas: Visita[];
  pendencias: Pendencia[];
  materiais: Material[];
  arquivos: MaterialArquivo[];
  gerentes: Gerente[];
};

export const agendaQuery = () =>
  queryOptions({
    queryKey: ["agenda-treinador"],
    queryFn: async (): Promise<AgendaDados> => {
      const [lojas, visitas, pendencias, materiais, arquivos, gerentes] = await Promise.all([
        supabase.from("agenda_lojas").select("loja").order("loja"),
        supabase.from("agenda_visitas").select("*").order("data", { ascending: false }),
        supabase.from("agenda_pendencias").select("*").order("created_at", { ascending: false }),
        supabase.from("agenda_materiais").select("*").order("created_at", { ascending: false }),
        supabase.from("agenda_material_arquivos").select("*").order("created_at"),
        supabase.from("gerentes").select("id, loja, primeiro_nome, telefone, ativo").order("loja"),
      ]);
      const erro = lojas.error ?? visitas.error ?? pendencias.error ?? materiais.error ?? arquivos.error ?? gerentes.error;
      if (erro) throw new Error(erro.message);
      return {
        lojas: (lojas.data ?? []).map((l) => l.loja),
        visitas: (visitas.data ?? []) as Visita[],
        pendencias: (pendencias.data ?? []) as Pendencia[],
        materiais: (materiais.data ?? []) as Material[],
        arquivos: (arquivos.data ?? []) as MaterialArquivo[],
        gerentes: (gerentes.data ?? []) as Gerente[],
      };
    },
  });

export const evolucaoQuery = (loja: string, visita: string) =>
  queryOptions({
    queryKey: ["evolucao-loja", loja, visita],
    queryFn: async (): Promise<Evolucao> => {
      const { data, error } = await supabase.rpc("evolucao_loja", { _loja: loja, _visita: visita, _dias: 7 });
      if (error) throw new Error(error.message);
      return data as unknown as Evolucao;
    },
    staleTime: 30_000,
  });

export function invalidarAgenda(queryClient: QueryClient) {
  return queryClient.invalidateQueries({ queryKey: ["agenda-treinador"] });
}
