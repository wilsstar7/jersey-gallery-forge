import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Heart, ShieldCheck, Share2, Truck, Award } from "lucide-react";
import { getProductBySlug } from "@/lib/catalog.functions";
import { addToCart } from "@/lib/cart.functions";
import { toggleWishlist } from "@/lib/wishlist.functions";
import { addGuest } from "@/lib/guest-cart";
import { supabase } from "@/integrations/supabase/client";
import { SiteShell } from "@/components/SiteShell";
import { ProductCard } from "@/components/ProductCard";
import { Breadcrumb } from "@/components/Breadcrumb";
import { formatIDR } from "@/lib/format";

export const Route = createFileRoute("/product/$slug")({
  loader: async ({ params }) => {
    const d = await getProductBySlug({ data: { slug: params.slug } });
    if (!d) throw notFound();
    return d;
  },
  head: ({ loaderData }) => {
    const p = loaderData?.product as any;
    const img = p?.images?.[0]?.url;
    const title = p?.seo_title || `${p?.name} · The Locker Room`;
    const desc = p?.seo_description || p?.description?.slice(0, 160) || "Jersey original premium.";
    return { meta: [
      { title }, { name: "description", content: desc },
      { property: "og:title", content: title }, { property: "og:description", content: desc },
      ...(img ? [{ property: "og:image", content: img }] : []),
    ]};
  },
  component: ProductPage,
});

