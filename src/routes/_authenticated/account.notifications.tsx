import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { listNotifications, markNotificationRead } from "@/lib/profile.functions";
import { EmptyState } from "@/components/EmptyState";
import { formatDate } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/account/notifications")({
  component: NotificationsPage,
});

function NotificationsPage() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["notifications"], queryFn: () => listNotifications() });
  const mark = useMutation({ mutationFn: (id: string) => markNotificationRead({ data: { id } }), onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }) });

  return (
    <div>
      <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Notifikasi</h1>
      {q.data && q.data.length === 0 && <div className="mt-8"><EmptyState title="Belum ada notifikasi" description="Notifikasi pesanan & promo akan muncul di sini." /></div>}
      <div className="mt-8 space-y-3">
        {(q.data ?? []).map((n: any) => (
          <button key={n.id} onClick={() => !n.read_at && mark.mutate(n.id)} className={`block w-full text-left p-5 rounded-2xl border ${n.read_at ? "border-border" : "border-foreground bg-muted"}`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-semibold">{n.title}</div>
                {n.body && <div className="text-sm text-muted-foreground mt-1">{n.body}</div>}
              </div>
              <div className="text-[11px] text-muted-foreground shrink-0">{formatDate(n.created_at)}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
