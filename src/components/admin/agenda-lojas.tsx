import { useState, type FormEvent } from "react";
import { CalendarClock, Check, CheckCircle2, ChevronRight, Circle, History, Plus, Star, Store, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import type { LojaAgenda, Visita } from "@/lib/agenda";
import type { AgendaDados } from "@/lib/agenda.data";
import { formatarNumero } from "@/lib/comissao";
import { dataBR, hojeSP } from "@/lib/datas";
import { cn } from "@/lib/utils";
import type { AgendarEstado, RegistrarEstado } from "@/components/admin/agenda-formularios";

export function AgendaLojas({
  lojas,
  dados,
  selecionada,
  onSelecionada,
  onAgendar,
  onRegistrar,
  onResumo,
  onAtualizar,
}: {
  lojas: LojaAgenda[];
  dados: AgendaDados;
  selecionada: string | null;
  onSelecionada: (loja: string | null) => void;
  onAgendar: (estado: AgendarEstado) => void;
  onRegistrar: (estado: RegistrarEstado) => void;
  onResumo: (visita: Visita) => void;
  onAtualizar: () => void;
}) {
  const [adicionando, setAdicionando] = useState(false);
  const [novaLoja, setNovaLoja] = useState("");
  const [salvando, setSalvando] = useState(false);
  const loja = lojas.find((l) => l.loja === selecionada) ?? null;

  async function adicionar(e: FormEvent) {
    e.preventDefault();
    const nome = novaLoja.trim();
    if (!nome) return;
    setSalvando(true);
    const { error } = await supabase.from("agenda_lojas").insert({ loja: nome });
    setSalvando(false);
    if (error) {
      toast.error(error.code === "23505" ? "Esta loja já está na agenda." : "Não foi possível adicionar a loja.");
      return;
    }
    toast.success("Loja adicionada à agenda.");
    setNovaLoja("");
    setAdicionando(false);
    onAtualizar();
    onSelecionada(nome);
  }

  return (
    <>
      <section className="surface p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground"><Store className="size-4 text-sun" /> Lojas por prioridade</div>
            <p className="mt-2 text-sm text-muted-foreground">Mais tempo sem visita e mais distância da meta aparecem primeiro.</p>
          </div>
          <Button variant="fire" size="sm" onClick={() => setAdicionando((v) => !v)}><Plus /> Adicionar loja</Button>
        </div>
        {adicionando && (
          <form onSubmit={adicionar} className="mt-5 flex flex-col gap-2 rounded-xl border border-border bg-muted/30 p-4 sm:flex-row sm:items-end">
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="nova-loja">Nome da loja</Label>
              <Input id="nova-loja" value={novaLoja} onChange={(e) => setNovaLoja(e.target.value)} placeholder="Ex.: 24 Nova Loja" autoFocus />
            </div>
            <Button type="submit" disabled={salvando || !novaLoja.trim()}>{salvando ? "Salvando..." : "Salvar loja"}</Button>
          </form>
        )}
        <div className="mt-5 overflow-hidden rounded-xl border border-border">
          <div className="hidden grid-cols-[1fr_130px_130px_160px_32px] gap-3 bg-muted/50 px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-muted-foreground md:grid">
            <span>Loja</span><span>Meta</span><span>Ritmo</span><span>Última visita</span><span />
          </div>
          <ul className="divide-y divide-border">
            {lojas.map((l, i) => (
              <li key={l.loja}>
                <button type="button" onClick={() => onSelecionada(l.loja)} className="grid w-full grid-cols-[1fr_auto] items-center gap-3 px-4 py-4 text-left transition-colors hover:bg-muted/40 md:grid-cols-[1fr_130px_130px_160px_32px]">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-xs font-black text-sun">#{i + 1}</span>
                      <p className="truncate font-display text-sm font-bold">{l.loja}</p>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground md:hidden">{formatarNumero(l.realizado)} un. · {l.meta ? `${formatarNumero(l.percentual)}% da meta` : "sem meta"}</p>
                  </div>
                  <div className="hidden md:block">
                    <p className="text-sm font-bold">{l.meta ? `${formatarNumero(l.percentual)}%` : "—"}</p>
                    <p className="text-xs text-muted-foreground">{formatarNumero(l.realizado)} / {l.meta ? formatarNumero(l.meta) : "sem meta"}</p>
                  </div>
                  <div className="hidden md:block"><Ritmo ritmo={l.ritmo} /></div>
                  <div className="hidden text-xs text-muted-foreground md:block">
                    {l.ultimaVisita ? <>{dataBR(l.ultimaVisita)}<span className="mt-0.5 block">{l.diasSemVisita === 0 ? "Hoje" : `Há ${l.diasSemVisita} dias`}</span></> : "Nunca visitada"}
                  </div>
                  <ChevronRight className="size-4 text-muted-foreground" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Dialog open={!!loja} onOpenChange={(open) => !open && onSelecionada(null)}>
        <DialogContent className="surface flex max-h-[94svh] max-w-3xl flex-col overflow-hidden border-border p-0">
          {loja && <FichaLoja loja={loja} dados={dados} onAgendar={onAgendar} onRegistrar={onRegistrar} onResumo={onResumo} onAtualizar={onAtualizar} />}
        </DialogContent>
      </Dialog>
    </>
  );
}

function Ritmo({ ritmo }: { ritmo: LojaAgenda["ritmo"] }) {
  const config = {
    "sem-meta": ["Sem meta", "bg-secondary text-muted-foreground"],
    "no-ritmo": ["No ritmo", "bg-success/15 text-success"],
    abaixo: ["Abaixo do ritmo", "bg-flame/15 text-flame"],
    batida: ["Meta batida", "bg-sun/15 text-sun"],
  } as const;
  const [texto, classe] = config[ritmo];
  return <span className={cn("inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold", classe)}>{texto}</span>;
}

function FichaLoja({
  loja,
  dados,
  onAgendar,
  onRegistrar,
  onResumo,
  onAtualizar,
}: {
  loja: LojaAgenda;
  dados: AgendaDados;
  onAgendar: (estado: AgendarEstado) => void;
  onRegistrar: (estado: RegistrarEstado) => void;
  onResumo: (visita: Visita) => void;
  onAtualizar: () => void;
}) {
  const [descricao, setDescricao] = useState("");
  const [prioritaria, setPrioritaria] = useState(false);
  const visitas = dados.visitas.filter((v) => v.loja === loja.loja).sort((a, b) => b.data.localeCompare(a.data));
  const pendencias = dados.pendencias.filter((p) => p.loja === loja.loja).sort((a, b) => Number(a.concluida) - Number(b.concluida) || Number(b.prioritaria) - Number(a.prioritaria));

  async function adicionarPendencia(e: FormEvent) {
    e.preventDefault();
    if (!descricao.trim()) return;
    const { error } = await supabase.from("agenda_pendencias").insert({ loja: loja.loja, descricao: descricao.trim(), prioritaria });
    if (error) toast.error("Não foi possível adicionar a pendência.");
    else {
      setDescricao("");
      setPrioritaria(false);
      onAtualizar();
    }
  }

  async function alternarPendencia(id: string, campo: "concluida" | "prioritaria", valor: boolean) {
    const campos = campo === "concluida" ? { concluida: valor, concluida_em: valor ? new Date().toISOString() : null } : { prioritaria: valor };
    const { error } = await supabase.from("agenda_pendencias").update(campos).eq("id", id);
    if (error) toast.error("Não foi possível atualizar a pendência.");
    else onAtualizar();
  }

  async function apagarVisita(id: string) {
    if (!window.confirm("Apagar esta visita agendada?")) return;
    const { error } = await supabase.from("agenda_visitas").delete().eq("id", id);
    if (error) toast.error("Não foi possível apagar a visita.");
    else onAtualizar();
  }

  return (
    <>
      <DialogHeader className="border-b border-border p-5 pr-12 md:p-6 md:pr-12">
        <DialogTitle className="font-display text-2xl font-black">{loja.loja}</DialogTitle>
        <DialogDescription>Ficha da loja · acompanhamento de treinamento e vendas.</DialogDescription>
      </DialogHeader>
      <div className="overflow-y-auto p-5 md:p-6">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Resumo rotulo="Realizado" valor={`${formatarNumero(loja.realizado)} un.`} />
          <Resumo rotulo="Meta do mês" valor={loja.meta ? `${formatarNumero(loja.meta)} un.` : "Não definida"} />
          <Resumo rotulo="Alcançado" valor={loja.meta ? `${formatarNumero(loja.percentual)}%` : "—"} />
          <div className="rounded-xl border border-border bg-muted/30 p-3"><p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Situação</p><div className="mt-2"><Ritmo ritmo={loja.ritmo} /></div></div>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted"><div className="bg-fire h-full rounded-full" style={{ width: `${Math.min(100, loja.percentual)}%` }} /></div>

        <div className="mt-5 flex flex-col gap-2 rounded-xl border border-border bg-muted/30 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs text-muted-foreground">Próxima visita</p>
            <p className="mt-1 text-sm font-bold">{loja.proximaVisita ? dataBR(loja.proximaVisita) : "Nenhuma visita agendada"}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={() => onAgendar({ loja: loja.loja, data: loja.proximaVisita ?? hojeSP() })}><CalendarClock /> Agendar</Button>
            <Button size="sm" variant="fire" onClick={() => onRegistrar({ loja: loja.loja, data: hojeSP() })}><Check /> Registrar visita</Button>
          </div>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <section>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground"><Star className="size-4 text-gold" /> Pendências</div>
            <form onSubmit={adicionarPendencia} className="mt-3 space-y-2 rounded-xl border border-border bg-muted/30 p-3">
              <Input value={descricao} onChange={(e) => setDescricao(e.target.value)} placeholder="Nova pendência da loja" aria-label="Nova pendência" />
              <div className="flex items-center justify-between gap-2">
                <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground"><input type="checkbox" checked={prioritaria} onChange={(e) => setPrioritaria(e.target.checked)} className="size-4 accent-[var(--gold)]" /> Marcar com estrela</label>
                <Button type="submit" size="sm" disabled={!descricao.trim()}><Plus /> Adicionar</Button>
              </div>
            </form>
            <ul className="mt-3 space-y-2">
              {pendencias.length === 0 && <li className="text-sm text-muted-foreground">Nenhuma pendência cadastrada.</li>}
              {pendencias.map((p) => (
                <li key={p.id} className={cn("flex items-start gap-2 rounded-xl border border-border p-3", p.concluida && "opacity-55")}>
                  <button type="button" aria-label={p.prioritaria ? "Remover prioridade" : "Marcar prioridade"} onClick={() => alternarPendencia(p.id, "prioritaria", !p.prioritaria)}>
                    <Star className={cn("size-4", p.prioritaria ? "fill-gold text-gold" : "text-muted-foreground")} />
                  </button>
                  <p className={cn("min-w-0 flex-1 text-xs", p.concluida && "line-through")}>{p.descricao}</p>
                  <button type="button" aria-label={p.concluida ? "Reabrir pendência" : "Concluir pendência"} onClick={() => alternarPendencia(p.id, "concluida", !p.concluida)}>
                    {p.concluida ? <CheckCircle2 className="size-4 text-success" /> : <Circle className="size-4 text-muted-foreground" />}
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground"><History className="size-4 text-ember" /> Histórico de visitas</div>
            <ul className="mt-3 space-y-2">
              {visitas.length === 0 && <li className="text-sm text-muted-foreground">Nenhuma visita registrada.</li>}
              {visitas.map((v) => {
                const checks = Number(v.exposicao_produtos) + Number(v.alinhamento_vendedores) + Number(v.materiais_aplicados);
                return (
                  <li key={v.id} className="rounded-xl border border-border bg-muted/30 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold">{dataBR(v.data)} {v.hora && <span className="font-normal text-muted-foreground">· {v.hora.slice(0, 5)}</span>}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{v.realizada ? `Realizada · checklist ${checks}/3` : "Agendada"}</p>
                      </div>
                      {v.realizada ? <Button size="sm" variant="ghost" onClick={() => onResumo(v)}>Ver evolução</Button> : (
                        <div className="flex gap-1">
                          <Button size="sm" variant="outline" onClick={() => onRegistrar({ loja: v.loja, data: v.data, visita: v })}>Registrar</Button>
                          <Button size="icon" variant="ghost" aria-label="Apagar visita agendada" onClick={() => apagarVisita(v.id)}><Trash2 className="size-4 text-destructive" /></Button>
                        </div>
                      )}
                    </div>
                    {v.anotacao && <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-muted-foreground">{v.anotacao}</p>}
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}

function Resumo({ rotulo, valor }: { rotulo: string; valor: string }) {
  return <div className="rounded-xl border border-border bg-muted/30 p-3"><p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{rotulo}</p><p className="mt-1 font-display text-lg font-black">{valor}</p></div>;
}
