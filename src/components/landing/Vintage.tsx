import vintageBg from "@/assets/vintage-collection.jpg";

export function Vintage() {
  return (
    <section id="vintage" className="relative overflow-hidden bg-[var(--field-dark)] text-white">
      <div className="absolute inset-0">
        <img src={vintageBg} alt="" className="h-full w-full object-cover opacity-30" loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-r from-[var(--field-dark)] via-[var(--field-dark)]/85 to-transparent" />
      </div>

      <div className="container-swiss relative py-24 md:py-36 lg:py-44">
        <div className="grid grid-cols-12 gap-8">
          <div className="col-span-12 lg:col-span-7">
            <div className="eyebrow text-[var(--gold)] mb-6">04 — Vintage Archive</div>
            <h2 className="text-display">
              Legend
              <br />
              Never Dies.
            </h2>
            <p className="mt-8 max-w-xl text-[17px] md:text-[18px] leading-relaxed text-white/70">
              Temukan koleksi jersey klasik yang menjadi bagian dari sejarah
              sepak bola dunia. Dari era Maradona hingga Ronaldinho — setiap
              helai memiliki cerita yang dijaga hingga hari ini.
            </p>

            <div className="mt-10 flex flex-wrap gap-3">
              <a href="#" className="inline-flex items-center gap-2 bg-[var(--gold)] text-ink px-7 py-4 rounded-full text-[14px] font-semibold hover:bg-white transition">
                Lihat Koleksi Vintage →
              </a>
              <a href="#" className="inline-flex items-center gap-2 border border-white/25 text-white px-7 py-4 rounded-full text-[14px] font-semibold hover:bg-white/10 transition">
                Pelajari Sejarah Jersey
              </a>
            </div>

            <div className="mt-14 grid grid-cols-3 gap-6 max-w-md border-t border-white/15 pt-8">
              {[["1990", "Era Awal"], ["240+", "Item Langka"], ["32", "Klub Legendaris"]].map(([k, v]) => (
                <div key={v}>
                  <div className="text-2xl md:text-3xl font-bold">{k}</div>
                  <div className="mt-1 text-[11px] uppercase tracking-widest text-white/50">{v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
