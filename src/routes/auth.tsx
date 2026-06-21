import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { SiteShell } from "@/components/SiteShell";
import { mergeGuestCart } from "@/lib/cart.functions";
import { getGuestCart, clearGuest } from "@/lib/guest-cart";

type Mode = "login" | "register" | "forgot";
const Schemas = {
  login: z.object({ email: z.string().email("Email tidak valid"), password: z.string().min(6, "Min 6 karakter") }),
  register: z.object({ full_name: z.string().min(2, "Nama terlalu pendek"), email: z.string().email("Email tidak valid"), password: z.string().min(8, "Min 8 karakter") }),
  forgot: z.object({ email: z.string().email("Email tidak valid") }),
};

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>) => ({ redirect: typeof s.redirect === "string" ? s.redirect : undefined, mode: (s.mode as Mode) ?? "login" }),
  head: () => ({ meta: [
    { title: "Masuk · The Locker Room" },
    { name: "description", content: "Masuk atau daftar akun The Locker Room untuk berbelanja jersey original." },
  ]}),
  component: AuthPage,
});

function AuthPage() {
  const search = useSearch({ from: "/auth" });
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>(search.mode);

  useEffect(() => { setMode(search.mode); }, [search.mode]);

  return (
    <SiteShell>
      <section className="container-swiss py-16 md:py-24">
        <div className="mx-auto max-w-md">
          <div className="text-center">
            <div className="eyebrow text-muted-foreground">Akun · The Locker Room</div>
            <h1 className="mt-3 text-3xl md:text-4xl font-bold tracking-tight">
              {mode === "login" && "Selamat datang kembali."}
              {mode === "register" && "Buat akun baru."}
              {mode === "forgot" && "Lupa password?"}
            </h1>
            <p className="mt-3 text-[15px] text-muted-foreground">
              {mode === "login" && "Masuk untuk melanjutkan belanja & melacak pesanan Anda."}
              {mode === "register" && "Daftar gratis dan nikmati pengalaman koleksi jersey original."}
              {mode === "forgot" && "Kami akan kirim tautan reset password ke email Anda."}
            </p>
          </div>

          <div className="mt-10 bg-background border border-border rounded-2xl p-6 md:p-8 shadow-sm">
            {mode !== "forgot" && (
              <>
                <button
                  type="button"
                  onClick={async () => {
                    const r = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
                    if (r.error) toast.error("Gagal masuk dengan Google");
                  }}
                  className="w-full inline-flex items-center justify-center gap-3 border border-border rounded-full py-3 text-[14px] font-semibold hover:bg-muted transition"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.07 5.07 0 0 1-2.2 3.33v2.77h3.56c2.08-1.92 3.28-4.74 3.28-8.11Z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.77c-.99.67-2.26 1.06-3.72 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.85A11 11 0 0 0 12 23Z"/><path fill="#FBBC05" d="M5.84 14.1A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.44.34-2.1V7.05H2.18A11 11 0 0 0 1 12c0 1.78.43 3.46 1.18 4.95l3.66-2.85Z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.05l3.66 2.85C6.71 7.31 9.14 5.38 12 5.38Z"/></svg>
                  Lanjutkan dengan Google
                </button>
                <div className="my-6 flex items-center gap-3 text-[11px] uppercase tracking-widest text-muted-foreground">
                  <div className="h-px flex-1 bg-border" /> atau <div className="h-px flex-1 bg-border" />
                </div>
              </>
            )}

            {mode === "login" && <LoginForm onSuccess={() => navigate({ to: search.redirect ?? "/account" })} />}
            {mode === "register" && <RegisterForm onSuccess={() => navigate({ to: search.redirect ?? "/account" })} />}
            {mode === "forgot" && <ForgotForm onBack={() => setMode("login")} />}

            <div className="mt-6 text-center text-[13px] text-muted-foreground">
              {mode === "login" && (<>Belum punya akun? <button onClick={() => setMode("register")} className="text-foreground font-semibold underline-offset-4 hover:underline">Daftar</button> · <button onClick={() => setMode("forgot")} className="text-foreground font-semibold underline-offset-4 hover:underline">Lupa password</button></>)}
              {mode === "register" && (<>Sudah punya akun? <button onClick={() => setMode("login")} className="text-foreground font-semibold underline-offset-4 hover:underline">Masuk</button></>)}
              {mode === "forgot" && (<button onClick={() => setMode("login")} className="text-foreground font-semibold underline-offset-4 hover:underline">Kembali ke masuk</button>)}
            </div>
          </div>

          <p className="mt-6 text-center text-[12px] text-muted-foreground">
            Dengan melanjutkan Anda menyetujui <Link to="/about" className="underline">Ketentuan</Link> & <Link to="/about" className="underline">Privasi</Link>.
          </p>
        </div>
      </section>
    </SiteShell>
  );
}

