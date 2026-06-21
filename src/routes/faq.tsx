import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { SiteShell } from "@/components/SiteShell";

const FAQS = [
  ["Apakah semua jersey 100% original?", "Ya. Setiap jersey kami impor dari distributor resmi & melewati verifikasi keaslian lima langkah. Kami berikan garansi uang kembali jika terbukti palsu."],
  ["Berapa lama pengiriman?", "1–4 hari kerja untuk seluruh Indonesia (JNE/J&T/SiCepat/POS/AnterAja/Ninja). Same Day tersedia untuk area Jabodetabek via Instant Courier."],
  ["Bagaimana cara pembayaran?", "Saat ini kami menerima transfer bank manual (BCA, Mandiri, BNI). Setelah checkout, Anda akan mendapat instruksi transfer dan tinggal mengunggah bukti pembayaran."],
  ["Bisakah saya custom nama & nomor punggung?", "Untuk beberapa produk player edition, custom nameset tersedia. Hubungi kami via WhatsApp setelah checkout."],
  ["Bagaimana kebijakan retur?", "Retur berlaku 7 hari setelah barang diterima untuk produk cacat produksi. Hubungi customer service untuk proses retur."],
  ["Apakah ukuran sesuai standar Asia atau Eropa?", "Ukuran mengikuti standar internasional brand (Nike/Adidas/Puma). Lihat panduan ukuran pada halaman produk."],
];

export const Route = createFileRoute("/faq")({
  head: () => ({ meta: [
    { title: "FAQ · The Locker Room" },
    { name: "description", content: "Pertanyaan yang sering ditanyakan tentang pembelian jersey original di The Locker Room." },
  ]}),
  component: FAQ,
});

function FAQ() {
  return (
    <SiteShell>
      <section className="container-swiss py-20 md:py-28">
        <div className="max-w-3xl">
          <div className="eyebrow text-muted-foreground mb-3">FAQ</div>
          <h1 className="text-display !leading-[1]">Pertanyaan yang sering ditanyakan.</h1>
        </div>
        <div className="mt-12 max-w-3xl divide-y divide-border border-y border-border">
          {FAQS.map(([q, a], i) => <Item key={i} q={q} a={a} />)}
        </div>
      </section>
    </SiteShell>
  );
}

function Item({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button onClick={() => setOpen((s) => !s)} className="w-full flex items-center justify-between gap-6 py-6 text-left">
        <span className="text-lg font-semibold">{q}</span>
        <span className="text-2xl">{open ? "−" : "+"}</span>
      </button>
      {open && <div className="pb-6 text-muted-foreground leading-relaxed">{a}</div>}
    </div>
  );
}
