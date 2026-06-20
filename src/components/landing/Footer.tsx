import { Instagram, Music2, MessageCircle } from "lucide-react";

const COLS = [
  { title: "Shop", links: ["New Arrival", "Best Seller", "Club Jersey", "National Team", "Vintage", "Sale"] },
  { title: "About", links: ["Cerita Kami", "Sustainability", "Press", "Career", "Affiliate"] },
  { title: "Support", links: ["FAQ", "Contact", "Pengiriman", "Pengembalian", "Cara Order", "Size Guide"] },
];

export function Footer() {
  return (
    <footer className="bg-background border-t border-border">
      <div className="container-swiss py-20">
        <div className="grid grid-cols-12 gap-10 lg:gap-8">
          <div className="col-span-12 lg:col-span-4">
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center bg-primary text-primary-foreground text-[11px] font-black tracking-tighter">TLR</span>
              <span className="text-[15px] font-bold tracking-tight">The Locker Room</span>
            </div>
            <p className="mt-6 text-[14px] text-muted-foreground max-w-sm leading-relaxed">
              Toko jersey original premium. Setiap helai dijamin asli, dikurasi dengan passion untuk pecinta sepak bola sejati.
            </p>
            <div className="mt-8 flex items-center gap-3">
              {[Instagram, Music2, MessageCircle].map((Icon, i) => (
                <a key={i} href="#" aria-label="Social" className="grid h-10 w-10 place-items-center rounded-full border border-border hover:bg-ink hover:text-white hover:border-ink transition">
                  <Icon className="h-4 w-4" strokeWidth={1.5} />
                </a>
              ))}
            </div>
          </div>

          {COLS.map((col) => (
            <div key={col.title} className="col-span-6 sm:col-span-4 lg:col-span-2">
              <div className="text-[11px] uppercase tracking-widest text-muted-foreground font-semibold">{col.title}</div>
              <ul className="mt-5 space-y-3">
                {col.links.map((l) => (
                  <li key={l}>
                    <a href="#" className="text-[14px] hover:text-[var(--field)] transition-colors">{l}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="col-span-12 sm:col-span-12 lg:col-span-2">
            <div className="text-[11px] uppercase tracking-widest text-muted-foreground font-semibold">Contact</div>
            <ul className="mt-5 space-y-3 text-[14px]">
              <li>WhatsApp +62 812 0000 1234</li>
              <li>hello@lockerroom.id</li>
              <li className="text-muted-foreground pt-2">
                Senopati, Jakarta Selatan
                <br />
                Senin – Sabtu · 10.00 – 20.00
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 pt-10 border-t border-border grid grid-cols-12 gap-6">
          <div className="col-span-12 md:col-span-6">
            <div className="text-[11px] uppercase tracking-widest text-muted-foreground mb-4">Metode Pembayaran</div>
            <div className="flex flex-wrap gap-2">
              {["VISA", "Mastercard", "BCA", "Mandiri", "BNI", "GoPay", "OVO", "QRIS"].map((m) => (
                <span key={m} className="inline-flex items-center px-3 py-1.5 border border-border rounded-md text-[11px] font-semibold tracking-wide">{m}</span>
              ))}
            </div>
          </div>
          <div className="col-span-12 md:col-span-6 md:text-right">
            <div className="text-[11px] uppercase tracking-widest text-muted-foreground mb-4">Mitra Pengiriman</div>
            <div className="flex flex-wrap md:justify-end gap-2">
              {["JNE", "J&T", "SiCepat", "Anteraja", "Gosend", "Grab", "DHL"].map((m) => (
                <span key={m} className="inline-flex items-center px-3 py-1.5 border border-border rounded-md text-[11px] font-semibold tracking-wide">{m}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-border flex flex-wrap items-center justify-between gap-4 text-[12px] text-muted-foreground">
          <div>© {new Date().getFullYear()} The Locker Room. All rights reserved.</div>
          <div className="flex gap-6">
            <a href="#">Privacy</a>
            <a href="#">Terms</a>
            <a href="#">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
