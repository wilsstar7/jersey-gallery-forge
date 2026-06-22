# Admin Dashboard — Fase 2

Membangun area admin di `/admin/*` di atas schema yang sudah ada. Akses dibatasi role `admin` (sudah ada enum + `has_role` + tabel `user_roles`). Bahasa Indonesia, gaya Swiss/editorial yang sama.

## Akses & layout

- Layout baru `src/routes/_authenticated/admin/route.tsx` — gate tambahan: cek `has_role(auth.uid(),'admin')` via server fn; non-admin diarahkan ke `/account`.
- Shell admin: sidebar kiri (Dashboard, Pesanan, Produk, Kategori & Klub, Voucher, Review, Pengaturan Toko) + topbar (user, logout, link ke storefront). Pakai `Sidebar` shadcn dengan collapsible.
- Promosi admin awal: instruksi SQL singkat di akhir (insert `user_roles` role `admin` untuk email user).

## Halaman

1. **`/admin`** — Dashboard ringkas
   - KPI: total pesanan hari ini/30 hari, pesanan menunggu pembayaran, menunggu verifikasi bukti, perlu dikirim, revenue 30 hari, AOV, stok menipis (<5), produk terlaris 7 hari.
   - 2 chart sederhana (revenue per hari 30d, jumlah pesanan per status) — pakai `recharts` (sudah terpasang via shadcn chart).
   - Daftar 10 pesanan terbaru + 10 review terbaru menunggu approval.

2. **`/admin/orders`** — Daftar pesanan
   - Tabel: nomor, tanggal, customer, total, payment status, fulfillment status, kurir.
   - Filter: status pembayaran, status fulfillment, kurir, tanggal, search nomor/email.
   - Pagination, sort.
   - Detail `/admin/orders/$orderNumber`:
     - Ringkasan + alamat + items snapshot + timeline status.
     - Bukti transfer (lihat gambar via signed URL, tombol Verifikasi / Tolak → update `payment_proofs.status`, `orders.payment_status='paid'`, `paid_at`, push ke `order_status_history` + `notifications`).
     - Tombol ubah fulfillment: `processing` → `shipped` (input tracking_number + courier_tracking_url) → `delivered`. Setiap perubahan menambah entri `order_status_history` + notifikasi.
     - Tombol batalkan pesanan (kembalikan stok variant) untuk status `pending/paid` (sebelum shipped).

3. **`/admin/products`** — CRUD produk
   - Tabel: gambar utama, nama, klub, kategori, versi, harga, stok total, status, flag.
   - Tombol "Produk baru" → form (`/admin/products/new`) & edit (`/admin/products/$id`):
     - Field: name (auto slug), club, category, season, version, brand, player_name, base_price, discount_price, description (textarea), authenticity_info, specs (key-value editor → jsonb), status, flags (featured/new/best/vintage), seo_title/description.
     - Galeri gambar: upload multi ke bucket `product-images` (admin only), set primary, urutkan (drag), hapus.
     - Varian (ukuran): tabel inline add/edit/hapus (size, sku, stock, price_override).
   - Duplikat & hapus (soft via `status='archived'`).

4. **`/admin/categories`** — CRUD kategori (slug, name, parent, sort) + **`/admin/clubs`** CRUD klub (slug, name, country, league, logo upload).

5. **`/admin/vouchers`** — Voucher baru (perlu tabel baru)
   - Tabel `vouchers`: code (unique), type enum `percent|fixed`, value, min_subtotal, max_discount, starts_at, ends_at, usage_limit, used_count, is_active.
   - Tabel `voucher_redemptions`: voucher_id, order_id, user_id, amount, created_at.
   - Tambah kolom `orders.voucher_code`, `orders.discount` (sudah ada `discount`), aktivasi voucher saat checkout (Fase 1 sudah kirim `discount=0` — tetap kompatibel; checkout UI belum diubah di fase ini, hanya backend & admin CRUD siap).
   - Admin CRUD + tabel statistik penggunaan.