function ProductPage() {
  const { product, related } = Route.useLoaderData() as any;
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [size, setSize] = useState<string | null>(product.variants?.[0]?.size ?? null);
  const [imgIdx, setImgIdx] = useState(0);
  const variant = product.variants?.find((v: any) => v.size === size);
  const price = product.discount_price ?? product.base_price;
  const images: any[] = (product.images ?? []).slice().sort((a: any, b: any) => Number(b.is_primary) - Number(a.is_primary) || (a.sort ?? 0) - (b.sort ?? 0));
  const mainImg = images[imgIdx]?.url ?? images[0]?.url;

  const addMut = useMutation({
    mutationFn: async () => {
      if (!variant) throw new Error("Pilih ukuran");
      const { data: { user } } = await supabase.auth.getUser();
      if (user) await addToCart({ data: { variantId: variant.id, quantity: 1 } });
      else addGuest(variant.id, 1);
    },
    onSuccess: () => { toast.success("Ditambahkan ke keranjang"); qc.invalidateQueries({ queryKey: ["cart"] }); },
    onError: (e: any) => toast.error(e?.message ?? "Gagal menambah"),
  });

  const wishMut = useMutation({
    mutationFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { navigate({ to: "/auth", search: { redirect: window.location.pathname } }); throw new Error("Login diperlukan"); }
      return toggleWishlist({ data: { productId: product.id } });
    },
    onSuccess: (r: any) => toast.success(r.added ? "Disimpan ke wishlist" : "Dihapus dari wishlist"),
  });

  return (
    <SiteShell>
      <section className="container-swiss py-8 md:py-12">
        <Breadcrumb items={[{ label: "Shop", to: "/shop" }, { label: product.category?.name ?? "Produk" }, { label: product.name }]} />
      </section>

      <section className="container-swiss pb-16">
        <div className="grid grid-cols-12 gap-8 lg:gap-12">
          <div className="col-span-12 lg:col-span-7">
            <div className="aspect-[4/5] bg-muted rounded-2xl overflow-hidden">
              {mainImg && <img src={mainImg} alt={product.name} className="h-full w-full object-cover" />}
            </div>
            {images.length > 1 && (
              <div className="mt-4 grid grid-cols-5 gap-3">
                {images.map((im, i) => (
                  <button key={i} onClick={() => setImgIdx(i)} className={`aspect-square rounded-xl overflow-hidden border-2 ${i === imgIdx ? "border-foreground" : "border-transparent"}`}>
                    <img src={im.url} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="col-span-12 lg:col-span-5">
            <div className="text-[11px] uppercase tracking-widest text-muted-foreground">{product.club?.name} · {product.season}</div>
            <h1 className="mt-2 text-3xl md:text-4xl font-bold tracking-tight">{product.name}</h1>
            <div className="mt-4 flex items-baseline gap-3">
              <div className="text-3xl font-bold">{formatIDR(price)}</div>
              {product.discount_price && <div className="text-base text-muted-foreground line-through">{formatIDR(product.base_price)}</div>}
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              <Badge icon={<ShieldCheck className="h-3.5 w-3.5" />}>100% Original</Badge>
              <Badge icon={<Award className="h-3.5 w-3.5" />}>{product.version}</Badge>
              {product.brand && <Badge>{product.brand}</Badge>}
            </div>

            <div className="mt-8">
              <div className="flex items-center justify-between">
                <div className="eyebrow text-muted-foreground">Pilih Ukuran</div>
                <Link to="/about" className="text-[12px] underline text-muted-foreground">Panduan ukuran</Link>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {product.variants?.map((v: any) => {
                  const out = v.stock <= 0;
                  return (
                    <button key={v.id} disabled={out} onClick={() => setSize(v.size)} className={`min-w-[58px] h-11 px-4 rounded-full border text-sm font-semibold transition ${size === v.size ? "bg-foreground text-background border-foreground" : "border-border hover:border-foreground"} ${out ? "opacity-40 cursor-not-allowed line-through" : ""}`}>
                      {v.size}
                    </button>
                  );
                })}
              </div>
              {variant && <div className="mt-2 text-[12px] text-muted-foreground">Stok: {variant.stock} pcs</div>}
            </div>

            <div className="mt-8 grid grid-cols-[1fr_auto_auto] gap-3">
              <button onClick={() => addMut.mutate()} disabled={!variant || addMut.isPending} className="btn-primary">{addMut.isPending ? "Menambah…" : "Tambah ke Keranjang"}</button>
              <button onClick={() => wishMut.mutate()} aria-label="Wishlist" className="h-12 w-12 grid place-items-center rounded-full border border-border hover:bg-muted"><Heart className="h-5 w-5" /></button>
              <button onClick={() => { navigator.clipboard.writeText(window.location.href); toast.success("Tautan disalin"); }} aria-label="Share" className="h-12 w-12 grid place-items-center rounded-full border border-border hover:bg-muted"><Share2 className="h-5 w-5" /></button>
            </div>

            <div className="mt-8 space-y-2 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground"><Truck className="h-4 w-4" /> Pengiriman ke seluruh Indonesia, 1–4 hari kerja.</div>
              <div className="flex items-center gap-2 text-muted-foreground"><ShieldCheck className="h-4 w-4" /> Garansi keaslian 100%. Uang kembali jika terbukti palsu.</div>
            </div>

            <Accordion title="Deskripsi" defaultOpen>
              <p className="text-sm leading-relaxed text-muted-foreground">{product.description}</p>
            </Accordion>
            <Accordion title="Spesifikasi">
              <ul className="text-sm leading-relaxed text-muted-foreground list-disc pl-5 space-y-1">
                <li>Brand: {product.brand ?? "-"}</li>
                <li>Versi: {product.version}</li>
                <li>Musim: {product.season ?? "-"}</li>
                {product.player_name && <li>Pemain: {product.player_name}</li>}
              </ul>
            </Accordion>
            <Accordion title="Keaslian">
              <p className="text-sm leading-relaxed text-muted-foreground">{product.authenticity_info}</p>
            </Accordion>
          </div>
        </div>

        {related?.length > 0 && (
          <div className="mt-20">
            <div className="eyebrow text-muted-foreground mb-4">Produk Terkait</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {related.map((r: any) => <ProductCard key={r.id} p={r} />)}
            </div>
          </div>
        )}
      </section>
    </SiteShell>
  );
}

function Badge({ children, icon }: { children: React.ReactNode; icon?: React.ReactNode }) {
  return <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-muted text-[12px] uppercase tracking-wider font-semibold">{icon}{children}</span>;
}

function Accordion({ title, children, defaultOpen = false }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="mt-6 border-t border-border pt-4">
      <button onClick={() => setOpen((s) => !s)} className="w-full flex items-center justify-between text-left">
        <span className="text-[14px] font-semibold uppercase tracking-widest">{title}</span>
        <span className="text-xl">{open ? "−" : "+"}</span>
      </button>
      {open && <div className="mt-3">{children}</div>}
    </div>
  );
}
