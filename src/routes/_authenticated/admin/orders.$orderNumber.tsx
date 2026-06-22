import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { getAdminOrder, verifyPaymentProof, updateFulfillment, cancelOrder } from "@/lib/admin.functions";
import { AdminShell } from "@/components/admin/AdminShell";
import { PaymentBadge, FulfillmentBadge } from "@/components/admin/StatusBadge";
import { formatIDR, formatDate } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/admin/orders/$orderNumber")({
  component: OrderDetail,
});

function OrderDetail() {
  const { orderNumber } = Route.useParams();
  const qc = useQueryClient();
  const getFn = useServerFn(getAdminOrder);
  const verifyFn = useServerFn(verifyPaymentProof);
  const fulFn = useServerFn(updateFulfillment);
  const cancelFn = useServerFn(cancelOrder);

  const { data, isLoading } = useQuery({ queryKey: ["admin", "order", orderNumber], queryFn: () => getFn({ data: { orderNumber } }) });
  const verify = useMutation({ mutationFn: (vars: { proof_id: string; order_id: string; approve: boolean }) => verifyFn({ data: vars }), onSuccess: () => { toast.success("Status pembayaran diperbarui"); qc.invalidateQueries({ queryKey: ["admin", "order", orderNumber] }); } });
  const updateFul = useMutation({ mutationFn: (vars: any) => fulFn({ data: vars }), onSuccess: () => { toast.success("Fulfillment diperbarui"); qc.invalidateQueries({ queryKey: ["admin", "order", orderNumber] }); } });
  const cancelMut = useMutation({ mutationFn: (vars: any) => cancelFn({ data: vars }), onSuccess: () => { toast.success("Pesanan dibatalkan"); qc.invalidateQueries({ queryKey: ["admin", "order", orderNumber] }); } });

  const [tracking, setTracking] = useState("");
  const [trackUrl, setTrackUrl] = useState("");

  if (isLoading) return <AdminShell title={orderNumber}><div className="text-neutral-500">Memuat…</div></AdminShell>;
  if (!data) return <AdminShell title={orderNumber}><div>Pesanan tidak ditemukan.</div></AdminShell>;
  const { order, items, proofs, history, signed } = data as any;

  return (
    <AdminShell title={`Pesanan ${order.order_number}`} actions={<Link to="/admin/orders" className="btn-secondary">← Daftar</Link>}>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white border border-neutral-200 rounded-lg p-5">
            <div className="flex justify-between items-start mb-4">
              <div>
                <div className="text-xs uppercase tracking-[0.18em] text-neutral-500">Ringkasan</div>
                <div className="font-display text-xl mt-1">{formatIDR(order.grand_total)}</div>
                <div className="text-xs text-neutral-500">{formatDate(order.created_at)}</div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <PaymentBadge status={order.payment_status} />
                <FulfillmentBadge status={order.fulfillment_status} />
              </div>
            </div>
            <table className="w-full text-sm">
              <tbody>
                {items.map((it: any) => (
                  <tr key={it.id} className="border-t border-neutral-100">
                    <td className="py-2">
                      <div>{it.product_name}</div>
                      <div className="text-xs text-neutral-500">Size {it.size} · {it.quantity}×</div>
                    </td>
                    <td className="py-2 text-right">{formatIDR(Number(it.unit_price) * it.quantity)}</td>
                  </tr>
                ))}
                <tr className="border-t border-neutral-200"><td className="py-2 text-neutral-500">Subtotal</td><td className="py-2 text-right">{formatIDR(order.subtotal)}</td></tr>
                <tr><td className="py-1 text-neutral-500">Ongkir ({order.courier} · {order.courier_service})</td><td className="py-1 text-right">{formatIDR(order.shipping_cost)}</td></tr>
                {Number(order.discount) > 0 && <tr><td className="py-1 text-neutral-500">Diskon</td><td className="py-1 text-right">- {formatIDR(order.discount)}</td></tr>}
                <tr className="font-medium"><td className="py-2">Total</td><td className="py-2 text-right">{formatIDR(order.grand_total)}</td></tr>
              </tbody>
            </table>
          </div>

          <div className="bg-white border border-neutral-200 rounded-lg p-5">
            <div className="text-xs uppercase tracking-[0.18em] text-neutral-500 mb-3">Bukti Pembayaran</div>
            {proofs.length === 0 ? (
              <div className="text-sm text-neutral-500">Belum ada bukti yang diunggah.</div>
            ) : proofs.map((p: any) => (
              <div key={p.id} className="border border-neutral-200 rounded p-3 mb-3">
                <div className="flex gap-4">
                  {signed?.[p.id] && <a href={signed[p.id]} target="_blank" rel="noreferrer"><img src={signed[p.id]} alt="Bukti" className="w-28 h-28 object-cover rounded border" /></a>}
                  <div className="flex-1 text-sm">
                    <div><span className="text-neutral-500">Pengirim:</span> {p.sender_name} ({p.sender_bank})</div>
                    <div><span className="text-neutral-500">Jumlah:</span> {formatIDR(p.amount)}</div>
                    {p.note && <div className="text-xs text-neutral-500 mt-1">"{p.note}"</div>}
                    <div className="text-xs text-neutral-400 mt-1">{formatDate(p.uploaded_at)} · Status: <span className="font-medium">{p.status}</span></div>
                    {p.status === "pending" && (
                      <div className="flex gap-2 mt-3">
                        <button onClick={() => verify.mutate({ proof_id: p.id, order_id: order.id, approve: true })} className="btn-primary text-xs">Verifikasi & Lunasi</button>
                        <button onClick={() => verify.mutate({ proof_id: p.id, order_id: order.id, approve: false })} className="btn-secondary text-xs">Tolak</button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {order.payment_status === "paid" && order.fulfillment_status !== "cancelled" && order.fulfillment_status !== "delivered" && (
            <div className="bg-white border border-neutral-200 rounded-lg p-5">
              <div className="text-xs uppercase tracking-[0.18em] text-neutral-500 mb-3">Update Fulfillment</div>
              {order.fulfillment_status === "processing" && (
                <div className="space-y-2">
                  <input value={tracking} onChange={(e) => setTracking(e.target.value)} placeholder="Nomor Resi" className="input w-full" />
                  <input value={trackUrl} onChange={(e) => setTrackUrl(e.target.value)} placeholder="URL Tracking (opsional)" className="input w-full" />
                  <button onClick={() => updateFul.mutate({ order_id: order.id, status: "shipped", tracking_number: tracking, courier_tracking_url: trackUrl })} className="btn-primary">Tandai Dikirim</button>
                </div>
              )}
              {order.fulfillment_status === "shipped" && (
                <button onClick={() => updateFul.mutate({ order_id: order.id, status: "delivered" })} className="btn-primary">Tandai Diterima</button>
              )}
              {order.fulfillment_status === "pending" && (
                <button onClick={() => updateFul.mutate({ order_id: order.id, status: "processing" })} className="btn-primary">Mulai Diproses</button>
              )}
            </div>
          )}

          <div className="bg-white border border-neutral-200 rounded-lg p-5">
            <div className="text-xs uppercase tracking-[0.18em] text-neutral-500 mb-3">Timeline</div>
            <ol className="space-y-2 text-sm">
              {history.map((h: any) => (
                <li key={h.id} className="flex gap-3">
                  <span className="text-xs text-neutral-400 w-32 shrink-0">{formatDate(h.created_at)}</span>
                  <span><span className="font-medium">{h.status}</span> — <span className="text-neutral-600">{h.note}</span></span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="bg-white border border-neutral-200 rounded-lg p-5">
            <div className="text-xs uppercase tracking-[0.18em] text-neutral-500 mb-2">Penerima</div>
            <div className="text-sm">
              <div className="font-medium">{order.recipient_name}</div>
              <div className="text-neutral-600">{order.phone}</div>
              <div className="text-neutral-600">{order.email}</div>
              <div className="mt-2 text-neutral-700">{order.address_line}, {order.district}, {order.city}, {order.province} {order.postal_code}</div>
              {order.note && <div className="mt-2 text-xs text-neutral-500 italic">Catatan: {order.note}</div>}
            </div>
          </div>
          {order.tracking_number && (
            <div className="bg-white border border-neutral-200 rounded-lg p-5">
              <div className="text-xs uppercase tracking-[0.18em] text-neutral-500 mb-2">Resi</div>
              <div className="font-mono text-sm">{order.tracking_number}</div>
              {order.courier_tracking_url && <a href={order.courier_tracking_url} target="_blank" rel="noreferrer" className="text-xs underline">Lacak →</a>}
            </div>
          )}
          {order.payment_status !== "cancelled" && order.fulfillment_status !== "shipped" && order.fulfillment_status !== "delivered" && (
            <button onClick={() => { if (confirm("Batalkan pesanan & kembalikan stok?")) cancelMut.mutate({ order_id: order.id }); }} className="btn-secondary w-full text-red-600">Batalkan Pesanan</button>
          )}
        </aside>
      </div>
    </AdminShell>
  );
}
