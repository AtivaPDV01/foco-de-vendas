import { describe, expect, it } from "vitest";
import {
  diasEntreDatas,
  gradeCalendario,
  montarLojasAgenda,
  prioridadeLoja,
  resumoVisitaWhatsApp,
  roteiroDoDia,
  situacaoRitmo,
  telefoneWhatsApp,
  validarArquivoMaterial,
  type Visita,
} from "@/lib/agenda";

const visita = (id: string, loja: string, data: string, realizada = false): Visita => ({
  id, loja, data, realizada, hora: null, realizada_em: null, anotacao: "", exposicao_produtos: false,
  alinhamento_vendedores: false, materiais_aplicados: false, created_at: `${data}T12:00:00Z`,
});

describe("Agenda do Treinador", () => {
  it("calcula dias sem visita por datas de calendário", () => {
    expect(diasEntreDatas("2026-11-25", "2026-12-02")).toBe(7);
    expect(diasEntreDatas("2026-12-02", "2026-12-02")).toBe(0);
  });

  it("soma tempo sem visita e distância da meta na prioridade", () => {
    expect(prioridadeLoja(10, 250, 1000)).toBe(85);
    expect(prioridadeLoja(null, 0, null)).toBe(390);
  });

  it("compara o percentual da meta com o dia do mês", () => {
    expect(situacaoRitmo(450, 1000, 15, 30)).toBe("no-ritmo");
    expect(situacaoRitmo(400, 1000, 15, 30)).toBe("abaixo");
    expect(situacaoRitmo(1000, 1000, 15, 30)).toBe("batida");
    expect(situacaoRitmo(100, null, 15, 30)).toBe("sem-meta");
  });

  it("monta as lojas com realizado, meta e última visita", () => {
    const lojas = montarLojasAgenda({
      nomes: ["01 Teste"], vendas: [{ loja: "01 Teste", quantidade: 250 }],
      metas: [{ loja: "01 Teste", quantidade: 1000 }],
      visitas: [visita("1", "01 Teste", "2026-11-22", true)], hoje: "2026-12-02",
    });
    expect(lojas[0]).toMatchObject({ realizado: 250, meta: 1000, percentual: 25, diasSemVisita: 10, prioridade: 85 });
  });

  it("coloca visitas atrasadas no roteiro antes das sugestões", () => {
    const lojas = montarLojasAgenda({
      nomes: ["A", "B", "C"], vendas: [], metas: [],
      visitas: [visita("1", "C", "2026-12-01")], hoje: "2026-12-02",
    });
    const roteiro = roteiroDoDia(lojas, [visita("1", "C", "2026-12-01")], "2026-12-02", 2);
    expect(roteiro[0]).toMatchObject({ atrasada: true });
    expect(roteiro[0]?.loja.loja).toBe("C");
    expect(roteiro).toHaveLength(2);
  });

  it("não esconde visitas de hoje ou atrasadas quando há mais de cinco", () => {
    const visitas = Array.from({ length: 6 }, (_, i) => visita(String(i), `Loja ${i}`, "2026-12-02"));
    const lojas = montarLojasAgenda({ nomes: visitas.map((v) => v.loja), vendas: [], metas: [], visitas, hoje: "2026-12-02" });
    expect(roteiroDoDia(lojas, visitas, "2026-12-02", 5)).toHaveLength(6);
  });

  it("gera calendário Seg–Dom com 42 dias", () => {
    const dias = gradeCalendario("2026-12");
    expect(dias).toHaveLength(42);
    expect(dias[0]).toEqual({ data: "2026-11-30", noMes: false });
    expect(dias.some((d) => d.data === "2026-12-25" && d.noMes)).toBe(true);
  });

  it("limita arquivos a 20 MB e aos formatos aceitos", () => {
    expect(validarArquivoMaterial({ size: 20 * 1024 * 1024, type: "application/pdf" })).toBeNull();
    expect(validarArquivoMaterial({ size: 20 * 1024 * 1024 + 1, type: "application/pdf" })).toContain("20 MB");
    expect(validarArquivoMaterial({ size: 100, type: "text/plain" })).toContain("imagens");
  });

  it("prepara telefone brasileiro e resumo com checklist para o WhatsApp", () => {
    expect(telefoneWhatsApp("(11) 99999-0000")).toBe("5511999990000");
    const texto = resumoVisitaWhatsApp({
      visita: { loja: "01 Teste", data: "2026-12-02", anotacao: "Reposição orientada", exposicao_produtos: true,
        alinhamento_vendedores: true, materiais_aplicados: false },
    });
    expect(texto).toContain("✅ Exposição dos produtos foco");
    expect(texto).toContain("⬜ Materiais aplicados");
    expect(texto).toContain("Reposição orientada");
  });
});
