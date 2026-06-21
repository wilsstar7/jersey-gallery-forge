import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { getProfile, updateProfile } from "@/lib/profile.functions";

export const Route = createFileRoute("/_authenticated/account/profile")({
  component: ProfilePage,
});

const Schema = z.object({ full_name: z.string().min(2), phone: z.string().max(20).optional().nullable() });

function ProfilePage() {
  const q = useQuery({ queryKey: ["profile"], queryFn: () => getProfile() });
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(Schema) });

  useEffect(() => { if (q.data) reset({ full_name: q.data.full_name ?? "", phone: q.data.phone ?? "" }); }, [q.data, reset]);

  const mut = useMutation({
    mutationFn: (v: any) => updateProfile({ data: v }),
    onSuccess: () => toast.success("Profil diperbarui"),
  });

  return (
    <div>
      <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Profil</h1>
      <form className="mt-8 max-w-lg space-y-4" onSubmit={handleSubmit((v) => mut.mutate(v))}>
        <label className="block">
          <span className="text-[12px] uppercase tracking-widest text-muted-foreground">Nama Lengkap</span>
          <input className="input mt-1.5" {...register("full_name")} />
          {errors.full_name && <span className="text-[12px] text-destructive">{errors.full_name.message}</span>}
        </label>
        <label className="block">
          <span className="text-[12px] uppercase tracking-widest text-muted-foreground">Nomor HP</span>
          <input className="input mt-1.5" {...register("phone")} />
        </label>
        <button disabled={isSubmitting || mut.isPending} className="btn-primary">{mut.isPending ? "Menyimpan…" : "Simpan Perubahan"}</button>
      </form>
    </div>
  );
}
