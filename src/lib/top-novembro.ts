import gabriela from "@/assets/vencedores/gabriela-de-lima.webp.asset.json";
import dayse from "@/assets/vencedores/dayse-silva.webp.asset.json";
import ana from "@/assets/vencedores/ana-lima.webp.asset.json";

export const TOP_NOVEMBRO_KEY = "ativa-pdv:top-3:2026-11:visto";
export const vencedorasNovembro = [
  { nome: "Gabriela de Lima", loja: "13 Jacaré", unidades: 5773, foto: gabriela.url, lugar: 1 },
  { nome: "Dayse Silva", loja: "01 João Paulo", unidades: 2374, foto: dayse.url, lugar: 2 },
  { nome: "Ana Lima", loja: "08 Barão Geraldo", unidades: 1791, foto: ana.url, lugar: 3 },
] as const;

export function deveAbrirHomenagem(visto: string | null) {
  return visto !== "sim";
}

export function proximaVencedora(atual: number, direcao = 1) {
  return (atual + direcao + vencedorasNovembro.length) % vencedorasNovembro.length;
}