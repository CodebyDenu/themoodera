import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ContactFormClient } from "@/components/ContactFormClient";

export const metadata: Metadata = {
  title: "Contact Us | The Mood Era",
  description:
    "Questions about your order, sizing, or delivery? Reach The Mood Era at hello@themoodera.com.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="min-h-screen flex flex-col bg-paper-ivory text-ink-black">
      <Navbar />
      <main className="flex-1 max-w-4xl mx-auto w-full px-5 sm:px-10 py-14 sm:py-20">
        <p className="text-[11px] font-sans font-medium tracking-[0.14em] uppercase text-vintage-cherry mb-2">
          CUSTOMER SUPPORT
        </p>
        <h1 className="font-serif italic text-4xl sm:text-5xl leading-[1.05] mb-4">
          A little hello goes a long way.
        </h1>
        <p className="font-sans text-[14px] leading-relaxed text-ink-black/75 max-w-xl mb-6">
          Have a question about your order, sizing, delivery or something else?
          We&apos;d love to hear from you.
        </p>
        <p className="font-sans text-[14px] mb-10">
          Direct email:{" "}
          <a
            href="mailto:hello@themoodera.com"
            className="font-medium underline underline-offset-4 decoration-hairline hover:decoration-vintage-cherry hover:text-vintage-cherry"
          >
            hello@themoodera.com
          </a>
        </p>

        <ContactFormClient />
      </main>
      <Footer />
    </div>
  );
}
