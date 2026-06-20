import p1 from "@/assets/product-1.jpg";
import p2 from "@/assets/product-2.jpg";
import p3 from "@/assets/product-3.jpg";
import p4 from "@/assets/product-4.jpg";
import { ArrowUpRight } from "lucide-react";

const SUPPORT = [
  { img: p2, club: "Real Madrid 25/26", price: "Rp 2.450K", rank: "02" },
  { img: p3, club: "Argentina Copa 24", price: "Rp 1.890K", rank: "03" },
  { img: p4, club: "Dortmund 25/26", price: "Rp 1.750K", rank: "04" },
];

export function BestSeller() {
  return (
    <section className="bg-background py-20 md:py-28">
      <div className="container-swiss">
        <div className="grid grid-cols-12 gap-6 mb-12 items-end">
          <div className="col-span-12 md:col-span-8">
            <div className="eyebrow text-muted-foreground mb-4">03 — Best Seller</div>
            <h2 className="text-section">Paling Dicari Minggu Ini.</h2>
          </div>
          <div className="col-span-12 md:col-span-4 text-[14px] text-muted-foreground md:text-right">
            Diperbarui setiap Senin · Berdasarkan data penjualan
          </div>
        </div>

        <div className="grid grid-cols-12 gap-5 md:gap-8">
          <a href="#" className="col-span-12 lg:col-span-7 group relative overflow-hidden rounded-3xl bg-muted aspect-[4/5] lg:aspect-auto lg:h-[720px]">
            <img src={p1} alt="Liverpool FC 25/26 Home" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] group-hover:scale-105" loading="lazy" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <div className="absolute top-6 left-6 flex items-center gap-3 text-white">
              <span className="text-7xl md:text-8xl font-black leading-none tracking-tighter">01</span>
              <span className="eyebrow text-[var(--gold)]">Most Wanted</span>
            </div>
            <div className="absolute inset-x-0 bottom-0 p-6 md:p-10 flex flex-wrap items-end justify-between gap-4 text-white">
              <div className="max-w-md">
                <div className="text-[11px] uppercase tracking-widest text-white/70">25/26 Home · Player Edition</div>
                <h3 className="mt-2 text-3xl md:text-4xl font-bold tracking-tight">Liverpool FC — Salah #11</h3>
                <p className="mt-3 text-[14px] text-white/70 max-w-sm">Jersey home musim ikonik dengan nameset official Premier League.</p>
              </div>
              <div className="flex items-end gap-5">
                <div>
                  <div className="text-[11px] uppercase tracking-widest text-white/60">Mulai dari</div>
                  <div className="text-2xl font-bold">Rp 2.250K</div>
                </div>
                <div className="grid h-12 w-12 place-items-center rounded-full bg-white text-ink transition-transform group-hover:rotate-45">
                  <ArrowUpRight className="h-5 w-5" strokeWidth={2} />
                </div>
              </div>
            </div>
          </a>

          <div className="col-span-12 lg:col-span-5 flex flex-col gap-5 md:gap-6">
            {SUPPORT.map((s) => (
              <a key={s.club} href="#" className="group grid grid-cols-[140px_1fr] sm:grid-cols-[180px_1fr] gap-4 sm:gap-6 items-stretch bg-[var(--neutral-soft)] rounded-2xl overflow-hidden hover-lift">
                <div className="relative aspect-square overflow-hidden">
                  <img src={s.img} alt={s.club} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                </div>
                <div className="flex flex-col justify-between py-5 pr-5 min-w-0">
                  <div>
                    <div className="text-3xl font-black tracking-tighter text-[var(--field)]">{s.rank}</div>
                    <h3 className="mt-2 text-[16px] sm:text-[18px] font-semibold tracking-tight truncate">{s.club}</h3>
                  </div>
                  <div className="flex items-end justify-between">
                    <div className="text-[15px] font-bold">{s.price}</div>
                    <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
