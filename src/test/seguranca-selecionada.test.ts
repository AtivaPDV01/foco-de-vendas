import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { apagarFotoCampanha, caminhoFotoCampanha, referenciaFotoCampanha, urlFotoCampanha } from "@/lib/fotos-campanha";

const origem = "https://backend.example.com";
const legado = `${origem}/storage/v1/object/sign/campanha-produtos/campanha/foto.png?token=antigo`;
const storage = () => ({
  remove: vi.fn().mockResolvedValue({ error: null }),
});

describe("fotos privadas de campanhas públicas", () => {
  it("guarda a referência sem conceder acesso por anos", async () => {
    const referencia = referenciaFotoCampanha("campanha/foto.png");
    expect(referencia).not.toContain("token");
    const url = await urlFotoCampanha("produto", referencia, origem);
    expect(url).toMatch(/^\/api\/public\/campanha-foto\?produto=produto&versao=[a-f0-9]{64}$/);
    expect(await urlFotoCampanha("produto", referenciaFotoCampanha("campanha/outra.png"), origem)).not.toBe(url);
  });
  it("renova links antigos e apaga o objeto para revogar o link anterior", async () => {
    const bucket = storage();
    expect(await urlFotoCampanha("produto", legado, origem)).toContain("/api/public/campanha-foto?");
    await apagarFotoCampanha(bucket, legado, origem);
    expect(bucket.remove).toHaveBeenCalledWith(["campanha/foto.png"]);
  });
  it("aceita apenas os hosts do próprio projeto, sem apagar arquivos externos", async () => {
    const bucket = storage();
    await apagarFotoCampanha(bucket, legado.replace(origem, "https://outro.example.com"), origem);
    await apagarFotoCampanha(bucket, legado.replace("campanha-produtos/", "agenda-materiais/"), origem);
    expect(bucket.remove).not.toHaveBeenCalled();
    expect(caminhoFotoCampanha(legado, [origem, "https://legado.example.com"])).toBe("campanha/foto.png");
    expect(caminhoFotoCampanha("storage:campanha-produtos/../foto.png", origem)).toBeNull();
  });
  it("não informa sucesso quando o descarte falha", async () => {
    const bucket = storage();
    bucket.remove.mockResolvedValue({ error: new Error("storage indisponível") });
    await expect(apagarFotoCampanha(bucket, legado, origem)).rejects.toThrow("Não foi possível apagar");
  });
});

describe("privilégios administrativos", () => {
  const sql = readFileSync(`${process.cwd()}/drizzle/migrations/0014_administracao_sem_privilegios_automaticos.sql`, "utf8");
  it("cadastro não escreve papéis nem promove o primeiro usuário", () => {
    const trigger = sql.slice(0, sql.indexOf("REVOKE EXECUTE"));
    expect(trigger).toContain("RETURN NEW");
    expect(trigger).not.toMatch(/INSERT\s+INTO|UPDATE\s+public\.user_roles/i);
    expect(trigger).toContain("SECURITY INVOKER");
  });
  it("impede consulta anônima e enumeração de papéis de outras pessoas", () => {
    expect(sql).toContain("_user_id = auth.uid()");
    expect(sql).toContain("auth.role() = 'service_role'");
    expect(sql).toContain("FROM PUBLIC, anon");
    expect(sql).toContain("TO authenticated, service_role");
    expect(sql).not.toMatch(/DELETE FROM public.user_roles/i);
  });
});