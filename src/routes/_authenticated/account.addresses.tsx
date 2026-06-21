import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Plus, Trash2, Edit, Star } from "lucide-react";
import { listAddresses, upsertAddress, deleteAddress } from "@/lib/addresses.functions";
import { EmptyState } from "@/components/EmptyState";

export const Route = createFileRoute("/_authenticated/account/addresses")({
  component: AddressesPage,
});

const Schema = z.object({
  id: z.string().uuid().optional(),
  label: z.string().min(1).max(60),
  recipient_name: z.string().min(2),
  phone: z.string().min(6),
  province: z.string().min(2),
  city: z.string().min(2),
  district: z.string().min(2),
  postal_code: z.string().min(3),
  address_line: z.string().min(5),
  is_default: z.boolean().default(false),
});
type FormT = z.infer<typeof Schema>;

function AddressesPage() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["addresses"], queryFn: () => listAddresses() });
  const [editing, setEditing] = useState<FormT | null>(null);

  const saveMut = useMutation({
    mutationFn: (v: FormT) => upsertAddress({ data: v }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["addresses"] }); toast.success("Alamat disimpan"); setEditing(null); },
  });
  const delMut = useMutation({
    mutationFn: (id: string) => deleteAddress({ data: { id } }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["addresses"] }); toast.success("Alamat dihapus"); },
  });

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Alamat</h1>
        <button onClick={() => setEditing({ label: "Rumah", recipient_name: "", phone: "", province: "", city: "", district: "", postal_code: "", address_line: "", is_default: false })} className="btn-primary"><Plus className="h-4 w-4" /> Tambah</button>
      </div>

      {editing && <AddressForm initial={editing} onCancel={() => setEditing(null)} onSubmit={(v) => saveMut.mutate(v)} submitting={saveMut.isPending} />}

      {q.data && q.data.length === 0 && !editing && (
        <div className="mt-8"><EmptyState title="Belum ada alamat" description="Tambahkan alamat untuk mempercepat checkout." /></div>
      )}

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
        {(q.data ?? []).map((a: any) => (
          <div key={a.id} className="p-5 rounded-2xl border border-border bg-background">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 font-semibold">{a.label} {a.is_default && <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-widest bg-[var(--gold)] text-ink px-2 py-0.5 rounded-full"><Star className="h-3 w-3" /> Utama</span>}</div>
                <div className="text-sm mt-1">{a.recipient_name} · {a.phone}</div>
                <div className="text-sm text-muted-foreground mt-1">{a.address_line}, {a.district}, {a.city}, {a.province} {a.postal_code}</div>
              </div>
              <div className="flex gap-1">
                <button onClick={() => setEditing(a)} aria-label="Edit" className="p-2 hover:bg-muted rounded-full"><Edit className="h-4 w-4" /></button>
                <button onClick={() => delMut.mutate(a.id)} aria-label="Hapus" className="p-2 hover:bg-destructive/10 rounded-full text-destructive"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AddressForm({ initial, onCancel, onSubmit, submitting }: { initial: FormT; onCancel: () => void; onSubmit: (v: FormT) => void; submitting?: boolean }) {
  const { register, handleSubmit, formState: { errors } } = useForm<FormT>({ resolver: zodResolver(Schema), defaultValues: initial });
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="mt-6 p-6 rounded-2xl border border-border bg-background grid grid-cols-2 gap-4">
      <F label="Label" error={errors.label?.message}><input className="input" {...register("label")} /></F>
      <F label="Nama Penerima" error={errors.recipient_name?.message}><input className="input" {...register("recipient_name")} /></F>
      <F label="Nomor HP" error={errors.phone?.message}><input className="input" {...register("phone")} /></F>
      <F label="Provinsi" error={errors.province?.message}><input className="input" {...register("province")} /></F>
      <F label="Kota" error={errors.city?.message}><input className="input" {...register("city")} /></F>
      <F label="Kecamatan" error={errors.district?.message}><input className="input" {...register("district")} /></F>
      <F label="Kode Pos" error={errors.postal_code?.message}><input className="input" {...register("postal_code")} /></F>
      <F label="Alamat Lengkap" className="col-span-2" error={errors.address_line?.message}><textarea className="input !rounded-2xl" rows={3} {...register("address_line")} /></F>
      <label className="col-span-2 inline-flex items-center gap-2 text-sm"><input type="checkbox" {...register("is_default")} /> Jadikan alamat utama</label>
      <div className="col-span-2 flex justify-end gap-3">
        <button type="button" onClick={onCancel} className="btn-secondary">Batal</button>
        <button disabled={submitting} className="btn-primary">{submitting ? "Menyimpan…" : "Simpan"}</button>
      </div>
    </form>
  );
}

function F({ label, children, error, className = "" }: { label: string; children: React.ReactNode; error?: string; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="text-[12px] uppercase tracking-widest text-muted-foreground">{label}</span>
      <div className="mt-1.5">{children}</div>
      {error && <span className="text-[12px] text-destructive">{error}</span>}
    </label>
  );
}
