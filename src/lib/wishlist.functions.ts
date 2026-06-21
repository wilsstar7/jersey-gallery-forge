import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const listWishlist = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("wishlist_items")
      .select("id,product_id,created_at,product:products(id,slug,name,base_price,discount_price,club:clubs(name),images:product_images(url,is_primary,sort))")
      .eq("user_id", context.userId)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data ?? [];
  });

export const toggleWishlist = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ productId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: existing } = await context.supabase.from("wishlist_items").select("id").eq("user_id", context.userId).eq("product_id", data.productId).maybeSingle();
    if (existing) {
      await context.supabase.from("wishlist_items").delete().eq("id", existing.id);
      return { added: false };
    }
    await context.supabase.from("wishlist_items").insert({ user_id: context.userId, product_id: data.productId });
    return { added: true };
  });
