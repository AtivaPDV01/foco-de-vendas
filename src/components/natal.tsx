import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const CHAVE = "ativa-modo-natal";
const EVENTO = "ativa-natal-mudou";

/** Modo natalino: ligado por padrão, escolha lembrada no aparelho. */
export function useModoNatal() {
  const [ligado, setLigado] = useState(false);
  useEffect(() => {
    const ler = () => setLigado(localStorage.getItem(CHAVE) !== "0");
    ler();
    window.addEventListener(EVENTO, ler);
    return () => window.removeEventListener(EVENTO, ler);
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("natal", ligado);
  }, [ligado]);
  const alternar = () => {
    localStorage.setItem(CHAVE, ligado ? "0" : "1");
    window.dispatchEvent(new Event(EVENTO));
  };
  return { ligado, alternar };
}

export function BotaoNatal() {
  const { ligado, alternar } = useModoNatal();
  return (
    <button
      type="button"
      onClick={alternar}
      aria-pressed={ligado}
      title={ligado ? "Desligar modo natalino" : "Ligar modo natalino"}
      className={cn(
        "fixed right-3 top-3 z-50 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold backdrop-blur transition-colors",
        ligado ? "border-gold/60 bg-card/80 text-gold glow-sun" : "border-border bg-card/70 text-muted-foreground hover:text-foreground",
      )}
    >
      <span aria-hidden>{ligado ? "🎄" : "❄️"}</span>
      {ligado ? "Natal ligado" : "Modo natal"}
    </button>
  );
}

const FLOCOS = Array.from({ length: 36 }, (_, i) => ({
  left: (i * 37) % 100,
  size: 3 + ((i * 7) % 5),
  dur: 9 + ((i * 13) % 10),
  delay: -((i * 11) % 18),
  drift: ((i % 5) - 2) * 12,
}));

export function Neve() {
  const { ligado } = useModoNatal();
  if (!ligado) return null;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-40 overflow-hidden motion-reduce:hidden">
      {FLOCOS.map((f, i) => (
        <span
          key={i}
          className="floco"
          style={{
            left: `${f.left}%`,
            width: f.size,
            height: f.size,
            animationDuration: `${f.dur}s`,
            animationDelay: `${f.delay}s`,
            ["--drift" as string]: `${f.drift}px`,
          }}
        />
      ))}
    </div>
  );
}

/** Gorro de Papai Noel estilizado, posicionado sobre a logo. */
export function GorroNatal({ className }: { className?: string }) {
  const { ligado } = useModoNatal();
  if (!ligado) return null;
  return (
    <svg viewBox="0 0 64 48" aria-hidden className={cn("pointer-events-none absolute -left-3 -top-4 h-8 w-auto -rotate-[18deg] drop-shadow md:h-9", className)}>
      <defs>
        <linearGradient id="gorro" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="var(--flame)" />
          <stop offset="1" stopColor="var(--ember)" />
        </linearGradient>
      </defs>
      <path d="M8 38 C14 18 30 4 50 8 C44 14 46 24 54 30 L56 38 Z" fill="url(#gorro)" />
      <rect x="4" y="34" width="54" height="10" rx="5" fill="var(--foreground)" />
      <circle cx="54" cy="30" r="6" fill="var(--foreground)" />
      <path d="M12 36 C20 22 32 12 46 11" stroke="var(--gold)" strokeWidth="1.5" fill="none" opacity=".7" />
    </svg>
  );
}
