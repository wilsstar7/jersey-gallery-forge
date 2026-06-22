import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

async function assertAdmin(ctx: any) {
  const { data, error } = await ctx.supabase.rpc("has_role", { _user_id: ctx.userId, _role: "admin" });
  if (error) throw error;
  if (!data) throw new Error("Forbidden: admin only");
}

export const checkIsAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    return { isAdmin: !!data };
  });

// ============ DASHBOARD ============
export const getDashboardStats = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const s = context.supabase;
    const since30 = new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString();
    const sinceToday = new Date(new Date().setHours(0, 0, 0, 0)).toISOString();

    const [orders30, ordersToday, pendingPay, awaitVerify, toShip, lowStock, recentOrders, pendingReviews] = await Promise.all([
      s.from("orders").select("grand_total,created_at,fulfillment_status,payment_status").gte("created_at", since30),
      s.from("orders").select("id", { count: "exact", head: true }).gte("created_at", sinceToday),
      s.from("orders").select("id", { count: "exact", head: true }).eq("payment_status", "pending"),
      s.from("orders").select("id", { count: "exact", head: true }).eq("payment_status", "awaiting_verification"),
      s.from("orders").select("id", { count: "exact", head: true }).eq("payment_status", "paid").eq("fulfillment_status", "pending"),
      s.from("product_variants").select("id,size,stock,product:products(name,slug)").lt("stock", 5).order("stock", { ascending: true }).limit(10),
      s.from("orders").select("order_number,recipient_name,grand_total,payment_status,fulfillment_status,created_at").order("created_at", { ascending: false }).limit(10),
      s.from("reviews").select("id,rating,title,body,created_at,product:products(name,slug)").eq("is_approved", false).order("created_at", { ascending: false }).limit(10),
    ]);

    const list = orders30.data ?? [];
    const revenue30 = list.filter((o: any) => o.payment_status === "paid").reduce((a: number, o: any) => a + Number(o.grand_total), 0);
    const aov = list.length ? revenue30 / list.length : 0;

    // build daily series
    const byDay = new Map<string, { revenue: number; count: number }>();
    for (let i = 29; i >= 0; i--) {
      const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i);
      byDay.set(d.toISOString().slice(0, 10), { revenue: 0, count: 0 });
    }
    for (const o of list) {
      const k = (o.created_at as string).slice(0, 10);
      const row = byDay.get(k); if (!row) continue;
      row.count += 1;
      if (o.payment_status === "paid") row.revenue += Number(o.grand_total);
    }
    const series = Array.from(byDay.entries()).map(([date, v]) => ({ date, ...v }));

    return {
      ordersToday: ordersToday.count ?? 0,
      orders30: list.length,
      pendingPay: pendingPay.count ?? 0,
      awaitVerify: awaitVerify.count ?? 0,
      toShip: toShip.count ?? 0,
      revenue30,
      aov,
      lowStock: lowStock.data ?? [],
      recentOrders: recentOrders.data ?? [],
      pendingReviews: pendingReviews.data ?? [],
      series,
    };
  });

// ============ ORDERS ============
export const listAdminOrders = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    payment_status: z.string().optional(),
    fulfillment_status: z.string().optional(),
    search: z.string().optional(),
    page: z.number().int().min(1).default(1),
    perPage: z.number().int().min(1).max(50).default(20),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    let q = context.supabase.from("orders").select("id,order_number,recipient_name,email,phone,grand_total,payment_status,fulfillment_status,courier,courier_service,created_at", { count: "exact" });
    if (data.payment_status) q = q.eq("payment_status", data.payment_status as any);
    if (data.fulfillment_status) q = q.eq("fulfillment_status", data.fulfillment_status as any);
    if (data.search) q = q.or(`order_number.ilike.%${data.search}%,email.ilike.%${data.search}%,recipient_name.ilike.%${data.search}%`);
    const from = (data.page - 1) * data.perPage;
    q = q.order("created_at", { ascending: false }).range(from, from + data.perPage - 1);
    const { data: rows, count, error } = await q;
    if (error) throw error;
    return { items: rows ?? [], total: count ?? 0, page: data.page, perPage: data.perPage };
  });

