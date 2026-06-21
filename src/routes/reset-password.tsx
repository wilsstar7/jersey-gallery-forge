import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { SiteShell } from "@/components/SiteShell";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "Reset Password · The Locker Room" }] }),
  component: ResetPassword,
});

const Schema = z.object({ password: z.string().min(8, "Minimal 8 karakter") });

function ResetPassword() {
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(Schema) });

  return (
    <SiteShell>
      <section className="container-swiss py-20">
        <div className="mx-auto max-w-md bg-background border border-border rounded-2xl p-8">
          <h1 className="text-2xl font-bold">Atur password baru</h1>
          <p className="mt-2 text-sm text-muted-foreground">Masukkan password baru Anda di bawah ini.</p>
          <form className="mt-6 space-y-4" onSubmit={handleSubmit(async (v) => {
            const { error } = await supabase.auth.updateUser({ password: v.password });
            if (error) return toast.error(error.message);
            toast.success("Password diperbarui");
            navigate({ to: "/account" });
          })}>
            <label className="block">
              <span className="text-[12px] uppercase tracking-widest text-muted-foreground">Password baru</span>
              <input type="password" {...register("password")} className="input mt-1.5" />
              {errors.password && <span className="text-[12px] text-destructive">{errors.password.message}</span>}
            </label>
            <button disabled={isSubmitting} className="btn-primary w-full">Simpan password</button>
          </form>
        </div>
      </section>
    </SiteShell>
  );
}
