/** Neve natalina: flocos detalhados de vários tamanhos, sempre ativa. */
const FLOCOS = Array.from({ length: 30 }, (_, i) => ({
  left: (i * 37) % 100,
  size: [10, 16, 22, 30, 40][(i * 7) % 5]!,
  dur: 10 + ((i * 13) % 12),
  delay: -((i * 11) % 20),
  drift: ((i % 5) - 2) * 18,
  spin: i % 2 ? 1 : -1,
}));

function Floco() {
  const braco = (
    <g>
      <path d="M50 50 L50 6" />
      <path d="M50 40 L43 33 M50 40 L57 33" />
      <path d="M50 29 L41 20 M50 29 L59 20" />
      <path d="M50 18 L44 12 M50 18 L56 12" />
      <path d="M50 6 L47 2 M50 6 L53 2" />
    </g>
  );
  return (
    <svg viewBox="0 0 100 100" className="size-full" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      {[0, 60, 120, 180, 240, 300].map((r) => (
        <g key={r} transform={`rotate(${r} 50 50)`}>{braco}</g>
      ))}
      <polygon points="50,40 58.7,45 58.7,55 50,60 41.3,55 41.3,45" strokeWidth="2.5" />
      <circle cx="50" cy="50" r="2.5" fill="currentColor" />
    </svg>
  );
}

export function Neve() {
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
            opacity: 0.35 + (f.size / 40) * 0.45,
            animationDuration: `${f.dur}s`,
            animationDelay: `${f.delay}s`,
            ["--drift" as string]: `${f.drift}px`,
            ["--spin" as string]: `${f.spin * 360}deg`,
          }}
        >
          <Floco />
        </span>
      ))}
    </div>
  );
}
