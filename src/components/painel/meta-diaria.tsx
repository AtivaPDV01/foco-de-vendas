import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Flame, PartyPopper, Target, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { metaDiariaQuery } from "@/lib/meta-diaria.functions";
import { formatarNumero, metaDiariaBatida, metaDiariaFlexivel, progressoMeta } from "@/lib/comissao";
import { dataBR, diasNoMes, hojeSP } from "@/lib/datas";
import { cn } from "@/lib/utils";

async function comemorar() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const { default: confetti } = await import("canvas-confetti");
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const tokens = getComputedStyle(document.documentElement);
  const colors = ["--gold", "--sun", "--flame", "--foreground"].map((token) => {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = tokens.getPropertyValue(token).trim();
    ctx.fillRect(0, 0, 1, 1);
    const pixels = ctx.getImageData(0, 0, 1, 1).data;
    return `#${Array.from(pixels).slice(0, 3).map((n) => n.toString(16).padStart(2, "0")).join("")}`;
  });
  void confetti({ particleCount: 100, spread: 85, origin: { y: 0.6 }, colors, disableForReducedMotion: true, zIndex: 80 });
}

export function MetaDiariaCard() {
  const [data, setData] = useState(hojeSP);
  useEffect(() => {
    const timer = window.setInterval(() => setData(hojeSP()), 30_000);
    return () => window.clearInterval(timer);
  }, []);
  const { data: painel, isError, refetch } = useQuery(metaDiariaQuery(data));
  const alvo = painel ? metaDiariaFlexivel(painel.meta_mensal, painel.vendido_antes, Number(data.slice(8)), diasNoMes(data), painel.ajuste) : null;
  const vendido = painel?.vendido_hoje ?? 0;
  const meta = alvo?.meta ?? null;
  const batida = metaDiariaBatida(vendido, meta);
  const pct = progressoMeta(vendido, meta);
  const falta = Math.max(0, (meta ?? 0) - vendido);
  const celebrado = useRef("");
  useEffect(() => {
    if (!batida || celebrado.current === data) return;
    const key = `ativa-pdv-meta-diaria-celebrada:${data}`;
    try {
      if (localStorage.getItem(key)) return;
      localStorage.setItem(key, "1");
    } catch { /* Celebration still works without storage. */ }
    celebrado.current = data;
    void comemorar().catch(() => {});
  }, [batida, data]);

  return (
    <section aria-label="Meta diária da rede" className={cn("mt-6 overflow-hidden rounded-lg border bg-card p-5 md:p-6", batida ? "border-gold glow-sun" : "border-sun/40")}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-bold"><Target className="size-5 text-sun" /> {alvo?.bonus && !alvo.manual ? "Desafio bônus de hoje" : "Meta de hoje"}</h2>
        <span className="text-xs text-muted-foreground">Toda a rede · {dataBR(data)}</span>
      </div>
      {isError ? <div className="mt-4 flex flex-wrap items-center gap-3"><p className="text-sm text-muted-foreground">Não foi possível carregar a meta.</p><Button variant="outline" size="sm" onClick={() => void refetch()}>Tentar novamente</Button></div> : !painel ? <p className="mt-4 text-sm text-muted-foreground">Carregando a meta de hoje…</p> : meta === null ? <p className="mt-4 text-sm text-muted-foreground">A meta de hoje ainda não foi definida.</p> : <>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0"><p className="font-display text-3xl font-extrabold md:text-4xl"><span className="text-fire">{formatarNumero(vendido)}</span><span className="ml-2 font-sans text-base font-semibold text-muted-foreground">/ {formatarNumero(meta)} un.</span></p><p className="mt-1 text-xs text-muted-foreground">Docinhos vendidos hoje</p></div>
          <span className="font-display text-xl font-bold text-sun">{Math.floor(pct)}%</span>
        </div>
        <div role="progressbar" aria-label="Progresso da meta diária" aria-valuenow={Math.min(pct, 100)} aria-valuemin={0} aria-valuemax={100} className="mt-4 h-4 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-fire transition-[width] duration-700 motion-reduce:transition-none" style={{ width: `${Math.min(pct, 100)}%` }} /></div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3" aria-live="polite">
          <p className={cn("flex items-center gap-2 text-sm font-bold", batida ? "text-gold" : "text-foreground")}>
            {batida ? <Trophy className="size-5 shrink-0" /> : <Flame className="size-5 shrink-0 text-flame" />}
            {batida ? "META DO DIA BATIDA!" : pct >= 80 ? `Faltam só ${formatarNumero(falta)} docinhos! Vamos juntos!` : `Faltam ${formatarNumero(falta)} docinhos. Cada venda conta!`}
          </p>
          {batida && <Button variant="outline" size="sm" className="border-gold text-gold" onClick={() => void comemorar().catch(() => {})}><PartyPopper /> Comemorar</Button>}
        </div>
      </>}
    </section>
  );
}