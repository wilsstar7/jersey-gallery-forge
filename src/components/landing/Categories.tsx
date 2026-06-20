import { ArrowUpRight } from "lucide-react";
import vintage from "@/assets/vintage-jersey.jpg";
import p1 from "@/assets/product-1.jpg";
import p2 from "@/assets/product-2.jpg";
import p3 from "@/assets/product-3.jpg";
import p4 from "@/assets/product-4.jpg";
import fans from "@/assets/fans.jpg";
import stadium from "@/assets/stadium.jpg";

const CATS = [
  { name: "Club Jersey", count: "640+ items", img: p1, span: "col-span-12 md:col-span-6 lg:col-span-5", h: "h-[420px] md:h-[520px]" },
  { name: "National Team", count: "180+ items", img: p3, span: "col-span-12 md:col-span-6 lg:col-span-4", h: "h-[420px] md:h-[520px]" },
  { name: "Vintage Collection", count: "240+ items", img: vintage, span: "col-span-12 md:col-span-6 lg:col-span-3", h: "h-[420px] md:h-[520px]" },
  { name: "Retro Collection", count: "120+ items", img: p2, span: "col-span-12 md:col-span-4 lg:col-span-3", h: "h-[340px]" },
  { name: "Player Edition", count: "90+ items", img: p4, span: "col-span-12 md:col-span-4 lg:col-span-3", h: "h-[340px]" },
  { name: "Fan Version", count: "320+ items", img: fans, span: "col-span-12 md:col-span-4 lg:col-span-3", h: "h-[340px]" },
  { name: "Accessories", count: "150+ items", img: stadium, span: "col-span-12 lg:col-span-3", h: "h-[340px]" },
];

export function Categories() {
  return (
    <section className="bg-background py-20 md:py-28">
      <div className="container-swiss">
        <div className="grid grid-cols-12 gap-6 mb-12 md:mb-16 items-end">
          <div className="col-span-12 lg:col-span-8">
            <div className="eyebrow text-muted-foreground mb-4">01 — Categories</div>
            <h2 className="text-section">
              Jelajahi setiap sudut <em className="not-italic text-[var(--field)]">stadion</em>.
            </h2>
          </div>
          <p className="col-span-12 lg:col-span-4 text-[15px] text-muted-foreground max-w-md lg:justify-self-end">
            Dari home kit musim ini hingga arsip langka dekade lalu. Setiap kategori dikurasi oleh kolektor untuk kolektor.
          </p>
        </div>

        <div className="grid grid-cols-12 gap-4 md:gap-5">
          {CATS.map((c) => (
            <a key={c.name} href="#" className={`group relative overflow-hidden rounded-2xl bg-muted ${c.span} ${c.h}`}>
              <img src={c.img} alt={c.name} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 md:p-7 flex items-end justify-between gap-4 text-white">
                <div>
                  <div className="text-[11px] uppercase tracking-[0.2em] text-white/70">{c.count}</div>
                  <div className="mt-1.5 text-xl md:text-2xl font-semibold tracking-tight">{c.name}</div>
                </div>
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-ink transition-transform group-hover:rotate-45">
                  <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
