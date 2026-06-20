import { Heart, Eye, ShieldCheck } from "lucide-react";
import p1 from "@/assets/product-1.jpg";
import p2 from "@/assets/product-2.jpg";
import p3 from "@/assets/product-3.jpg";
import p4 from "@/assets/product-4.jpg";

const PRODUCTS = [
  { img: p1, club: "Liverpool FC", season: "25/26 Home", player: "Salah · #11", price: "Rp 2.250K", oldPrice: "Rp 2.550K" },
  { img: p2, club: "Real Madrid", season: "25/26 Away", player: "Bellingham · #5", price: "Rp 2.450K" },
  { img: p3, club: "Argentina", season: "Copa America 24", player: "Messi · #10", price: "Rp 1.890K", oldPrice: "Rp 2.100K" },
  { img: p4, club: "Borussia Dortmund", season: "25/26 Home", player: "Reus Tribute", price: "Rp 1.750K" },
];

export function NewArrival() {
  return (
    <section id="shop" className="bg-[var(--neutral-soft)] py-20 md:py-28">
      <div className="container-swiss">
        <div className="grid grid-cols-12 gap-6 mb-12 md:mb-16 items-end">
          <div className="col-span-12 md:col-span-7">
            <div className="eyebrow text-muted-foreground mb-4">02 — New Arrival</div>
            <h2 className="text-section">Baru tiba minggu ini.</h2>
          </div>
          <a href="#" className="col-span-12 md:col-span-5 md:justify-self-end inline-flex items-center gap-2 text-[13px] font-semibold border-b border-foreground pb-1 w-fit hover:gap-3 transition-all">
            Lihat Semua Produk →
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6">
          {PRODUCTS.map((p, i) => (
            <article key={i} className="group bg-background rounded-2xl overflow-hidden hover-lift">
              <div className="relative aspect-[4/5] overflow-hidden bg-muted">
                <img src={p.img} alt={`${p.club} ${p.season}`} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[800ms] group-hover:scale-105" />
                <div className="absolute top-3 left-3 flex flex-col gap-2">
                  <span className="inline-flex items-center gap-1 bg-background text-ink px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                    <ShieldCheck className="h-3 w-3 text-[var(--field)]" strokeWidth={2.5} /> Original
                  </span>
                  {p.oldPrice && (
                    <span className="bg-[var(--gold)] text-ink px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider w-fit">Sale</span>
                  )}
                </div>
                <div className="absolute top-3 right-3 flex flex-col gap-2 translate-x-12 group-hover:translate-x-0 transition-transform duration-300">
                  <button aria-label="Wishlist" className="grid h-9 w-9 place-items-center rounded-full bg-background hover:bg-ink hover:text-white transition">
                    <Heart className="h-4 w-4" strokeWidth={1.6} />
                  </button>
                  <button aria-label="Quick view" className="grid h-9 w-9 place-items-center rounded-full bg-background hover:bg-ink hover:text-white transition">
                    <Eye className="h-4 w-4" strokeWidth={1.6} />
                  </button>
                </div>
              </div>
              <div className="p-5">
                <div className="text-[11px] uppercase tracking-widest text-muted-foreground">{p.season}</div>
                <h3 className="mt-1 text-[16px] font-semibold tracking-tight">{p.club}</h3>
                <div className="text-[13px] text-muted-foreground">{p.player}</div>
                <div className="mt-4 flex items-baseline gap-2">
                  <div className="text-[17px] font-bold">{p.price}</div>
                  {p.oldPrice && <div className="text-[13px] text-muted-foreground line-through">{p.oldPrice}</div>}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
