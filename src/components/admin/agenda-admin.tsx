import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpen, CalendarDays, CalendarPlus, House, LoaderCircle, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AgendaCalendario } from "@/components/admin/agenda-calendario";
import { AgendaHoje } from "@/components/admin/agenda-hoje";
import { AgendaLojas } from "@/components/admin/agenda-lojas";
import { AgendaMateriais } from "@/components/admin/agenda-materiais";
import {
  AgendarVisitaDialog,
  RegistrarVisitaDialog,
  ResumoVisitaDialog,
  type AgendarEstado,
  type RegistrarEstado,
} from "@/components/admin/agenda-formularios";
import { montarLojasAgenda, type Visita } from "@/lib/agenda";
import { agendaQuery, invalidarAgenda } from "@/lib/agenda.data";
import { hojeSP, mesAtualSP, nomeMes } from "@/lib/datas";
import { metasLojaQuery, painelQuery } from "@/lib/painel.functions";

export function AgendaAdmin() {
  const [aba, setAba] = useState("hoje");
  const [selecionada, setSelecionada] = useState<string | null>(null);
  const [agendar, setAgendar] = useState<AgendarEstado | null>(null);
  const [registrar, setRegistrar] = useState<RegistrarEstado | null>(null);
  const [resumo, setResumo] = useState<Visita | null>(null);
  const queryClient = useQueryClient();
  const hoje = hojeSP();
  const mes = mesAtualSP();
  const agenda = useQuery(agendaQuery());
  const painel = useQuery(painelQuery(mes));
  const metas = useQuery(metasLojaQuery(mes));

  const lojas = useMemo(() => montarLojasAgenda({
    nomes: agenda.data?.lojas ?? [],
    vendas: painel.data?.lojas ?? [],
    metas: metas.data ?? [],
    visitas: agenda.data?.visitas ?? [],
    hoje,
  }), [agenda.data, painel.data, metas.data, hoje]);

  function atualizar() {
    void invalidarAgenda(queryClient);
  }

  function abrirLoja(loja: string) {
    setSelecionada(loja);
    setAba("lojas");
  }

  if (agenda.isLoading || painel.isLoading || metas.isLoading) {
    return <div className="surface flex min-h-64 items-center justify-center gap-2 text-sm text-muted-foreground"><LoaderCircle className="size-5 animate-spin text-sun" /> Carregando sua agenda...</div>;
  }

  if (agenda.error || painel.error || metas.error || !agenda.data || !painel.data || !metas.data) {
    return <div className="surface p-6 text-sm text-muted-foreground">Não foi possível carregar a agenda agora. Recarregue a página para tentar novamente.</div>;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-black tracking-tight">Agenda do treinador</h2>
          <p className="mt-1 text-sm text-muted-foreground">Suas visitas e treinamentos · desempenho de {nomeMes(mes)}.</p>
        </div>
        <Button variant="fire" onClick={() => setAgendar({ data: hoje })}><CalendarPlus /> Agendar visita</Button>
      </div>

      <Tabs value={aba} onValueChange={setAba}>
        <TabsList className="grid h-auto w-full grid-cols-4 rounded-xl bg-card p-1">
          <TabsTrigger value="hoje" className="gap-1.5 px-2 text-xs sm:text-sm"><House className="size-4" /> Hoje</TabsTrigger>
          <TabsTrigger value="lojas" className="gap-1.5 px-2 text-xs sm:text-sm"><Store className="size-4" /> Lojas</TabsTrigger>
          <TabsTrigger value="calendario" className="gap-1.5 px-2 text-xs sm:text-sm"><CalendarDays className="size-4" /> Calendário</TabsTrigger>
          <TabsTrigger value="materiais" className="gap-1.5 px-2 text-xs sm:text-sm"><BookOpen className="size-4" /> Materiais</TabsTrigger>
        </TabsList>
        <TabsContent value="hoje" className="mt-5">
          <AgendaHoje dados={agenda.data} lojas={lojas} onAgendar={setAgendar} onRegistrar={setRegistrar} onAbrirLoja={abrirLoja} onAtualizar={atualizar} />
        </TabsContent>
        <TabsContent value="lojas" className="mt-5">
          <AgendaLojas lojas={lojas} dados={agenda.data} selecionada={selecionada} onSelecionada={setSelecionada} onAgendar={setAgendar} onRegistrar={setRegistrar} onResumo={setResumo} onAtualizar={atualizar} />
        </TabsContent>
        <TabsContent value="calendario" className="mt-5">
          <AgendaCalendario dados={agenda.data} onAgendar={setAgendar} onRegistrar={setRegistrar} />
        </TabsContent>
        <TabsContent value="materiais" className="mt-5">
          <AgendaMateriais dados={agenda.data} onAtualizar={atualizar} />
        </TabsContent>
      </Tabs>

      {agendar && <AgendarVisitaDialog key={JSON.stringify(agendar)} estado={agendar} lojas={lojas.map((l) => l.loja)} onClose={() => setAgendar(null)} onSalvo={atualizar} />}
      {registrar && <RegistrarVisitaDialog key={`${registrar.visita?.id ?? "nova"}-${registrar.data}`} estado={registrar} onClose={() => setRegistrar(null)} onSalvo={(visita) => { atualizar(); setSelecionada(null); setResumo(visita); }} />}
      {resumo && <ResumoVisitaDialog visita={resumo} gerentes={agenda.data.gerentes} onClose={() => setResumo(null)} />}
    </div>
  );
}
