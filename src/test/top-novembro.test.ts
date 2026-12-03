import { describe, expect, it } from "vitest";
import { deveAbrirHomenagem, proximaVencedora, vencedorasNovembro } from "@/lib/top-novembro";

describe("homenagem de novembro", () => {
  it("mantém Gabriela em primeiro, Dayse em segundo e Ana Lima em terceiro", () => {
    expect(vencedorasNovembro.map((v) => [v.lugar, v.nome, v.unidades])).toEqual([
      [1, "Gabriela de Lima", 5773], [2, "Dayse Silva", 2374], [3, "Ana Lima", 1791],
    ]);
  });
  it("não exibe foto da primeira colocada", () => {
    expect(vencedorasNovembro.find((v) => v.lugar === 1)?.foto).toBeNull();
    expect(vencedorasNovembro.find((v) => v.lugar === 2)?.foto).toBeTruthy();
  });
  it("abre no primeiro acesso e não repete após fechar", () => {
    expect(deveAbrirHomenagem(null)).toBe(true);
    expect(deveAbrirHomenagem("sim")).toBe(false);
  });
  it("passa do primeiro ao segundo e terceiro, voltando ao primeiro", () => {
    expect(proximaVencedora(0)).toBe(1);
    expect(proximaVencedora(1)).toBe(2);
    expect(proximaVencedora(2)).toBe(0);
    expect(proximaVencedora(0, -1)).toBe(2);
  });
});