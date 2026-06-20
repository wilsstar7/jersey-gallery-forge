import { Star } from "lucide-react";

const REVIEWS = [
  { name: "Rizky Ananda", role: "Kolektor · Jakarta", initials: "RA", text: "Pelayanannya luar biasa. Jersey Madrid 06/07 yang saya cari bertahun-tahun akhirnya ketemu di sini, dengan kondisi mint dan packaging original." },
  { name: "Bagas Pratama", role: "Member sejak 2021", initials: "BP", text: "Sudah beli 14 jersey dari The Locker Room. Tidak pernah sekali pun mengecewakan. Quality control mereka beneran ketat." },
  { name: "Dimas Setiawan", role: "Bandung", initials: "DS", text: "Player edition Liverpool yang saya pesan datang lengkap dengan hangtag, dust bag, dan QR verifikasi. Premium experience dari awal sampai akhir." },
];

export function Reviews() {
  return (
    <section className="bg-[var(--neutral-soft)] py-20 md:py-28">
      <div className="container-swiss">
        <div className="grid grid-cols-12 gap-6 mb-14 items-end">
          <div className="col-span-12 lg:col-span-8">
            <div className="eyebrow text-muted-foreground mb-4">08 — Customer Voices</div>
            <h2 className="text-section">Bukan toko jersey biasa.</h2>
          </div>
          <div className="col-span-12 lg:col-span-4 lg:text-right">
            <div className="inline-flex items-center gap-2">
              <div className="flex">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-[var(--gold)] text-[var(--gold)]" />
                ))}
              </div>
              <span className="text-[14px] font-semibold">4.9</span>
              <span className="text-[13px] text-muted-foreground">dari 2.840 ulasan</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6">
          {REVIEWS.map((r) => (
            <figure key={r.name} className="flex flex-col bg-background rounded-3xl p-8 md:p-9 hover-lift">
              <div className="flex">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-[var(--gold)] text-[var(--gold)]" />
                ))}
              </div>
              <blockquote className="mt-6 text-[16px] md:text-[17px] leading-relaxed text-foreground flex-1">
                "{r.text}"
              </blockquote>
              <figcaption className="mt-8 flex items-center gap-4 border-t border-border pt-6">
                <div className="grid h-11 w-11 place-items-center rounded-full bg-[var(--field)] text-white text-[13px] font-bold">{r.initials}</div>
                <div>
                  <div className="text-[14px] font-semibold">{r.name}</div>
                  <div className="text-[12px] text-muted-foreground">{r.role}</div>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