6. **`/admin/reviews`** — Moderasi
   - Filter: pending/approved, rating, produk.
   - Aksi: approve, unapprove, hapus.

7. **`/admin/settings`** — Pengaturan toko
   - Edit `store_settings` (1 row): nama toko, alamat, kontak, daftar rekening bank (jsonb: bank, atas nama, nomor), instruksi pembayaran, jam operasional, pesan banner sticky.

## Database (migration baru)

```sql
create table public.vouchers (...);
create table public.voucher_redemptions (...);
-- GRANT untuk authenticated (admin via policy has_role) + service_role
-- RLS: SELECT publik untuk voucher aktif (anon+authenticated) agar bisa divalidasi
--      di checkout; INSERT/UPDATE/DELETE hanya admin via has_role
-- voucher_redemptions: SELECT owner + admin; INSERT lewat server fn
```

Tidak ada perubahan pada tabel inti lain — semua aksi admin lewat server fn yang menjalankan operasi via `requireSupabaseAuth` + cek `has_role(userId,'admin')`. Untuk operasi yang butuh bypass RLS (mis. ubah pesanan user lain) dipakai dynamic `await import('@/integrations/supabase/client.server')` di dalam handler **setelah** verifikasi role.

Storage: tambahkan policy admin pada bucket `product-images` (insert/update/delete via `has_role`). `payment-proofs` admin SELECT semua via `has_role` (sudah ada policy admin? — pastikan ada).

## Server functions baru (`src/lib/admin.functions.ts`)

- `requireAdmin` helper (server-side, cek `has_role`).
- `listAdminOrders`, `getAdminOrder`, `verifyPaymentProof`, `rejectPaymentProof`, `updateFulfillment`, `cancelOrder`.
- `listAdminProducts`, `upsertProduct`, `deleteProduct`, `uploadProductImage` (signed upload), `reorderImages`, `upsertVariants`.
- `upsertCategory`, `deleteCategory`, `upsertClub`, `deleteClub`.
- `listVouchers`, `upsertVoucher`, `deleteVoucher`, `getVoucherStats`.
- `listAdminReviews`, `moderateReview`.
- `getStoreSettings`, `updateStoreSettings`.
- `getDashboardStats` (KPI + chart data dalam 1 fn).

Semua server fn pakai `requireSupabaseAuth` + di awal handler:
```ts
const { data: ok } = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
if (!ok) throw new Error('Forbidden');
```

## UI components baru

`AdminShell`, `AdminSidebar`, `StatCard`, `DataTable` (wrapper TanStack Table ringan dengan filter+pagination), `OrderStatusBadge`, `PaymentStatusBadge`, `ImageUploader` (multi + drag sort), `VariantEditor`, `SpecsEditor` (jsonb key/value), `ConfirmDialog`.

Form pakai React Hook Form + Zod. Tabel pakai TanStack Table (sudah dependency umum, install bila belum).

## Out of scope (eksplisit)

Multi-admin role granular, audit log lengkap, refund flow, ekspor CSV, gudang multi-lokasi, payment gateway integration, reward point, blog CMS.

## Urutan eksekusi

1. Migrasi: tabel `vouchers` + `voucher_redemptions`, storage policy admin, pastikan `payment-proofs` admin SELECT.
2. `admin.functions.ts` + helper `requireAdmin`.
3. Layout & sidebar admin + halaman Dashboard (stats).
4. Pesanan: list + detail + verifikasi bukti + fulfillment.
5. Produk: list + form + galeri + varian.
6. Kategori, Klub, Settings.
7. Voucher CRUD.
8. Review moderasi.
9. Polish: empty state, loading skeleton, toast, konfirmasi destruktif, mobile QA.

Setelah disetujui, langsung mulai dari langkah 1 (migrasi).