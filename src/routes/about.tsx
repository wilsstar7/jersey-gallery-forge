import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteShell } from "@/components/SiteShell";

export const Route = createFileRoute("/about")({
  head: () => ({ meta: [
    { title: "Tentang Kami · The Locker Room" },
    { name: "description", content: "The Locker Room — toko jersey original premium di Indonesia. Untuk kolektor, fans, dan pecinta sepak bola." },
  ]}),
  component: About,
});

function About() {
  return (
    <SiteShell>
      <section className="container-swiss py-20 md:py-28">
        <div className="grid grid-cols-12 gap-8">
          <div className="col-span-12 lg:col-span-7">
            <div className="eyebrow text-muted-foreground mb-3">Tentang Kami</div>
            <h1 className="text-display !leading-[1]">Bukan toko jersey biasa.</h1>
            <p className="mt-6 text-lg text-muted-foreground max-w-2xl leading-relaxed">
              The Locker Room adalah rumah bagi pecinta jersey original di Indonesia. Kami mengkurasi
              koleksi mulai dari rilis terbaru klub-klub top Eropa, jersey tim nasional dunia, hingga
              arsip vintage langka yang menjadi bagian sejarah sepak bola.
            </p>
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl leading-relaxed">
              Setiap jersey kami lewati proses verifikasi keaslian lima langkah sebelum dikirim ke tangan
              Anda. Kami percaya passion sepak bola layak didukung produk yang asli, premium, dan tahan
              waktu.
            </p>
            <div className="mt-10 flex gap-3">
              <Link to="/shop" className="btn-primary">Belanja Sekarang</Link>
              <Link to="/contact" className="btn-secondary">Hubungi Kami</Link>
            </div>
          </div>
          <div className="col-span-12 lg:col-span-5">
            <img src="/seed/stadium.jpg" alt="Stadion" className="rounded-2xl aspect-[4/5] object-cover w-full" />
          </div>
        </div>

        <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            ["100%", "Original Guaranteed"],
            ["1.500+", "Jersey Terkirim"],
            ["32", "Klub Legendaris"],
          ].map(([k, v]) => (
            <div key={v} className="border-t border-border pt-6">
              <div className="text-5xl font-bold tracking-tight">{k}</div>
              <div className="mt-2 eyebrow text-muted-foreground">{v}</div>
            </div>
          ))}
        </div>
      </section>
    </SiteShell>
  );
}
