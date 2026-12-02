import { diasNoMes, partesData, somarDias } from "@/lib/datas";

export const LIMITE_ARQUIVO_MATERIAL = 20 * 1024 * 1024;

export type Visita = {
  id: string;
  loja: string;
  data: string;
  hora: string | null;
  realizada: boolean;
  realizada_em: string | null;
  anotacao: string;
  exposicao_produtos: boolean;
  alinhamento_vendedores: boolean;
  materiais_aplicados: boolean;
  created_at: string;
};

export type Pendencia = {
  id: string;
  loja: string;
  descricao: string;
  prioritaria: boolean;
  concluida: boolean;
  concluida_em: string | null;
  created_at: string;
};

export type LojaAgenda = {
  loja: string;
  realizado: number;
  meta: number | null;
  percentual: number;
  ritmo: "sem-meta" | "no-ritmo" | "abaixo" | "batida";
  ultimaVisita: string | null;
  proximaVisita: string | null;
  diasSemVisita: number | null;
  prioridade: number;
};

export type Evolucao = {
  loja: string;
  visita: string;
  dias: number;
  antes: { total: number; media: number; dias_com_venda: number };
  depois: { total: number; media: number; dias_com_venda: number };
  variacao_media: number | null;
};

function dataUTC(iso: string) {
  const [a, m, d] = partesData(iso);
  return Date.UTC(a, m - 1, d);
}

export function diasEntreDatas(inicio: string, fim: string) {
  return Math.round((dataUTC(fim) - dataUTC(inicio)) / 86_400_000);
}

export function percentualMeta(realizado: number, meta: number | null) {
  if (!meta || meta <= 0) return 0;
  return Math.max(0, (realizado / meta) * 100);
}

/** No ritmo quando a projeção está a até 5 pontos percentuais do esperado para o dia. */
export function situacaoRitmo(realizado: number, meta: number | null, dia: number, totalDias: number) {
  if (!meta || meta <= 0) return "sem-meta" as const;
  if (realizado >= meta) return "batida" as const;
  const esperado = (Math.max(1, Math.min(dia, totalDias)) / totalDias) * 100;
  return percentualMeta(realizado, meta) + 5 >= esperado ? ("no-ritmo" as const) : ("abaixo" as const);
}

/**
 * Pontos de prioridade = dias sem visita + pontos percentuais que faltam para 100% da meta.
 * Loja nunca visitada equivale a 365 dias; sem meta recebe 25 pontos de distância.
 */
export function prioridadeLoja(diasSemVisita: number | null, realizado: number, meta: number | null) {
  const ausencia = diasSemVisita ?? 365;
  const distancia = meta && meta > 0 ? Math.max(0, 100 - percentualMeta(realizado, meta)) : 25;
  return Math.round((Math.max(0, ausencia) + distancia) * 10) / 10;
}

export function montarLojasAgenda({
  nomes,
  vendas,
  metas,
  visitas,
  hoje,
}: {
  nomes: string[];
  vendas: { loja: string; quantidade: number }[];
  metas: { loja: string; quantidade: number }[];
  visitas: Visita[];
  hoje: string;
}): LojaAgenda[] {
  const todas = new Set([...nomes, ...vendas.map((v) => v.loja), ...metas.map((m) => m.loja), ...visitas.map((v) => v.loja)]);
  const dia = Number(hoje.slice(8, 10));
  const totalDias = diasNoMes(hoje.slice(0, 7));
  return [...todas]
    .map((loja) => {
      const realizado = vendas.find((v) => v.loja === loja)?.quantidade ?? 0;
      const meta = metas.find((m) => m.loja === loja)?.quantidade ?? null;
      const daLoja = visitas.filter((v) => v.loja === loja);
      const realizadas = daLoja.filter((v) => v.realizada && v.data <= hoje).map((v) => v.data).sort();
      const agendadas = daLoja
        .filter((v) => !v.realizada && v.data >= hoje)
        .sort((a, b) => a.data.localeCompare(b.data) || (a.hora ?? "").localeCompare(b.hora ?? ""));
      const ultimaVisita = realizadas.at(-1) ?? null;
      const diasSemVisita = ultimaVisita ? Math.max(0, diasEntreDatas(ultimaVisita, hoje)) : null;
      return {
        loja,
        realizado,
        meta,
        percentual: percentualMeta(realizado, meta),
        ritmo: situacaoRitmo(realizado, meta, dia, totalDias),
        ultimaVisita,
        proximaVisita: agendadas[0]?.data ?? null,
        diasSemVisita,
        prioridade: prioridadeLoja(diasSemVisita, realizado, meta),
      };
    })
    .sort((a, b) => b.prioridade - a.prioridade || a.loja.localeCompare(b.loja));
}

