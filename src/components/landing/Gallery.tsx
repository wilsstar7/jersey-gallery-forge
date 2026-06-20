import { Instagram } from "lucide-react";
import g1 from "@/assets/gallery-1.jpg";
import g2 from "@/assets/gallery-2.jpg";
import fans from "@/assets/fans.jpg";
import stadium from "@/assets/stadium.jpg";
import vintage from "@/assets/vintage-jersey.jpg";
import p1 from "@/assets/product-1.jpg";

const ITEMS = [
  { img: g1, span: "col-span-6 md:col-span-3 row-span-2 aspect-[3/4]" },
  { img: fans, span: "col-span-6 md:col-span-3 aspect-square" },
  { img: stadium, span: "col-span-12 md:col-span-6 aspect-[16/10]" },
  { img: p1, span: "col-span-6 md:col-span-3 aspect-square" },
  { img: vintage, span: "col-span-6 md:col-span-3 aspect-square" },
  { img: g2, span: "col-span-12 md:col-span-3 aspect-square" },
];

export function Gallery() {
  return (
    <section className="bg-background py-20 md:py-28">
      <div className="container-swiss">
        <div className="grid grid-cols-12 gap-6 mb-12 items-end">
          <div className="col-span-12 md:col-span-8">
            <div className="eyebrow text-muted-foreground mb-4">09 — Community</div>
            <h2 className="text-section">@thelockerroom.id</h2>
          </div>
          <a href="#" className="col-span-12 md:col-span-4 md:justify-self-end inline-flex items-center gap-2 text-[13px] font-semibold border-b border-foreground pb-1 w-fit hover:gap-3 transition-all">
            <Instagram className="h-4 w-4" strokeWidth={1.5} />
            Ikuti kami di Instagram
          </a>
        </div>

        <div className="grid grid-cols-12 gap-3 md:gap-4">
          {ITEMS.map((it, i) => (
            <a key={i} href="#" className={`group relative overflow-hidden rounded-xl bg-muted ${it.span}`}>
              <img src={it.img} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
              <div className="absolute inset-0 bg-ink/0 group-hover:bg-ink/30 transition-colors grid place-items-center">
                <Instagram className="h-6 w-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" strokeWidth={1.5} />
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
