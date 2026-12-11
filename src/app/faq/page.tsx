import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { buildBreadcrumbJsonLd, buildFaqJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Frequently Asked Questions | The Mood Era",
  description:
    "Answers about The Mood Era sizing, made-to-order production, shipping, tracking, and care.",
  alternates: { canonical: "/faq" },
  openGraph: {
    type: "website",
    title: "Frequently Asked Questions | The Mood Era",
    description:
      "Answers about The Mood Era unisex sizing, made-to-order production, shipping, tracking, and care.",
    images: [{ url: "/og-image.png", alt: "The Mood Era — FAQ" }],
  },
};

const FAQS = [
  {
    q: "What is The Mood Era?",
    a: "The Mood Era is an independent fashion and lifestyle brand celebrating individuality through expressive, playful, and thoughtfully considered apparel. Our collections are built around the tagline Wear Your Era — clothes for every version of you.",
  },
  {
    q: "Are the garments unisex?",
    a: "Yes. All current pieces in The Christmas Era and The Cozy Edit are unisex unless explicitly stated otherwise on the product page.",
  },
  {
    q: "How do I choose my size?",
    a: "Each product category uses its own garment measurements. Visit our Size Guide to compare chest and body length in inches or centimeters against a favorite crewneck or tee you already own.",
  },
  {
    q: "What does made to order mean?",
    a: "Rather than holding large warehouses of unsold stock, each garment is printed or embroidered individually after your order is placed. Production typically takes 2–5 business days before shipping.",
  },
  {
    q: "Where are orders fulfilled?",
    a: "Checkout, payment processing, printing/embroidery fulfillment, and shipping logistics are handled through our commerce partner, Fourthwall.",
  },
  {
    q: "How much does shipping cost?",
    a: "Exact shipping rates depend on your destination, order weight, and chosen shipping method, and are calculated transparently at Fourthwall checkout before you pay.",
  },
  {
    q: "How long does delivery take?",
    a: "Orders require 2–5 business days for made-to-order production, followed by carrier transit time shown at checkout. During peak holiday periods, carrier transit times may vary.",
  },
  {
    q: "Can I change or cancel my order?",
    a: "Because production begins shortly after checkout, please contact hello@themoodera.com as soon as possible with your order number if you need to request a change.",
  },
  {
    q: "How can I track my order?",
    a: "Once your order ships, you will receive a shipping confirmation email containing your tracking number and a direct tracking link. You can also visit our Track Your Order page for instructions.",
  },
  {
    q: "What happens if my product arrives damaged or incorrect?",
    a: "If your order arrives damaged, defective, or incorrect, please email hello@themoodera.com with your order number and photos of the issue so we can arrange a replacement or refund.",
  },
  {
    q: "How should I care for my garment?",
    a: "Machine wash cold inside out with mild detergent. For printed garments, tumble dry low or hang dry and avoid ironing directly over the artwork. For embroidered cotton cord, gentle cold wash and dry flat.",
  },
  {
    q: "Which payment methods are accepted?",
    a: "Fourthwall's hosted checkout supports major credit and debit cards (Visa, Mastercard, American Express, Discover), as well as express options such as Apple Pay, Google Pay, and PayPal where available.",
  },
];

export default function FaqPage() {
  const faqJsonLd = buildFaqJsonLd(FAQS);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "FAQs", path: "/faq" },
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-paper-ivory text-ink-black">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([faqJsonLd, breadcrumbJsonLd]),
        }}
      />
      <Navbar />
      <main className="flex-1 max-w-4xl mx-auto w-full px-5 sm:px-10 py-14 sm:py-20">
        <p className="text-[11px] font-sans font-medium tracking-[0.14em] uppercase text-vintage-cherry mb-2">
          HERE TO HELP
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl leading-[1.04] mb-4">
          Frequently Asked <span className="italic">Questions</span>
        </h1>
        <p className="font-sans text-[14px] text-ink-black/75 mb-12">
          Can&apos;t find what you&apos;re looking for?{" "}
          <Link
            href="/contact"
            className="underline underline-offset-4 hover:text-vintage-cherry"
          >
            Send us a note
          </Link>{" "}
          or email{" "}
          <a
            href="mailto:hello@themoodera.com"
            className="underline underline-offset-4 hover:text-vintage-cherry"
          >
            hello@themoodera.com
          </a>
          .
        </p>

        <div className="divide-y divide-hairline border-t border-hairline">
          {FAQS.map((item) => (
            <div key={item.q} className="py-6">
              <h2 className="font-serif text-2xl mb-2">{item.q}</h2>
              <p className="font-sans text-[14px] leading-relaxed text-ink-black/75">
                {item.a}
              </p>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