export type ItemRoteiro = { loja: LojaAgenda; visita: Visita | null; atrasada: boolean };

/** Visitas vencidas vêm primeiro; depois, preenche o roteiro com as lojas mais prioritárias. */
export function roteiroDoDia(lojas: LojaAgenda[], visitas: Visita[], hoje: string, limite = 5): ItemRoteiro[] {
  const pendentes = visitas
    .filter((v) => !v.realizada && v.data <= hoje)
    .sort((a, b) => {
      const dias = a.data.localeCompare(b.data);
      if (dias) return dias;
      const prioridade = (lojas.find((l) => l.loja === b.loja)?.prioridade ?? 0) - (lojas.find((l) => l.loja === a.loja)?.prioridade ?? 0);
      return prioridade || (a.hora ?? "23:59").localeCompare(b.hora ?? "23:59");
    });
  const roteiro: ItemRoteiro[] = pendentes.map((visita) => ({
    loja: lojas.find((l) => l.loja === visita.loja) ?? {
      loja: visita.loja, realizado: 0, meta: null, percentual: 0, ritmo: "sem-meta", ultimaVisita: null,
      proximaVisita: visita.data, diasSemVisita: null, prioridade: 0,
    },
    visita,
    atrasada: visita.data < hoje,
  }));
  if (roteiro.length < limite) {
    const incluidas = new Set(roteiro.map((r) => r.loja.loja));
    const realizadasHoje = new Set(visitas.filter((v) => v.realizada && v.data === hoje).map((v) => v.loja));
    for (const loja of lojas) {
      if (roteiro.length >= limite) break;
      if (!incluidas.has(loja.loja) && !realizadasHoje.has(loja.loja)) {
        roteiro.push({ loja, visita: null, atrasada: false });
        incluidas.add(loja.loja);
      }
    }
  }
  return roteiro;
}

/** Grade Seg–Dom com seis semanas, suficiente para qualquer mês. */
export function gradeCalendario(mes: string) {
  const [ano, numeroMes] = partesData(mes);
  const primeiro = `${mes}-01`;
  const diaSemana = new Date(Date.UTC(ano, numeroMes - 1, 1)).getUTCDay();
  const deslocamento = (diaSemana + 6) % 7;
  const inicio = somarDias(primeiro, -deslocamento);
  return Array.from({ length: 42 }, (_, i) => {
    const data = somarDias(inicio, i);
    return { data, noMes: data.slice(0, 7) === mes };
  });
}

export function validarArquivoMaterial(arquivo: { size: number; type: string }) {
  if (arquivo.size > LIMITE_ARQUIVO_MATERIAL) return "Cada arquivo deve ter até 20 MB.";
  if (!arquivo.type.startsWith("image/") && !arquivo.type.startsWith("video/") && arquivo.type !== "application/pdf") {
    return "Use apenas imagens, vídeos ou PDF.";
  }
  return null;
}

export function telefoneWhatsApp(telefone: string) {
  const digitos = telefone.replace(/\D/g, "");
  if ((digitos.length === 10 || digitos.length === 11) && !digitos.startsWith("55")) return `55${digitos}`;
  return digitos;
}

export function resumoVisitaWhatsApp({
  visita,
  evolucao,
}: {
  visita: Pick<Visita, "loja" | "data" | "anotacao" | "exposicao_produtos" | "alinhamento_vendedores" | "materiais_aplicados">;
  evolucao?: Evolucao | null;
}) {
  const data = visita.data.split("-").reverse().join("/");
  const marcar = (ok: boolean) => (ok ? "✅" : "⬜");
  const linhas = [
    `*Visita de treinamento · ${visita.loja}*`,
    `Data: ${data}`,
    "",
    "*Checklist*",
    `${marcar(visita.exposicao_produtos)} Exposição dos produtos foco`,
    `${marcar(visita.alinhamento_vendedores)} Alinhamento com vendedores`,
    `${marcar(visita.materiais_aplicados)} Materiais aplicados`,
  ];
  if (visita.anotacao.trim()) linhas.push("", "*Anotações*", visita.anotacao.trim());
  if (evolucao) {
    linhas.push(
      "",
      `*Desempenho (${evolucao.dias} dias antes/depois)*`,
      `Antes: ${evolucao.antes.media.toLocaleString("pt-BR")} un./dia`,
      `Depois: ${evolucao.depois.media.toLocaleString("pt-BR")} un./dia`,
    );
    if (evolucao.variacao_media !== null) {
      const sinal = evolucao.variacao_media > 0 ? "+" : "";
      linhas.push(`Evolução do ritmo: ${sinal}${evolucao.variacao_media.toLocaleString("pt-BR")}%`);
    }
  }
  return linhas.join("\n");
}
