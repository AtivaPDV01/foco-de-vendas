import { Link } from "@tanstack/react-router";
import logo from "@/assets/ativa-pdv-logo.png.asset.json";
import { cn } from "@/lib/utils";
import { InstalarApp } from "@/components/instalar-app";
import { ReverTopNovembro } from "@/components/top-novembro";

export function Marca({ className }: { className?: string }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Link to="/" className="flex items-center gap-3" aria-label="Ativa PDV · início">
        <img src={logo.url} alt="Ativa PDV" className={cn("h-12 w-auto md:h-14", className)} />
      </Link>
      <ReverTopNovembro />
    </div>
  );
}

export function Rodape() {
  return (
    <footer className="mt-16 border-t border-border">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-3 px-4 py-10 text-center md:px-8">
        <div className="flex flex-wrap items-center justify-center gap-4">
          <img src={logo.url} alt="Ativa PDV" className="h-16 w-auto md:h-20" />
          <span className="font-display text-2xl font-black tracking-wide text-gold md:text-3xl">FELIZ NATAL!!</span>
        </div>
        <InstalarApp />
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} Ativa PDV · Ranking de vendas
        </p>
      </div>
    </footer>
  );
}
