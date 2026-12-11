import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Track Your Order | The Mood Era",
  description:
    "How to find your Fourthwall order confirmation email and track your shipment.",
  alternates: { canonical: "/track-order" },
};

export default function TrackOrderPage() {
  return (
    <div className="min-h-screen flex flex-col bg-paper-ivory text-ink-black">
      <Navbar />
      <main className="flex-1 max-w-3xl mx-auto w-full px-5 sm:px-10 py-14 sm:py-20">
        <p className="text-[11px] font-sans font-medium tracking-[0.14em] uppercase text-vintage-cherry mb-2">
          ORDER STATUS
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl leading-[1.04] mb-6">
          Track Your <span className="italic">Order</span>
        </h1>

        <div className="space-y-6 font-sans text-[14px] leading-relaxed text-ink-black/80">
          <p>
            All orders placed on The Mood Era are fulfilled and tracked through
            Fourthwall.
          </p>

          <ol className="list-decimal pl-5 space-y-3">
            <li>
              Check the inbox of the email address you entered at checkout for a
              confirmation email from <strong>The Mood Era</strong> (via
              Fourthwall).
            </li>
            <li>
              Once your made-to-order garment completes production (typically
              2–5 business days) and ships, you will receive a second email with
              your live carrier tracking link.
            </li>
            <li>
              If you created an optional{" "}
              <Link
                href="/account"
                className="underline underline-offset-4 hover:text-vintage-cherry"
              >
                customer account
              </Link>{" "}
              with the same email address, your synced orders also appear in
              your Order History.
            </li>
          </ol>

          <div className="pt-4 flex flex-wrap items-center gap-4">
            <Button href="/contact" variant="purchase">
              Need Order Help?
            </Button>
            <a
              href="mailto:hello@themoodera.com"
              className="text-[13px] underline underline-offset-4 hover:text-vintage-cherry"
            >
              hello@themoodera.com
            </a>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
