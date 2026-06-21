import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const listCart = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("cart_items")
      .select("id,variant_id,quantity,saved_for_later,variant:product_variants(id,size,stock,price_override,product:products(id,slug,name,base_price,discount_price,images:product_images(url,is_primary,sort)))")
      .eq("user_id", context.userId)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data ?? [];
  });

export const addToCart = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ variantId: z.string().uuid(), quantity: z.number().int().min(1).max(20).default(1) }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: existing } = await context.supabase.from("cart_items").select("id,quantity").eq("user_id", context.userId).eq("variant_id", data.variantId).maybeSingle();
    if (existing) {
      const { error } = await context.supabase.from("cart_items").update({ quantity: existing.quantity + data.quantity, saved_for_later: false }).eq("id", existing.id);
      if (error) throw error;
    } else {
      const { error } = await context.supabase.from("cart_items").insert({ user_id: context.userId, variant_id: data.variantId, quantity: data.quantity });
      if (error) throw error;
    }
    return { ok: true };
  });

export const updateCartQty = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid(), quantity: z.number().int().min(1).max(20) }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("cart_items").update({ quantity: data.quantity }).eq("id", data.id).eq("user_id", context.userId);
    if (error) throw error;
    return { ok: true };
  });

export const removeCartItem = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await context.supabase.from("cart_items").delete().eq("id", data.id).eq("user_id", context.userId);
    return { ok: true };
  });

export const toggleSaveLater = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid(), saved: z.boolean() }).parse(d))
  .handler(async ({ data, context }) => {
    await context.supabase.from("cart_items").update({ saved_for_later: data.saved }).eq("id", data.id).eq("user_id", context.userId);
    return { ok: true };
  });

export const mergeGuestCart = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ items: z.array(z.object({ variantId: z.string().uuid(), quantity: z.number().int().min(1).max(20) })) }).parse(d))
  .handler(async ({ data, context }) => {
    for (const it of data.items) {
      const { data: existing } = await context.supabase.from("cart_items").select("id,quantity").eq("user_id", context.userId).eq("variant_id", it.variantId).maybeSingle();
      if (existing) {
        await context.supabase.from("cart_items").update({ quantity: Math.min(20, existing.quantity + it.quantity) }).eq("id", existing.id);
      } else {
        await context.supabase.from("cart_items").insert({ user_id: context.userId, variant_id: it.variantId, quantity: it.quantity });
      }
    }
    return { ok: true };
  });
