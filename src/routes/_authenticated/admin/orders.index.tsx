import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { listAdminOrders } from "@/lib/admin.functions";
import { AdminShell } from "@/components/admin/AdminShell";
import { PaymentBadge, FulfillmentBadge } from "@/components/admin/StatusBadge";
import { formatIDR, formatDate } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/admin/orders/")({
  component: OrdersPage,
  head: () => ({ meta: [{ title: "Admin · Pesanan — The Locker Room" }] }),
});

function OrdersPage() {
  const fn = useServerFn(listAdminOrders);
  const [search, setSearch] = useState("");
  const [pay, setPay] = useState("");
  const [ful, setFul] = useState("");
  const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "orders", { search, pay, ful, page }],
    queryFn: () => fn({ data: { search: search || undefined, payment_status: pay || undefined, fulfillment_status: ful || undefined, page, perPage: 20 } }),
  });
  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.perPage)) : 1;
  return (
    <AdminShell title="Pesanan">
      <div className="bg-white border border-neutral-200 rounded-lg p-4 mb-4 flex flex-wrap gap-3">
        <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Cari nomor, email, nama…" className="input flex-1 min-w-[200px]" />
        <select value={pay} onChange={(e) => { setPay(e.target.value); setPage(1); }} className="input w-48">
          <option value="">Semua Pembayaran</option>
          <option value="pending">Menunggu Pembayaran</option>
          <option value="awaiting_verification">Verifikasi Bukti</option>
          <option value="paid">Lunas</option>
          <option value="cancelled">Dibatalkan</option>
        </select>
        <select value={ful} onChange={(e) => { setFul(e.target.value); setPage(1); }} className="input w-44">
          <option value="">Semua Fulfillment</option>
          <option value="pending">Menunggu</option>
          <option value="processing">Diproses</option>
          <option value="shipped">Dikirim</option>
          <option value="delivered">Selesai</option>
          <option value="cancelled">Dibatalkan</option>
        </select>
      </div>

      <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-neutral-50 text-xs uppercase tracking-wider text-neutral-500">
              <tr>
                <th className="text-left px-4 py-3">Nomor</th>
                <th className="text-left px-4 py-3">Tanggal</th>
                <th className="text-left px-4 py-3">Customer</th>
                <th className="text-right px-4 py-3">Total</th>
                <th className="text-left px-4 py-3">Pembayaran</th>
                <th className="text-left px-4 py-3">Fulfillment</th>
                <th className="text-left px-4 py-3">Kurir</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-neutral-500">Memuat…</td></tr>
              ) : !data?.items.length ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-neutral-500">Belum ada pesanan.</td></tr>
              ) : data.items.map((o: any) => (
                <tr key={o.id} className="border-t border-neutral-100 hover:bg-neutral-50">
                  <td className="px-4 py-3">
                    <Link to="/admin/orders/$orderNumber" params={{ orderNumber: o.order_number }} className="font-mono text-xs hover:underline">{o.order_number}</Link>
                  </td>
                  <td className="px-4 py-3 text-neutral-600">{formatDate(o.created_at)}</td>
                  <td className="px-4 py-3">
                    <div>{o.recipient_name}</div>
                    <div className="text-xs text-neutral-500">{o.email}</div>
                  </td>
                  <td className="px-4 py-3 text-right font-medium">{formatIDR(o.grand_total)}</td>
                  <td className="px-4 py-3"><PaymentBadge status={o.payment_status} /></td>
                  <td className="px-4 py-3"><FulfillmentBadge status={o.fulfillment_status} /></td>
                  <td className="px-4 py-3 text-xs text-neutral-600">{o.courier} · {o.courier_service}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between px-4 py-3 border-t border-neutral-100 text-sm">
          <div className="text-neutral-500">{data?.total ?? 0} pesanan</div>
          <div className="flex gap-2">
            <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="btn-secondary disabled:opacity-40">Sebelumnya</button>
            <span className="px-3 py-2">{page} / {totalPages}</span>
            <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="btn-secondary disabled:opacity-40">Berikutnya</button>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
