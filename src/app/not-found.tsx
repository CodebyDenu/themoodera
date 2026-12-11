import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Page Not Found | The Mood Era",
  description: "The page you are looking for could not be found.",
};

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-paper-ivory text-ink-black">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-5 py-24 text-center">
        <div className="max-w-lg space-y-5">
          <p className="text-[11px] font-sans font-medium tracking-[0.14em] uppercase text-vintage-cherry">
            404 · PAGE NOT FOUND
          </p>
          <h1 className="font-serif text-5xl sm:text-6xl leading-tight">
            Wrong turn, <span className="italic">same good mood.</span>
          </h1>
          <p className="font-sans text-[14px] text-ink-black/75">
            The page you&apos;re looking for doesn&apos;t exist or may have
            moved.
          </p>
          <div className="pt-3 flex flex-wrap justify-center gap-3.5">
            <Button href="/shop" variant="primary" withArrow>
              Shop All Pieces
            </Button>
            <Button href="/" variant="secondary">
              Back Home
            </Button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
