import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const sql = readFileSync(`${process.cwd()}/drizzle/migrations/0012_metas_diarias_flexiveis.sql`, "utf8");
describe("permissões da meta diária", () => {
  it("ativa RLS e concede somente leitura pública", () => {
    expect(sql).toMatch(/ALTER TABLE public\.metas_diarias ENABLE ROW LEVEL SECURITY/i);
    expect(readFileSync(`${process.cwd()}/drizzle/migrations/0013_metas_diarias_leitura_admin.sql`, "utf8")).toMatch(/REVOKE SELECT ON public\.metas_diarias FROM anon/i);
    expect(sql).not.toMatch(/GRANT (?:ALL|INSERT|UPDATE|DELETE).*ON public\.metas_diarias TO anon/i);
  });
  for (const cmd of ["INSERT", "UPDATE", "DELETE"]) {
    it(`somente admin autenticado pode ${cmd.toLowerCase()}`, () => {
      const statement = sql.split(";").find((s) => s.includes("CREATE POLICY") && s.includes(`FOR ${cmd}`));
      expect(statement).toBeDefined();
      expect(statement).toContain("TO authenticated");
      expect(statement).toContain("public.has_role(auth.uid(), 'admin')");
      if (cmd !== "DELETE") expect(statement).toContain("WITH CHECK (public.has_role(auth.uid(), 'admin'))");
    });
  }
});