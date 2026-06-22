import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { LayoutDashboard, ShoppingBag, Package, Tags, Trophy, Ticket, Star, Settings, LogOut, ExternalLink } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

const items = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/admin/orders", label: "Pesanan", icon: ShoppingBag },
  { to: "/admin/products", label: "Produk", icon: Package },
  { to: "/admin/categories", label: "Kategori", icon: Tags },
  { to: "/admin/clubs", label: "Klub", icon: Trophy },
  { to: "/admin/vouchers", label: "Voucher", icon: Ticket },
  { to: "/admin/reviews", label: "Review", icon: Star },
  { to: "/admin/settings", label: "Pengaturan", icon: Settings },
];

export function AdminShell({ title, children, actions }: { title: string; children: ReactNode; actions?: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const signOut = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/auth" });
  };
  return (
    <div className="min-h-dvh bg-neutral-50 text-neutral-900 flex">
      <aside className="hidden md:flex w-60 flex-col border-r border-neutral-200 bg-white sticky top-0 h-dvh">
        <div className="px-6 py-5 border-b border-neutral-200">
          <Link to="/" className="block">
            <div className="text-xs tracking-[0.2em] uppercase text-neutral-500">The Locker Room</div>
            <div className="font-display text-lg mt-0.5">Admin</div>
          </Link>
        </div>
        <nav className="flex-1 p-3 space-y-0.5">
          {items.map((it) => {
            const active = it.exact ? pathname === it.to : pathname === it.to || pathname.startsWith(it.to + "/");
            return (
              <Link key={it.to} to={it.to} className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors",
                active ? "bg-neutral-900 text-white" : "text-neutral-700 hover:bg-neutral-100"
              )}>
                <it.icon className="h-4 w-4" />
                {it.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-neutral-200 space-y-1">
          <Link to="/" className="flex items-center gap-2 px-3 py-2 text-xs text-neutral-600 hover:text-neutral-900">
            <ExternalLink className="h-3.5 w-3.5" /> Lihat Storefront
          </Link>
          <button onClick={signOut} className="w-full flex items-center gap-2 px-3 py-2 text-xs text-neutral-600 hover:text-neutral-900">
            <LogOut className="h-3.5 w-3.5" /> Keluar
          </button>
        </div>
      </aside>
      <div className="flex-1 min-w-0">
        <header className="bg-white border-b border-neutral-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
          <div>
            <div className="text-xs uppercase tracking-[0.2em] text-neutral-500">Admin</div>
            <h1 className="font-display text-2xl mt-0.5">{title}</h1>
          </div>
          <div className="flex items-center gap-3">{actions}</div>
        </header>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
