import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { SiteShell } from "@/components/SiteShell";
import { LogOut, User, MapPin, Package, Bell, Heart, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { checkIsAdmin } from "@/lib/admin.functions";

export const Route = createFileRoute("/_authenticated/account")({
  head: () => ({ meta: [{ title: "Akun · The Locker Room" }] }),
  component: AccountLayout,
});

const NAV = [
  { to: "/account", label: "Ringkasan", icon: User, exact: true },
  { to: "/account/orders", label: "Pesanan", icon: Package },
  { to: "/account/addresses", label: "Alamat", icon: MapPin },
  { to: "/wishlist", label: "Wishlist", icon: Heart },
  { to: "/account/notifications", label: "Notifikasi", icon: Bell },
  { to: "/account/profile", label: "Profil", icon: User },
];

function AccountLayout() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const qc = useQueryClient();
  const adminFn = useServerFn(checkIsAdmin);
  const adminQ = useQuery({ queryKey: ["isAdmin"], queryFn: () => adminFn(), staleTime: 60_000 });

  const signOut = async () => {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    toast.success("Berhasil keluar");
    navigate({ to: "/auth", replace: true });
  };

  return (
    <SiteShell>
      <section className="container-swiss py-10 md:py-14">
        <div className="grid grid-cols-12 gap-8">
          <aside className="col-span-12 lg:col-span-3">
            <div className="eyebrow text-muted-foreground mb-3">Akun Saya</div>
            <nav className="flex flex-col gap-1">
              {NAV.map((n) => {
                const active = n.exact ? path === n.to : path.startsWith(n.to);
                const Icon = n.icon;
                return (
                  <Link key={n.to} to={n.to} className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${active ? "bg-foreground text-background" : "hover:bg-muted text-muted-foreground"}`}>
                    <Icon className="h-4 w-4" /> {n.label}
                  </Link>
                );
              })}
              {adminQ.data?.isAdmin && (
                <Link to="/admin" className="mt-2 flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium bg-amber-100 text-amber-900 hover:bg-amber-200">
                  <ShieldCheck className="h-4 w-4" /> Admin Dashboard
                </Link>
              )}
              <button onClick={signOut} className="mt-2 flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-destructive hover:bg-destructive/10">
                <LogOut className="h-4 w-4" /> Keluar
              </button>
            </nav>
          </aside>
          <div className="col-span-12 lg:col-span-9 min-h-[40dvh]">
            <Outlet />
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
