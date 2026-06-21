import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { listMyOrders } from "@/lib/orders.functions";
import { formatIDR, formatDate } from "@/lib/format";
import { EmptyState } from "@/components/EmptyState";

export const Route = createFileRoute("/_authenticated/account/orders/")({
  component: OrdersIndex,
});

function OrdersIndex() {
  const q = useQuery({ queryKey: ["orders"], queryFn: () => listMyOrders() });

  return (
    <div>
      <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Riwayat Pesanan</h1>
      {q.data && q.data.length === 0 && (
        <div className="mt-8"><EmptyState title="Belum ada pesanan" description="Pesanan Anda akan muncul di sini." action={<Link to="/shop" className="btn-primary">Mulai belanja</Link>} /></div>
      )}
      {q.data && q.data.length > 0 && (
        <div className="mt-8 space-y-3">
          {q.data.map((o) => (
            <Link key={o.id} to="/account/orders/$orderNumber" params={{ orderNumber: o.order_number }} className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-2xl border border-border bg-background hover:bg-muted">
              <div>
                <div className="font-semibold">{o.order_number}</div>
                <div className="text-xs text-muted-foreground">{formatDate(o.created_at)}</div>
              </div>
              <div className="flex items-center gap-6">
                <span className="text-xs uppercase tracking-widest text-muted-foreground">{o.payment_status.replace("_", " ")}</span>
                <span className="font-bold">{formatIDR(o.grand_total)}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
