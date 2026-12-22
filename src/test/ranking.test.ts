import { describe, expect, it } from "vitest";
import { rankingVendedores } from "@/lib/ranking";
import type { VendedorRanking } from "@/lib/painel.functions";

const vendas: VendedorRanking[] = [
  { vendedor: "Outra vendedora", loja: "01 Joao Paulo", quantidade: 2600, campanha: 0 },
  { vendedor: "Aline Franciele", loja: "03 Itupeva", quantidade: 1588, campanha: 0, dias: 13 },
  { vendedor: "Aline Franciele", loja: "13 Jacare", quantidade: 846, campanha: 0, dias: 8 },
  { vendedor: "Aline Franciele", loja: "06 Eloy Chaves", quantidade: 36, campanha: 0, dias: 1 },
  { vendedor: "Maria Clara", loja: "01 Joao Paulo", quantidade: 497, campanha: 0 },
  { vendedor: "Maria Clara", loja: "05 Itatiba", quantidade: 465, campanha: 0 },
  { vendedor: "Luana da Silva", loja: "03 Itupeva", quantidade: 650, campanha: 0 },
  { vendedor: "Luana da Silva", loja: "06 Eloy Chaves", quantidade: 336, campanha: 0 },
  { vendedor: "Letícia", loja: "03 Itupeva", quantidade: 200, campanha: 0 },
  { vendedor: "Letícia", loja: "13 Jacare", quantidade: 100, campanha: 0 },
];

describe("exceção da Aline Franciele no ranking geral", () => {
  it("soma somente as três lojas da Aline e reposiciona sua única linha", () => {
    const resultado = rankingVendedores(vendas);
    const aline = resultado.filter((v) => v.vendedor === "Aline Franciele");

    expect(aline).toHaveLength(1);
    expect(aline[0]).toMatchObject({
      quantidade: 2470,
      campanha: 0,
      detalhe: "Vendas de Itupeva, Eloy e Jacaré somadas",
    });
    expect(resultado[0]?.vendedor).toBe("Outra vendedora");
    expect(resultado[1]?.vendedor).toBe("Aline Franciele");
    expect(resultado.reduce((total, v) => total + v.quantidade, 0)).toBe(
      vendas.reduce((total, v) => total + v.quantidade, 0),
    );
  });

  it("mantém Letícia, Maria Clara e Luana da Silva separadas por loja", () => {
    const resultado = rankingVendedores(vendas);

    expect(resultado.filter((v) => v.vendedor === "Letícia")).toHaveLength(2);
    expect(resultado.filter((v) => v.vendedor === "Maria Clara")).toHaveLength(2);
    expect(resultado.filter((v) => v.vendedor === "Luana da Silva")).toHaveLength(2);
  });

  it("na visão de uma loja, mostra somente as vendas da Aline naquela loja", () => {
    const resultado = rankingVendedores(vendas, "03 Itupeva");

    expect(resultado.filter((v) => v.vendedor === "Aline Franciele")).toEqual([
      expect.objectContaining({ loja: "03 Itupeva", quantidade: 1588, campanha: 0 }),
    ]);
    expect(resultado.find((v) => v.vendedor === "Aline Franciele")?.detalhe).toBeUndefined();
  });
});
