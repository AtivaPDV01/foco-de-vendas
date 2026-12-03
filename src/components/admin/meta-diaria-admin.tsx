import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { RotateCcw, Save, Target } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { metaDiariaQuery, salvarMetaDiaria } from "@/lib/meta-diaria.functions";
import { formatarNumero, metaDiariaFlexivel } from "@/lib/comissao";
import { diasNoMes, hojeSP } from "@/lib/datas";

export function MetaDiariaAdmin() {
  const [data, setData] = useState(hojeSP);
  const [quantidade, setQuantidade] = useState("");
  const [salvando, setSalvando] = useState(false);
  const { data: painel, isError } = useQuery(metaDiariaQuery(data));
  const queryClient = useQueryClient();
  const salvar = useServerFn(salvarMetaDiaria);
  const calculo = painel ? metaDiariaFlexivel(painel.meta_mensal, painel.vendido_antes, Number(data.slice(8)), diasNoMes(data), painel.ajuste) : null;

  async function alterar(valor: number | null) {
    setSalvando(true);
    try {
      await salvar({ data: { data, quantidade: valor } });
      await queryClient.invalidateQueries({ queryKey: ["meta-diaria"] });
      setQuantidade("");
      toast.success(valor === null ? "Meta diária voltou ao cálculo automático." : "Meta diária salva!");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Não foi possível salvar."); }
    finally { setSalvando(false); }
  }
  return <section className="surface p-6" aria-label="Configurar meta diária">
    <h2 className="flex items-center gap-2 text-sm font-bold"><Target className="size-4 text-sun" /> Meta diária · toda a rede</h2>
    <div className="mt-4 space-y-3">
      <div><Label htmlFor="meta-diaria-data">Data da meta</Label><Input id="meta-diaria-data" type="date" value={data} onChange={(e) => { if (e.target.value) { setData(e.target.value); setQuantidade(""); } }} /></div>
      <p className="text-xs text-muted-foreground">Sugestão automática: <b className="text-foreground">{calculo?.automatica !== null && calculo?.automatica !== undefined ? `${formatarNumero(calculo.automatica)} un.` : "Defina a meta mensal"}</b></p>
      <p className="text-sm">Meta em uso: <b className="text-sun">{calculo?.meta ? `${formatarNumero(calculo.meta)} un.` : "—"}</b> <span className="text-xs text-muted-foreground">({calculo?.manual ? "manual" : "automática"})</span></p>
      {isError && <p className="text-sm text-destructive">Não foi possível consultar a meta.</p>}
      <form onSubmit={(e) => { e.preventDefault(); const n = Number(quantidade); if (Number.isInteger(n) && n > 0) void alterar(n); }}>
        <Label htmlFor="meta-diaria-quantidade">Meta personalizada (unidades)</Label>
        <Input id="meta-diaria-quantidade" type="number" min="1" max="2147483647" step="1" required value={quantidade} placeholder={painel?.ajuste?.toString() ?? "Ex.: 3500"} onChange={(e) => setQuantidade(e.target.value)} />
        <Button type="submit" variant="fire" className="mt-3 w-full" disabled={salvando || !painel}><Save /> {salvando ? "Salvando…" : "Salvar meta do dia"}</Button>
      </form>
      <Button variant="ghost" className="w-full" disabled={salvando || !calculo?.manual} onClick={() => void alterar(null)}><RotateCcw /> Voltar à automática</Button>
    </div>
  </section>;
}