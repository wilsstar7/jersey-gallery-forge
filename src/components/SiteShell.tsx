import type { ReactNode } from "react";
import { Nav } from "@/components/landing/Nav";
import { Footer } from "@/components/landing/Footer";

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="bg-background text-foreground min-h-dvh flex flex-col">
      <Nav forceSolid />
      <main className="flex-1 pt-20">{children}</main>
      <Footer />
    </div>
  );
}
