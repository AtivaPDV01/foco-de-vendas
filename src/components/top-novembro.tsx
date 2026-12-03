import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronLeft, ChevronRight, Trophy, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogDescription, DialogPortal, DialogTitle } from "@/components/ui/dialog";
import { deveAbrirHomenagem, proximaVencedora, TOP_NOVEMBRO_KEY, vencedorasNovembro } from "@/lib/top-novembro";

const HomenagemContext = createContext<(() => void) | null>(null);

const PARTICULAS = new Set(["de", "da", "do", "dos", "das", "e"]);

function iniciais(nome: string) {
  return nome
    .split(" ")
    .filter(Boolean)
    .filter((parte) => !PARTICULAS.has(parte.toLowerCase()))
    .slice(0, 2)
    .map((parte) => parte[0])
    .join("")
    .toUpperCase();
}

export function ReverTopNovembro() {
  const abrir = useContext(HomenagemContext);
  if (!abrir) return null;
  return (
    <Button variant="outline" size="sm" className="border-gold/40 text-gold" onClick={abrir}>
      <Trophy aria-hidden="true" /> Top 3 Novembro
    </Button>
  );
}

export function HomenagemNovembro({ children }: { children: ReactNode }) {
  const [aberto, setAberto] = useState(false);
  const [atual, setAtual] = useState(0);
  const [pronto, setPronto] = useState(false);
  const [pausado, setPausado] = useState(false);
  const inicioGesto = useRef<number | null>(null);
  const ultimaInteracao = useRef(0);

  useEffect(() => {
    try {
      setAberto(deveAbrirHomenagem(localStorage.getItem(TOP_NOVEMBRO_KEY)));
    } catch {
      setAberto(true);
    }
  }, []);

  useEffect(() => {
    if (!aberto) return;
    setPronto(false);
    const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => setPronto(true), reduzido ? 0 : 2600);
    return () => window.clearTimeout(timer);
  }, [aberto]);

  useEffect(() => {
    if (!aberto || !pronto || pausado || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      if (Date.now() - ultimaInteracao.current > 6000) setAtual((v) => proximaVencedora(v));
    }, 4500);
    return () => window.clearInterval(timer);
  }, [aberto, pronto, pausado]);

  function mudar(direcao: number) {
    ultimaInteracao.current = Date.now();
    setAtual((v) => proximaVencedora(v, direcao));
  }

  function fechar() {
    setAberto(false);
    try { localStorage.setItem(TOP_NOVEMBRO_KEY, "sim"); } catch { /* Storage may be disabled. */ }
  }

  function abrir() {
    setAtual(0);
    setPausado(false);
    ultimaInteracao.current = 0;
    setAberto(true);
  }

  return (
    <HomenagemContext.Provider value={abrir}>
      {children}
      <Dialog open={aberto} onOpenChange={(value) => { if (!value) fechar(); }}>
        <DialogPortal>
          <DialogPrimitive.Overlay className="premiacao-overlay fixed inset-0 z-50" />
          <DialogPrimitive.Content
            className="premiacao fixed inset-0 z-50 overflow-y-auto outline-none"
            onOpenAutoFocus={(e) => e.preventDefault()}
            onKeyDown={(e) => {
              if (!pronto) return;
              if (e.key === "ArrowRight") mudar(1);
              if (e.key === "ArrowLeft") mudar(-1);
            }}
          >
            <Button variant="ghost" size="icon" onClick={fechar} aria-label="Fechar homenagem" className="absolute right-4 top-4 z-20 text-foreground">
              <X />
            </Button>
            <DialogTitle className="premiacao-titulo font-display font-black text-fire">
              TOP 3<br />NOVEMBRO
            </DialogTitle>
            <div className="premiacao-corpo" data-pronto={pronto}>
              <DialogDescription className="mb-5 text-center text-sm text-muted-foreground">Quem fez novembro brilhar · 2026</DialogDescription>
              <div
                className="premiacao-leque"
                onPointerDown={(e) => { inicioGesto.current = e.clientX; setPausado(true); }}
                onPointerUp={(e) => {
                  if (inicioGesto.current !== null && Math.abs(e.clientX - inicioGesto.current) > 35) mudar(e.clientX < inicioGesto.current ? 1 : -1);
                  inicioGesto.current = null;
                  setPausado(false);
                }}
                onPointerCancel={() => { inicioGesto.current = null; setPausado(false); }}
                onMouseEnter={() => setPausado(true)}
                onMouseLeave={() => setPausado(false)}
                aria-label="Fotos das vencedoras de novembro"
                aria-roledescription="carrossel"
              >
                {vencedorasNovembro.map((v, i) => (
                  <article key={v.lugar} className="premiacao-carta" data-posicao={(i - atual + 3) % 3} aria-hidden={i !== atual}>
                    <div className="premiacao-foto">
                      {v.foto ? (
                        <img src={v.foto} alt={`${v.lugar}º lugar: ${v.nome}, recebendo seu troféu`} draggable={false} />
                      ) : (
                        <div className="premiacao-sem-foto" aria-hidden="true">
                          <Trophy />
                          <span className="font-display">{iniciais(v.nome)}</span>
                        </div>
                      )}
                      <span className="premiacao-lugar font-display"><Trophy className="size-4" />{v.lugar}º LUGAR</span>
                    </div>
                    <div className="premiacao-legenda">
                      <h2 className="text-base font-bold">{v.nome}</h2>
                      <p className="mt-1 text-xs text-muted-foreground">{v.loja}</p>
                      <p className="mt-2 text-sm font-extrabold text-gold">{v.unidades.toLocaleString("pt-BR")} unidades</p>
                    </div>
                  </article>
                ))}
              </div>
              <div className="mt-6 flex items-center justify-center gap-5">
                <Button variant="outline" size="icon" aria-label="Vencedora anterior" onClick={() => mudar(-1)}><ChevronLeft /></Button>
                <div className="flex gap-2" role="group" aria-label="Selecionar vencedora">
                  {vencedorasNovembro.map((v, i) => (
                    <Button key={v.lugar} variant={atual === i ? "fire" : "ghost"} size="icon" aria-label={`Ver ${v.lugar}º lugar: ${v.nome}`} aria-pressed={atual === i} onClick={() => { ultimaInteracao.current = Date.now(); setAtual(i); }}>{v.lugar}º</Button>
                  ))}
                </div>
                <Button variant="outline" size="icon" aria-label="Próxima vencedora" onClick={() => mudar(1)}><ChevronRight /></Button>
              </div>
              <p className="mb-4 mt-5 text-center text-sm font-semibold text-gold">Parabéns às nossas campeãs!</p>
              <Button variant="fire" asChild className="mx-auto flex w-fit">
                <Link to="/" search={{ mes: "2026-12" }} onClick={fechar}>Ver ranking de Dezembro <ArrowRight /></Link>
              </Button>
            </div>
          </DialogPrimitive.Content>
        </DialogPortal>
      </Dialog>
    </HomenagemContext.Provider>
  );
}