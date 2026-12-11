import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Terms of Service | The Mood Era",
  description:
    "Terms governing use of themoodera.com, made-to-order apparel, pricing, and intellectual property.",
  alternates: { canonical: "/terms-of-service" },
};

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen flex flex-col bg-paper-ivory text-ink-black">
      <Navbar />
      <main className="flex-1 max-w-3xl mx-auto w-full px-5 sm:px-10 py-14 sm:py-20">
        <p className="text-[11px] font-sans font-medium tracking-[0.14em] uppercase text-vintage-cherry mb-2">
          LEGAL TERMS (DRAFT FOR OWNER REVIEW)
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl leading-[1.04] mb-4">
          Terms of <span className="italic">Service</span>
        </h1>
        <p className="font-sans text-[12px] text-ink-black/60 mb-10">
          Contact: hello@themoodera.com · Website: themoodera.com
        </p>

        <div className="space-y-8 font-sans text-[14px] leading-relaxed text-ink-black/80">
          <div className="bg-soft-grey p-5 text-[13px]">
            <strong>Owner Review Notice:</strong> Before commercial launch,
            confirm{" "}
            <em>
              [Registered Business Entity Name, Legal Address, and Governing Law
              Jurisdiction]
            </em>{" "}
            with legal counsel.
          </div>

          <section>
            <h2 className="font-serif text-2xl text-ink-black mb-2">
              1. Website Use &amp; Product Information
            </h2>
            <p>
              By accessing themoodera.com, you agree to these Terms of Service.
              We strive to display accurate garment colors, descriptions, and
              live pricing from our catalog, though screen calibration may cause
              minor visual variations.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl text-ink-black mb-2">
              2. Orders, Payments &amp; Made-to-Order Production
            </h2>
            <p>
              All products are made to order. Final payment, taxes, shipping
              rates, and order confirmation are processed on Fourthwall&apos;s
              hosted checkout (checkout.themoodera.com), where Fourthwall
              serves as Merchant of Record.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl text-ink-black mb-2">
              3. Shipping &amp; Returns
            </h2>
            <p>
              Production and shipping estimates are outlined on our Shipping
              &amp; Delivery page, and return eligibility for damaged,
              defective, or incorrect items is detailed on our Returns &amp;
              Refunds page. Nothing in these terms limits statutory consumer
              rights applicable in your jurisdiction.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl text-ink-black mb-2">
              4. Intellectual Property
            </h2>
            <p>
              The Mood Era wordmark, original illustrations, product designs,
              and editorial copy are the property of The Mood Era and may not be
              reproduced or redistributed without written permission.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl text-ink-black mb-2">
              5. Contact
            </h2>
            <p>
              Questions regarding these terms may be sent to{" "}
              <a
                href="mailto:hello@themoodera.com"
                className="underline underline-offset-4 hover:text-vintage-cherry"
              >
                hello@themoodera.com
              </a>
              .
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
