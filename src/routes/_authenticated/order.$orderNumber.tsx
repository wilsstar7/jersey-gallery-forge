import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Copy, Upload, CheckCircle2, Clock } from "lucide-react";
import { getMyOrder, uploadPaymentProof, getStoreSettings } from "@/lib/orders.functions";
import { supabase } from "@/integrations/supabase/client";
import { SiteShell } from "@/components/SiteShell";
import { formatIDR, formatDate } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/order/$orderNumber")({
  head: ({ params }) => ({ meta: [{ title: `${params.orderNumber} · The Locker Room` }] }),
  component: OrderPage,
});

const ProofSchema = z.object({
  sender_name: z.string().min(2),
  sender_bank: z.string().min(2),
  amount: z.coerce.number().positive(),
  note: z.string().max(300).optional(),
});

function OrderPage() {
  const { orderNumber } = Route.useParams();
  const qc = useQueryClient();
  const orderQ = useQuery({ queryKey: ["order", orderNumber], queryFn: () => getMyOrder({ data: { orderNumber } }) });
  const settingsQ = useQuery({ queryKey: ["store_settings"], queryFn: () => getStoreSettings() });

  const [countdown, setCountdown] = useState<string>("");
  useEffect(() => {
    if (!orderQ.data?.order) return;
    const deadline = new Date(orderQ.data.order.created_at).getTime() + (settingsQ.data?.payment_deadline_hours ?? 24) * 3600 * 1000;
    const tick = () => {
      const ms = deadline - Date.now();
      if (ms <= 0) return setCountdown("Kadaluarsa");
      const h = Math.floor(ms / 3600000);
      const m = Math.floor((ms % 3600000) / 60000);
      const s = Math.floor((ms % 60000) / 1000);
      setCountdown(`${h}j ${m}m ${s}d`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [orderQ.data, settingsQ.data]);

  if (orderQ.isLoading) return <SiteShell><div className="container-swiss py-20">Memuat…</div></SiteShell>;
  if (!orderQ.data) throw notFound();
  const { order, items, proofs, history } = orderQ.data;

  const banks: any[] = (settingsQ.data?.bank_accounts as any) ?? [];
  const showUpload = order.payment_status === "pending" || order.payment_status === "rejected";

  const [file, setFile] = useState<File | null>(null);
  const form = useForm({ resolver: zodResolver(ProofSchema), defaultValues: { sender_bank: "BCA", amount: Number(order.grand_total) } });

  const proofMut = useMutation({
    mutationFn: async (v: z.infer<typeof ProofSchema>) => {
      if (!file) throw new Error("Pilih file bukti transfer");
      if (file.size > 5 * 1024 * 1024) throw new Error("Maksimal 5MB");
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Sesi habis");
      const ext = file.name.split(".").pop() || "jpg";
      const path = `${user.id}/${order.id}-${Date.now()}.${ext}`;
      const up = await supabase.storage.from("payment-proofs").upload(path, file, { cacheControl: "3600", upsert: false });
      if (up.error) throw up.error;
      return uploadPaymentProof({ data: { order_id: order.id, sender_name: v.sender_name, sender_bank: v.sender_bank, amount: v.amount, note: v.note ?? "", image_path: path } });
    },
    onSuccess: () => { toast.success("Bukti pembayaran terkirim"); qc.invalidateQueries({ queryKey: ["order", orderNumber] }); setFile(null); form.reset(); },
    onError: (e: any) => toast.error(e?.message ?? "Gagal mengunggah"),
  });

  return (
    <SiteShell>
      <section className="container-swiss py-12 md:py-16">
        <div className="grid grid-cols-12 gap-10">
          <div className="col-span-12 lg:col-span-8 space-y-6">
            <div className="bg-background border border-border rounded-2xl p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="eyebrow text-muted-foreground">Nomor Pesanan</div>
                  <div className="text-2xl font-bold mt-1">{order.order_number}</div>
                  <div className="text-sm text-muted-foreground mt-1">Dibuat {formatDate(order.created_at)}</div>
                </div>
                <div className="text-right">
                  <div className="eyebrow text-muted-foreground">Status</div>
                  <div className="mt-1 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-muted text-sm font-semibold">{labelOf(order.payment_status)}</div>
                </div>
              </div>
              {order.payment_status === "pending" && (
                <div className="mt-6 p-5 rounded-xl bg-[var(--gold)]/15 border border-[var(--gold)]/30 flex items-center gap-3">
                  <Clock className="h-5 w-5 text-[var(--ink)]" />
                  <div>
                    <div className="font-semibold">Selesaikan pembayaran dalam {countdown}</div>
                    <div className="text-sm text-muted-foreground">Transfer total {formatIDR(order.grand_total)} ke salah satu rekening di bawah, lalu unggah bukti.</div>
                  </div>
                </div>
              )}
              {order.payment_status === "awaiting_verification" && (
                <div className="mt-6 p-5 rounded-xl bg-muted text-sm">Bukti pembayaran Anda sedang diverifikasi tim kami (1×24 jam).</div>
              )}
            </div>

            {showUpload && (
              <div className="bg-background border border-border rounded-2xl p-8">
                <h2 className="text-xl font-bold">Instruksi Pembayaran</h2>
                <div className="mt-4 grid gap-3">
                  {banks.map((b, i) => (
                    <div key={i} className="flex items-center justify-between p-4 rounded-xl border border-border">
                      <div>
                        <div className="font-semibold">{b.bank}</div>
                        <div className="text-sm text-muted-foreground">a.n {b.account_name}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-bold">{b.account_number}</span>
                        <button onClick={() => { navigator.clipboard.writeText(b.account_number); toast.success("Disalin"); }} className="p-2 hover:bg-muted rounded-full"><Copy className="h-4 w-4" /></button>
                      </div>
                    </div>
                  ))}
                </div>

                <h3 className="mt-8 font-bold">Unggah Bukti Transfer</h3>
                <form className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4" onSubmit={form.handleSubmit((v) => proofMut.mutate(v))}>
                  <label className="block"><span className="text-[12px] uppercase tracking-widest text-muted-foreground">Nama Pengirim</span><input className="input mt-1.5" {...form.register("sender_name")} /></label>
                  <label className="block"><span className="text-[12px] uppercase tracking-widest text-muted-foreground">Bank Pengirim</span>
                    <select className="input mt-1.5" {...form.register("sender_bank")}><option>BCA</option><option>Mandiri</option><option>BNI</option><option>BRI</option><option>Lainnya</option></select>
                  </label>
                  <label className="block"><span className="text-[12px] uppercase tracking-widest text-muted-foreground">Nominal</span><input type="number" className="input mt-1.5" {...form.register("amount")} /></label>
                  <label className="block"><span className="text-[12px] uppercase tracking-widest text-muted-foreground">Catatan (opsional)</span><input className="input mt-1.5" {...form.register("note")} /></label>
                  <label className="md:col-span-2 block">
                    <span className="text-[12px] uppercase tracking-widest text-muted-foreground">File Bukti (JPG/PNG, max 5MB)</span>
                    <div className="mt-1.5 flex items-center gap-4 p-4 border border-dashed border-border rounded-2xl">
                      <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="text-sm" />
                      {file && <span className="text-sm text-muted-foreground truncate">{file.name}</span>}
                    </div>
                  </label>
                  <button type="submit" disabled={proofMut.isPending} className="btn-primary md:col-span-2"><Upload className="h-4 w-4" /> {proofMut.isPending ? "Mengunggah…" : "Kirim Bukti"}</button>
                </form>
              </div>
            )}

            <div className="bg-background border border-border rounded-2xl p-8">
              <h2 className="text-xl font-bold">Item Pesanan</h2>
              <div className="mt-4 divide-y divide-border">
                {items.map((it: any) => (
                  <div key={it.id} className="py-4 flex items-center gap-4">
                    {it.product_image && <img src={it.product_image} alt="" className="w-16 h-20 object-cover rounded-lg" />}
                    <div className="flex-1">
                      <div className="font-semibold">{it.product_name}</div>
                      <div className="text-sm text-muted-foreground">Ukuran {it.size} × {it.quantity}</div>
                    </div>
                    <div className="font-bold">{formatIDR(Number(it.unit_price) * it.quantity)}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-background border border-border rounded-2xl p-8">
              <h2 className="text-xl font-bold">Riwayat Status</h2>
              <ol className="mt-4 space-y-4">
                {history.map((h: any, i: number) => (
                  <li key={i} className="flex gap-4">
                    <div className="mt-0.5 grid h-7 w-7 place-items-center rounded-full bg-[var(--field)] text-white"><CheckCircle2 className="h-3.5 w-3.5" /></div>
                    <div>
                      <div className="font-semibold">{labelOf(h.status)}</div>
                      {h.note && <div className="text-xs text-muted-foreground">{h.note}</div>}
                      <div className="text-xs text-muted-foreground">{formatDate(h.created_at)}</div>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <aside className="col-span-12 lg:col-span-4 space-y-6">
            <div className="bg-background border border-border rounded-2xl p-6">
              <div className="eyebrow text-muted-foreground">Ringkasan</div>
              <div className="mt-3 space-y-2 text-sm">
                <Row label="Subtotal" value={formatIDR(order.subtotal)} />
                <Row label="Ongkir" value={`${order.courier} ${order.courier_service} · ${formatIDR(order.shipping_cost)}`} />
                <Row label="Diskon" value={formatIDR(order.discount)} />
              </div>
              <div className="mt-4 pt-4 border-t border-border flex items-baseline justify-between">
                <span className="text-sm">Total</span><span className="text-xl font-bold">{formatIDR(order.grand_total)}</span>
              </div>
            </div>
            <div className="bg-background border border-border rounded-2xl p-6">
              <div className="eyebrow text-muted-foreground">Alamat Pengiriman</div>
              <div className="mt-3 text-sm leading-relaxed">
                <div className="font-semibold">{order.recipient_name}</div>
                <div className="text-muted-foreground">{order.phone}</div>
                <div className="mt-2 text-muted-foreground">{order.address_line}, {order.district}, {order.city}, {order.province} {order.postal_code}</div>
              </div>
            </div>
            <Link to="/track" className="btn-secondary w-full">Lacak Pesanan</Link>
          </aside>
        </div>
      </section>
    </SiteShell>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return <div className="flex items-center justify-between"><span className="text-muted-foreground">{label}</span><span className="font-medium">{value}</span></div>;
}

function labelOf(s: string) {
  const map: Record<string, string> = {
    pending: "Menunggu Pembayaran", awaiting_verification: "Menunggu Verifikasi", paid: "Pembayaran Diterima", rejected: "Pembayaran Ditolak",
    refunded: "Direfund", cancelled: "Dibatalkan", processing: "Diproses", packed: "Dikemas", shipped: "Dikirim", in_transit: "Dalam Perjalanan", delivered: "Diterima",
  };
  return map[s] ?? s;
}
