import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { listCart } from "@/lib/cart.functions";
import { listAddresses } from "@/lib/addresses.functions";
import { createOrder } from "@/lib/orders.functions";
import { SiteShell } from "@/components/SiteShell";
import { formatIDR } from "@/lib/format";
import { COURIER_RATES } from "@/lib/shipping";
import { Check } from "lucide-react";

export const Route = createFileRoute("/_authenticated/checkout")({
  head: () => ({ meta: [{ title: "Checkout · The Locker Room" }] }),
  component: Checkout,
});

const Schema = z.object({
  recipient_name: z.string().min(2, "Nama wajib diisi"),
  phone: z.string().min(6, "Nomor HP tidak valid"),
  email: z.string().email("Email tidak valid"),
  note: z.string().max(500).optional(),
  province: z.string().min(2, "Provinsi wajib"),
  city: z.string().min(2, "Kota wajib"),
  district: z.string().min(2, "Kecamatan wajib"),
  postal_code: z.string().min(3, "Kode pos wajib"),
  address_line: z.string().min(5, "Alamat lengkap wajib"),
  courier_id: z.string().min(2, "Pilih kurir"),
  payment_method: z.enum(["bank_transfer"]),
});
type FormT = z.infer<typeof Schema>;

const STEPS = ["Data Penerima", "Alamat", "Kurir", "Pembayaran"];

