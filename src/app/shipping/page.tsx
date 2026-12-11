import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Shipping & Delivery | The Mood Era",
  description:
    "Made-to-order production timelines, shipping destinations, tracking, and international duties information.",
  alternates: { canonical: "/shipping" },
};

export default function ShippingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-paper-ivory text-ink-black">
      <Navbar />
      <main className="flex-1 max-w-3xl mx-auto w-full px-5 sm:px-10 py-14 sm:py-20">
        <p className="text-[11px] font-sans font-medium tracking-[0.14em] uppercase text-vintage-cherry mb-2">
          FULFILLMENT &amp; LOGISTICS
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl leading-[1.04] mb-10">
          Shipping &amp; <span className="italic">Delivery</span>
        </h1>

        <div className="space-y-8 font-sans text-[14px] leading-relaxed text-ink-black/80">
          <section>
            <h2 className="font-serif text-2xl text-ink-black mb-2">
              Made-to-Order Production
            </h2>
            <p>
              Every piece from The Mood Era is made to order once your purchase
              is confirmed. Printing or embroidery typically requires 2–5
              business days before your parcel is handed off to the carrier.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl text-ink-black mb-2">
              Shipping Destinations &amp; Rates
            </h2>
            <p>
              Supported shipping countries and exact shipping costs are
              displayed dynamically during Fourthwall checkout once you enter
              your delivery address. You can review all shipping options before
              completing payment.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl text-ink-black mb-2">
              Transit Estimates &amp; Holiday Delivery
            </h2>
            <p>
              Estimated transit times vary by destination and carrier method
              selected at checkout. During busy holiday periods, carrier networks
              may experience seasonal delays, so we recommend ordering early
              rather than relying on last-minute arrival dates.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl text-ink-black mb-2">
              Order Tracking
            </h2>
            <p>
              As soon as your order ships, a confirmation email with your
              tracking link is sent automatically. See{" "}
              <Link
                href="/track-order"
                className="underline underline-offset-4 hover:text-vintage-cherry"
              >
                Track Your Order
              </Link>{" "}
              for details.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl text-ink-black mb-2">
              International Duties &amp; Taxes
            </h2>
            <p>
              Depending on your country&apos;s customs regulations,
              international shipments may be subject to local VAT, import
              duties, or handling fees assessed upon arrival or at checkout
              where supported.
            </p>
          </section>

          <section className="pt-4 border-t border-hairline">
            <p>
              Need help with a shipment? Email{" "}
              <a
                href="mailto:hello@themoodera.com"
                className="font-medium underline underline-offset-4 hover:text-vintage-cherry"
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
