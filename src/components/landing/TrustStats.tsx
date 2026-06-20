import { useEffect, useRef, useState } from "react";

const STATS = [
  { value: 10000, suffix: "+", label: "Pelanggan Puas" },
  { value: 100, suffix: "%", label: "Original Guarantee" },
  { value: 4.9, suffix: "★", label: "Rating Pelanggan", decimals: 1 },
  { value: 15000, suffix: "+", label: "Pesanan Terkirim" },
];

function Counter({ value, suffix, decimals = 0 }: { value: number; suffix: string; decimals?: number }) {
  const [n, setN] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !started.current) {
          started.current = true;
          const dur = 1400;
          const start = performance.now();
          const tick = (t: number) => {
            const p = Math.min(1, (t - start) / dur);
            const eased = 1 - Math.pow(1 - p, 3);
            setN(value * eased);
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.4 },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [value]);

  const formatted = decimals > 0 ? n.toFixed(decimals) : Math.round(n).toLocaleString("id-ID");

  return (
    <div ref={ref} className="text-4xl md:text-6xl font-bold tracking-tight">
      {formatted}
      <span className="text-[var(--field)]">{suffix}</span>
    </div>
  );
}

export function TrustStats() {
  return (
    <section className="border-y border-border bg-background">
      <div className="container-swiss py-16 md:py-20">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-10 gap-x-8">
          {STATS.map((s) => (
            <div key={s.label} className="lg:border-l lg:first:border-l-0 lg:border-border lg:pl-8">
              <Counter value={s.value} suffix={s.suffix} decimals={s.decimals} />
              <div className="mt-3 text-[12px] uppercase tracking-[0.2em] text-muted-foreground">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