function Checkout() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const cartQ = useQuery({ queryKey: ["cart"], queryFn: () => listCart() });
  const addrQ = useQuery({ queryKey: ["addresses"], queryFn: () => listAddresses() });
  const items = (cartQ.data ?? []).filter((i: any) => !i.saved_for_later);

  const subtotal = useMemo(() => items.reduce((acc: number, it: any) => {
    const price = Number(it.variant?.price_override ?? it.variant?.product?.discount_price ?? it.variant?.product?.base_price ?? 0);
    return acc + price * it.quantity;
  }, 0), [items]);

  const form = useForm<FormT>({
    resolver: zodResolver(Schema),
    defaultValues: { payment_method: "bank_transfer", courier_id: "jne-reg" },
  });
  const courier = COURIER_RATES.find((r) => r.id === form.watch("courier_id")) ?? COURIER_RATES[0];
  const grand = subtotal + (courier?.cost ?? 0);

  const createMut = useMutation({
    mutationFn: async (v: FormT) => {
      const c = COURIER_RATES.find((r) => r.id === v.courier_id)!;
      return createOrder({ data: {
        recipient_name: v.recipient_name, phone: v.phone, email: v.email, note: v.note ?? "",
        province: v.province, city: v.city, district: v.district, postal_code: v.postal_code, address_line: v.address_line,
        courier: c.courier, courier_service: c.service, shipping_cost: c.cost,
        payment_method: v.payment_method,
        items: items.map((it: any) => ({ variant_id: it.variant_id, quantity: it.quantity })),
      }});
    },
    onSuccess: (r: any) => {
      toast.success("Pesanan berhasil dibuat");
      navigate({ to: "/order/$orderNumber", params: { orderNumber: r.order_number } });
    },
    onError: (e: any) => toast.error(e?.message ?? "Gagal membuat pesanan"),
  });

  const useAddress = (a: any) => {
    form.setValue("recipient_name", a.recipient_name);
    form.setValue("phone", a.phone);
    form.setValue("province", a.province);
    form.setValue("city", a.city);
    form.setValue("district", a.district);
    form.setValue("postal_code", a.postal_code);
    form.setValue("address_line", a.address_line);
  };

  if (!cartQ.isLoading && items.length === 0) {
    return (
      <SiteShell>
        <section className="container-swiss py-20 text-center">
          <h1 className="text-3xl font-bold">Keranjang Anda kosong</h1>
          <p className="mt-3 text-muted-foreground">Tambahkan jersey ke keranjang sebelum checkout.</p>
          <Link to="/shop" className="btn-primary mt-6 inline-flex">Mulai belanja</Link>
        </section>
      </SiteShell>
    );
  }

  return (
    <SiteShell>
      <section className="container-swiss py-12 md:py-16">
        <div className="eyebrow text-muted-foreground mb-3">Checkout</div>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Selesaikan pesanan Anda.</h1>

        <div className="mt-10 flex items-center gap-4 overflow-x-auto pb-2">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-3 shrink-0">
              <div className={`grid h-9 w-9 place-items-center rounded-full text-sm font-bold ${i <= step ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>{i < step ? <Check className="h-4 w-4" /> : i + 1}</div>
              <span className={`text-sm font-semibold ${i === step ? "" : "text-muted-foreground"}`}>{s}</span>
              {i < STEPS.length - 1 && <div className="w-12 h-px bg-border" />}
            </div>
          ))}
        </div>

        <form className="mt-10 grid grid-cols-12 gap-10" onSubmit={form.handleSubmit((v) => createMut.mutate(v))}>
          <div className="col-span-12 lg:col-span-8 bg-background border border-border rounded-2xl p-6 md:p-8">
            {step === 0 && (
              <Step title="Data Penerima" onNext={() => form.trigger(["recipient_name", "phone", "email"]).then((ok) => ok && setStep(1))}>
                <Field label="Nama Lengkap" error={form.formState.errors.recipient_name?.message}><input className="input" {...form.register("recipient_name")} /></Field>
                <Field label="Nomor HP" error={form.formState.errors.phone?.message}><input className="input" {...form.register("phone")} /></Field>
                <Field label="Email" error={form.formState.errors.email?.message}><input type="email" className="input" {...form.register("email")} /></Field>
                <Field label="Catatan (opsional)"><textarea className="input !rounded-2xl" rows={3} {...form.register("note")} /></Field>
              </Step>
            )}
            {step === 1 && (
              <Step title="Alamat Pengiriman" onBack={() => setStep(0)} onNext={() => form.trigger(["province", "city", "district", "postal_code", "address_line"]).then((ok) => ok && setStep(2))}>
                {addrQ.data && addrQ.data.length > 0 && (
                  <div className="mb-4 grid gap-2">
                    <div className="eyebrow text-muted-foreground">Pakai alamat tersimpan</div>
                    {addrQ.data.map((a: any) => (
                      <button type="button" key={a.id} onClick={() => useAddress(a)} className="text-left p-3 rounded-xl border border-border hover:bg-muted text-sm">
                        <div className="font-semibold">{a.label} · {a.recipient_name}</div>
                        <div className="text-muted-foreground">{a.address_line}, {a.district}, {a.city}, {a.province} {a.postal_code}</div>
                      </button>
                    ))}
                  </div>
                )}
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Provinsi" error={form.formState.errors.province?.message}><input className="input" {...form.register("province")} /></Field>
                  <Field label="Kota" error={form.formState.errors.city?.message}><input className="input" {...form.register("city")} /></Field>
                  <Field label="Kecamatan" error={form.formState.errors.district?.message}><input className="input" {...form.register("district")} /></Field>
                  <Field label="Kode Pos" error={form.formState.errors.postal_code?.message}><input className="input" {...form.register("postal_code")} /></Field>
                </div>
                <Field label="Alamat Lengkap" error={form.formState.errors.address_line?.message}><textarea className="input !rounded-2xl" rows={3} {...form.register("address_line")} /></Field>
              </Step>
            )}
            {step === 2 && (
              <Step title="Pilih Kurir" onBack={() => setStep(1)} onNext={() => setStep(3)}>
                <div className="grid gap-2">
                  {COURIER_RATES.map((r) => (
                    <label key={r.id} className="flex items-center gap-4 p-4 rounded-xl border border-border cursor-pointer hover:bg-muted">
                      <input type="radio" value={r.id} {...form.register("courier_id")} className="accent-[var(--field)]" />
                      <div className="flex-1">
                        <div className="font-semibold">{r.courier} <span className="text-muted-foreground font-normal">· {r.service}</span></div>
                        <div className="text-xs text-muted-foreground">Estimasi {r.eta}</div>
                      </div>
                      <div className="font-bold">{formatIDR(r.cost)}</div>
                    </label>
                  ))}
                </div>
              </Step>
            )}
            {step === 3 && (
              <Step title="Pembayaran" onBack={() => setStep(2)} submitting={createMut.isPending} isFinal>
                <label className="flex items-center gap-4 p-4 rounded-xl border border-foreground bg-muted cursor-pointer">
                  <input type="radio" value="bank_transfer" {...form.register("payment_method")} defaultChecked />
                  <div>
                    <div className="font-semibold">Transfer Bank Manual</div>
                    <div className="text-xs text-muted-foreground">BCA · Mandiri · BNI. Upload bukti setelah transfer.</div>
                  </div>
                </label>
                <div className="grid gap-2 mt-2 text-sm text-muted-foreground">
                  {["QRIS","Virtual Account","E-Wallet","Credit Card","PayLater"].map((m) => (
                    <label key={m} className="flex items-center gap-4 p-4 rounded-xl border border-dashed border-border opacity-60 cursor-not-allowed">
                      <input type="radio" disabled />
                      <div className="flex-1">{m}</div>
                      <span className="text-xs uppercase tracking-widest">Segera</span>
                    </label>
                  ))}
                </div>
              </Step>
            )}
          </div>

          <aside className="col-span-12 lg:col-span-4">
            <div className="sticky top-24 p-6 rounded-2xl border border-border bg-background">
              <div className="eyebrow text-muted-foreground">Ringkasan</div>
              <div className="mt-4 space-y-3 max-h-72 overflow-auto">
                {items.map((it: any) => (
                  <div key={it.id} className="flex justify-between text-sm">
                    <span className="truncate pr-3">{it.variant?.product?.name} · {it.variant?.size} × {it.quantity}</span>
                    <span className="font-medium">{formatIDR(Number(it.variant?.price_override ?? it.variant?.product?.discount_price ?? it.variant?.product?.base_price) * it.quantity)}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-border space-y-2 text-sm">
                <div className="flex justify-between"><span>Subtotal</span><span>{formatIDR(subtotal)}</span></div>
                <div className="flex justify-between"><span>Ongkir ({courier?.courier} {courier?.service})</span><span>{formatIDR(courier?.cost ?? 0)}</span></div>
              </div>
              <div className="mt-4 pt-4 border-t border-border flex items-baseline justify-between">
                <span className="text-sm">Total</span>
                <span className="text-xl font-bold">{formatIDR(grand)}</span>
              </div>
            </div>
          </aside>
        </form>
      </section>
    </SiteShell>
  );
}

function Step({ title, children, onBack, onNext, submitting, isFinal }: { title: string; children: React.ReactNode; onBack?: () => void; onNext?: () => void; submitting?: boolean; isFinal?: boolean }) {
  return (
    <div>
      <h2 className="text-xl font-bold mb-6">{title}</h2>
      <div className="space-y-4">{children}</div>
      <div className="mt-8 flex items-center justify-between gap-3">
        {onBack ? <button type="button" onClick={onBack} className="btn-secondary">Kembali</button> : <span />}
        {isFinal ? (
          <button type="submit" disabled={submitting} className="btn-primary">{submitting ? "Membuat pesanan…" : "Buat Pesanan"}</button>
        ) : (
          <button type="button" onClick={onNext} className="btn-primary">Lanjut</button>
        )}
      </div>
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-[12px] uppercase tracking-widest text-muted-foreground">{label}</span>
      <div className="mt-1.5">{children}</div>
      {error && <span className="mt-1 block text-[12px] text-destructive">{error}</span>}
    </label>
  );
}
