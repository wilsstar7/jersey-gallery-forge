import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { listAdminClubs, upsertClub, deleteClub } from "@/lib/admin.functions";
import { AdminShell } from "@/components/admin/AdminShell";

export const Route = createFileRoute("/_authenticated/admin/clubs")({
  component: ClubsPage,
  head: () => ({ meta: [{ title: "Admin · Klub — The Locker Room" }] }),
});

function ClubsPage() {
  const qc = useQueryClient();
  const listFn = useServerFn(listAdminClubs);
  const upFn = useServerFn(upsertClub);
  const delFn = useServerFn(deleteClub);
  const { data } = useQuery({ queryKey: ["admin", "clubs"], queryFn: () => listFn() });
  const [edit, setEdit] = useState<any | null>(null);
  const up = useMutation({ mutationFn: (p: any) => upFn({ data: p }), onSuccess: () => { toast.success("Tersimpan"); qc.invalidateQueries({ queryKey: ["admin", "clubs"] }); setEdit(null); } });
  const del = useMutation({ mutationFn: (id: string) => delFn({ data: { id } }), onSuccess: () => { toast.success("Dihapus"); qc.invalidateQueries({ queryKey: ["admin", "clubs"] }); }, onError: (e: any) => toast.error(e?.message ?? "Gagal") });

  return (
    <AdminShell title="Klub" actions={<button onClick={() => setEdit({ slug: "", name: "", country: "", league: "", logo_url: "" })} className="btn-primary">+ Klub</button>}>
      <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-neutral-50 text-xs uppercase tracking-wider text-neutral-500">
            <tr><th className="text-left px-4 py-3">Klub</th><th className="text-left px-4 py-3">Liga</th><th className="text-left px-4 py-3">Negara</th><th className="text-right px-4 py-3">Aksi</th></tr>
          </thead>
          <tbody>
            {(data ?? []).map((c: any) => (
              <tr key={c.id} className="border-t border-neutral-100">
                <td className="px-4 py-3 flex items-center gap-3">{c.logo_url && <img src={c.logo_url} alt="" className="w-8 h-8 object-contain" />}{c.name}</td>
                <td className="px-4 py-3">{c.league ?? "—"}</td>
                <td className="px-4 py-3">{c.country ?? "—"}</td>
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
            <div className="font-display text-xl mb-4">{edit.id ? "Edit Klub" : "Klub Baru"}</div>
            <div className="space-y-3">
              {[
                ["name", "Nama", "text"], ["slug", "Slug", "text"], ["league", "Liga", "text"], ["country", "Negara", "text"], ["logo_url", "URL Logo", "text"],
              ].map(([k, l, t]) => (
                <label key={k} className="block"><span className="text-xs text-neutral-600 block mb-1">{l}</span>
                  <input type={t} value={edit[k] ?? ""} onChange={(e) => setEdit({ ...edit, [k]: e.target.value, ...(k === "name" && !edit.slug ? { slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-") } : {}) })} className="input w-full" />
                </label>
              ))}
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
