import { useState } from "react";
import { ArrowRight, CalendarClock, Check, ListChecks, Star, Store, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { roteiroDoDia, type LojaAgenda } from "@/lib/agenda";
import type { AgendaDados } from "@/lib/agenda.data";
import { dataBR, hojeSP } from "@/lib/datas";
import { formatarNumero } from "@/lib/comissao";
import { cn } from "@/lib/utils";
import type { AgendarEstado, RegistrarEstado } from "@/components/admin/agenda-formularios";

export function AgendaHoje({
  dados,
  lojas,
  onAgendar,
  onRegistrar,
  onAbrirLoja,
  onAtualizar,
}: {
  dados: AgendaDados;
  lojas: LojaAgenda[];
  onAgendar: (estado: AgendarEstado) => void;
  onRegistrar: (estado: RegistrarEstado) => void;
  onAbrirLoja: (loja: string) => void;
  onAtualizar: () => void;
}) {
  const hoje = hojeSP();
  const roteiro = roteiroDoDia(lojas, dados.visitas, hoje);
  const [todasPendencias, setTodasPendencias] = useState(false);
  const pendentes = dados.pendencias
    .filter((p) => !p.concluida)
    .sort((a, b) => Number(b.prioritaria) - Number(a.prioritaria) || b.created_at.localeCompare(a.created_at));
  const concluidasHoje = dados.visitas.filter((v) => v.realizada && v.data === hoje).length;

  async function concluirPendencia(id: string) {
    const { error } = await supabase.from("agenda_pendencias").update({ concluida: true, concluida_em: new Date().toISOString() }).eq("id", id);
    if (error) toast.error("Não foi possível concluir a pendência.");
    else onAtualizar();
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
      <section className="surface glow p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">
            <ListChecks className="size-4 text-sun" /> Roteiro do dia
          </div>
          <span className="text-xs text-muted-foreground">{concluidasHoje} concluída{concluidasHoje === 1 ? "" : "s"} hoje</span>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">Atrasos e urgências primeiro; sugestões completam seu roteiro.</p>
        {roteiro.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-border p-6 text-center">
            <p className="text-sm text-muted-foreground">Cadastre uma loja para começar seu roteiro.</p>
          </div>
        ) : (
          <ol className="mt-5 space-y-3">
            {roteiro.map((item, i) => (
              <li key={`${item.loja.loja}-${item.visita?.id ?? "sugestao"}`} className="flex flex-col gap-3 rounded-2xl border border-border bg-muted/30 p-4 sm:flex-row sm:items-center">
                <div className="bg-fire flex size-9 shrink-0 items-center justify-center rounded-full font-display text-sm font-black text-accent-foreground">{i + 1}</div>
                <button type="button" onClick={() => onAbrirLoja(item.loja.loja)} className="min-w-0 flex-1 text-left">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-display text-sm font-bold">{item.loja.loja}</p>
                    {item.atrasada && <span className="inline-flex items-center gap-1 rounded-full bg-destructive/15 px-2 py-0.5 text-[10px] font-bold text-destructive"><TriangleAlert className="size-3" /> Atrasada · {dataBR(item.visita!.data)}</span>}
                    {item.visita && !item.atrasada && <span className="rounded-full bg-sun/15 px-2 py-0.5 text-[10px] font-bold text-sun">Agendada {item.visita.hora ? `· ${item.visita.hora.slice(0, 5)}` : ""}</span>}
                    {!item.visita && <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-bold text-muted-foreground">Sugestão</span>}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {item.loja.diasSemVisita === null ? "Nunca visitada" : item.loja.diasSemVisita === 0 ? "Visitada hoje" : `${item.loja.diasSemVisita} dias sem visita`}
                    {" · "}{item.loja.meta ? `${formatarNumero(item.loja.percentual)}% da meta` : "Sem meta cadastrada"}
                  </p>
                </button>
                <Button size="sm" variant={item.visita ? "fire" : "outline"} onClick={() => item.visita ? onRegistrar({ loja: item.loja.loja, data: hoje, visita: item.visita! }) : onAgendar({ loja: item.loja.loja, data: hoje })}>
                  {item.visita ? <><Check /> Registrar</> : <><CalendarClock /> Agendar</>}
                </Button>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="surface p-5 md:p-6">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">
          <Star className="size-4 text-gold" /> Pendências abertas
        </div>
        {pendentes.length === 0 ? (
          <p className="mt-5 rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">Nenhuma pendência aberta. Bom trabalho!</p>
        ) : (
          <ul className="mt-4 divide-y divide-border">
            {pendentes.slice(0, todasPendencias ? undefined : 6).map((p) => (
              <li key={p.id} className="flex items-start gap-3 py-3">
                <Star className={cn("mt-0.5 size-4 shrink-0", p.prioritaria ? "fill-gold text-gold" : "text-muted-foreground")} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">{p.descricao}</p>
                  <button type="button" onClick={() => onAbrirLoja(p.loja)} className="mt-0.5 text-xs text-muted-foreground hover:text-sun">{p.loja}</button>
                </div>
                <Button size="icon" variant="ghost" aria-label={`Concluir ${p.descricao}`} onClick={() => concluirPendencia(p.id)}><Check className="text-success" /></Button>
              </li>
            ))}
          </ul>
        )}
        {pendentes.length > 6 && <Button variant="ghost" size="sm" className="mt-2 w-full" onClick={() => setTodasPendencias((v) => !v)}>{todasPendencias ? "Mostrar menos" : `Ver todas (${pendentes.length})`}</Button>}
      </section>

      <section className="surface p-5 md:p-6 lg:col-span-2">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">
          <Store className="size-4 text-ember" /> 5 lojas mais prioritárias
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {lojas.slice(0, 5).map((loja, i) => (
            <button key={loja.loja} type="button" onClick={() => onAbrirLoja(loja.loja)} className="group rounded-2xl border border-border bg-muted/30 p-4 text-left transition-colors hover:border-sun/60">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-xs font-black text-sun">#{i + 1}</span>
                <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
              </div>
              <p className="mt-3 line-clamp-2 min-h-10 font-display text-sm font-bold">{loja.loja}</p>
              <p className="mt-2 text-xs text-muted-foreground">{loja.diasSemVisita === null ? "Nunca visitada" : `${loja.diasSemVisita} dias sem visita`}</p>
              <p className="mt-1 text-xs font-bold">{loja.meta ? `${formatarNumero(loja.percentual)}% da meta` : "Sem meta"}</p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
