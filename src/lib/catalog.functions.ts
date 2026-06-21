import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";

function publicClient() {
  return createClient<Database>(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
  });
}

const ListInput = z.object({
  category: z.string().optional(),
  club: z.string().optional(),
  league: z.string().optional(),
  version: z.enum(["player", "fan", "retro", "vintage"]).optional(),
  search: z.string().optional(),
  sort: z.enum(["newest", "price_asc", "price_desc", "name"]).default("newest"),
  flag: z.enum(["new", "best", "vintage", "featured"]).optional(),
  page: z.number().int().min(1).default(1),
  perPage: z.number().int().min(1).max(48).default(12),
});

export const listProducts = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => ListInput.parse(d))
  .handler(async ({ data }) => {
    const s = publicClient();
    let q = s.from("products").select(
      "id,slug,name,season,version,brand,base_price,discount_price,is_featured,is_new_arrival,is_best_seller,is_vintage,club:clubs(slug,name,league),category:categories(slug,name),images:product_images(url,alt,is_primary,sort)",
      { count: "exact" }
    ).eq("status", "active");

    if (data.search) q = q.ilike("name", `%${data.search}%`);
    if (data.version) q = q.eq("version", data.version);
    if (data.flag === "new") q = q.eq("is_new_arrival", true);
    if (data.flag === "best") q = q.eq("is_best_seller", true);
    if (data.flag === "vintage") q = q.eq("is_vintage", true);
    if (data.flag === "featured") q = q.eq("is_featured", true);

    // resolve category/club slugs to ids first
    if (data.category) {
      const cat = await s.from("categories").select("id").eq("slug", data.category).maybeSingle();
      if (cat.data) q = q.eq("category_id", cat.data.id);
    }
    if (data.club) {
      const cl = await s.from("clubs").select("id").eq("slug", data.club).maybeSingle();
      if (cl.data) q = q.eq("club_id", cl.data.id);
    }
    if (data.league) {
      const cls = await s.from("clubs").select("id").eq("league", data.league);
      const ids = (cls.data ?? []).map((c) => c.id);
      if (ids.length) q = q.in("club_id", ids);
    }

    switch (data.sort) {
      case "price_asc": q = q.order("base_price", { ascending: true }); break;
      case "price_desc": q = q.order("base_price", { ascending: false }); break;
      case "name": q = q.order("name", { ascending: true }); break;
      default: q = q.order("created_at", { ascending: false });
    }

    const from = (data.page - 1) * data.perPage;
    q = q.range(from, from + data.perPage - 1);
    const { data: rows, count, error } = await q;
    if (error) throw error;
    return { items: rows ?? [], total: count ?? 0, page: data.page, perPage: data.perPage };
  });

export const getProductBySlug = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ slug: z.string() }).parse(d))
  .handler(async ({ data }) => {
    const s = publicClient();
    const { data: p, error } = await s
      .from("products")
      .select(
        "id,slug,name,season,version,brand,player_name,base_price,discount_price,description,specs,authenticity_info,seo_title,seo_description,club:clubs(slug,name,country,league),category:categories(slug,name),images:product_images(url,alt,is_primary,sort),variants:product_variants(id,size,stock,price_override,sku)"
      )
      .eq("slug", data.slug)
      .eq("status", "active")
      .maybeSingle();
    if (error) throw error;
    if (!p) return null;
    const { data: reviews } = await s.from("reviews").select("id,rating,title,body,created_at,user_id").eq("product_id", p.id).eq("is_approved", true).order("created_at", { ascending: false }).limit(20);
    const { data: related } = await s.from("products").select("id,slug,name,base_price,discount_price,club:clubs(name),images:product_images(url,is_primary,sort)").eq("category_id", (p as any).category?.id ?? "").neq("id", p.id).eq("status", "active").limit(4);
    return { product: p, reviews: reviews ?? [], related: related ?? [] };
  });

export const getFilters = createServerFn({ method: "GET" }).handler(async () => {
  const s = publicClient();
  const [cats, clubs] = await Promise.all([
    s.from("categories").select("slug,name,sort").order("sort"),
    s.from("clubs").select("slug,name,league,country").order("name"),
  ]);
  return { categories: cats.data ?? [], clubs: clubs.data ?? [] };
});

export const getCartItemsBatch = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ variantIds: z.array(z.string()) }).parse(d))
  .handler(async ({ data }) => {
    if (data.variantIds.length === 0) return [];
    const s = publicClient();
    const { data: rows, error } = await s
      .from("product_variants")
      .select("id,size,stock,price_override,product:products(id,slug,name,base_price,discount_price,images:product_images(url,is_primary,sort))")
      .in("id", data.variantIds);
    if (error) throw error;
    return rows ?? [];
  });
