import { useEffect, useState } from "react";
import { Search, Heart, ShoppingBag, User, Menu, X } from "lucide-react";
import { Link } from "@tanstack/react-router";

const LINKS: { label: string; to: string; search?: Record<string, string> }[] = [
  { label: "Home", to: "/" },
  { label: "Shop", to: "/shop" },
  { label: "New Arrival", to: "/shop", search: { flag: "new" } },
  { label: "Vintage", to: "/shop", search: { flag: "vintage" } },
  { label: "Lacak Pesanan", to: "/track" },
  { label: "About", to: "/about" },
  { label: "FAQ", to: "/faq" },
  { label: "Contact", to: "/contact" },
];

export function Nav({ forceSolid = false }: { forceSolid?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const solid = forceSolid || scrolled;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        solid
          ? "bg-background/95 backdrop-blur-md border-b border-border text-foreground"
          : "bg-transparent text-white"
      }`}
    >
      <div className="container-swiss grid grid-cols-[auto_1fr_auto] items-center gap-6 py-4 md:py-5">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <span className="grid h-9 w-9 place-items-center bg-primary text-primary-foreground text-[11px] font-black tracking-tighter">
            TLR
          </span>
          <span className="hidden sm:inline text-[15px] font-bold tracking-tight">The Locker Room</span>
        </Link>

        <nav className="hidden lg:flex items-center justify-center gap-7 text-[13px] font-medium tracking-wide">
          {LINKS.map((l) => (
            <Link key={l.label} to={l.to} search={l.search as any} className="relative hover:opacity-70 transition-opacity">{l.label}</Link>
          ))}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <Link to="/shop" aria-label="Search" className="p-2 hover:opacity-70 transition">
            <Search className="h-[18px] w-[18px]" strokeWidth={1.5} />
          </Link>
          <Link to="/wishlist" aria-label="Wishlist" className="hidden sm:block p-2 hover:opacity-70 transition">
            <Heart className="h-[18px] w-[18px]" strokeWidth={1.5} />
          </Link>
          <Link to="/cart" aria-label="Cart" className="relative p-2 hover:opacity-70 transition">
            <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.5} />
          </Link>
          <Link to="/account" aria-label="Akun" className="hidden sm:block p-2 hover:opacity-70 transition">
            <User className="h-[18px] w-[18px]" strokeWidth={1.5} />
          </Link>
          <Link to="/shop" className="ml-2 hidden md:inline-flex items-center bg-primary text-primary-foreground px-5 py-2.5 text-[13px] font-semibold rounded-full hover:opacity-90 transition">
            Belanja Sekarang
          </Link>
          <button aria-label="Menu" className="lg:hidden p-2" onClick={() => setOpen((s) => !s)}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden bg-background text-foreground border-t border-border">
          <div className="container-swiss flex flex-col gap-1 py-4">
            {LINKS.map((l) => (
              <Link key={l.label} to={l.to} search={l.search as any} className="py-3 text-[15px] font-medium border-b border-border last:border-0" onClick={() => setOpen(false)}>
                {l.label}
              </Link>
            ))}
            <Link to="/shop" className="mt-4 inline-flex justify-center bg-primary text-primary-foreground px-5 py-3 text-[14px] font-semibold rounded-full" onClick={() => setOpen(false)}>
              Belanja Sekarang
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
