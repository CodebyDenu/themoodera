import type { Metadata } from "next";
import Image from "next/image";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Our Story | The Mood Era",
  description:
    "The Mood Era is an independent fashion and lifestyle brand celebrating individuality through expressive, playful and thoughtfully considered designs.",
  alternates: { canonical: "/our-story" },
};

export default function OurStoryPage() {
  return (
    <div className="min-h-screen flex flex-col bg-paper-ivory text-ink-black">
      <Navbar />

      <main className="flex-1">
        <section className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-14 py-14 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            <div className="lg:col-span-6 space-y-6">
              <p className="text-[11px] font-sans font-medium tracking-[0.14em] uppercase text-vintage-cherry">
                OUR STORY
              </p>
              <h1 className="font-serif text-4xl sm:text-6xl leading-[1.02] tracking-[-0.015em]">
                Every mood has <span className="italic">its own era.</span>
              </h1>

              <div className="space-y-4 font-sans text-[15px] leading-relaxed text-ink-black/80">
                <p>Life is full of different versions of ourselves.</p>
                <p>
                  The romantics. The daydreamers. The overthinkers. The ones who
                  find happiness in the little things.
                </p>
                <p>
                  The Mood Era is an independent fashion and lifestyle brand
                  celebrating individuality through expressive, playful and
                  thoughtfully considered designs.
                </p>
                <p>
                  Our collections are created around the moments, feelings and
                  personalities that make us human.
                </p>
                <p>
                  Whatever season of life you&apos;re in, wear it your way.
                </p>
                <p className="font-serif italic text-2xl text-vintage-cherry pt-2">
                  Wear Your Era.
                </p>
              </div>

              <div className="pt-2">
                <Button href="/shop" variant="primary" withArrow>
                  Explore Our Collections
                </Button>
              </div>
            </div>

            <div className="lg:col-span-6 relative aspect-[4/5] w-full overflow-hidden bg-soft-grey">
              <Image
                src="/slider/Cosy Christmas Market Couple.png"
                alt="The Mood Era winter collection lookbook"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover object-center"
              />
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
