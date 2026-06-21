import { Link } from "@tanstack/react-router";
import { Heart, ShieldCheck } from "lucide-react";
import { formatIDR } from "@/lib/format";

type Img = { url: string; is_primary?: boolean | null; sort?: number | null };
export type ProductCardData = {
  id: string;
  slug: string;
  name: string;
  base_price: number | string;
  discount_price?: number | string | null;
  club?: { name?: string | null } | null;
  season?: string | null;
  images?: Img[] | null;
};

export function ProductCard({ p }: { p: ProductCardData }) {
  const img = (p.images ?? []).slice().sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || (a.sort ?? 0) - (b.sort ?? 0))[0]?.url ?? "/seed/product-1.jpg";
  const price = p.discount_price ?? p.base_price;
  return (
    <Link to="/product/$slug" params={{ slug: p.slug }} className="group bg-background rounded-2xl overflow-hidden hover-lift block">
      <div className="relative aspect-[4/5] overflow-hidden bg-muted">
        <img src={img} alt={p.name} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[800ms] group-hover:scale-105" />
        <div className="absolute top-3 left-3 flex flex-col gap-2">
          <span className="inline-flex items-center gap-1 bg-background text-ink px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
            <ShieldCheck className="h-3 w-3 text-[var(--field)]" strokeWidth={2.5} /> Original
          </span>
          {p.discount_price && (
            <span className="bg-[var(--gold)] text-ink px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider w-fit">Sale</span>
          )}
        </div>
        <div className="absolute top-3 right-3 grid h-9 w-9 place-items-center rounded-full bg-background opacity-0 group-hover:opacity-100 transition">
          <Heart className="h-4 w-4" strokeWidth={1.6} />
        </div>
      </div>
      <div className="p-5">
        {p.season && <div className="text-[11px] uppercase tracking-widest text-muted-foreground">{p.season}</div>}
        <h3 className="mt-1 text-[16px] font-semibold tracking-tight">{p.name}</h3>
        {p.club?.name && <div className="text-[13px] text-muted-foreground">{p.club.name}</div>}
        <div className="mt-4 flex items-baseline gap-2">
          <div className="text-[17px] font-bold">{formatIDR(price)}</div>
          {p.discount_price && <div className="text-[13px] text-muted-foreground line-through">{formatIDR(p.base_price)}</div>}
        </div>
      </div>
    </Link>
  );
}
