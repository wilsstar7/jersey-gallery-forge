import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { listProducts, getFilters } from "@/lib/catalog.functions";
import { SiteShell } from "@/components/SiteShell";
import { ProductCard } from "@/components/ProductCard";
import { ProductGridSkeleton } from "@/components/Skeleton";
import { EmptyState } from "@/components/EmptyState";

type SearchT = {
  category?: string;
  club?: string;
  version?: "player" | "fan" | "retro" | "vintage";
  flag?: "new" | "best" | "vintage" | "featured";
  q?: string;
  sort?: "newest" | "price_asc" | "price_desc" | "name";
  page?: number;
};

export const Route = createFileRoute("/shop")({
  validateSearch: (s: Record<string, unknown>): SearchT => ({
    category: s.category as string | undefined,
    club: s.club as string | undefined,
    version: s.version as any,
    flag: s.flag as any,
    q: s.q as string | undefined,
    sort: (s.sort as any) ?? "newest",
    page: Number(s.page) || 1,
  }),
  head: () => ({ meta: [
    { title: "Shop Jersey Original · The Locker Room" },
    { name: "description", content: "Belanja jersey klub & timnas original. Filter berdasarkan kategori, klub, versi, dan harga." },
  ]}),
  component: Shop,
});

function Shop() {
  const search = useSearch({ from: "/shop" });
  const navigate = useNavigate();
  const setSearch = (patch: Partial<SearchT>) => navigate({ to: "/shop", search: { ...search, ...patch, page: patch.page ?? 1 } as any });

  const filtersQ = useQuery({ queryKey: ["filters"], queryFn: () => getFilters() });
  const listQ = useQuery({
    queryKey: ["products", search],
    queryFn: () => listProducts({ data: { category: search.category, club: search.club, version: search.version, flag: search.flag, search: search.q, sort: search.sort ?? "newest", page: search.page ?? 1, perPage: 12 } }),
  });

  const data = listQ.data;
  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.perPage)) : 1;

  return (
    <SiteShell>
      <section className="container-swiss py-10 md:py-14">
        <div className="grid grid-cols-12 gap-6 items-end mb-10">
          <div className="col-span-12 md:col-span-8">
            <div className="eyebrow text-muted-foreground mb-3">Shop</div>
            <h1 className="text-display !leading-[1] text-4xl md:text-5xl">Katalog jersey original.</h1>
          </div>
          <div className="col-span-12 md:col-span-4 md:justify-self-end flex items-center gap-3">
            <input
              defaultValue={search.q ?? ""}
              onKeyDown={(e) => { if (e.key === "Enter") setSearch({ q: (e.target as HTMLInputElement).value }); }}
              placeholder="Cari klub, pemain, musim…"
              className="input w-full md:w-72"
            />
          </div>
        </div>

        <div className="grid grid-cols-12 gap-8">
          <aside className="col-span-12 lg:col-span-3 space-y-8">
            <FilterGroup title="Kategori">
              <FilterLink active={!search.category} onClick={() => setSearch({ category: undefined })}>Semua</FilterLink>
              {filtersQ.data?.categories.map((c) => (
                <FilterLink key={c.slug} active={search.category === c.slug} onClick={() => setSearch({ category: c.slug })}>{c.name}</FilterLink>
              ))}
            </FilterGroup>
            <FilterGroup title="Klub">
              <FilterLink active={!search.club} onClick={() => setSearch({ club: undefined })}>Semua</FilterLink>
              {filtersQ.data?.clubs.map((c) => (
                <FilterLink key={c.slug} active={search.club === c.slug} onClick={() => setSearch({ club: c.slug })}>{c.name}</FilterLink>
              ))}
            </FilterGroup>
            <FilterGroup title="Versi">
              {(["fan", "player", "retro", "vintage"] as const).map((v) => (
                <FilterLink key={v} active={search.version === v} onClick={() => setSearch({ version: search.version === v ? undefined : v })}>{v}</FilterLink>
              ))}
            </FilterGroup>
            <FilterGroup title="Koleksi">
              {([["new","Baru Tiba"],["best","Best Seller"],["featured","Featured"],["vintage","Vintage"]] as const).map(([k, label]) => (
                <FilterLink key={k} active={search.flag === k} onClick={() => setSearch({ flag: search.flag === k ? undefined : k })}>{label}</FilterLink>
              ))}
            </FilterGroup>
          </aside>

          <div className="col-span-12 lg:col-span-9">
            <div className="flex items-center justify-between mb-6">
              <div className="text-sm text-muted-foreground">{data ? `${data.total} produk` : "Memuat…"}</div>
              <select value={search.sort ?? "newest"} onChange={(e) => setSearch({ sort: e.target.value as any })} className="input !py-2 text-sm">
                <option value="newest">Terbaru</option>
                <option value="price_asc">Harga: Terendah</option>
                <option value="price_desc">Harga: Tertinggi</option>
                <option value="name">Nama A–Z</option>
              </select>
            </div>

            {listQ.isLoading && <ProductGridSkeleton count={8} />}
            {data && data.items.length === 0 && (
              <EmptyState title="Belum ada produk yang cocok" description="Coba ubah filter atau kata kunci pencarian Anda." action={<Link to="/shop" className="btn-primary">Reset filter</Link>} />
            )}
            {data && data.items.length > 0 && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
                  {data.items.map((p: any) => <ProductCard key={p.id} p={p} />)}
                </div>
                {totalPages > 1 && (
                  <div className="mt-10 flex justify-center gap-2">
                    {Array.from({ length: totalPages }).map((_, i) => {
                      const n = i + 1;
                      const active = n === (search.page ?? 1);
                      return (
                        <button key={n} onClick={() => setSearch({ page: n })} className={`h-10 w-10 rounded-full text-sm font-semibold ${active ? "bg-primary text-primary-foreground" : "border border-border hover:bg-muted"}`}>{n}</button>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="eyebrow text-muted-foreground mb-3">{title}</div>
      <div className="flex flex-col gap-1.5">{children}</div>
    </div>
  );
}
function FilterLink({ active, onClick, children }: { active?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className={`text-left text-[14px] py-1.5 capitalize transition ${active ? "font-semibold text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
      {children}
    </button>
  );
}
