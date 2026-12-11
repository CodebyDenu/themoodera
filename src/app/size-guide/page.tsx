import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SizeGuideClient } from "@/components/SizeGuideClient";

export const metadata: Metadata = {
  title: "Size Guide | The Mood Era",
  description:
    "Product-specific unisex garment measurements in inches and centimeters for The Mood Era.",
  alternates: { canonical: "/size-guide" },
};

export default function SizeGuidePage() {
  return (
    <div className="min-h-screen flex flex-col bg-paper-ivory text-ink-black">
      <Navbar />
      <main className="flex-1 max-w-4xl mx-auto w-full px-5 sm:px-10 py-14 sm:py-20">
        <p className="text-[11px] font-sans font-medium tracking-[0.14em] uppercase text-vintage-cherry mb-2">
          FIT &amp; MEASUREMENTS
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl leading-[1.04] mb-8">
          Size <span className="italic">Guide</span>
        </h1>
        <SizeGuideClient />
      </main>
      <Footer />
    </div>
  );
}
