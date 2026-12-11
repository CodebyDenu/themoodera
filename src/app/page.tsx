import Image from "next/image";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { HeroSlider } from "@/components/HeroSlider";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { BetterTogetherSection } from "@/components/BetterTogetherSection";
import { Button } from "@/components/ui/Button";
import { fetchAllProducts } from "@/lib/catalog-server";

export default async function Home() {
  const { products } = await fetchAllProducts();

  const pickBySlug = (slugs: string[]) =>
    slugs
      .map((s) => products.find((p) => p.slug === s))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const christmasMoodProducts = pickBySlug([
    "you-snacks-christmas-crewneck-sweatshirt",
    "out-of-office-christmas-long-sleeve-tee",
    "little-festive-sausage-christmas-crewneck",
    "little-evergreen-garment-dyed-crewneck",
  ]);

  const cozyEditProducts = pickBySlug([
    "little-evergreen-garment-dyed-crewneck",
    "the-cookie-club-embroidered-cord-sweatshirt",
    "santas-little-troublemakers-christmas-crewneck",
    "little-festive-sausage-christmas-crewneck",
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-paper-ivory text-ink-black">
      <Navbar />

      <main className="flex-1">
        {/* Section 03 — Cinematic Hero Campaign */}
        <HeroSlider />

        {/* Section 04 — Discover Your Christmas Mood */}
        <section className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-14 py-16 sm:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-[11px] font-sans font-medium tracking-[0.14em] uppercase text-vintage-cherry mb-2">
                THE CHRISTMAS ERA
              </p>
              <h2 className="font-serif text-4xl sm:text-5xl leading-[1.04]">
                What&apos;s your{" "}
                <span className="italic">Christmas mood?</span>
              </h2>
              <p className="mt-2 font-sans text-[14px] text-ink-black/75">
                A little festive. A little chaotic. Entirely you.
              </p>
            </div>
            <Button href="/shop" variant="secondary" withArrow>
              Shop All
            </Button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-6">
            {christmasMoodProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>

        {/* Section 05 — Brand Editorial Statement */}
        <section className="bg-soft-grey py-20 sm:py-28 px-5 sm:px-10">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="font-serif text-4xl sm:text-6xl leading-[1.02] tracking-[-0.015em] text-ink-black mb-5">
              Good moods <span className="italic">look good on you.</span>
            </h2>
            <p className="font-sans text-[15px] leading-relaxed text-ink-black/75 max-w-xl mx-auto">
              Life comes in eras. So does your wardrobe. Find the pieces that
              feel like you.
            </p>
          </div>
        </section>

        {/* Section 06 — The Cozy Edit */}
        <section className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-14 py-16 sm:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-xl">
              <p className="text-[11px] font-sans font-medium tracking-[0.14em] uppercase text-forest-green mb-2">
                THE COZY EDIT
              </p>
              <h2 className="font-serif text-4xl sm:text-5xl leading-[1.04]">
                Soft season. <span className="italic">Softer moods.</span>
              </h2>
              <p className="mt-2 font-sans text-[14px] leading-relaxed text-ink-black/75">
                Thoughtful details, textured cotton cord, heavyweight
                garment-dyed fleece, and little things worth falling for.
              </p>
            </div>
            <Button
              href="/collections/the-cozy-edit"
              variant="primary"
              withArrow
            >
              Discover the Cozy Edit
            </Button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-6">
            {cozyEditProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>

        {/* Section 07 — Better Together */}
        <BetterTogetherSection products={products} />

        {/* Section 08 — Customer Confidence (Verified Facts Only) */}
        <section className="bg-soft-grey py-14 sm:py-16">
          <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <p className="font-serif text-2xl mb-1.5">
                Original, personality-led designs
              </p>
              <p className="font-sans text-[13px] leading-relaxed text-ink-black/70">
                Expressive holiday illustrations and tactile embroidery crafted
                exclusively for The Mood Era.
              </p>
            </div>
            <div>
              <p className="font-serif text-2xl mb-1.5">Made-to-order apparel</p>
              <p className="font-sans text-[13px] leading-relaxed text-ink-black/70">
                Each garment is produced when you order to avoid excess inventory.{" "}
                <Link
                  href="/shipping"
                  className="underline underline-offset-4 hover:text-vintage-cherry"
                >
                  Shipping details
                </Link>
              </p>
            </div>
            <div>
              <p className="font-serif text-2xl mb-1.5">Clear unisex sizing</p>
              <p className="font-sans text-[13px] leading-relaxed text-ink-black/70">
                Detailed measurements in inches and centimeters before you add
                to bag.{" "}
                <Link
                  href="/size-guide"
                  className="underline underline-offset-4 hover:text-vintage-cherry"
                >
                  View Size Guide
                </Link>
              </p>
            </div>
            <div>
              <p className="font-serif text-2xl mb-1.5">
                Secure checkout &amp; support
              </p>
              <p className="font-sans text-[13px] leading-relaxed text-ink-black/70">
                Payments and fulfillment handled by Fourthwall. Reach us anytime
                at{" "}
                <a
                  href="mailto:hello@themoodera.com"
                  className="underline underline-offset-4 hover:text-vintage-cherry"
                >
                  hello@themoodera.com
                </a>
                .
              </p>
            </div>
          </div>
        </section>

        {/* Section 09 — Our Story */}
        <section className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-14 py-20 sm:py-24">
          <div className="max-w-2xl">
            <p className="text-[11px] font-sans font-medium tracking-[0.14em] uppercase text-vintage-cherry mb-3">
              OUR PHILOSOPHY
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl leading-[1.04] mb-5">
              Clothes for{" "}
              <span className="italic">every version of you.</span>
            </h2>
            <p className="font-sans text-[15px] leading-relaxed text-ink-black/80 mb-8">
              The Mood Era celebrates individuality, self-expression and all the
              little things that make us human. From playful illustrations to
              timeless everyday pieces, our collections are made for whatever
              era you&apos;re in.
            </p>
            <Button href="/our-story" variant="secondary" withArrow>
              Meet The Mood Era
            </Button>
          </div>
        </section>

        {/* Section 10 — Editorial Lookbook Gallery */}
        <section className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-14 pb-20 sm:pb-24">
          <div className="flex items-baseline justify-between mb-6">
            <p className="text-[11px] font-sans font-medium tracking-[0.14em] uppercase text-ink-black/60">
              WINTER LOOKBOOK
            </p>
            <Link
              href="/shop"
              className="text-[12px] font-sans font-medium uppercase tracking-[0.08em] underline underline-offset-4 decoration-hairline hover:decoration-ink-black"
            >
              Shop the Lookbook
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            <Link
              href="/collections/the-christmas-era"
              className="group relative aspect-[4/5] overflow-hidden bg-soft-grey"
            >
              <Image
                src="/slider/Joyful Christmas Cabin Couple in Festive Apparel.png"
                alt="Out of Office & You & Snacks winter lookbook"
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
              />
            </Link>
            <Link
              href="/products/little-evergreen-garment-dyed-crewneck"
              className="group relative aspect-[4/5] overflow-hidden bg-soft-grey"
            >
              <Image
                src="/slider/Cosy Christmas Market Couple.png"
                alt="Little Festive Sausage & Little Evergreen market lookbook"
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
              />
            </Link>
            <Link
              href="/collections/the-cozy-edit"
              className="group relative aspect-[4/5] overflow-hidden bg-soft-grey"
            >
              <Image
                src="/slider/Festive Cabin Cosy Moments.png"
                alt="Santa's Little Troublemakers & Little Festive Sausage cabin lookbook"
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
              />
            </Link>
          </div>
        </section>

        {/* Custom Design Service — Free Artwork, Pay Only for the Garment */}
        <section className="bg-soft-grey/70 border-t border-hairline">
          <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-14 py-16 sm:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
              <div className="lg:col-span-7">
                <p className="text-[11px] font-sans font-medium tracking-[0.14em] uppercase text-vintage-cherry mb-3">
                  CUSTOM STUDIO · FREE ARTWORK
                </p>
                <h2 className="font-serif text-4xl sm:text-5xl leading-[1.04] mb-5">
                  Need a custom tee?{" "}
                  <span className="italic">The art is on us.</span>
                </h2>
                <p className="font-sans text-[15px] leading-relaxed text-ink-black/80 max-w-xl mb-8">
                  Have a personal idea, couple portrait, or custom design in
                  mind? Email us what you imagine and we will design the
                  artwork completely free of charge — you only pay for the
                  garment itself, crafted exactly to your desire.
                </p>
                <div className="flex flex-wrap items-center gap-4">
                  <Button
                    href="mailto:hello@themoodera.com?subject=Custom%20Design%20Request%20%E2%80%94%20The%20Mood%20Era"
                    variant="primary"
                    withArrow
                  >
                    Email hello@themoodera.com
                  </Button>
                  <Button href="/contact" variant="secondary">
                    Use Contact Form
                  </Button>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-6 lg:pt-2">
                <div>
                  <p className="font-serif text-2xl mb-1">
                    01. Share your idea
                  </p>
                  <p className="font-sans text-[13px] leading-relaxed text-ink-black/70">
                    Tell us the mood, colors, text, or reference you have in
                    mind for your custom piece.
                  </p>
                </div>
                <div>
                  <p className="font-serif text-2xl mb-1">
                    02. Free custom artwork
                  </p>
                  <p className="font-sans text-[13px] leading-relaxed text-ink-black/70">
                    Our studio illustrates your design free of charge until it
                    feels right.
                  </p>
                </div>
                <div>
                  <p className="font-serif text-2xl mb-1">
                    03. Pay only for the garment
                  </p>
                  <p className="font-sans text-[13px] leading-relaxed text-ink-black/70">
                    Zero design fee — you only pay for the tee or crewneck once
                    you&apos;re ready to order.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Section 11 — Global Footer */}
      <Footer />
    </div>
  );
}
