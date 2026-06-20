import authImg from "@/assets/authenticity.jpg";
import { Check } from "lucide-react";

const POINTS = [
  ["Official Tag", "Setiap jersey dilengkapi official hangtag dengan serial number unik."],
  ["Official Badge", "Logo klub & sponsor dijahit, bukan printing — sesuai standar pabrik."],
  ["Quality Fabric", "Material dri-FIT/Heat.RDY yang hanya digunakan pada produk official."],
  ["Original Packaging", "Polybag, label brand, dan dust bag (untuk player edition)."],
  ["QR Verification", "Scan QR pada hangtag untuk memverifikasi keaslian secara online."],
];

export function Authenticity() {
  return (
    <section className="bg-[var(--neutral-soft)] py-20 md:py-28">
      <div className="container-swiss">
        <div className="grid grid-cols-12 gap-8 lg:gap-16 items-center">
          <div className="col-span-12 lg:col-span-6">
            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl">
              <img src={authImg} alt="Detail kain jersey original" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute bottom-5 left-5 right-5 md:right-auto md:max-w-[280px] bg-background rounded-2xl p-5">
                <div className="text-[11px] uppercase tracking-widest text-[var(--field)] font-semibold">Verified</div>
                <div className="mt-1 text-[15px] font-semibold">Serial #TLR-2025-08291</div>
                <div className="text-[12px] text-muted-foreground">Scanned · Authentic Original</div>
              </div>
            </div>
          </div>

          <div className="col-span-12 lg:col-span-6">
            <div className="eyebrow text-muted-foreground mb-4">06 — Authenticity</div>
            <h2 className="text-section">Bedakan yang asli dari yang sekedar mirip.</h2>
            <p className="mt-6 text-[16px] text-muted-foreground max-w-xl leading-relaxed">
              Kami menerapkan proses verifikasi lima langkah pada setiap jersey
              sebelum dikirim. Berikut yang membedakan jersey original dari KW.
            </p>

            <ul className="mt-10 space-y-5">
              {POINTS.map(([title, desc]) => (
                <li key={title} className="flex gap-4 border-b border-border pb-5 last:border-0">
                  <div className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[var(--field)] text-white">
                    <Check className="h-3.5 w-3.5" strokeWidth={3} />
                  </div>
                  <div>
                    <div className="text-[15px] font-semibold">{title}</div>
                    <div className="text-[14px] text-muted-foreground mt-0.5">{desc}</div>
                  </div>
                </li>
              ))}
            </ul>

            <a href="#" className="mt-10 inline-flex items-center gap-2 bg-ink text-white px-7 py-4 rounded-full text-[14px] font-semibold hover:bg-[var(--field)] transition">
              Pelajari Keaslian Jersey →
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
