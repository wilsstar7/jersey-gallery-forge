import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const Address = z.object({
  label: z.string().min(1).max(60),
  recipient_name: z.string().min(2).max(100),
  phone: z.string().min(6).max(20),
  province: z.string().min(2).max(80),
  city: z.string().min(2).max(80),
  district: z.string().min(2).max(80),
  postal_code: z.string().min(3).max(15),
  address_line: z.string().min(5).max(300),
  is_default: z.boolean().default(false),
});

export const listAddresses = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.from("addresses").select("*").eq("user_id", context.userId).order("is_default", { ascending: false }).order("created_at", { ascending: false });
    if (error) throw error;
    return data ?? [];
  });

export const upsertAddress = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => Address.extend({ id: z.string().uuid().optional() }).parse(d))
  .handler(async ({ data, context }) => {
    const { id, is_default, ...rest } = data;
    if (is_default) {
      await context.supabase.from("addresses").update({ is_default: false }).eq("user_id", context.userId);
    }
    if (id) {
      const { error } = await context.supabase.from("addresses").update({ ...rest, is_default }).eq("id", id).eq("user_id", context.userId);
      if (error) throw error;
      return { id };
    }
    const { data: inserted, error } = await context.supabase.from("addresses").insert({ ...rest, is_default, user_id: context.userId }).select("id").single();
    if (error) throw error;
    return { id: inserted.id };
  });

export const deleteAddress = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await context.supabase.from("addresses").delete().eq("id", data.id).eq("user_id", context.userId);
    return { ok: true };
  });