export const getAdminOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ orderNumber: z.string() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const s = context.supabase;
    const { data: order, error } = await s.from("orders").select("*").eq("order_number", data.orderNumber).maybeSingle();
    if (error) throw error;
    if (!order) return null;
    const [items, proofs, history] = await Promise.all([
      s.from("order_items").select("*").eq("order_id", order.id),
      s.from("payment_proofs").select("*").eq("order_id", order.id).order("uploaded_at", { ascending: false }),
      s.from("order_status_history").select("*").eq("order_id", order.id).order("created_at", { ascending: true }),
    ]);
    // signed URLs for proofs
    const signed: Record<string, string> = {};
    for (const p of proofs.data ?? []) {
      if (p.image_url) {
        const { data: sig } = await s.storage.from("payment-proofs").createSignedUrl(p.image_url, 600);
        if (sig?.signedUrl) signed[p.id] = sig.signedUrl;
      }
    }
    return { order, items: items.data ?? [], proofs: proofs.data ?? [], history: history.data ?? [], signed };
  });

export const verifyPaymentProof = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ proof_id: z.string().uuid(), order_id: z.string().uuid(), approve: z.boolean() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const s = context.supabase;
    await s.from("payment_proofs").update({ status: data.approve ? "approved" : "rejected", reviewed_at: new Date().toISOString() }).eq("id", data.proof_id);
    if (data.approve) {
      await s.from("orders").update({ payment_status: "paid", paid_at: new Date().toISOString(), fulfillment_status: "processing" }).eq("id", data.order_id);
      await s.from("order_status_history").insert({ order_id: data.order_id, status: "paid", note: "Pembayaran diverifikasi admin" });
      const { data: o } = await s.from("orders").select("user_id,order_number").eq("id", data.order_id).maybeSingle();
      if (o?.user_id) await s.from("notifications").insert({ user_id: o.user_id, type: "order", title: "Pembayaran diverifikasi", body: `Pesanan ${o.order_number} telah dibayar.`, link: `/account/orders/${o.order_number}` });
    } else {
      await s.from("orders").update({ payment_status: "pending" }).eq("id", data.order_id);
      await s.from("order_status_history").insert({ order_id: data.order_id, status: "pending", note: "Bukti pembayaran ditolak, mohon unggah ulang" });
      const { data: o } = await s.from("orders").select("user_id,order_number").eq("id", data.order_id).maybeSingle();
      if (o?.user_id) await s.from("notifications").insert({ user_id: o.user_id, type: "order", title: "Bukti pembayaran ditolak", body: `Mohon unggah ulang bukti transfer untuk ${o.order_number}.`, link: `/account/orders/${o.order_number}` });
    }
    return { ok: true };
  });

export const updateFulfillment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    order_id: z.string().uuid(),
    status: z.enum(["processing", "shipped", "delivered"]),
    tracking_number: z.string().optional(),
    courier_tracking_url: z.string().url().optional().or(z.literal("")),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const s = context.supabase;
    const patch: any = { fulfillment_status: data.status };
    if (data.status === "shipped") {
      patch.shipped_at = new Date().toISOString();
      if (data.tracking_number) patch.tracking_number = data.tracking_number;
      if (data.courier_tracking_url) patch.courier_tracking_url = data.courier_tracking_url;
    }
    if (data.status === "delivered") patch.delivered_at = new Date().toISOString();
    await s.from("orders").update(patch).eq("id", data.order_id);
    const notes: Record<string, string> = { processing: "Pesanan sedang diproses", shipped: "Pesanan dikirim", delivered: "Pesanan diterima" };
    await s.from("order_status_history").insert({ order_id: data.order_id, status: data.status, note: notes[data.status] });
    const { data: o } = await s.from("orders").select("user_id,order_number").eq("id", data.order_id).maybeSingle();
    if (o?.user_id) await s.from("notifications").insert({ user_id: o.user_id, type: "order", title: notes[data.status], body: `Status pesanan ${o.order_number}: ${data.status}.`, link: `/account/orders/${o.order_number}` });
    return { ok: true };
  });

