import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Trash2, Star, StarOff, Upload } from "lucide-react";
import {
  getAdminProduct, upsertProduct, upsertVariants, listAdminCategories, listAdminClubs,
  saveProductImage, deleteProductImage, setPrimaryImage, createUploadUrl,
} from "@/lib/admin.functions";
import { supabase } from "@/integrations/supabase/client";
import { AdminShell } from "@/components/admin/AdminShell";

export const Route = createFileRoute("/_authenticated/admin/products/$id")({
  component: ProductEdit,
});

type Variant = { id?: string; size: string; sku?: string | null; stock: number; price_override?: number | null; _new?: boolean };

function ProductEdit() {
  const { id } = Route.useParams();
  const isNew = id === "new";
  const navigate = useNavigate();
  const qc = useQueryClient();
  const getFn = useServerFn(getAdminProduct);
  const upsertFn = useServerFn(upsertProduct);
  const upsertVarFn = useServerFn(upsertVariants);
  const catsFn = useServerFn(listAdminCategories);
  const clubsFn = useServerFn(listAdminClubs);
  const saveImgFn = useServerFn(saveProductImage);
  const delImgFn = useServerFn(deleteProductImage);
  const setPrimaryFn = useServerFn(setPrimaryImage);
  const uploadFn = useServerFn(createUploadUrl);

  const data = useQuery({ queryKey: ["admin", "product", id], queryFn: () => isNew ? Promise.resolve(null) : getFn({ data: { id } }), enabled: !isNew });
  const cats = useQuery({ queryKey: ["admin", "cats"], queryFn: () => catsFn() });
  const clubs = useQuery({ queryKey: ["admin", "clubs"], queryFn: () => clubsFn() });

  const [form, setForm] = useState<any>({
    slug: "", name: "", club_id: "", category_id: "", season: "", version: "fan", brand: "",
    player_name: "", base_price: 0, discount_price: null, description: "", authenticity_info: "",
    specs: {}, status: "active", is_featured: false, is_new_arrival: false, is_best_seller: false, is_vintage: false,
    seo_title: "", seo_description: "",
  });
  const [variants, setVariants] = useState<Variant[]>([]);
  const [deletedVar, setDeletedVar] = useState<string[]>([]);
  const [specsText, setSpecsText] = useState("");

  useEffect(() => {
    if (data.data) {
      const p = (data.data as any).product;
      setForm({
        ...p,
        club_id: p.club_id ?? "", category_id: p.category_id ?? "",
        season: p.season ?? "", version: p.version ?? "fan", brand: p.brand ?? "",
        player_name: p.player_name ?? "", discount_price: p.discount_price, description: p.description ?? "",
        authenticity_info: p.authenticity_info ?? "", specs: p.specs ?? {},
        seo_title: p.seo_title ?? "", seo_description: p.seo_description ?? "",
      });
      setVariants((data.data as any).variants);
      setSpecsText(Object.entries(p.specs ?? {}).map(([k, v]) => `${k}: ${v}`).join("\n"));
    }
  }, [data.data]);

  const upsert = useMutation({
    mutationFn: async () => {
      const specs: Record<string, string> = {};
      for (const line of specsText.split("\n")) {
        const [k, ...rest] = line.split(":");
        if (k && rest.length) specs[k.trim()] = rest.join(":").trim();
      }
      const payload: any = {
        ...form, specs,
        club_id: form.club_id || null, category_id: form.category_id || null,
        discount_price: form.discount_price ? Number(form.discount_price) : null,
        base_price: Number(form.base_price),
      };
      if (!isNew) payload.id = id;
      const res = await upsertFn({ data: payload });
      // sync variants
      const vars = variants.map((v) => ({ id: v._new ? undefined : v.id, size: v.size, sku: v.sku || null, stock: Number(v.stock), price_override: v.price_override ? Number(v.price_override) : null }));
      await upsertVarFn({ data: { product_id: res.id, variants: vars, deleted: deletedVar } });
      return res;
    },
    onSuccess: (res) => {
      toast.success("Produk tersimpan");
      qc.invalidateQueries({ queryKey: ["admin", "products"] });
      qc.invalidateQueries({ queryKey: ["admin", "product"] });
      if (isNew) navigate({ to: "/admin/products/$id", params: { id: res.id } });
    },
    onError: (e: any) => toast.error(e?.message ?? "Gagal menyimpan"),
  });

  const onUploadImage = async (file: File) => {
    if (isNew) { toast.error("Simpan produk dulu sebelum upload gambar"); return; }
    const path = `${id}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, "_")}`;
    const sig = await uploadFn({ data: { bucket: "product-images", path } });
    const up = await supabase.storage.from("product-images").uploadToSignedUrl(sig.path, sig.token, file);
    if (up.error) { toast.error(up.error.message); return; }
    await saveImgFn({ data: { product_id: id, url: sig.publicUrl, alt: form.name, is_primary: ((data.data as any)?.images?.length ?? 0) === 0 } });
    qc.invalidateQueries({ queryKey: ["admin", "product", id] });
    toast.success("Gambar diunggah");
  };

  const images = (data.data as any)?.images ?? [];

  return (
    <AdminShell title={isNew ? "Produk Baru" : form.name || "Produk"} actions={<Link to="/admin/products" className="btn-secondary">← Kembali</Link>}>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white border border-neutral-200 rounded-lg p-5">
            <div className="text-xs uppercase tracking-[0.18em] text-neutral-500 mb-4">Informasi Dasar</div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Nama"><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value, slug: form.slug || e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") })} className="input w-full" /></Field>
              <Field label="Slug"><input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="input w-full" /></Field>
              <Field label="Klub">
                <select value={form.club_id ?? ""} onChange={(e) => setForm({ ...form, club_id: e.target.value })} className="input w-full">
                  <option value="">—</option>
                  {(clubs.data ?? []).map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </Field>
              <Field label="Kategori">
                <select value={form.category_id ?? ""} onChange={(e) => setForm({ ...form, category_id: e.target.value })} className="input w-full">
                  <option value="">—</option>
                  {(cats.data ?? []).map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </Field>
              <Field label="Musim"><input value={form.season ?? ""} onChange={(e) => setForm({ ...form, season: e.target.value })} className="input w-full" placeholder="2024/25" /></Field>
              <Field label="Versi">
                <select value={form.version ?? "fan"} onChange={(e) => setForm({ ...form, version: e.target.value })} className="input w-full">
                  <option value="fan">Fan</option><option value="player">Player</option><option value="retro">Retro</option><option value="vintage">Vintage</option>
                </select>
              </Field>
              <Field label="Brand"><input value={form.brand ?? ""} onChange={(e) => setForm({ ...form, brand: e.target.value })} className="input w-full" /></Field>
              <Field label="Player Name (opsional)"><input value={form.player_name ?? ""} onChange={(e) => setForm({ ...form, player_name: e.target.value })} className="input w-full" /></Field>
              <Field label="Harga Dasar"><input type="number" value={form.base_price} onChange={(e) => setForm({ ...form, base_price: e.target.value })} className="input w-full" /></Field>
              <Field label="Harga Diskon (opsional)"><input type="number" value={form.discount_price ?? ""} onChange={(e) => setForm({ ...form, discount_price: e.target.value })} className="input w-full" /></Field>
            </div>
            <div className="grid grid-cols-1 gap-3 mt-3">
              <Field label="Deskripsi"><textarea rows={4} value={form.description ?? ""} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input w-full" /></Field>
              <Field label="Info Autentikasi"><textarea rows={3} value={form.authenticity_info ?? ""} onChange={(e) => setForm({ ...form, authenticity_info: e.target.value })} className="input w-full" /></Field>
              <Field label="Spesifikasi (satu per baris, format: kunci: nilai)">
                <textarea rows={5} value={specsText} onChange={(e) => setSpecsText(e.target.value)} className="input w-full font-mono text-xs" placeholder="Material: Polyester\nFit: Regular" />
              </Field>
            </div>
          </div>

          <div className="bg-white border border-neutral-200 rounded-lg p-5">
            <div className="text-xs uppercase tracking-[0.18em] text-neutral-500 mb-4">Varian Ukuran</div>
            <table className="w-full text-sm">
              <thead className="text-xs text-neutral-500"><tr><th className="text-left">Ukuran</th><th className="text-left">SKU</th><th className="text-right">Stok</th><th className="text-right">Harga Override</th><th></th></tr></thead>
              <tbody>
                {variants.map((v, idx) => (
                  <tr key={v.id ?? idx} className="border-t border-neutral-100">
                    <td className="py-1.5"><input value={v.size} onChange={(e) => setVariants(variants.map((x, i) => i === idx ? { ...x, size: e.target.value } : x))} className="input w-20" /></td>
                    <td><input value={v.sku ?? ""} onChange={(e) => setVariants(variants.map((x, i) => i === idx ? { ...x, sku: e.target.value } : x))} className="input w-32" /></td>
                    <td className="text-right"><input type="number" value={v.stock} onChange={(e) => setVariants(variants.map((x, i) => i === idx ? { ...x, stock: Number(e.target.value) } : x))} className="input w-20 text-right" /></td>
                    <td className="text-right"><input type="number" value={v.price_override ?? ""} onChange={(e) => setVariants(variants.map((x, i) => i === idx ? { ...x, price_override: e.target.value ? Number(e.target.value) : null } : x))} className="input w-28 text-right" /></td>
                    <td className="text-right"><button onClick={() => { if (v.id && !v._new) setDeletedVar([...deletedVar, v.id]); setVariants(variants.filter((_, i) => i !== idx)); }} className="text-red-600"><Trash2 className="h-4 w-4" /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <button onClick={() => setVariants([...variants, { size: "", stock: 0, _new: true }])} className="btn-secondary text-xs mt-3">+ Tambah Ukuran</button>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="bg-white border border-neutral-200 rounded-lg p-5">
            <div className="text-xs uppercase tracking-[0.18em] text-neutral-500 mb-3">Status & Flag</div>
            <Field label="Status">
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="input w-full">
                <option value="active">Active</option><option value="draft">Draft</option><option value="archived">Archived</option>
              </select>
            </Field>
            <div className="space-y-1 mt-3 text-sm">
              {[["is_featured", "Featured"], ["is_new_arrival", "New Arrival"], ["is_best_seller", "Best Seller"], ["is_vintage", "Vintage"]].map(([k, l]) => (
                <label key={k} className="flex items-center gap-2"><input type="checkbox" checked={!!form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.checked })} /> {l}</label>
              ))}
            </div>
          </div>

          <div className="bg-white border border-neutral-200 rounded-lg p-5">
            <div className="text-xs uppercase tracking-[0.18em] text-neutral-500 mb-3">Gambar</div>
            {isNew ? (
              <div className="text-xs text-neutral-500">Simpan produk dulu untuk mengunggah gambar.</div>
            ) : (
              <>
                <label className="btn-secondary w-full text-center cursor-pointer flex items-center justify-center gap-2 text-sm">
                  <Upload className="h-4 w-4" /> Unggah Gambar
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) onUploadImage(f); e.currentTarget.value = ""; }} />
                </label>
                <div className="grid grid-cols-2 gap-2 mt-3">
                  {images.map((img: any) => (
                    <div key={img.id} className="relative group">
                      <img src={img.url} alt={img.alt} className="w-full h-24 object-cover rounded border" />
                      {img.is_primary && <span className="absolute top-1 left-1 bg-amber-400 text-[10px] px-1 rounded">UTAMA</span>}
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-1 transition rounded">
                        {!img.is_primary && <button onClick={() => setPrimaryFn({ data: { image_id: img.id, product_id: id } }).then(() => qc.invalidateQueries({ queryKey: ["admin", "product", id] }))} className="bg-white p-1 rounded"><Star className="h-3 w-3" /></button>}
                        <button onClick={() => { if (confirm("Hapus gambar?")) delImgFn({ data: { id: img.id } }).then(() => qc.invalidateQueries({ queryKey: ["admin", "product", id] })); }} className="bg-white p-1 rounded text-red-600"><Trash2 className="h-3 w-3" /></button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="bg-white border border-neutral-200 rounded-lg p-5">
            <div className="text-xs uppercase tracking-[0.18em] text-neutral-500 mb-3">SEO</div>
            <Field label="Title"><input value={form.seo_title ?? ""} onChange={(e) => setForm({ ...form, seo_title: e.target.value })} className="input w-full" /></Field>
            <Field label="Description"><textarea rows={3} value={form.seo_description ?? ""} onChange={(e) => setForm({ ...form, seo_description: e.target.value })} className="input w-full mt-2" /></Field>
          </div>

          <button onClick={() => upsert.mutate()} disabled={upsert.isPending} className="btn-primary w-full">{upsert.isPending ? "Menyimpan…" : "Simpan Produk"}</button>
        </aside>
      </div>
    </AdminShell>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><span className="text-xs text-neutral-600 mb-1 block">{label}</span>{children}</label>;
}
