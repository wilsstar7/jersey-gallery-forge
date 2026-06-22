import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { listAdminCategories, upsertCategory, deleteCategory } from "@/lib/admin.functions";
import { AdminShell } from "@/components/admin/AdminShell";

export const Route = createFileRoute("/_authenticated/admin/categories")({
  component: CategoriesPage,
  head: () => ({ meta: [{ title: "Admin · Kategori — The Locker Room" }] }),
});

function CategoriesPage() {
  const qc = useQueryClient();
  const listFn = useServerFn(listAdminCategories);
  const upFn = useServerFn(upsertCategory);
  const delFn = useServerFn(deleteCategory);
  const { data } = useQuery({ queryKey: ["admin", "cats"], queryFn: () => listFn() });
  const [edit, setEdit] = useState<any | null>(null);
  const up = useMutation({ mutationFn: (p: any) => upFn({ data: p }), onSuccess: () => { toast.success("Tersimpan"); qc.invalidateQueries({ queryKey: ["admin", "cats"] }); setEdit(null); } });
  const del = useMutation({ mutationFn: (id: string) => delFn({ data: { id } }), onSuccess: () => { toast.success("Dihapus"); qc.invalidateQueries({ queryKey: ["admin", "cats"] }); }, onError: (e: any) => toast.error(e?.message ?? "Gagal") });

  return (
    <AdminShell title="Kategori" actions={<button onClick={() => setEdit({ slug: "", name: "", sort: 0 })} className="btn-primary">+ Kategori</button>}>
      <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-neutral-50 text-xs uppercase tracking-wider text-neutral-500">
            <tr><th className="text-left px-4 py-3">Nama</th><th className="text-left px-4 py-3">Slug</th><th className="text-right px-4 py-3">Urutan</th><th className="text-right px-4 py-3">Aksi</th></tr>
          </thead>
          <tbody>
            {(data ?? []).map((c: any) => (
              <tr key={c.id} className="border-t border-neutral-100">
                <td className="px-4 py-3">{c.name}</td>
                <td className="px-4 py-3 font-mono text-xs text-neutral-500">{c.slug}</td>
                <td className="px-4 py-3 text-right">{c.sort}</td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => setEdit(c)} className="text-xs underline mr-3">Edit</button>
                  <button onClick={() => { if (confirm("Hapus?")) del.mutate(c.id); }} className="text-xs text-red-600 underline">Hapus</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {edit && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setEdit(null)}>
          <div className="bg-white rounded-lg p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <div className="font-display text-xl mb-4">{edit.id ? "Edit Kategori" : "Kategori Baru"}</div>
            <div className="space-y-3">
              <label className="block"><span className="text-xs text-neutral-600 block mb-1">Nama</span><input value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value, slug: edit.slug || e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") })} className="input w-full" /></label>
              <label className="block"><span className="text-xs text-neutral-600 block mb-1">Slug</span><input value={edit.slug} onChange={(e) => setEdit({ ...edit, slug: e.target.value })} className="input w-full" /></label>
              <label className="block"><span className="text-xs text-neutral-600 block mb-1">Urutan</span><input type="number" value={edit.sort ?? 0} onChange={(e) => setEdit({ ...edit, sort: Number(e.target.value) })} className="input w-full" /></label>
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={() => setEdit(null)} className="btn-secondary flex-1">Batal</button>
              <button onClick={() => up.mutate(edit)} className="btn-primary flex-1">Simpan</button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
