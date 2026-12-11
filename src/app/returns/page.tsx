import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Returns & Refunds | The Mood Era",
  description:
    "Return and refund policy for made-to-order garments, damaged items, and sizing questions.",
  alternates: { canonical: "/returns" },
};

export default function ReturnsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-paper-ivory text-ink-black">
      <Navbar />
      <main className="flex-1 max-w-3xl mx-auto w-full px-5 sm:px-10 py-14 sm:py-20">
        <p className="text-[11px] font-sans font-medium tracking-[0.14em] uppercase text-vintage-cherry mb-2">
          CUSTOMER CARE
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl leading-[1.04] mb-10">
          Returns &amp; <span className="italic">Refunds</span>
        </h1>

        <div className="space-y-8 font-sans text-[14px] leading-relaxed text-ink-black/80">
          <section>
            <h2 className="font-serif text-2xl text-ink-black mb-2">
              Made-to-Order Policy
            </h2>
            <p>
              Because each garment is produced specifically for your order,
              please double-check your selected size and color using our Size
              Guide before completing checkout.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl text-ink-black mb-2">
              Damaged, Defective, or Incorrect Items
            </h2>
            <p>
              If your order arrives damaged, defective, or with the wrong item,
              contact{" "}
              <a
                href="mailto:hello@themoodera.com"
                className="font-medium underline underline-offset-4 hover:text-vintage-cherry"
              >
                hello@themoodera.com
              </a>{" "}
              within 30 days of delivery with your order number and clear photos.
              We will arrange a replacement or refund at no additional cost.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl text-ink-black mb-2">
              Sizing &amp; Change-of-Mind Requests
            </h2>
            <p>
              If you ordered an incorrect size or wish to request a return or
              exchange, reach out to{" "}
              <a
                href="mailto:hello@themoodera.com"
                className="font-medium underline underline-offset-4 hover:text-vintage-cherry"
              >
                hello@themoodera.com
              </a>{" "}
              with your order number. Eligibility is handled in accordance with
              Fourthwall&apos;s fulfillment support policies and applicable
              consumer protection laws in your jurisdiction.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
