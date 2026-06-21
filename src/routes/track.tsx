import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Package, CheckCircle2, Clock, Truck } from "lucide-react";
import { trackOrder } from "@/lib/orders.functions";
import { SiteShell } from "@/components/SiteShell";
import { formatIDR, formatDate } from "@/lib/format";

export const Route = createFileRoute("/track")({
  head: () => ({ meta: [
    { title: "Lacak Pesanan · The Locker Room" },
    { name: "description", content: "Lacak status pesanan jersey Anda dengan nomor pesanan & email." },
  ]}),
  component: Track,
});

const Schema = z.object({ orderNumber: z.string().min(6, "Nomor pesanan tidak valid"), email: z.string().email("Email tidak valid") });

function Track() {
  const [result, setResult] = useState<any>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(Schema) });

  return (
    <SiteShell>
      <section className="container-swiss py-16 md:py-24">
        <div className="max-w-2xl mx-auto">
          <div className="text-center">
            <div className="eyebrow text-muted-foreground">Tracking</div>
            <h1 className="mt-3 text-4xl md:text-5xl font-bold tracking-tight">Lacak pesanan Anda.</h1>
            <p className="mt-3 text-muted-foreground">Masukkan nomor pesanan dan email yang digunakan saat checkout.</p>
          </div>

          <form className="mt-10 bg-background border border-border rounded-2xl p-6 md:p-8 grid gap-4" onSubmit={handleSubmit(async (v) => {
            const r = await trackOrder({ data: { orderNumber: v.orderNumber, email: v.email } });
            setResult(r);
          })}>
            <label className="block">
              <span className="text-[12px] uppercase tracking-widest text-muted-foreground">Nomor Pesanan</span>
              <input {...register("orderNumber")} placeholder="TLR-YYYYMMDD-XXXXXX" className="input mt-1.5" />
              {errors.orderNumber && <span className="text-[12px] text-destructive">{errors.orderNumber.message}</span>}
            </label>
            <label className="block">
              <span className="text-[12px] uppercase tracking-widest text-muted-foreground">Email</span>
              <input type="email" {...register("email")} className="input mt-1.5" />
              {errors.email && <span className="text-[12px] text-destructive">{errors.email.message}</span>}
            </label>
            <button disabled={isSubmitting} className="btn-primary">{isSubmitting ? "Mencari…" : "Lacak Pesanan"}</button>
          </form>

          {result && !result.found && (
            <div className="mt-8 text-center text-muted-foreground border border-dashed border-border rounded-2xl py-12">Pesanan tidak ditemukan. Periksa kembali nomor & email.</div>
          )}

          {result?.found && (
            <div className="mt-10 bg-background border border-border rounded-2xl p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="text-[11px] uppercase tracking-widest text-muted-foreground">Nomor Pesanan</div>
                  <div className="text-xl font-bold mt-1">{result.order.order_number}</div>
                  <div className="text-sm text-muted-foreground mt-1">Dibuat {formatDate(result.order.created_at)}</div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] uppercase tracking-widest text-muted-foreground">Total</div>
                  <div className="text-xl font-bold mt-1">{formatIDR(result.order.grand_total)}</div>
                </div>
              </div>
              <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
                <Info label="Pembayaran" value={STATUS_LABEL[result.order.payment_status] ?? result.order.payment_status} />
                <Info label="Fulfillment" value={STATUS_LABEL[result.order.fulfillment_status] ?? result.order.fulfillment_status} />
                <Info label="Kurir" value={`${result.order.courier} · ${result.order.courier_service}`} />
                <Info label="No. Resi" value={result.order.tracking_number ?? "Belum tersedia"} />
              </div>
              <Timeline history={result.history} />
            </div>
          )}
        </div>
      </section>
    </SiteShell>
  );
}

const STATUS_LABEL: Record<string, string> = {
  pending: "Menunggu Pembayaran",
  awaiting_verification: "Menunggu Verifikasi",
  paid: "Pembayaran Diterima",
  rejected: "Pembayaran Ditolak",
  refunded: "Direfund",
  cancelled: "Dibatalkan",
  processing: "Diproses",
  packed: "Dikemas",
  shipped: "Dikirim",
  in_transit: "Dalam Perjalanan",
  delivered: "Diterima",
};

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className="mt-1 font-semibold">{value}</div>
    </div>
  );
}

function Timeline({ history }: { history: any[] }) {
  if (!history.length) return null;
  return (
    <div className="mt-8 border-t border-border pt-6">
      <div className="eyebrow text-muted-foreground mb-4">Riwayat Status</div>
      <ol className="space-y-4">
        {history.map((h, i) => (
          <li key={i} className="flex gap-4">
            <div className="mt-1 grid h-7 w-7 place-items-center rounded-full bg-[var(--field)] text-white shrink-0">
              {i === history.length - 1 ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Clock className="h-3.5 w-3.5" />}
            </div>
            <div>
              <div className="text-sm font-semibold">{STATUS_LABEL[h.status] ?? h.status}</div>
              {h.note && <div className="text-xs text-muted-foreground mt-0.5">{h.note}</div>}
              <div className="text-xs text-muted-foreground mt-0.5">{formatDate(h.created_at)}</div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
