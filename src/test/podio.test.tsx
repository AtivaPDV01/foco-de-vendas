import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Podio } from "@/components/painel/painel";
import type { VendedorRanking } from "@/lib/painel.functions";

const ranking: VendedorRanking[] = [
  { vendedor: "Ana Souza", loja: "01 João Paulo", quantidade: 3000, campanha: 1 },
  { vendedor: "Bruno Lima", loja: "08 Barão Geraldo", quantidade: 2000, campanha: 1 },
  { vendedor: "Carla Dias", loja: "12 Itatiba", quantidade: 1000, campanha: 1 },
];

describe("pódio", () => {
  it("mostra as três primeiras posições", () => {
    render(<Podio vendedores={ranking} />);

    expect(screen.getByText("1º")).toBeInTheDocument();
    expect(screen.getByText("2º")).toBeInTheDocument();
    expect(screen.getByText("3º")).toBeInTheDocument();
  });

  it("exibe os três vendedores do pódio", () => {
    render(<Podio vendedores={ranking} />);

    expect(screen.getByText("Ana Souza")).toBeInTheDocument();
    expect(screen.getByText("Bruno Lima")).toBeInTheDocument();
    expect(screen.getByText("Carla Dias")).toBeInTheDocument();
  });

  it("para no 2º lugar quando só há dois vendedores", () => {
    render(<Podio vendedores={ranking.slice(0, 2)} />);

    expect(screen.getByText("1º")).toBeInTheDocument();
    expect(screen.getByText("2º")).toBeInTheDocument();
    expect(screen.queryByText("3º")).toBeNull();
  });

  it("fica vazio quando não há vendas", () => {
    render(<Podio vendedores={[]} />);

    expect(screen.queryByText("1º")).toBeNull();
    expect(screen.getByText(/pódio aparece/i)).toBeInTheDocument();
  });
});
