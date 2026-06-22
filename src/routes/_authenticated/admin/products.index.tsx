import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { listAdminProducts, deleteProduct } from "@/lib/admin.functions";
import { AdminShell } from "@/components/admin/AdminShell";
import { formatIDR } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/admin/products/")({
  component: ProductsList,
  head: () => ({ meta: [{ title: "Admin · Produk — The Locker Room" }] }),
});

function ProductsList() {
  const fn = useServerFn(listAdminProducts);
  const delFn = useServerFn(deleteProduct);
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "products", { search, status, page }],
    queryFn: () => fn({ data: { search: search || undefined, status: status || undefined, page, perPage: 20 } }),
  });
  const del = useMutation({ mutationFn: (id: string) => delFn({ data: { id } }), onSuccess: () => { toast.success("Produk diarsipkan"); qc.invalidateQueries({ queryKey: ["admin", "products"] }); } });
  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.perPage)) : 1;

  return (
    <AdminShell title="Produk" actions={<button onClick={() => navigate({ to: "/admin/products/$id", params: { id: "new" } })} className="btn-primary">+ Produk Baru</button>}>
      <div className="bg-white border border-neutral-200 rounded-lg p-4 mb-4 flex flex-wrap gap-3">
        <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Cari nama produk…" className="input flex-1 min-w-[200px]" />
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="input w-40">
          <option value="">Semua status</option>
          <option value="active">Active</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-neutral-50 text-xs uppercase tracking-wider text-neutral-500">
              <tr>
                <th className="text-left px-4 py-3">Produk</th>
                <th className="text-left px-4 py-3">Klub</th>
                <th className="text-left px-4 py-3">Kategori</th>
                <th className="text-right px-4 py-3">Harga</th>
                <th className="text-right px-4 py-3">Stok</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-right px-4 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-neutral-500">Memuat…</td></tr>
              ) : !data?.items.length ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-neutral-500">Belum ada produk.</td></tr>
              ) : data.items.map((p: any) => {
                const img = (p.images ?? []).find((i: any) => i.is_primary)?.url ?? (p.images ?? [])[0]?.url;
                const totalStock = (p.variants ?? []).reduce((a: number, v: any) => a + (v.stock ?? 0), 0);
                return (
                  <tr key={p.id} className="border-t border-neutral-100 hover:bg-neutral-50">
                    <td className="px-4 py-3">
                      <div className="flex gap-3 items-center">
                        {img && <img src={img} alt="" className="w-12 h-12 object-cover rounded border" />}
                        <div>
                          <Link to="/admin/products/$id" params={{ id: p.id }} className="font-medium hover:underline">{p.name}</Link>
                          <div className="text-xs text-neutral-500">{p.version} · {p.season}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">{p.club?.name ?? "—"}</td>
                    <td className="px-4 py-3">{p.category?.name ?? "—"}</td>
                    <td className="px-4 py-3 text-right">{formatIDR(p.discount_price ?? p.base_price)}</td>
                    <td className={`px-4 py-3 text-right ${totalStock < 5 ? "text-amber-600 font-medium" : ""}`}>{totalStock}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded ${p.status === "active" ? "bg-emerald-100 text-emerald-800" : "bg-neutral-200 text-neutral-600"}`}>{p.status}</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link to="/admin/products/$id" params={{ id: p.id }} className="text-xs underline mr-3">Edit</Link>
                      <button onClick={() => { if (confirm("Arsipkan produk?")) del.mutate(p.id); }} className="text-xs text-red-600 underline">Arsip</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between px-4 py-3 border-t border-neutral-100 text-sm">
          <div className="text-neutral-500">{data?.total ?? 0} produk</div>
          <div className="flex gap-2">
            <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="btn-secondary disabled:opacity-40">Sebelumnya</button>
            <span className="px-3 py-2">{page} / {totalPages}</span>
            <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="btn-secondary disabled:opacity-40">Berikutnya</button>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
