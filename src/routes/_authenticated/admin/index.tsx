import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getDashboardStats } from "@/lib/admin.functions";
import { AdminShell } from "@/components/admin/AdminShell";
import { StatCard } from "@/components/admin/StatCard";
import { PaymentBadge, FulfillmentBadge } from "@/components/admin/StatusBadge";
import { formatIDR, formatDate } from "@/lib/format";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: AdminDashboard,
  head: () => ({ meta: [{ title: "Admin · Dashboard — The Locker Room" }] }),
});

function AdminDashboard() {
  const fn = useServerFn(getDashboardStats);
  const { data, isLoading } = useQuery({ queryKey: ["admin", "stats"], queryFn: () => fn() });
  return (
    <AdminShell title="Dashboard">
      {isLoading || !data ? (
        <div className="text-neutral-500">Memuat statistik…</div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Pesanan Hari Ini" value={data.ordersToday} />
            <StatCard label="Menunggu Verifikasi" value={data.awaitVerify} sub="Bukti transfer baru" />
            <StatCard label="Perlu Dikirim" value={data.toShip} />
            <StatCard label="Pendapatan 30 Hari" value={formatIDR(data.revenue30)} sub={`AOV ${formatIDR(data.aov)}`} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-6">
            <div className="lg:col-span-2 bg-white border border-neutral-200 rounded-lg p-5">
              <div className="text-xs uppercase tracking-[0.18em] text-neutral-500 mb-4">Pendapatan 30 Hari</div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.series}>
                    <defs>
                      <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#111" stopOpacity={0.25} />
                        <stop offset="100%" stopColor="#111" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(d) => d.slice(5)} />
                    <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => (v / 1000) + "k"} />
                    <Tooltip formatter={(v: number) => formatIDR(v)} />
                    <Area type="monotone" dataKey="revenue" stroke="#111" fill="url(#rev)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="bg-white border border-neutral-200 rounded-lg p-5">
              <div className="text-xs uppercase tracking-[0.18em] text-neutral-500 mb-3">Stok Menipis</div>
              {data.lowStock.length === 0 ? (
                <div className="text-sm text-neutral-500">Semua aman.</div>
              ) : (
                <ul className="space-y-2 text-sm">
                  {data.lowStock.map((v: any) => (
                    <li key={v.id} className="flex justify-between items-center">
                      <Link to="/admin/products" className="truncate hover:underline">{v.product?.name} · {v.size}</Link>
                      <span className={`text-xs font-medium ${v.stock === 0 ? "text-red-600" : "text-amber-600"}`}>{v.stock}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-6">
            <div className="bg-white border border-neutral-200 rounded-lg p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="text-xs uppercase tracking-[0.18em] text-neutral-500">Pesanan Terbaru</div>
                <Link to="/admin/orders" className="text-xs underline">Semua</Link>
              </div>
              <div className="space-y-2">
                {data.recentOrders.map((o: any) => (
                  <Link key={o.order_number} to="/admin/orders/$orderNumber" params={{ orderNumber: o.order_number }} className="flex items-center justify-between text-sm border-b border-neutral-100 pb-2 last:border-0 hover:bg-neutral-50 -mx-2 px-2 py-1 rounded">
                    <div className="min-w-0">
                      <div className="font-mono text-xs text-neutral-500">{o.order_number}</div>
                      <div className="truncate">{o.recipient_name}</div>
                    </div>
                    <div className="text-right shrink-0 ml-3">
                      <div className="font-medium">{formatIDR(o.grand_total)}</div>
                      <div className="flex gap-1 mt-0.5 justify-end"><PaymentBadge status={o.payment_status} /></div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
            <div className="bg-white border border-neutral-200 rounded-lg p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="text-xs uppercase tracking-[0.18em] text-neutral-500">Review Menunggu Moderasi</div>
                <Link to="/admin/reviews" className="text-xs underline">Semua</Link>
              </div>
              {data.pendingReviews.length === 0 ? (
                <div className="text-sm text-neutral-500">Tidak ada review baru.</div>
              ) : (
                <ul className="space-y-3 text-sm">
                  {data.pendingReviews.map((r: any) => (
                    <li key={r.id} className="border-b border-neutral-100 pb-2 last:border-0">
                      <div className="flex justify-between">
                        <span className="truncate">{r.product?.name}</span>
                        <span className="text-amber-600 text-xs">★ {r.rating}</span>
                      </div>
                      <div className="text-neutral-500 text-xs truncate">{r.title || r.body}</div>
                      <div className="text-[11px] text-neutral-400">{formatDate(r.created_at)}</div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </>
      )}
    </AdminShell>
  );
}
