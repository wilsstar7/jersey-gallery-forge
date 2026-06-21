import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

function publicClient() {
  return createClient<Database>(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
  });
}

const CreateOrder = z.object({
  recipient_name: z.string().min(2).max(100),
  phone: z.string().min(6).max(20),
  email: z.string().email(),
  note: z.string().max(500).optional().default(""),
  province: z.string().min(2),
  city: z.string().min(2),
  district: z.string().min(2),
  postal_code: z.string().min(3),
  address_line: z.string().min(5),
  courier: z.string().min(2),
  courier_service: z.string().min(2),
  shipping_cost: z.number().nonnegative(),
  payment_method: z.enum(["bank_transfer", "qris", "va", "ewallet", "cc", "paylater"]).default("bank_transfer"),
  items: z.array(z.object({ variant_id: z.string().uuid(), quantity: z.number().int().min(1).max(20) })).min(1),
});

export const createOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => CreateOrder.parse(d))
  .handler(async ({ data, context }) => {
    const { data: res, error } = await context.supabase.rpc("create_order", {
      p_recipient: data.recipient_name,
      p_phone: data.phone,
      p_email: data.email,
      p_note: data.note ?? "",
      p_province: data.province,
      p_city: data.city,
      p_district: data.district,
      p_postal: data.postal_code,
      p_address: data.address_line,
      p_courier: data.courier,
      p_courier_service: data.courier_service,
      p_shipping_cost: data.shipping_cost,
      p_payment_method: data.payment_method,
      p_items: data.items,
    });
    if (error) throw error;
    const row = Array.isArray(res) ? res[0] : res;
    return row as { order_number: string; order_id: string };
  });

export const listMyOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.from("orders").select("id,order_number,grand_total,payment_status,fulfillment_status,created_at").eq("user_id", context.userId).order("created_at", { ascending: false });
    if (error) throw error;
    return data ?? [];
  });

export const getMyOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ orderNumber: z.string() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: order, error } = await context.supabase.from("orders").select("*").eq("order_number", data.orderNumber).eq("user_id", context.userId).maybeSingle();
    if (error) throw error;
    if (!order) return null;
    const [items, proofs, history] = await Promise.all([
      context.supabase.from("order_items").select("*").eq("order_id", order.id),
      context.supabase.from("payment_proofs").select("*").eq("order_id", order.id).order("uploaded_at", { ascending: false }),
      context.supabase.from("order_status_history").select("*").eq("order_id", order.id).order("created_at", { ascending: true }),
    ]);
    return { order, items: items.data ?? [], proofs: proofs.data ?? [], history: history.data ?? [] };
  });

export const uploadPaymentProof = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    order_id: z.string().uuid(),
    sender_name: z.string().min(2).max(100),
    sender_bank: z.string().min(2).max(50),
    amount: z.number().positive(),
    note: z.string().max(300).optional().default(""),
    image_path: z.string().min(3),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("payment_proofs").insert({
      order_id: data.order_id,
      sender_name: data.sender_name,
      sender_bank: data.sender_bank,
      amount: data.amount,
      note: data.note,
      image_url: data.image_path,
    });
    if (error) throw error;
    await context.supabase.from("orders").update({ payment_status: "awaiting_verification" }).eq("id", data.order_id).eq("user_id", context.userId);
    await context.supabase.from("order_status_history").insert({ order_id: data.order_id, status: "awaiting_verification", note: "Bukti pembayaran diunggah, menunggu verifikasi admin" });
    return { ok: true };
  });

export const trackOrder = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ orderNumber: z.string().min(6), email: z.string().email() }).parse(d))
  .handler(async ({ data }) => {
    const s = publicClient();
    const { data: order } = await s.from("orders").select("order_number,recipient_name,email,courier,courier_service,tracking_number,courier_tracking_url,payment_status,fulfillment_status,grand_total,created_at,paid_at,shipped_at,delivered_at").eq("order_number", data.orderNumber).eq("email", data.email).maybeSingle();
    if (!order) return { found: false as const };
    const { data: history } = await s.from("order_status_history").select("status,note,created_at").in("order_id", []);
    // history requires order id; fetch via separate query
    const { data: full } = await s.from("orders").select("id").eq("order_number", data.orderNumber).eq("email", data.email).maybeSingle();
    let hist: any[] = [];
    if (full) {
      const r = await s.from("order_status_history").select("status,note,created_at").eq("order_id", full.id).order("created_at", { ascending: true });
      hist = r.data ?? [];
    }
    return { found: true as const, order, history: hist };
  });

export const getStoreSettings = createServerFn({ method: "GET" }).handler(async () => {
  const s = publicClient();
  const { data } = await s.from("store_settings").select("*").eq("id", 1).maybeSingle();
  return data;
});
