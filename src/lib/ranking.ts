import type { VendedorRanking } from "@/lib/painel.functions";

const VENDEDORA_COM_VENDAS_SOMADAS = "Aline Franciele";

/**
 * No ranking geral, somente Aline Franciele reúne as vendas das suas lojas.
 * Ao filtrar uma loja, todos os vendedores continuam com o total daquela loja.
 */
export function rankingVendedores(vendedores: VendedorRanking[], loja?: string): VendedorRanking[] {
  if (loja) return vendedores.filter((v) => v.loja === loja);

  const linhasAline = vendedores.filter((v) => v.vendedor === VENDEDORA_COM_VENDAS_SOMADAS);
  if (linhasAline.length < 2) return vendedores;

  const aline: VendedorRanking = {
    vendedor: VENDEDORA_COM_VENDAS_SOMADAS,
    loja: linhasAline
      .map((v) => v.loja)
      .sort((a, b) => a.localeCompare(b, "pt-BR"))
      .join(" · "),
    quantidade: linhasAline.reduce((total, v) => total + v.quantidade, 0),
    campanha: linhasAline.reduce((total, v) => total + v.campanha, 0),
    detalhe: "Vendas de Itupeva, Eloy e Jacaré somadas",
  };

  return [...vendedores.filter((v) => v.vendedor !== VENDEDORA_COM_VENDAS_SOMADAS), aline].sort(
    (a, b) =>
      b.quantidade - a.quantidade ||
      a.vendedor.localeCompare(b.vendedor, "pt-BR") ||
      a.loja.localeCompare(b.loja, "pt-BR"),
  );
}
