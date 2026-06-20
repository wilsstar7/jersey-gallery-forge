import { ShieldCheck, Store, Truck, Lock, BadgeCheck, Headset } from "lucide-react";

const ITEMS = [
  { icon: ShieldCheck, title: "100% Original Guarantee", desc: "Setiap jersey bersertifikat dan dapat diverifikasi keasliannya." },
  { icon: Store, title: "Trusted Seller", desc: "Lebih dari 7 tahun melayani komunitas kolektor di Indonesia." },
  { icon: Truck, title: "Fast Delivery", desc: "Pengiriman same-day Jabodetabek dan next-day seluruh Indonesia." },
  { icon: Lock, title: "Secure Payment", desc: "Pembayaran terenkripsi dengan berbagai metode lokal & internasional." },
  { icon: BadgeCheck, title: "Authenticity Checked", desc: "Tim quality control memverifikasi setiap item sebelum dikirim." },
  { icon: Headset, title: "Customer Support", desc: "Tim support responsif 7 hari seminggu via WhatsApp & email." },
];

export function WhyChoose() {
  return (
    <section className="bg-background py-20 md:py-28">
      <div className="container-swiss">
        <div className="grid grid-cols-12 gap-6 mb-14 items-end">
          <div className="col-span-12 lg:col-span-8">
            <div className="eyebrow text-muted-foreground mb-4">05 — Why Locker Room</div>
            <h2 className="text-section">Dipercaya oleh kolektor sejak 2018.</h2>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-border">
          {ITEMS.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="group p-8 md:p-10 border-r border-b border-border bg-background transition-colors hover:bg-[var(--neutral-soft)]">
              <Icon className="h-7 w-7 text-[var(--field)]" strokeWidth={1.4} />
              <h3 className="mt-8 text-[19px] font-semibold tracking-tight">{title}</h3>
              <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground max-w-xs">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
