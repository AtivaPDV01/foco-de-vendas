import { useState } from "react";
import { CalendarCheck, ChevronLeft, ChevronRight, Circle, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { gradeCalendario } from "@/lib/agenda";
import type { AgendaDados } from "@/lib/agenda.data";
import { dataBR, hojeSP, mesAtualSP, nomeMes, somarMes } from "@/lib/datas";
import { cn } from "@/lib/utils";
import type { AgendarEstado, RegistrarEstado } from "@/components/admin/agenda-formularios";

export function AgendaCalendario({
  dados,
  onAgendar,
  onRegistrar,
}: {
  dados: AgendaDados;
  onAgendar: (estado: AgendarEstado) => void;
  onRegistrar: (estado: RegistrarEstado) => void;
}) {
  const [mes, setMes] = useState(mesAtualSP());
  const [selecionado, setSelecionado] = useState(hojeSP());
  const dias = gradeCalendario(mes);
  const doDia = dados.visitas.filter((v) => v.data === selecionado).sort((a, b) => (a.hora ?? "23:59").localeCompare(b.hora ?? "23:59"));

  return (
    <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
      <section className="surface p-4 md:p-6">
        <div className="flex items-center justify-between gap-3">
          <Button variant="ghost" size="icon" aria-label="Mês anterior" onClick={() => setMes(somarMes(mes, -1))}><ChevronLeft /></Button>
          <h2 className="text-center font-display text-lg font-black capitalize md:text-xl">{nomeMes(mes)}</h2>
          <Button variant="ghost" size="icon" aria-label="Próximo mês" onClick={() => setMes(somarMes(mes, 1))}><ChevronRight /></Button>
        </div>
        <div className="mt-5 grid grid-cols-7 gap-1 text-center text-[10px] font-bold uppercase tracking-wider text-muted-foreground sm:gap-2">
          {["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"].map((d) => <div key={d} className="pb-2">{d}</div>)}
          {dias.map((dia) => {
            const visitas = dados.visitas.filter((v) => v.data === dia.data);
            const realizada = visitas.some((v) => v.realizada);
            const agendada = visitas.some((v) => !v.realizada);
            return (
              <button
                key={dia.data}
                type="button"
                onClick={() => setSelecionado(dia.data)}
                aria-label={`${dataBR(dia.data)}: ${visitas.length} visitas`}
                className={cn(
                  "relative flex min-h-14 flex-col items-center justify-start rounded-xl border border-transparent px-1 py-2 text-sm transition-colors sm:min-h-20",
                  dia.noMes ? "bg-muted/30 hover:border-sun/50" : "text-muted-foreground/45",
                  dia.data === selecionado && "border-sun bg-sun/10",
                  dia.data === hojeSP() && "ring-1 ring-ember",
                )}
              >
                <span className={cn("font-semibold", dia.data === hojeSP() && "text-sun")}>{Number(dia.data.slice(8, 10))}</span>
                <span className="mt-auto flex min-h-2 gap-1 pt-2">
                  {agendada && <span className="size-1.5 rounded-full bg-sun" title="Visita agendada" />}
                  {realizada && <span className="size-1.5 rounded-full bg-success" title="Visita realizada" />}
                </span>
              </button>
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-sun" /> Agendada</span>
          <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-success" /> Realizada</span>
        </div>
      </section>

      <section className="surface p-5 md:p-6">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">Visitas do dia</p>
        <h2 className="mt-2 font-display text-xl font-black">{dataBR(selecionado)}</h2>
        <Button variant="fire" size="sm" className="mt-4 w-full" onClick={() => onAgendar({ data: selecionado })}><Plus /> Agendar neste dia</Button>
        {doDia.length === 0 ? (
          <div className="mt-5 rounded-xl border border-dashed border-border p-5 text-center text-sm text-muted-foreground">
            <Circle className="mx-auto mb-2 size-5" /> Nenhuma visita neste dia.
          </div>
        ) : (
          <ul className="mt-5 space-y-3">
            {doDia.map((v) => (
              <li key={v.id} className="rounded-xl border border-border bg-muted/30 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-sm font-bold">{v.loja}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{v.hora ? v.hora.slice(0, 5) : "Horário livre"} · {v.realizada ? "Realizada" : "Agendada"}</p>
                  </div>
                  {v.realizada ? <CalendarCheck className="size-5 text-success" /> : <Button size="sm" variant="outline" onClick={() => onRegistrar({ loja: v.loja, data: v.data, visita: v })}>Registrar</Button>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
