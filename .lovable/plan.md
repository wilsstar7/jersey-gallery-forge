
# The Locker Room — Customer E-Commerce Build (Fase 1)

Membangun toko jersey end-to-end di atas landing page yang sudah ada, memakai **Lovable Cloud** (Postgres + Auth + Storage) dan alur pembayaran **transfer bank manual** (mudah di-swap ke gateway nanti). Admin dashboard, blog CMS, voucher, return, dan reward point sengaja **tidak** termasuk di fase ini — akan dibangun setelah customer flow stabil dan katalog terisi.

## Tujuan fase ini

1. Pengunjung bisa menjelajah katalog jersey, melihat detail, dan menambah ke wishlist/cart.
2. User bisa daftar/login (Email + Google), kelola alamat, dan checkout sampai upload bukti transfer.
3. User & guest bisa melacak status pesanan via nomor + email.
4. Semua copy Bahasa Indonesia, gaya Swiss/editorial yang sama dengan landing page.

## Halaman yang dibangun

**Publik**
- `/` landing (existing — tidak diubah, hanya CTA-nya disambungkan ke route baru)
- `/shop` katalog: filter (kategori, klub, liga, musim, versi, ukuran, harga), search, sort, pagination
- `/product/$slug` detail: galeri + zoom, pilih size, stok, spec, autentikasi, related, reviews, wishlist, share, recently viewed
- `/track` lacak pesanan via nomor + email
- `/about`, `/faq`, `/contact` (statis, tone premium)

**Auth** (`/auth`)
- Register, Login, Forgot Password, Reset Password
- Google OAuth via Lovable broker
- (OTP via email link Supabase, bukan SMS — sesuai default Cloud)

**User area** (`_authenticated/`)
- `/cart` keranjang: ubah qty, hapus, save-for-later, ringkasan
- `/wishlist`
- `/checkout` 4 langkah (Penerima → Alamat → Kurir → Pembayaran) dengan progress stepper
- `/order/$orderNumber` konfirmasi + countdown + upload bukti transfer
- `/account` overview (pesanan aktif, wishlist count, alamat default)
- `/account/orders`, `/account/orders/$orderNumber` (riwayat, invoice, tracking, tombol review)
- `/account/addresses` CRUD alamat
- `/account/profile`
- `/account/notifications`

## Skema database (Lovable Cloud)

Semua tabel public dengan GRANT + RLS lengkap. Roles via tabel `user_roles` + enum `app_role` (`customer`, `admin`) + fungsi `has_role` SECURITY DEFINER (siap dipakai admin di fase berikutnya).

- `profiles` (id=auth.users, full_name, phone, avatar_url)
- `addresses` (user_id, label, recipient_name, phone, province, city, district, postal_code, address_line, is_default)
- `categories` (slug, name, parent_id, sort) — Club / National Team / Vintage / Retro / Player Edition / Fan Version / Accessories
- `clubs` (slug, name, country, league, logo_url)
- `products` (slug, name, club_id, category_id, season, version[player/fan], brand, base_price, discount_price, description, specs jsonb, authenticity_info, is_featured, is_new_arrival, is_best_seller, is_vintage, status, seo_title, seo_description, created_at)
- `product_images` (product_id, url, alt, sort, is_primary)
- `product_variants` (product_id, size, sku, stock, price_override)
- `wishlist_items` (user_id, product_id, unique)
- `cart_items` (user_id, variant_id, quantity)
- `reviews` (product_id, user_id, rating, title, body, is_approved)
- `orders` (order_number "TLR-YYYYMMDD-XXXXXX", user_id nullable untuk guest tracking, recipient_name, phone, email, note, address snapshot fields, courier, courier_service, shipping_cost, subtotal, discount, grand_total, payment_method default 'bank_transfer', payment_status enum, fulfillment_status enum, tracking_number, courier_tracking_url, paid_at, shipped_at, delivered_at)
- `order_items` (order_id, variant_id, product snapshot: name, slug, image, size, unit_price, quantity)
- `payment_proofs` (order_id, sender_name, sender_bank, amount, note, image_url, uploaded_at, reviewed_at, status)
- `order_status_history` (order_id, status, note, created_at) — untuk timeline tracking
- `notifications` (user_id, type, title, body, link, read_at)

Storage buckets:
- `product-images` (public read)
- `payment-proofs` (private; RLS: pemilik order + admin)
- `avatars` (public)

