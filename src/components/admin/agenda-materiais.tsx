import { useState, type FormEvent } from "react";
import { ExternalLink, FileText, Image, Link2, Paperclip, Plus, Trash2, Video } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { validarArquivoMaterial } from "@/lib/agenda";
import type { AgendaDados, MaterialArquivo } from "@/lib/agenda.data";
import { dataBR } from "@/lib/datas";

const BUCKET = "agenda-materiais";
const DEZ_ANOS = 60 * 60 * 24 * 365 * 10;

export function AgendaMateriais({ dados, onAtualizar }: { dados: AgendaDados; onAtualizar: () => void }) {
  const [aberto, setAberto] = useState(false);
  const [titulo, setTitulo] = useState("");
  const [link, setLink] = useState("");
  const [tema, setTema] = useState("");
  const [anotacoes, setAnotacoes] = useState("");
  const [loja, setLoja] = useState("");
  const [arquivos, setArquivos] = useState<File[]>([]);
  const [salvando, setSalvando] = useState(false);
  const [filtro, setFiltro] = useState("");

  async function salvar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formulario = e.currentTarget;
    if (!titulo.trim()) return;
    for (const arquivo of arquivos) {
      const erro = validarArquivoMaterial(arquivo);
      if (erro) {
        toast.error(`${arquivo.name}: ${erro}`);
        return;
      }
    }
    setSalvando(true);
    const { data: material, error } = await supabase.from("agenda_materiais").insert({
      titulo: titulo.trim(), link: link.trim() || null, tema: tema.trim(), anotacoes: anotacoes.trim(), loja: loja || null,
    }).select().single();
    if (error || !material) {
      setSalvando(false);
      toast.error("Não foi possível cadastrar o material.");
      return;
    }

    const enviados: string[] = [];
    try {
      for (const arquivo of arquivos) {
        const extensao = arquivo.name.split(".").pop()?.replace(/[^a-zA-Z0-9]/g, "") || "arquivo";
        const caminho = `${material.id}/${crypto.randomUUID()}.${extensao}`;
        const upload = await supabase.storage.from(BUCKET).upload(caminho, arquivo, { contentType: arquivo.type });
        if (upload.error) throw upload.error;
        enviados.push(caminho);
        const assinado = await supabase.storage.from(BUCKET).createSignedUrl(caminho, DEZ_ANOS);
        if (assinado.error) throw assinado.error;
        const registro = await supabase.from("agenda_material_arquivos").insert({
          material_id: material.id, nome: arquivo.name, caminho, url: assinado.data.signedUrl, tipo: arquivo.type, tamanho: arquivo.size,
        });
        if (registro.error) throw registro.error;
      }
    } catch {
      await supabase.storage.from(BUCKET).remove(enviados);
      await supabase.from("agenda_materiais").delete().eq("id", material.id);
      setSalvando(false);
      toast.error("O envio dos arquivos falhou. O material não foi salvo; tente novamente.");
      return;
    }

    setSalvando(false);
    toast.success("Material cadastrado.");
    setTitulo(""); setLink(""); setTema(""); setAnotacoes(""); setLoja(""); setArquivos([]);
    formulario.reset();
    setAberto(false);
    onAtualizar();
  }

  async function apagar(materialId: string) {
    if (!window.confirm("Apagar este material e todos os seus arquivos?")) return;
    const arquivos = dados.arquivos.filter((a) => a.material_id === materialId);
    if (arquivos.length) await supabase.storage.from(BUCKET).remove(arquivos.map((a) => a.caminho));
    const { error } = await supabase.from("agenda_materiais").delete().eq("id", materialId);
    if (error) toast.error("Não foi possível apagar o material.");
    else { toast.success("Material apagado."); onAtualizar(); }
  }

  const materiais = dados.materiais.filter((m) => !filtro || m.loja === filtro || m.loja === null);

  return (
    <div className="space-y-5">
      <section className="surface p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground"><Paperclip className="size-4 text-sun" /> Biblioteca de treinamento</div>
            <p className="mt-2 text-sm text-muted-foreground">Materiais para uma loja ou para toda a rede. Arquivos de até 20 MB cada.</p>
          </div>
          <Button variant="fire" size="sm" onClick={() => setAberto((v) => !v)}><Plus /> Novo material</Button>
        </div>
        {aberto && (
          <form onSubmit={salvar} className="mt-5 grid gap-4 rounded-2xl border border-border bg-muted/30 p-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="material-titulo">Título *</Label>
              <Input id="material-titulo" required value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Ex.: Abordagem da campanha" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="material-tema">Tema</Label>
              <Input id="material-tema" value={tema} onChange={(e) => setTema(e.target.value)} placeholder="Ex.: Campanha de dezembro" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="material-link">Link</Label>
              <Input id="material-link" type="url" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://..." />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="material-loja">Loja</Label>
              <select id="material-loja" value={loja} onChange={(e) => setLoja(e.target.value)} className="h-10 w-full rounded-md border border-input bg-card px-3 text-sm">
                <option value="">Todas as lojas</option>
                {dados.lojas.map((nome) => <option key={nome} value={nome}>{nome}</option>)}
              </select>
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="material-anotacoes">Anotações</Label>
              <Textarea id="material-anotacoes" rows={3} value={anotacoes} onChange={(e) => setAnotacoes(e.target.value)} placeholder="Como aplicar este material na loja?" />
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="material-arquivos">Imagens, vídeos e PDFs</Label>
              <Input id="material-arquivos" type="file" multiple accept="image/*,video/*,application/pdf" onChange={(e) => setArquivos(Array.from(e.target.files ?? []))} />
              <p className="text-xs text-muted-foreground">{arquivos.length ? `${arquivos.length} arquivo(s) selecionado(s)` : "Você pode anexar vários arquivos, até 20 MB cada."}</p>
            </div>
            <div className="flex justify-end gap-2 md:col-span-2">
              <Button type="button" variant="ghost" onClick={() => setAberto(false)}>Cancelar</Button>
              <Button type="submit" variant="fire" disabled={salvando || !titulo.trim()}>{salvando ? "Salvando e enviando..." : "Cadastrar material"}</Button>
            </div>
          </form>
        )}
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <Label htmlFor="filtro-materiais" className="text-xs text-muted-foreground">Mostrar materiais de</Label>
        <select id="filtro-materiais" value={filtro} onChange={(e) => setFiltro(e.target.value)} className="h-9 rounded-md border border-input bg-card px-3 text-sm">
          <option value="">Todas as lojas</option>
          {dados.lojas.map((nome) => <option key={nome} value={nome}>{nome}</option>)}
        </select>
      </div>

      {materiais.length === 0 ? (
        <div className="surface p-8 text-center text-sm text-muted-foreground">Nenhum material cadastrado para esta seleção.</div>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {materiais.map((m) => {
            const arquivos = dados.arquivos.filter((a) => a.material_id === m.id);
            return (
              <article key={m.id} className="surface overflow-hidden p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap gap-2">
                      {m.tema && <span className="rounded-full bg-sun/15 px-2.5 py-1 text-[10px] font-bold text-sun">{m.tema}</span>}
                      <span className="rounded-full bg-secondary px-2.5 py-1 text-[10px] font-bold text-muted-foreground">{m.loja ?? "Todas as lojas"}</span>
                    </div>
                    <h2 className="mt-3 font-display text-lg font-black">{m.titulo}</h2>
                    <p className="mt-1 text-xs text-muted-foreground">Cadastrado em {dataBR(m.created_at.slice(0, 10))}</p>
                  </div>
                  <Button variant="ghost" size="icon" aria-label={`Apagar ${m.titulo}`} onClick={() => apagar(m.id)}><Trash2 className="size-4 text-destructive" /></Button>
                </div>
                {m.anotacoes && <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">{m.anotacoes}</p>}
                {m.link && <a href={m.link} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-sun hover:underline"><Link2 className="size-4" /> Abrir link <ExternalLink className="size-3" /></a>}
                {arquivos.length > 0 && (
                  <div className="mt-4 space-y-3">
                    {arquivos.map((a) => <ArquivoPreview key={a.id} arquivo={a} />)}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ArquivoPreview({ arquivo }: { arquivo: MaterialArquivo }) {
  const imagem = arquivo.tipo.startsWith("image/");
  const video = arquivo.tipo.startsWith("video/");
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-muted/30">
      {imagem ? <img src={arquivo.url} alt={arquivo.nome} loading="lazy" className="max-h-96 w-full object-contain" /> : video ? (
        <video src={arquivo.url} controls preload="metadata" className="max-h-96 w-full bg-background" />
      ) : (
        <details>
          <summary className="flex cursor-pointer items-center gap-2 p-3 text-sm font-semibold"><FileText className="size-4 text-flame" /> Ver PDF · {arquivo.nome}</summary>
          <iframe src={arquivo.url} title={arquivo.nome} className="h-96 w-full bg-card" />
        </details>
      )}
      <div className="flex items-center gap-2 border-t border-border p-2.5 text-xs text-muted-foreground">
        {imagem ? <Image className="size-3.5" /> : video ? <Video className="size-3.5" /> : <FileText className="size-3.5" />}
        <span className="truncate">{arquivo.nome}</span>
        <span className="ml-auto shrink-0">{(arquivo.tamanho / 1024 / 1024).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} MB</span>
      </div>
    </div>
  );
}
