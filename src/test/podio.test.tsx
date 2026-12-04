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
  it("mostra somente o 2º e o 3º lugares", () => {
    render(<Podio vendedores={ranking} />);

    expect(screen.getByText("2º")).toBeInTheDocument();
    expect(screen.getByText("3º")).toBeInTheDocument();
    expect(screen.queryByText("1º")).toBeNull();
  });

  it("não exibe o vendedor em 1º lugar", () => {
    render(<Podio vendedores={ranking} />);

    expect(screen.queryByText("Ana Souza")).toBeNull();
    expect(screen.getByText("Bruno Lima")).toBeInTheDocument();
    expect(screen.getByText("Carla Dias")).toBeInTheDocument();
  });

  it("fica vazio quando há menos de dois vendedores", () => {
    render(<Podio vendedores={ranking.slice(0, 1)} />);

    expect(screen.queryByText("2º")).toBeNull();
    expect(screen.queryByText("3º")).toBeNull();
    expect(screen.getByText(/pódio aparece/i)).toBeInTheDocument();
  });
});
