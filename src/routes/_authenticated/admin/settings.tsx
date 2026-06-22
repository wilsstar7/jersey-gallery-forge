import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { getAdminSettings, updateStoreSettings } from "@/lib/admin.functions";
import { AdminShell } from "@/components/admin/AdminShell";

export const Route = createFileRoute("/_authenticated/admin/settings")({
  component: SettingsPage,
  head: () => ({ meta: [{ title: "Admin · Pengaturan — The Locker Room" }] }),
});

function SettingsPage() {
  const qc = useQueryClient();
  const getFn = useServerFn(getAdminSettings);
  const saveFn = useServerFn(updateStoreSettings);
  const { data } = useQuery({ queryKey: ["admin", "settings"], queryFn: () => getFn() });
  const [form, setForm] = useState<any>({
    store_name: "The Locker Room", address: "", phone: "", email: "",
    payment_deadline_hours: 24, payment_instructions: "", operating_hours: "", banner_message: "",
    bank_accounts: [],
  });
  useEffect(() => { if (data) setForm({ ...form, ...data, bank_accounts: data.bank_accounts ?? [] }); /* eslint-disable-next-line */ }, [data]);
  const save = useMutation({ mutationFn: (p: any) => saveFn({ data: p }), onSuccess: () => { toast.success("Pengaturan disimpan"); qc.invalidateQueries({ queryKey: ["admin", "settings"] }); } });

  return (
    <AdminShell title="Pengaturan Toko">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white border border-neutral-200 rounded-lg p-5 space-y-3">
          <div className="text-xs uppercase tracking-[0.18em] text-neutral-500 mb-2">Informasi Toko</div>
          {[
            ["store_name", "Nama Toko"], ["email", "Email"], ["phone", "Telepon"], ["address", "Alamat"],
            ["operating_hours", "Jam Operasional"], ["banner_message", "Banner Pesan"],
          ].map(([k, l]) => (
            <label key={k} className="block"><span className="text-xs text-neutral-600 block mb-1">{l}</span><input value={form[k] ?? ""} onChange={(e) => setForm({ ...form, [k]: e.target.value })} className="input w-full" /></label>
          ))}
          <label className="block"><span className="text-xs text-neutral-600 block mb-1">Deadline Pembayaran (jam)</span><input type="number" value={form.payment_deadline_hours} onChange={(e) => setForm({ ...form, payment_deadline_hours: Number(e.target.value) })} className="input w-full" /></label>
          <label className="block"><span className="text-xs text-neutral-600 block mb-1">Instruksi Pembayaran</span><textarea rows={4} value={form.payment_instructions ?? ""} onChange={(e) => setForm({ ...form, payment_instructions: e.target.value })} className="input w-full" /></label>
        </div>

        <div className="bg-white border border-neutral-200 rounded-lg p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="text-xs uppercase tracking-[0.18em] text-neutral-500">Rekening Bank</div>
            <button onClick={() => setForm({ ...form, bank_accounts: [...form.bank_accounts, { bank: "", name: "", number: "" }] })} className="btn-secondary text-xs">+ Bank</button>
          </div>
          <div className="space-y-3">
            {form.bank_accounts.map((b: any, i: number) => (
              <div key={i} className="border border-neutral-200 rounded p-3">
                <div className="grid grid-cols-3 gap-2">
                  <input value={b.bank} onChange={(e) => setForm({ ...form, bank_accounts: form.bank_accounts.map((x: any, j: number) => i === j ? { ...x, bank: e.target.value } : x) })} placeholder="Bank" className="input" />
                  <input value={b.name} onChange={(e) => setForm({ ...form, bank_accounts: form.bank_accounts.map((x: any, j: number) => i === j ? { ...x, name: e.target.value } : x) })} placeholder="Atas Nama" className="input" />
                  <input value={b.number} onChange={(e) => setForm({ ...form, bank_accounts: form.bank_accounts.map((x: any, j: number) => i === j ? { ...x, number: e.target.value } : x) })} placeholder="No. Rekening" className="input" />
                </div>
                <button onClick={() => setForm({ ...form, bank_accounts: form.bank_accounts.filter((_: any, j: number) => j !== i) })} className="text-red-600 text-xs mt-2 flex items-center gap-1"><Trash2 className="h-3 w-3" /> Hapus</button>
              </div>
            ))}
            {!form.bank_accounts.length && <div className="text-sm text-neutral-500">Belum ada rekening.</div>}
          </div>
        </div>
      </div>

      <div className="flex justify-end mt-6">
        <button onClick={() => save.mutate(form)} disabled={save.isPending} className="btn-primary">{save.isPending ? "Menyimpan…" : "Simpan Pengaturan"}</button>
      </div>
    </AdminShell>
  );
}
