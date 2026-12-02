import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { CalendarCheck, Check, Clipboard, MessageCircle, TrendingDown, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { resumoVisitaWhatsApp, telefoneWhatsApp, type Visita } from "@/lib/agenda";
import { evolucaoQuery, type Gerente } from "@/lib/agenda.data";
import { dataBR, hojeSP } from "@/lib/datas";
import { cn } from "@/lib/utils";

export type AgendarEstado = { loja?: string; data?: string };
export type RegistrarEstado = { loja: string; data: string; visita?: Visita };

export function AgendarVisitaDialog({
  estado,
  lojas,
  onClose,
  onSalvo,
}: {
  estado: AgendarEstado;
  lojas: string[];
  onClose: () => void;
  onSalvo: () => void;
}) {
  const [loja, setLoja] = useState(estado.loja ?? lojas[0] ?? "");
  const [data, setData] = useState(estado.data ?? hojeSP());
  const [hora, setHora] = useState("");
  const [salvando, setSalvando] = useState(false);

  async function salvar(e: FormEvent) {
    e.preventDefault();
    if (!loja || !data) {
      toast.error("Escolha a loja e a data da visita.");
      return;
    }
    setSalvando(true);
    const { error } = await supabase.from("agenda_visitas").insert({ loja, data, hora: hora || null });
    setSalvando(false);
    if (error) {
      toast.error("Não foi possível agendar a visita.");
      return;
    }
    toast.success(`Visita em ${loja} agendada para ${dataBR(data)}.`);
    onSalvo();
    onClose();
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="surface max-w-md border-border">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">Agendar visita</DialogTitle>
          <DialogDescription>A visita aparecerá no calendário e no roteiro quando chegar o dia.</DialogDescription>
        </DialogHeader>
        <form onSubmit={salvar} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="agenda-loja">Loja</Label>
            <select id="agenda-loja" value={loja} onChange={(e) => setLoja(e.target.value)} className="h-10 w-full rounded-md border border-input bg-card px-3 text-sm">
              {lojas.map((nome) => <option key={nome} value={nome}>{nome}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="agenda-data">Data</Label>
              <Input id="agenda-data" type="date" required value={data} onChange={(e) => setData(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="agenda-hora">Horário (opcional)</Label>
              <Input id="agenda-hora" type="time" value={hora} onChange={(e) => setHora(e.target.value)} />
            </div>
          </div>
          <Button type="submit" variant="fire" className="w-full" disabled={salvando || lojas.length === 0}>
            <CalendarCheck /> {salvando ? "Agendando..." : "Agendar visita"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function RegistrarVisitaDialog({
  estado,
  onClose,
  onSalvo,
}: {
  estado: RegistrarEstado;
  onClose: () => void;
  onSalvo: (visita: Visita) => void;
}) {
  const visita = estado.visita;
  const [data, setData] = useState(estado.data);
  const [anotacao, setAnotacao] = useState(visita?.anotacao ?? "");
  const [exposicao, setExposicao] = useState(visita?.exposicao_produtos ?? false);
  const [alinhamento, setAlinhamento] = useState(visita?.alinhamento_vendedores ?? false);
  const [materiais, setMateriais] = useState(visita?.materiais_aplicados ?? false);
  const [salvando, setSalvando] = useState(false);

  async function salvar(e: FormEvent) {
    e.preventDefault();
    setSalvando(true);
    const campos = {
      data,
      realizada: true,
      realizada_em: new Date().toISOString(),
      anotacao: anotacao.trim(),
      exposicao_produtos: exposicao,
      alinhamento_vendedores: alinhamento,
      materiais_aplicados: materiais,
    };
    const resultado = visita
      ? await supabase.from("agenda_visitas").update(campos).eq("id", visita.id).select().single()
      : await supabase.from("agenda_visitas").insert({ ...campos, loja: estado.loja }).select().single();
    setSalvando(false);
    if (resultado.error || !resultado.data) {
      toast.error("Não foi possível registrar a visita.");
      return;
    }
    toast.success("Visita registrada! O resumo está pronto para compartilhar.");
    onSalvo(resultado.data as Visita);
    onClose();
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="surface max-h-[92svh] max-w-lg overflow-y-auto border-border">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">Registrar visita</DialogTitle>
          <DialogDescription>{estado.loja} · confira os pontos trabalhados na loja.</DialogDescription>
        </DialogHeader>
        <form onSubmit={salvar} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="visita-data">Data da visita</Label>
            <Input id="visita-data" type="date" max={hojeSP()} required value={data} onChange={(e) => setData(e.target.value)} />
          </div>
          <fieldset>
            <legend className="text-sm font-bold">Checklist da visita</legend>
            <div className="mt-2 grid gap-2">
              <CheckItem checked={exposicao} onChange={setExposicao} titulo="Exposição dos produtos foco" descricao="Produtos identificados, abastecidos e com boa visibilidade." />
              <CheckItem checked={alinhamento} onChange={setAlinhamento} titulo="Alinhamento com vendedores" descricao="Equipe orientada sobre campanha, meta e abordagem." />
              <CheckItem checked={materiais} onChange={setMateriais} titulo="Materiais aplicados" descricao="Materiais de treinamento e apoio utilizados na loja." />
            </div>
          </fieldset>
          <div className="space-y-1.5">
            <Label htmlFor="visita-anotacao">Anotações e próximos passos</Label>
            <Textarea id="visita-anotacao" rows={4} value={anotacao} onChange={(e) => setAnotacao(e.target.value)} placeholder="O que foi alinhado? O que precisa de acompanhamento?" />
          </div>
          <Button type="submit" variant="fire" className="w-full" disabled={salvando}>
            <Check /> {salvando ? "Salvando..." : "Concluir visita e gerar resumo"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function CheckItem({ checked, onChange, titulo, descricao }: { checked: boolean; onChange: (v: boolean) => void; titulo: string; descricao: string }) {
  return (
    <label className={cn("flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors", checked ? "border-success/50 bg-success/10" : "border-border bg-muted/30")}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-1 size-4 accent-[var(--success)]" />
      <span>
        <span className="block text-sm font-bold">{titulo}</span>
        <span className="mt-0.5 block text-xs text-muted-foreground">{descricao}</span>
      </span>
    </label>
  );
}

export function ResumoVisitaDialog({ visita, gerentes, onClose }: { visita: Visita; gerentes: Gerente[]; onClose: () => void }) {
  const { data: evolucao, isLoading } = useQuery(evolucaoQuery(visita.loja, visita.data));
  const gerente = gerentes.find((g) => g.loja === visita.loja && g.ativo);
  const texto = resumoVisitaWhatsApp({ visita, evolucao: evolucao ?? null });
  const destino = gerente ? telefoneWhatsApp(gerente.telefone) : "";
  const link = `https://wa.me/${destino}?text=${encodeURIComponent(texto)}`;
  const positiva = (evolucao?.variacao_media ?? 0) >= 0;

  async function copiar() {
    try {
      await navigator.clipboard.writeText(texto);
      toast.success("Resumo copiado.");
    } catch {
      toast.error("Não foi possível copiar. Selecione o texto manualmente.");
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="surface max-h-[92svh] max-w-xl overflow-y-auto border-border">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">Visita concluída · {visita.loja}</DialogTitle>
          <DialogDescription>Compare o ritmo de sete dias antes e depois e compartilhe o resumo.</DialogDescription>
        </DialogHeader>

        <section className="rounded-2xl border border-border bg-muted/30 p-4">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">Evolução pós-treino</p>
          {isLoading ? (
            <p className="mt-4 text-sm text-muted-foreground">Calculando o desempenho...</p>
          ) : evolucao ? (
            <>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-card p-3">
                  <p className="text-xs text-muted-foreground">7 dias antes</p>
                  <p className="mt-1 font-display text-2xl font-black">{evolucao.antes.media.toLocaleString("pt-BR")}</p>
                  <p className="text-xs text-muted-foreground">un./dia · {evolucao.antes.total} no período</p>
                </div>
                <div className="rounded-xl bg-card p-3">
                  <p className="text-xs text-muted-foreground">Desde a visita</p>
                  <p className="mt-1 font-display text-2xl font-black text-sun">{evolucao.depois.media.toLocaleString("pt-BR")}</p>
                  <p className="text-xs text-muted-foreground">un./dia · {evolucao.depois.total} no período</p>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-card p-3 text-sm">
                {positiva ? <TrendingUp className="size-5 text-success" /> : <TrendingDown className="size-5 text-flame" />}
                {evolucao.variacao_media === null
                  ? "Sem vendas no período anterior para calcular a variação."
                  : <span>Ritmo <strong className={positiva ? "text-success" : "text-flame"}>{evolucao.variacao_media > 0 ? "+" : ""}{evolucao.variacao_media.toLocaleString("pt-BR")}%</strong> em relação aos sete dias anteriores.</span>}
              </div>
            </>
          ) : <p className="mt-4 text-sm text-muted-foreground">O comparativo ficará disponível após nova leitura.</p>}
        </section>

        <div className="rounded-xl border border-border bg-card p-3">
          <pre className="max-h-48 overflow-y-auto whitespace-pre-wrap font-sans text-xs leading-relaxed text-muted-foreground">{texto}</pre>
        </div>
        <p className="text-xs text-muted-foreground">
          {gerente ? `Será aberta uma conversa com ${gerente.primeiro_nome}, gerente cadastrado da loja.` : "Nenhum gerente ativo desta loja: o WhatsApp permitirá escolher o contato."}
        </p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button asChild variant="fire" className="flex-1">
            <a href={link} target="_blank" rel="noreferrer"><MessageCircle /> Enviar no WhatsApp</a>
          </Button>
          <Button variant="outline" onClick={copiar}><Clipboard /> Copiar texto</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
