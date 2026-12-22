export const BUCKET_CAMPANHA = "campanha-produtos";
const PREFIXO = `storage:${BUCKET_CAMPANHA}/`;

/** Only our campaign bucket is eligible for reading or deletion. */
export function caminhoFotoCampanha(valor: string | null, origens: string | readonly string[]): string | null {
  if (!valor) return null;
  let caminho: string;
  if (valor.startsWith(PREFIXO)) caminho = valor.slice(PREFIXO.length);
  else {
    try {
      const url = new URL(valor);
      const permitidas = typeof origens === "string" ? [origens] : origens;
      if (!permitidas.some((origem) => url.origin === new URL(origem).origin)) return null;
      const prefixo = `/storage/v1/object/sign/${BUCKET_CAMPANHA}/`;
      if (!url.pathname.startsWith(prefixo)) return null;
      caminho = decodeURIComponent(url.pathname.slice(prefixo.length));
    } catch { return null; }
  }
  return caminho && !caminho.split("/").some((parte) => !parte || parte === "." || parte === "..")
    && !/[\\\u0000-\u001f]/.test(caminho) ? caminho : null;
}

export function referenciaFotoCampanha(caminho: string): string {
  return `${PREFIXO}${caminho}`;
}

type StorageFoto = {
  remove: (paths: string[]) => PromiseLike<{ error: unknown }>;
};

/** Versioned public URL: every request verifies the current campaign record. */
export async function urlFotoCampanha(produtoId: string, valor: string | null, origens: string | readonly string[]) {
  if (!caminhoFotoCampanha(valor, origens)) return valor?.startsWith("storage:") ? null : valor;
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(valor!));
  const versao = Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `/api/public/campanha-foto?produto=${encodeURIComponent(produtoId)}&versao=${versao}`;
}

export async function apagarFotoCampanha(storage: StorageFoto, valor: string | null, origens: string | readonly string[]) {
  const caminho = caminhoFotoCampanha(valor, origens);
  if (!caminho) return;
  const { error } = await storage.remove([caminho]);
  if (error) throw new Error("Não foi possível apagar a foto anterior.");
}