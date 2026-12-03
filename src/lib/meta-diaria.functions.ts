import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const dataCalendario = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((v) => {
  const date = new Date(`${v}T12:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === v;
}, "Data inválida");
const entrada = z.object({ data: dataCalendario });
const resultado = z.object({ data: z.string(), meta_mensal: z.number().nullable(), vendido_antes: z.number(), vendido_hoje: z.number(), ajuste: z.number().nullable() });

export const getMetaDiaria = createServerFn({ method: "GET" })
  .inputValidator((input: { data: string }) => entrada.parse(input))
  .handler(async ({ data }) => {
    const url = process.env['SUPABASE_URL'];
    const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
    if (!url || !key) throw new Error("Não foi possível consultar a meta diária.");
    const client = createClient<Database>(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      } },
    });
    const { data: value, error } = await client.rpc("meta_diaria_painel", { _data: data.data });
    if (error) throw new Error("Não foi possível consultar a meta diária.");
    return resultado.parse(value);
  });

export const metaDiariaQuery = (data: string) => queryOptions({
  queryKey: ["meta-diaria", data], queryFn: () => getMetaDiaria({ data: { data } }), refetchInterval: 30_000,
});

export const salvarMetaDiaria = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { data: string; quantidade: number | null }) => entrada.extend({ quantidade: z.number().int().positive().max(2_147_483_647).nullable() }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: admin, error: roleError } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (roleError || !admin) throw new Error("Somente o administrador pode alterar a meta diária.");
    const { error } = data.quantidade === null
      ? await context.supabase.from("metas_diarias").delete().eq("data", data.data)
      : await context.supabase.from("metas_diarias").upsert({ data: data.data, quantidade: data.quantidade });
    if (error) throw new Error("Não foi possível salvar a meta diária.");
    return { ok: true };
  });