import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { listWishlist, toggleWishlist } from "@/lib/wishlist.functions";
import { SiteShell } from "@/components/SiteShell";
import { EmptyState } from "@/components/EmptyState";
import { ProductCard } from "@/components/ProductCard";

export const Route = createFileRoute("/_authenticated/wishlist")({
  head: () => ({ meta: [{ title: "Wishlist · The Locker Room" }] }),
  component: WishlistPage,
});

function WishlistPage() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["wishlist"], queryFn: () => listWishlist() });
  const removeMut = useMutation({
    mutationFn: (productId: string) => toggleWishlist({ data: { productId } }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["wishlist"] }); toast.success("Dihapus dari wishlist"); },
  });

  return (
    <SiteShell>
      <section className="container-swiss py-12 md:py-16">
        <div className="eyebrow text-muted-foreground mb-3">Wishlist</div>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Jersey simpanan Anda.</h1>

        {q.data && q.data.length === 0 && (
          <div className="mt-10"><EmptyState title="Wishlist kosong" description="Tandai jersey favorit dari katalog dengan ikon hati." action={<Link to="/shop" className="btn-primary">Jelajahi Katalog</Link>} /></div>
        )}

        {q.data && q.data.length > 0 && (
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {q.data.map((w: any) => (
              <div key={w.id} className="relative">
                <ProductCard p={w.product} />
                <button onClick={() => removeMut.mutate(w.product_id)} aria-label="Hapus" className="absolute top-3 right-3 grid h-9 w-9 place-items-center rounded-full bg-background border border-border hover:bg-destructive hover:text-white">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </SiteShell>
  );
}
