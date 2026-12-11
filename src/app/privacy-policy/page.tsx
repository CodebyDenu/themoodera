import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Privacy Policy | The Mood Era",
  description:
    "How The Mood Era collects, uses, and protects personal information, cookies, and analytics.",
  alternates: { canonical: "/privacy-policy" },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-paper-ivory text-ink-black">
      <Navbar />
      <main className="flex-1 max-w-3xl mx-auto w-full px-5 sm:px-10 py-14 sm:py-20">
        <p className="text-[11px] font-sans font-medium tracking-[0.14em] uppercase text-vintage-cherry mb-2">
          LEGAL &amp; PRIVACY (DRAFT FOR OWNER REVIEW)
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl leading-[1.04] mb-4">
          Privacy <span className="italic">Policy</span>
        </h1>
        <p className="font-sans text-[12px] text-ink-black/60 mb-10">
          Contact: hello@themoodera.com · Website: themoodera.com
        </p>

        <div className="space-y-8 font-sans text-[14px] leading-relaxed text-ink-black/80">
          <div className="bg-soft-grey p-5 text-[13px]">
            <strong>Owner Review Notice:</strong> This draft Privacy Policy
            accurately reflects the technical integrations on themoodera.com
            (Fourthwall checkout, MySQL storage, optional Meta Pixel &amp; GA4).
            Before launch, the store owner must confirm:{" "}
            <em>
              [Registered Legal Entity Name, Business Mailing Address, and
              Primary Governing Jurisdiction]
            </em>{" "}
            and have legal counsel review.
          </div>

          <section>
            <h2 className="font-serif text-2xl text-ink-black mb-2">
              1. Information We Collect
            </h2>
            <p>
              When you browse themoodera.com, submit a contact inquiry, leave a
              product review, or create an optional customer profile, we collect
              information you voluntarily provide (such as name, email address,
              saved shipping address, and message content) as well as basic
              session/cart identifiers stored in your browser.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl text-ink-black mb-2">
              2. Checkout, Payments &amp; Fourthwall
            </h2>
            <p>
              Checkout, payment card processing, tax calculation, and physical
              order fulfillment are handled on Fourthwall&apos;s hosted checkout
              (checkout.themoodera.com). The Mood Era does not collect or
              store credit card numbers on our servers. Fourthwall acts as the
              Merchant of Record for transactions completed on its hosted
              checkout; please also review Fourthwall&apos;s Privacy Policy when
              checking out.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl text-ink-black mb-2">
              3. Cookies, Meta Pixel &amp; Google Analytics
            </h2>
            <p>
              Essential storage is used to preserve your shopping bag and
              selected currency. Where you grant analytics and marketing consent
              via our cookie banner, we may use Meta Pixel and Google Analytics
              4 (GA4) to measure storefront performance and campaign
              effectiveness. You can decline or withdraw non-essential consent
              at any time.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl text-ink-black mb-2">
              4. Data Retention &amp; Your Rights
            </h2>
            <p>
              We retain order records, reviews, and support inquiries only as
              long as necessary to provide support, maintain accurate business
              records, or comply with applicable law. Depending on your
              location (including US state privacy laws, UK, or EU GDPR), you
              may request access, correction, or deletion of your personal data
              by emailing{" "}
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
