import { describe, expect, it } from "vitest";
import { deveAbrirHomenagem, proximaVencedora, vencedorasNovembro } from "@/lib/top-novembro";

describe("homenagem de novembro", () => {
  it("exibe somente Dayse e Ana, preservando suas colocações", () => {
    expect(vencedorasNovembro.map((v) => [v.lugar, v.nome, v.unidades])).toEqual([
      [2, "Dayse Silva", 2374], [3, "Ana Lima", 1791],
    ]);
  });
  it("remove a primeira colocada e mantém as fotos das homenageadas", () => {
    expect(vencedorasNovembro.find((v) => Number(v.lugar) === 1)).toBeUndefined();
    expect(vencedorasNovembro.find((v) => v.lugar === 2)?.foto).toBeTruthy();
    expect(vencedorasNovembro.find((v) => v.lugar === 3)?.foto).toBeTruthy();
  });
  it("abre no primeiro acesso e não repete após fechar", () => {
    expect(deveAbrirHomenagem(null)).toBe(true);
    expect(deveAbrirHomenagem("sim")).toBe(false);
  });
  it("alterna entre as duas homenageadas em ambas as direções", () => {
    expect(proximaVencedora(0)).toBe(1);
    expect(proximaVencedora(1)).toBe(0);
    expect(proximaVencedora(0, -1)).toBe(1);
    expect(proximaVencedora(1, -1)).toBe(0);
  });
});