export const cancelOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ order_id: z.string().uuid(), reason: z.string().max(300).optional() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const s = context.supabase;
    const { data: items } = await s.from("order_items").select("variant_id,quantity").eq("order_id", data.order_id);
    for (const it of items ?? []) {
      if (!it.variant_id) continue;
      const { data: v } = await s.from("product_variants").select("stock").eq("id", it.variant_id).maybeSingle();
      if (v) await s.from("product_variants").update({ stock: (v.stock ?? 0) + it.quantity }).eq("id", it.variant_id);
    }
    await s.from("orders").update({ payment_status: "cancelled", fulfillment_status: "cancelled" }).eq("id", data.order_id);
    await s.from("order_status_history").insert({ order_id: data.order_id, status: "cancelled", note: data.reason ?? "Pesanan dibatalkan admin" });
    const { data: o } = await s.from("orders").select("user_id,order_number").eq("id", data.order_id).maybeSingle();
    if (o?.user_id) await s.from("notifications").insert({ user_id: o.user_id, type: "order", title: "Pesanan dibatalkan", body: `Pesanan ${o.order_number} dibatalkan.`, link: `/account/orders/${o.order_number}` });
    return { ok: true };
  });

// ============ PRODUCTS ============
export const listAdminProducts = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    search: z.string().optional(),
    status: z.string().optional(),
    page: z.number().int().min(1).default(1),
    perPage: z.number().int().min(1).max(50).default(20),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    let q = context.supabase.from("products").select(
      "id,slug,name,version,base_price,discount_price,status,is_featured,is_new_arrival,is_best_seller,is_vintage,created_at,club:clubs(name),category:categories(name),images:product_images(url,is_primary,sort),variants:product_variants(stock)",
      { count: "exact" }
    );
    if (data.search) q = q.ilike("name", `%${data.search}%`);
    if (data.status) q = q.eq("status", data.status as any);
    const from = (data.page - 1) * data.perPage;
    q = q.order("created_at", { ascending: false }).range(from, from + data.perPage - 1);
    const { data: rows, count, error } = await q;
    if (error) throw error;
    return { items: rows ?? [], total: count ?? 0, page: data.page, perPage: data.perPage };
  });

const ProductInput = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().min(2).max(120),
  name: z.string().min(2).max(200),
  club_id: z.string().uuid().nullable().optional(),
  category_id: z.string().uuid().nullable().optional(),
  season: z.string().max(20).optional().nullable(),
  version: z.string().max(20).optional().nullable(),
  brand: z.string().max(40).optional().nullable(),
  player_name: z.string().max(80).optional().nullable(),
  base_price: z.number().nonnegative(),
  discount_price: z.number().nonnegative().nullable().optional(),
  description: z.string().max(4000).optional().nullable(),
  authenticity_info: z.string().max(2000).optional().nullable(),
  specs: z.record(z.string(), z.string()).optional().default({}),
  status: z.enum(["active", "draft", "archived"]).default("active"),
  is_featured: z.boolean().default(false),
  is_new_arrival: z.boolean().default(false),
  is_best_seller: z.boolean().default(false),
  is_vintage: z.boolean().default(false),
  seo_title: z.string().max(120).optional().nullable(),
  seo_description: z.string().max(300).optional().nullable(),
});

export const upsertProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => ProductInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { id, ...rest } = data;
    const payload: any = { ...rest, specs: rest.specs ?? {} };
    if (id) {
      const { error } = await context.supabase.from("products").update(payload).eq("id", id);
      if (error) throw error;
      return { id };
    }
    const { data: row, error } = await context.supabase.from("products").insert(payload).select("id").single();
    if (error) throw error;
    return { id: row.id };
  });

