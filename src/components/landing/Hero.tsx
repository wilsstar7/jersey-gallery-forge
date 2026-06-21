import heroJersey from "@/assets/hero-jersey.jpg";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { Link } from "@tanstack/react-router";

export function Hero() {
  return (
    <section className="relative bg-ink text-white overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-[var(--field-dark)] via-ink to-ink" />
      <div className="absolute inset-0 opacity-[0.06] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:80px_80px]" />

      <div className="container-swiss relative pt-32 md:pt-36 lg:pt-44 pb-16 md:pb-20 lg:pb-28">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-12 md:mb-16">
          <div className="eyebrow text-white/60">Est. 2018 — Jakarta, Indonesia</div>
          <div className="flex items-center gap-2 text-[12px] tracking-widest uppercase text-white/60">
            <span className="h-px w-8 bg-white/40" />
            Koleksi SS25 / Vintage Archive
          </div>
        </div>

        <div className="grid grid-cols-12 gap-6 lg:gap-10 items-end">
          <div className="col-span-12 lg:col-span-7 animate-fade-up">
            <h1 className="text-display">
              Jersey Original.
              <br />
              <span className="text-[var(--gold)]">Passion</span> Sepak Bola
              <br />
              Tanpa Kompromi.
            </h1>

            <p className="mt-8 max-w-xl text-[17px] md:text-[18px] leading-relaxed text-white/70">
              Temukan koleksi jersey original terbaru hingga edisi vintage langka
              dari klub dan tim nasional favorit Anda. Dijamin original,
              terpercaya, dan siap melengkapi koleksi Anda.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-3">
              <Link to="/shop" className="group inline-flex items-center gap-2 bg-white text-ink px-7 py-4 rounded-full text-[14px] font-semibold hover:bg-[var(--gold)] transition-colors">
                Belanja Sekarang
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" strokeWidth={2} />
              </Link>
              <Link to="/shop" search={{ flag: "vintage" } as any} className="inline-flex items-center gap-2 border border-white/25 text-white px-7 py-4 rounded-full text-[14px] font-semibold hover:bg-white/10 transition-colors">
                Lihat Koleksi Vintage
              </Link>
            </div>

            <dl className="mt-14 grid grid-cols-3 gap-6 max-w-lg border-t border-white/15 pt-8">
              {[["120+", "Klub Tersedia"], ["32", "Negara"], ["100%", "Original"]].map(([k, v]) => (
                <div key={v}>
                  <dt className="text-3xl font-bold tracking-tight">{k}</dt>
                  <dd className="mt-1 text-[12px] uppercase tracking-widest text-white/50">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="col-span-12 lg:col-span-5 relative animate-fade-in-slow">
            <div className="relative aspect-[4/5] overflow-hidden">
              <img
                src={heroJersey}
                alt="Jersey original premium tergantung di display"
                className="absolute inset-0 h-full w-full object-cover"
                width={1280}
                height={1600}
              />
              <div className="absolute bottom-5 left-5 right-5 md:left-auto md:right-5 md:max-w-[260px] bg-background text-foreground rounded-2xl p-5 shadow-2xl">
                <div className="flex items-center justify-between text-[11px] uppercase tracking-widest text-muted-foreground">
                  <span>Featured</span>
                  <span className="text-[var(--field)] font-semibold">In Stock</span>
                </div>
                <div className="mt-2 text-[15px] font-semibold">AS Verde Home 25/26</div>
                <div className="text-[12px] text-muted-foreground">Player Edition · Size M</div>
                <div className="mt-4 flex items-end justify-between">
                  <div className="text-xl font-bold">Rp 1.890K</div>
                  <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-widest text-[var(--field)] font-semibold">
                    <ShieldCheck className="h-3.5 w-3.5" strokeWidth={2} />
                    Verified
                  </span>
                </div>
              </div>

              <div className="absolute top-5 left-5 bg-[var(--gold)] text-ink px-3 py-1.5 text-[10px] uppercase tracking-widest font-bold rounded-full">
                100% Original
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="border-y border-white/10 py-4 overflow-hidden bg-black/30">
        <div className="flex gap-12 whitespace-nowrap animate-marquee text-[12px] uppercase tracking-[0.3em] text-white/40">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="flex gap-12 shrink-0">
              {["Authenticity Guaranteed", "Free Shipping Over Rp 1.5jt", "Player Edition Available", "Vintage Archive 1990–2010", "Official Club Licensing", "QR Verified", "Worldwide Sourcing"].map((t) => (
                <span key={t} className="flex items-center gap-12">
                  {t}
                  <span className="text-[var(--gold)]">★</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
