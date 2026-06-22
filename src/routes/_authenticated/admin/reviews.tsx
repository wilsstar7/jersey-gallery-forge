import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { listAdminReviews, moderateReview } from "@/lib/admin.functions";
import { AdminShell } from "@/components/admin/AdminShell";
import { formatDate } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/admin/reviews")({
  component: ReviewsPage,
  head: () => ({ meta: [{ title: "Admin · Review — The Locker Room" }] }),
});

function ReviewsPage() {
  const qc = useQueryClient();
  const listFn = useServerFn(listAdminReviews);
  const modFn = useServerFn(moderateReview);
  const [filter, setFilter] = useState<"all" | "pending" | "approved">("pending");
  const { data } = useQuery({
    queryKey: ["admin", "reviews", filter],
    queryFn: () => listFn({ data: filter === "all" ? {} : { approved: filter === "approved" } }),
  });
  const mod = useMutation({ mutationFn: (vars: any) => modFn({ data: vars }), onSuccess: () => { toast.success("Diperbarui"); qc.invalidateQueries({ queryKey: ["admin", "reviews"] }); } });

  return (
    <AdminShell title="Review" actions={
      <div className="flex gap-1 text-sm">
        {["pending", "approved", "all"].map((f) => (
          <button key={f} onClick={() => setFilter(f as any)} className={`px-3 py-1.5 rounded text-xs ${filter === f ? "bg-neutral-900 text-white" : "bg-neutral-100"}`}>{f === "pending" ? "Menunggu" : f === "approved" ? "Disetujui" : "Semua"}</button>
        ))}
      </div>
    }>
      <div className="space-y-3">
        {(data ?? []).map((r: any) => (
          <div key={r.id} className="bg-white border border-neutral-200 rounded-lg p-5">
            <div className="flex justify-between items-start mb-2">
              <div>
                <div className="text-xs text-neutral-500">{r.product?.name}</div>
                <div className="font-medium">{r.title || <span className="text-neutral-400 italic">Tanpa judul</span>}</div>
              </div>
              <div className="text-amber-500 text-sm">{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</div>
            </div>
            <p className="text-sm text-neutral-700">{r.body}</p>
            <div className="flex items-center justify-between mt-3">
              <div className="text-xs text-neutral-400">{formatDate(r.created_at)}</div>
              <div className="flex gap-2">
                {!r.is_approved ? (
                  <button onClick={() => mod.mutate({ id: r.id, action: "approve" })} className="btn-primary text-xs">Setujui</button>
                ) : (
                  <button onClick={() => mod.mutate({ id: r.id, action: "reject" })} className="btn-secondary text-xs">Tarik Persetujuan</button>
                )}
                <button onClick={() => { if (confirm("Hapus review?")) mod.mutate({ id: r.id, action: "delete" }); }} className="btn-secondary text-xs text-red-600">Hapus</button>
              </div>
            </div>
          </div>
        ))}
        {!(data ?? []).length && <div className="text-center text-neutral-500 py-12">Tidak ada review.</div>}
      </div>
    </AdminShell>
  );
}