export const getAdminProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const s = context.supabase;
    const { data: product } = await s.from("products").select("*").eq("id", data.id).maybeSingle();
    if (!product) return null;
    const [images, variants] = await Promise.all([
      s.from("product_images").select("*").eq("product_id", data.id).order("sort"),
      s.from("product_variants").select("*").eq("product_id", data.id).order("size"),
    ]);
    return { product, images: images.data ?? [], variants: variants.data ?? [] };
  });

export const deleteProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.from("products").update({ status: "archived" }).eq("id", data.id);
    if (error) throw error;
    return { ok: true };
  });

export const upsertVariants = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    product_id: z.string().uuid(),
    variants: z.array(z.object({
      id: z.string().uuid().optional(),
      size: z.string().min(1).max(20),
      sku: z.string().max(60).optional().nullable(),
      stock: z.number().int().min(0),
      price_override: z.number().nonnegative().nullable().optional(),
    })),
    deleted: z.array(z.string().uuid()).default([]),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const s = context.supabase;
    if (data.deleted.length) await s.from("product_variants").delete().in("id", data.deleted);
    for (const v of data.variants) {
      const payload: any = { product_id: data.product_id, size: v.size, sku: v.sku ?? null, stock: v.stock, price_override: v.price_override ?? null };
      if (v.id) await s.from("product_variants").update(payload).eq("id", v.id);
      else await s.from("product_variants").insert(payload);
    }
    return { ok: true };
  });

export const saveProductImage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    product_id: z.string().uuid(),
    url: z.string().min(2),
    alt: z.string().max(200).optional().default(""),
    is_primary: z.boolean().default(false),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const s = context.supabase;
    if (data.is_primary) await s.from("product_images").update({ is_primary: false }).eq("product_id", data.product_id);
    const { data: max } = await s.from("product_images").select("sort").eq("product_id", data.product_id).order("sort", { ascending: false }).limit(1).maybeSingle();
    const { data: row, error } = await s.from("product_images").insert({
      product_id: data.product_id, url: data.url, alt: data.alt ?? "", is_primary: data.is_primary, sort: (max?.sort ?? 0) + 1,
    }).select("*").single();
    if (error) throw error;
    return row;
  });

export const deleteProductImage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid(), storage_path: z.string().optional() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    await context.supabase.from("product_images").delete().eq("id", data.id);
    if (data.storage_path) await context.supabase.storage.from("product-images").remove([data.storage_path]);
    return { ok: true };
  });

export const setPrimaryImage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ image_id: z.string().uuid(), product_id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    await context.supabase.from("product_images").update({ is_primary: false }).eq("product_id", data.product_id);
    await context.supabase.from("product_images").update({ is_primary: true }).eq("id", data.image_id);
    return { ok: true };
  });

// ============ CATEGORIES & CLUBS ============
export const listAdminCategories = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { data } = await context.supabase.from("categories").select("*").order("sort");
    return data ?? [];
  });

export const upsertCategory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    id: z.string().uuid().optional(),
    slug: z.string().min(2).max(80),
    name: z.string().min(2).max(120),
    parent_id: z.string().uuid().nullable().optional(),
    sort: z.number().int().default(0),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { id, ...rest } = data;
    if (id) await context.supabase.from("categories").update(rest).eq("id", id);
    else await context.supabase.from("categories").insert(rest);
    return { ok: true };
  });

export const deleteCategory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.from("categories").delete().eq("id", data.id);
    if (error) throw error;
    return { ok: true };
  });

export const listAdminClubs = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { data } = await context.supabase.from("clubs").select("*").order("name");
    return data ?? [];
  });

