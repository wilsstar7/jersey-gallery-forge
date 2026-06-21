import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { listMyOrders } from "@/lib/orders.functions";
import { listAddresses } from "@/lib/addresses.functions";
import { listWishlist } from "@/lib/wishlist.functions";
import { getProfile } from "@/lib/profile.functions";
import { formatIDR, formatDate } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/account/")({
  component: AccountIndex,
});

function AccountIndex() {
  const profileQ = useQuery({ queryKey: ["profile"], queryFn: () => getProfile() });
  const ordersQ = useQuery({ queryKey: ["orders"], queryFn: () => listMyOrders() });
  const addrQ = useQuery({ queryKey: ["addresses"], queryFn: () => listAddresses() });
  const wishQ = useQuery({ queryKey: ["wishlist"], queryFn: () => listWishlist() });

  const active = (ordersQ.data ?? []).filter((o) => o.payment_status !== "paid" && o.fulfillment_status !== "delivered");
  return (
    <div>
      <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Halo, {profileQ.data?.full_name?.split(" ")[0] ?? "Sobat"}.</h1>
      <p className="mt-2 text-muted-foreground">Selamat datang kembali di The Locker Room.</p>

      <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Stat label="Pesanan aktif" value={String(active.length)} />
        <Stat label="Alamat tersimpan" value={String(addrQ.data?.length ?? 0)} />
        <Stat label="Wishlist" value={String(wishQ.data?.length ?? 0)} />
      </div>

      <div className="mt-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">Pesanan terakhir</h2>
          <Link to="/account/orders" className="text-sm underline">Lihat semua</Link>
        </div>
        {ordersQ.data && ordersQ.data.length === 0 ? (
          <div className="text-muted-foreground border border-dashed border-border rounded-2xl p-8 text-center">Belum ada pesanan. <Link to="/shop" className="underline">Mulai belanja</Link>.</div>
        ) : (
          <div className="space-y-3">
            {(ordersQ.data ?? []).slice(0, 5).map((o) => (
              <Link key={o.id} to="/account/orders/$orderNumber" params={{ orderNumber: o.order_number }} className="flex items-center justify-between p-4 rounded-xl border border-border hover:bg-muted">
                <div>
                  <div className="font-semibold">{o.order_number}</div>
                  <div className="text-xs text-muted-foreground">{formatDate(o.created_at)}</div>
                </div>
                <div className="text-right">
                  <div className="font-bold">{formatIDR(o.grand_total)}</div>
                  <div className="text-xs text-muted-foreground capitalize">{o.payment_status.replace("_", " ")}</div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-5 rounded-2xl border border-border bg-background">
      <div className="eyebrow text-muted-foreground">{label}</div>
      <div className="mt-2 text-3xl font-bold tracking-tight">{value}</div>
    </div>
  );
}