RLS ringkas:
- `products`, `product_images`, `product_variants`, `categories`, `clubs`, `reviews(is_approved=true)` → SELECT untuk `anon` + `authenticated`.
- `cart_items`, `wishlist_items`, `addresses`, `profiles`, `notifications` → owner-only via `auth.uid()`.
- `orders` & `order_items` → owner-only SELECT; INSERT lewat server function. Guest tracking lewat server function yang verifikasi `order_number + email`.
- `payment_proofs` → owner INSERT/SELECT; admin via `has_role`.

Seed migration: 6–8 kategori, ~10 klub, ~24 produk demo (pakai gambar yang sudah di-generate untuk landing + beberapa tambahan), 1 admin role grant via instruksi manual di pesan akhir.

## Arsitektur server

- `createServerFn` untuk semua read/write app (katalog publik pakai server publishable client + policy `TO anon`; user-scoped pakai `requireSupabaseAuth`).
- Order creation, generate `order_number`, decrement stock, snapshot harga — dalam satu server fn transaksional (RPC Postgres).
- Tracking publik: server fn tanpa auth yang minta `order_number + email`.
- Upload bukti transfer: signed upload ke bucket `payment-proofs` lewat server fn user-scoped.
- Public route loaders hanya panggil server fn publik (hindari prerender 401).
- Halaman akun di bawah `_authenticated/` (layout integration-managed).

## State & data

- TanStack Query untuk semua data (sesuai template). `queryOptions` per resource.
- Cart & wishlist: source of truth di DB untuk user login; **guest cart** di `localStorage` (Zustand) lalu di-merge saat login.
- React Hook Form + Zod untuk semua form (auth, address, checkout, upload bukti, review).
- Toast via `sonner` (sudah ada).

## Komponen UI baru (di atas yang ada)

- `ProductCard`, `ProductGrid`, `FilterSidebar`, `SortMenu`, `Pagination`
- `ProductGallery` (thumbs + zoom on hover/click)
- `VariantPicker` (size + stock badge)
- `QuantityStepper`, `CartLineItem`, `CartSummary`
- `CheckoutStepper`, step forms, `OrderSummaryCard`
- `BankTransferInstructions` (rekening, copy-to-clipboard, countdown 24 jam)
- `PaymentProofUploader` (drag-drop, preview, validasi 5MB / jpg-png-webp)
- `OrderStatusTimeline`, `TrackingForm`
- `AuthCard` shared untuk login/register/forgot/reset
- `AccountSidebar`, `AddressForm`, `EmptyState`, `LoadingSkeleton`s

Menggunakan token & utilitas dari `src/styles.css` yang sudah ada (field green, gold, ink, container-swiss, hover-lift, eyebrow). Tidak menyentuh komponen landing.

## SEO & a11y

- `head()` per route: title, description, OG, canonical.
- Detail produk: JSON-LD `Product` + `Offer` (price, availability, brand).
- Semantic HTML, alt text dari kolom DB, focus-visible, target tap ≥44px, `h-dvh` untuk overlay full-screen.

## Pembayaran (manual sekarang, abstraksi untuk gateway nanti)

- Enum `payment_method`: `bank_transfer` (default), `qris`, `va`, `ewallet`, `cc`, `paylater` — hanya `bank_transfer` aktif & terlihat di UI fase ini; field & enum sudah siap.
- Settings rekening (BCA/Mandiri/BNI) di tabel `store_settings` (1 row) supaya admin nanti bisa ubah.
- Field `courier`/`courier_service`/`shipping_cost` diinput user dari daftar tarif flat (JSON statis) — siap di-swap ke RajaOngkir lewat 1 server fn `getShippingRates`.

## Di luar scope fase ini (eksplisit)

Admin dashboard, blog/banner CMS, voucher engine, reward point, return request, review moderation UI, advanced analytics, payment gateway, real-time courier API, dark mode, blog publik. Schema sudah disiapkan agar penambahan minim refactor.

## Urutan eksekusi

1. Enable Lovable Cloud + buat semua tabel, RLS, GRANT, fungsi, buckets, seed.
2. Auth flow (`/auth` + reset password) + integration-managed `_authenticated` layout.
3. Katalog publik: server fns + `/shop` + `/product/$slug`.
4. Wishlist + Cart (guest + user, merge on login).
5. Checkout 4 langkah + create order RPC + halaman konfirmasi + upload bukti.
6. Tracking publik + halaman akun (orders, addresses, profile, notifications).
7. Halaman statis (about, faq, contact) + sambungkan CTA landing ke `/shop`, `/track`, `/auth`.
8. Pass akhir: SEO `head()` per route, loading skeleton, empty state, error boundary, mobile QA.

Setelah ini selesai dan disetujui, fase berikutnya tinggal membangun Admin Dashboard di atas schema yang sama.
