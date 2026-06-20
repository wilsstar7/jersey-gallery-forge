import { createFileRoute } from "@tanstack/react-router";
import { Nav } from "@/components/landing/Nav";
import { Hero } from "@/components/landing/Hero";
import { TrustStats } from "@/components/landing/TrustStats";
import { Categories } from "@/components/landing/Categories";
import { NewArrival } from "@/components/landing/NewArrival";
import { BestSeller } from "@/components/landing/BestSeller";
import { Vintage } from "@/components/landing/Vintage";
import { WhyChoose } from "@/components/landing/WhyChoose";
import { Authenticity } from "@/components/landing/Authenticity";
import { Clubs } from "@/components/landing/Clubs";
import { Reviews } from "@/components/landing/Reviews";
import { Gallery } from "@/components/landing/Gallery";
import { Newsletter } from "@/components/landing/Newsletter";
import { Footer } from "@/components/landing/Footer";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "The Locker Room — Jersey Original Klub & Timnas Premium" },
      { name: "description", content: "Toko jersey sepak bola original premium di Indonesia. Koleksi terbaru, vintage langka, player edition, dan fan version dari klub dan tim nasional dunia. 100% original, dijamin asli." },
      { property: "og:title", content: "The Locker Room — Jersey Original" },
      { property: "og:description", content: "Jersey original. Passion sepak bola tanpa kompromi." },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="bg-background text-foreground">
      <Nav />
      <main>
        <Hero />
        <TrustStats />
        <Categories />
        <NewArrival />
        <BestSeller />
        <Vintage />
        <WhyChoose />
        <Authenticity />
        <Clubs />
        <Reviews />
        <Gallery />
        <Newsletter />
      </main>
      <Footer />
    </div>
  );
}