async function syncGuestCart() {
  const items = getGuestCart();
  if (items.length === 0) return;
  try {
    await mergeGuestCart({ data: { items: items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })) } });
    clearGuest();
  } catch {}
}

function LoginForm({ onSuccess }: { onSuccess: () => void }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(Schemas.login) });
  return (
    <form className="space-y-4" onSubmit={handleSubmit(async (v) => {
      const { error } = await supabase.auth.signInWithPassword(v);
      if (error) return toast.error(error.message);
      toast.success("Berhasil masuk");
      await syncGuestCart();
      onSuccess();
    })}>
      <Field label="Email" error={errors.email?.message}><input type="email" {...register("email")} className="input" /></Field>
      <Field label="Password" error={errors.password?.message}><input type="password" {...register("password")} className="input" /></Field>
      <button disabled={isSubmitting} className="btn-primary w-full">{isSubmitting ? "Memproses…" : "Masuk"}</button>
    </form>
  );
}

function RegisterForm({ onSuccess }: { onSuccess: () => void }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(Schemas.register) });
  return (
    <form className="space-y-4" onSubmit={handleSubmit(async (v) => {
      const { error } = await supabase.auth.signUp({ email: v.email, password: v.password, options: { emailRedirectTo: window.location.origin + "/auth", data: { full_name: v.full_name } } });
      if (error) return toast.error(error.message);
      toast.success("Akun dibuat. Cek email untuk verifikasi.");
      await syncGuestCart();
      onSuccess();
    })}>
      <Field label="Nama Lengkap" error={errors.full_name?.message}><input {...register("full_name")} className="input" /></Field>
      <Field label="Email" error={errors.email?.message}><input type="email" {...register("email")} className="input" /></Field>
      <Field label="Password" error={errors.password?.message}><input type="password" {...register("password")} className="input" /></Field>
      <button disabled={isSubmitting} className="btn-primary w-full">{isSubmitting ? "Memproses…" : "Daftar"}</button>
    </form>
  );
}

function ForgotForm({ onBack }: { onBack: () => void }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(Schemas.forgot) });
  return (
    <form className="space-y-4" onSubmit={handleSubmit(async (v) => {
      const { error } = await supabase.auth.resetPasswordForEmail(v.email, { redirectTo: window.location.origin + "/reset-password" });
      if (error) return toast.error(error.message);
      toast.success("Tautan reset terkirim. Cek email Anda.");
      onBack();
    })}>
      <Field label="Email" error={errors.email?.message}><input type="email" {...register("email")} className="input" /></Field>
      <button disabled={isSubmitting} className="btn-primary w-full">{isSubmitting ? "Mengirim…" : "Kirim tautan reset"}</button>
    </form>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-[12px] uppercase tracking-widest text-muted-foreground">{label}</span>
      <div className="mt-1.5">{children}</div>
      {error && <span className="mt-1 block text-[12px] text-destructive">{error}</span>}
    </label>
  );
}
