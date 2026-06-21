import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Trash2, Minus, Plus, Bookmark, ArrowRight } from "lucide-react";
import { listCart, updateCartQty, removeCartItem, toggleSaveLater } from "@/lib/cart.functions";
import { SiteShell } from "@/components/SiteShell";
import { EmptyState } from "@/components/EmptyState";
import { formatIDR } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/cart")({
  head: () => ({ meta: [{ title: "Keranjang · The Locker Room" }] }),
  component: CartPage,
});

function CartPage() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const cartQ = useQuery({ queryKey: ["cart"], queryFn: () => listCart() });

  const updateMut = useMutation({ mutationFn: (v: { id: string; quantity: number }) => updateCartQty({ data: v }), onSuccess: () => qc.invalidateQueries({ queryKey: ["cart"] }) });
  const removeMut = useMutation({ mutationFn: (id: string) => removeCartItem({ data: { id } }), onSuccess: () => { qc.invalidateQueries({ queryKey: ["cart"] }); toast.success("Item dihapus"); } });
  const saveMut = useMutation({ mutationFn: (v: { id: string; saved: boolean }) => toggleSaveLater({ data: v }), onSuccess: () => qc.invalidateQueries({ queryKey: ["cart"] }) });

  const items = (cartQ.data ?? []).filter((i: any) => !i.saved_for_later);
  const saved = (cartQ.data ?? []).filter((i: any) => i.saved_for_later);

  const subtotal = items.reduce((acc: number, it: any) => {
    const price = Number(it.variant?.price_override ?? it.variant?.product?.discount_price ?? it.variant?.product?.base_price ?? 0);
    return acc + price * it.quantity;
  }, 0);

  return (
    <SiteShell>
      <section className="container-swiss py-12 md:py-16">
        <div className="eyebrow text-muted-foreground mb-3">Keranjang</div>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Keranjang Anda.</h1>

        {cartQ.isLoading && <div className="mt-10 text-muted-foreground">Memuat keranjang…</div>}
        {!cartQ.isLoading && items.length === 0 && saved.length === 0 && (
          <div className="mt-10">
            <EmptyState title="Keranjang masih kosong" description="Mulai jelajahi koleksi jersey dan temukan favorit Anda." action={<Link to="/shop" className="btn-primary">Mulai Belanja</Link>} />
          </div>
        )}

        {items.length > 0 && (
          <div className="mt-10 grid grid-cols-12 gap-10">
            <div className="col-span-12 lg:col-span-8 space-y-4">
              {items.map((it: any) => {
                const p = it.variant?.product;
                const img = p?.images?.find((i: any) => i.is_primary)?.url ?? p?.images?.[0]?.url ?? "/seed/product-1.jpg";
                const price = Number(it.variant?.price_override ?? p?.discount_price ?? p?.base_price ?? 0);
                return (
                  <div key={it.id} className="flex gap-5 p-5 rounded-2xl border border-border bg-background">
                    <img src={img} alt={p?.name} className="w-28 h-32 object-cover rounded-xl" />
                    <div className="flex-1">
                      <Link to="/product/$slug" params={{ slug: p?.slug }} className="font-semibold hover:underline">{p?.name}</Link>
                      <div className="text-sm text-muted-foreground">Ukuran: {it.variant?.size}</div>
                      <div className="mt-2 text-lg font-bold">{formatIDR(price)}</div>
                      <div className="mt-3 flex items-center gap-3">
                        <div className="inline-flex items-center border border-border rounded-full">
                          <button onClick={() => updateMut.mutate({ id: it.id, quantity: Math.max(1, it.quantity - 1) })} className="h-9 w-9 grid place-items-center"><Minus className="h-4 w-4" /></button>
                          <span className="px-3 text-sm font-semibold w-8 text-center">{it.quantity}</span>
                          <button onClick={() => updateMut.mutate({ id: it.id, quantity: Math.min(20, it.quantity + 1) })} className="h-9 w-9 grid place-items-center"><Plus className="h-4 w-4" /></button>
                        </div>
                        <button onClick={() => saveMut.mutate({ id: it.id, saved: true })} className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1"><Bookmark className="h-4 w-4" /> Simpan</button>
                        <button onClick={() => removeMut.mutate(it.id)} className="text-sm text-destructive hover:underline flex items-center gap-1"><Trash2 className="h-4 w-4" /> Hapus</button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <aside className="col-span-12 lg:col-span-4">
              <div className="sticky top-24 p-6 rounded-2xl border border-border bg-background">
                <div className="eyebrow text-muted-foreground">Ringkasan Pesanan</div>
                <div className="mt-4 space-y-2 text-sm">
                  <Row label="Subtotal" value={formatIDR(subtotal)} />
                  <Row label="Ongkos kirim" value="Dihitung saat checkout" />
                  <Row label="Diskon" value="—" />
                </div>
                <div className="mt-4 pt-4 border-t border-border flex items-baseline justify-between">
                  <span className="text-sm">Total</span>
                  <span className="text-xl font-bold">{formatIDR(subtotal)}</span>
                </div>
                <button onClick={() => navigate({ to: "/checkout" })} className="btn-primary w-full mt-6">Lanjut ke Checkout <ArrowRight className="h-4 w-4" /></button>
                <Link to="/shop" className="block text-center text-sm text-muted-foreground hover:text-foreground mt-3">Lanjut belanja</Link>
              </div>
            </aside>
          </div>
        )}

        {saved.length > 0 && (
          <div className="mt-16">
            <h2 className="text-xl font-bold">Disimpan untuk nanti</h2>
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              {saved.map((it: any) => {
                const p = it.variant?.product;
                const img = p?.images?.[0]?.url ?? "/seed/product-1.jpg";
                return (
                  <div key={it.id} className="flex gap-4 p-4 rounded-2xl border border-border">
                    <img src={img} alt="" className="w-20 h-24 object-cover rounded-lg" />
                    <div className="flex-1">
                      <div className="font-semibold text-sm">{p?.name}</div>
                      <div className="text-xs text-muted-foreground">Ukuran {it.variant?.size}</div>
                      <button onClick={() => saveMut.mutate({ id: it.id, saved: false })} className="mt-2 text-xs underline">Pindah ke keranjang</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </SiteShell>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return <div className="flex items-center justify-between"><span className="text-muted-foreground">{label}</span><span className="font-medium">{value}</span></div>;
}