export const upsertClub = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    id: z.string().uuid().optional(),
    slug: z.string().min(2).max(80),
    name: z.string().min(2).max(120),
    country: z.string().max(60).optional().nullable(),
    league: z.string().max(80).optional().nullable(),
    logo_url: z.string().max(500).optional().nullable(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { id, ...rest } = data;
    if (id) await context.supabase.from("clubs").update(rest).eq("id", id);
    else await context.supabase.from("clubs").insert(rest);
    return { ok: true };
  });

export const deleteClub = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.from("clubs").delete().eq("id", data.id);
    if (error) throw error;
    return { ok: true };
  });

// ============ VOUCHERS ============
export const listVouchers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { data } = await context.supabase.from("vouchers").select("*").order("created_at", { ascending: false });
    return data ?? [];
  });

export const upsertVoucher = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    id: z.string().uuid().optional(),
    code: z.string().min(3).max(40),
    description: z.string().max(300).optional().nullable(),
    type: z.enum(["percent", "fixed"]),
    value: z.number().positive(),
    min_subtotal: z.number().nonnegative().default(0),
    max_discount: z.number().nonnegative().nullable().optional(),
    starts_at: z.string().nullable().optional(),
    ends_at: z.string().nullable().optional(),
    usage_limit: z.number().int().positive().nullable().optional(),
    is_active: z.boolean().default(true),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { id, ...rest } = data;
    const payload = { ...rest, code: rest.code.toUpperCase() };
    if (id) await context.supabase.from("vouchers").update(payload).eq("id", id);
    else await context.supabase.from("vouchers").insert(payload);
    return { ok: true };
  });

export const deleteVoucher = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    await context.supabase.from("vouchers").delete().eq("id", data.id);
    return { ok: true };
  });

// ============ REVIEWS ============
export const listAdminReviews = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ approved: z.boolean().optional() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    let q = context.supabase.from("reviews").select("id,rating,title,body,is_approved,created_at,user_id,product:products(name,slug)").order("created_at", { ascending: false });
    if (typeof data.approved === "boolean") q = q.eq("is_approved", data.approved);
    const { data: rows } = await q;
    return rows ?? [];
  });

export const moderateReview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid(), action: z.enum(["approve", "reject", "delete"]) }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    if (data.action === "delete") await context.supabase.from("reviews").delete().eq("id", data.id);
    else await context.supabase.from("reviews").update({ is_approved: data.action === "approve" }).eq("id", data.id);
    return { ok: true };
  });

// ============ SETTINGS ============
export const getAdminSettings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { data } = await context.supabase.from("store_settings").select("*").eq("id", 1).maybeSingle();
    return data;
  });

export const updateStoreSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    store_name: z.string().min(2).max(120),
    address: z.string().max(300).optional().nullable(),
    phone: z.string().max(40).optional().nullable(),
    email: z.string().max(120).optional().nullable(),
    payment_deadline_hours: z.number().int().min(1).max(168).default(24),
    payment_instructions: z.string().max(2000).optional().nullable(),
    operating_hours: z.string().max(200).optional().nullable(),
    banner_message: z.string().max(300).optional().nullable(),
    bank_accounts: z.array(z.object({ bank: z.string(), name: z.string(), number: z.string() })).default([]),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { data: existing } = await context.supabase.from("store_settings").select("id").eq("id", 1).maybeSingle();
    if (existing) {
      const { error } = await context.supabase.from("store_settings").update(data as any).eq("id", 1);
      if (error) throw error;
    } else {
      const { error } = await context.supabase.from("store_settings").insert({ id: 1, ...(data as any) });
      if (error) throw error;
    }
    return { ok: true };
  });

// ============ UPLOAD HELPER ============
export const createUploadUrl = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ bucket: z.enum(["product-images"]), path: z.string().min(2) }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { data: sig, error } = await context.supabase.storage.from(data.bucket).createSignedUploadUrl(data.path);
    if (error) throw error;
    const { data: pub } = context.supabase.storage.from(data.bucket).getPublicUrl(data.path);
    return { token: sig.token, path: sig.path, publicUrl: pub.publicUrl };
  });
