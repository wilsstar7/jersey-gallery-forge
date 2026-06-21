import { createFileRoute } from "@tanstack/react-router";
import { Mail, Phone, MapPin, Instagram } from "lucide-react";
import { SiteShell } from "@/components/SiteShell";

export const Route = createFileRoute("/contact")({
  head: () => ({ meta: [
    { title: "Kontak · The Locker Room" },
    { name: "description", content: "Hubungi tim The Locker Room melalui email, WhatsApp, atau Instagram." },
  ]}),
  component: Contact,
});

function Contact() {
  return (
    <SiteShell>
      <section className="container-swiss py-20 md:py-28">
        <div className="grid grid-cols-12 gap-10">
          <div className="col-span-12 lg:col-span-6">
            <div className="eyebrow text-muted-foreground mb-3">Kontak</div>
            <h1 className="text-display !leading-[1]">Mari ngobrol soal jersey.</h1>
            <p className="mt-6 text-lg text-muted-foreground max-w-xl leading-relaxed">
              Tim kami siap membantu menemukan jersey impian Anda. Hubungi kami via salah satu kanal di samping.
            </p>
            <img src="/seed/fans.jpg" alt="Fans" className="mt-10 rounded-2xl aspect-[4/3] object-cover w-full" />
          </div>
          <div className="col-span-12 lg:col-span-6 space-y-4">
            <ContactCard icon={<Phone className="h-5 w-5" />} title="WhatsApp" value="+62 812 0000 0000" href="https://wa.me/6281200000000" />
            <ContactCard icon={<Mail className="h-5 w-5" />} title="Email" value="halo@thelockerroom.id" href="mailto:halo@thelockerroom.id" />
            <ContactCard icon={<Instagram className="h-5 w-5" />} title="Instagram" value="@thelockerroom.id" href="https://instagram.com" />
            <ContactCard icon={<MapPin className="h-5 w-5" />} title="Studio" value="Jakarta · Indonesia" />
          </div>
        </div>
      </section>
    </SiteShell>
  );
}

function ContactCard({ icon, title, value, href }: { icon: React.ReactNode; title: string; value: string; href?: string }) {
  const Tag: any = href ? "a" : "div";
  return (
    <Tag href={href} target={href?.startsWith("http") ? "_blank" : undefined} className="flex items-center gap-5 p-6 rounded-2xl border border-border bg-background hover:bg-muted transition">
      <div className="grid h-12 w-12 place-items-center rounded-full bg-[var(--field)] text-white">{icon}</div>
      <div>
        <div className="eyebrow text-muted-foreground">{title}</div>
        <div className="mt-1 text-lg font-semibold">{value}</div>
      </div>
    </Tag>
  );
}
