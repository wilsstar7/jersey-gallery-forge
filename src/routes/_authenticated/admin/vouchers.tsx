import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { listVouchers, upsertVoucher, deleteVoucher } from "@/lib/admin.functions";
import { AdminShell } from "@/components/admin/AdminShell";
import { formatIDR, formatDate } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/admin/vouchers")({
  component: VouchersPage,
  head: () => ({ meta: [{ title: "Admin · Voucher — The Locker Room" }] }),
});

function VouchersPage() {
  const qc = useQueryClient();
  const listFn = useServerFn(listVouchers);
  const upFn = useServerFn(upsertVoucher);
  const delFn = useServerFn(deleteVoucher);
  const { data } = useQuery({ queryKey: ["admin", "vouchers"], queryFn: () => listFn() });
  const [edit, setEdit] = useState<any | null>(null);
  const up = useMutation({ mutationFn: (p: any) => upFn({ data: p }), onSuccess: () => { toast.success("Tersimpan"); qc.invalidateQueries({ queryKey: ["admin", "vouchers"] }); setEdit(null); }, onError: (e: any) => toast.error(e?.message ?? "Gagal") });
  const del = useMutation({ mutationFn: (id: string) => delFn({ data: { id } }), onSuccess: () => { toast.success("Dihapus"); qc.invalidateQueries({ queryKey: ["admin", "vouchers"] }); } });

  return (
    <AdminShell title="Voucher" actions={<button onClick={() => setEdit({ code: "", type: "percent", value: 10, min_subtotal: 0, is_active: true })} className="btn-primary">+ Voucher</button>}>
      <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-neutral-50 text-xs uppercase tracking-wider text-neutral-500">
            <tr><th className="text-left px-4 py-3">Kode</th><th className="text-left px-4 py-3">Tipe</th><th className="text-right px-4 py-3">Nilai</th><th className="text-right px-4 py-3">Min Belanja</th><th className="text-right px-4 py-3">Pakai</th><th className="text-left px-4 py-3">Berlaku</th><th className="text-left px-4 py-3">Status</th><th className="text-right px-4 py-3">Aksi</th></tr>
          </thead>
          <tbody>
            {(data ?? []).map((v: any) => (
              <tr key={v.id} className="border-t border-neutral-100">
                <td className="px-4 py-3 font-mono">{v.code}</td>
                <td className="px-4 py-3">{v.type}</td>
                <td className="px-4 py-3 text-right">{v.type === "percent" ? `${v.value}%` : formatIDR(v.value)}</td>
                <td className="px-4 py-3 text-right">{formatIDR(v.min_subtotal)}</td>
                <td className="px-4 py-3 text-right">{v.used_count}{v.usage_limit ? `/${v.usage_limit}` : ""}</td>
                <td className="px-4 py-3 text-xs text-neutral-600">{v.ends_at ? `s/d ${formatDate(v.ends_at)}` : "—"}</td>
                <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded ${v.is_active ? "bg-emerald-100 text-emerald-800" : "bg-neutral-200 text-neutral-600"}`}>{v.is_active ? "Aktif" : "Nonaktif"}</span></td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => setEdit({ ...v, starts_at: v.starts_at?.slice(0, 16) ?? "", ends_at: v.ends_at?.slice(0, 16) ?? "" })} className="text-xs underline mr-3">Edit</button>
                  <button onClick={() => { if (confirm("Hapus voucher?")) del.mutate(v.id); }} className="text-xs text-red-600 underline">Hapus</button>
                </td>
              </tr>
            ))}
            {!(data ?? []).length && <tr><td colSpan={8} className="px-4 py-8 text-center text-neutral-500">Belum ada voucher.</td></tr>}
          </tbody>
        </table>
      </div>

      {edit && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setEdit(null)}>
          <div className="bg-white rounded-lg p-6 w-full max-w-lg max-h-[90vh] overflow-auto" onClick={(e) => e.stopPropagation()}>
            <div className="font-display text-xl mb-4">{edit.id ? "Edit Voucher" : "Voucher Baru"}</div>
            <div className="grid grid-cols-2 gap-3">
              <label className="block col-span-2"><span className="text-xs text-neutral-600 block mb-1">Kode</span><input value={edit.code} onChange={(e) => setEdit({ ...edit, code: e.target.value.toUpperCase() })} className="input w-full font-mono" /></label>
              <label className="block col-span-2"><span className="text-xs text-neutral-600 block mb-1">Deskripsi</span><input value={edit.description ?? ""} onChange={(e) => setEdit({ ...edit, description: e.target.value })} className="input w-full" /></label>
              <label className="block"><span className="text-xs text-neutral-600 block mb-1">Tipe</span>
                <select value={edit.type} onChange={(e) => setEdit({ ...edit, type: e.target.value })} className="input w-full">
                  <option value="percent">Persen</option><option value="fixed">Nominal</option>
                </select>
              </label>
              <label className="block"><span className="text-xs text-neutral-600 block mb-1">Nilai {edit.type === "percent" ? "(%)" : "(Rp)"}</span><input type="number" value={edit.value} onChange={(e) => setEdit({ ...edit, value: Number(e.target.value) })} className="input w-full" /></label>
              <label className="block"><span className="text-xs text-neutral-600 block mb-1">Min Belanja (Rp)</span><input type="number" value={edit.min_subtotal ?? 0} onChange={(e) => setEdit({ ...edit, min_subtotal: Number(e.target.value) })} className="input w-full" /></label>
              <label className="block"><span className="text-xs text-neutral-600 block mb-1">Max Diskon (opsional)</span><input type="number" value={edit.max_discount ?? ""} onChange={(e) => setEdit({ ...edit, max_discount: e.target.value ? Number(e.target.value) : null })} className="input w-full" /></label>
              <label className="block"><span className="text-xs text-neutral-600 block mb-1">Mulai</span><input type="datetime-local" value={edit.starts_at ?? ""} onChange={(e) => setEdit({ ...edit, starts_at: e.target.value })} className="input w-full" /></label>
              <label className="block"><span className="text-xs text-neutral-600 block mb-1">Berakhir</span><input type="datetime-local" value={edit.ends_at ?? ""} onChange={(e) => setEdit({ ...edit, ends_at: e.target.value })} className="input w-full" /></label>
              <label className="block"><span className="text-xs text-neutral-600 block mb-1">Batas Pemakaian</span><input type="number" value={edit.usage_limit ?? ""} onChange={(e) => setEdit({ ...edit, usage_limit: e.target.value ? Number(e.target.value) : null })} className="input w-full" /></label>
              <label className="flex items-center gap-2 col-span-2"><input type="checkbox" checked={edit.is_active} onChange={(e) => setEdit({ ...edit, is_active: e.target.checked })} /> Aktif</label>
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={() => setEdit(null)} className="btn-secondary flex-1">Batal</button>
              <button onClick={() => {
                const p: any = { ...edit };
                if (!p.starts_at) p.starts_at = null; else p.starts_at = new Date(p.starts_at).toISOString();
                if (!p.ends_at) p.ends_at = null; else p.ends_at = new Date(p.ends_at).toISOString();
                up.mutate(p);
              }} className="btn-primary flex-1">Simpan</button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
