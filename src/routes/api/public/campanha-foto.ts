import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { BUCKET_CAMPANHA, caminhoFotoCampanha, urlFotoCampanha } from "@/lib/fotos-campanha";

const entrada = z.object({ produto: z.string().uuid(), versao: z.string().regex(/^[a-f0-9]{64}$/) });
const headers = { "Cache-Control": "no-store, max-age=0", "X-Content-Type-Options": "nosniff" };
const indisponivel = () => new Response("Foto indisponível.", { status: 404, headers });

/** Only the currently referenced public campaign photo; no raw path or private bucket access. */
export const Route = createFileRoute("/api/public/campanha-foto")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const parsed = entrada.safeParse(Object.fromEntries(new URL(request.url).searchParams));
        if (!parsed.success) return indisponivel();
        try {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { data, error } = await supabaseAdmin.from("campanha_produtos")
            .select("id, imagem_url, campanhas!inner(id)").eq("id", parsed.data.produto).maybeSingle();
          if (error || !data) return indisponivel();
          const origens = [process.env["SUPABASE_URL"]!, `https://${process.env["SUPABASE_PROJECT_ID"]}.supabase.co`];
          const caminho = caminhoFotoCampanha(data.imagem_url, origens);
          if (!caminho) return indisponivel();
          const atual = await urlFotoCampanha(data.id, data.imagem_url, origens);
          if (!atual || new URL(atual, request.url).searchParams.get("versao") !== parsed.data.versao) return indisponivel();
          const arquivo = await supabaseAdmin.storage.from(BUCKET_CAMPANHA).download(caminho);
          if (arquivo.error || !arquivo.data || arquivo.data.size > 5 * 1024 * 1024
            || !["image/png", "image/jpeg", "image/webp"].includes(arquivo.data.type)) return indisponivel();
          return new Response(arquivo.data, { headers: { ...headers, "Content-Type": arquivo.data.type } });
        } catch { return indisponivel(); }
      },
    },
  },
});