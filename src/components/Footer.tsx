"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { useCart } from "@/components/CartProvider";
import {
  SUPPORTED_CURRENCIES,
  type SupportedCurrency,
} from "@/lib/currency";

const EXPLORE_LINKS = [
  { label: "Shop All", href: "/shop" },
  { label: "The Christmas Era", href: "/collections/the-christmas-era" },
  { label: "The Cozy Edit", href: "/collections/the-cozy-edit" },
  { label: "Our Story", href: "/our-story" },
];

const HELP_LINKS = [
  { label: "Contact Us", href: "/contact" },
  { label: "Track Your Order", href: "/track-order" },
  { label: "Shipping & Delivery", href: "/shipping" },
  { label: "Returns & Refunds", href: "/returns" },
  { label: "Size Guide", href: "/size-guide" },
  { label: "FAQs", href: "/faq" },
];

// Only populate with confirmed, active social profile URLs.
const SOCIAL_LINKS: Array<{ label: string; href: string }> = [];

const PAYMENT_METHODS = [
  { name: "Visa", src: "/payment-logos/visa.svg", padded: false },
  { name: "Mastercard", src: "/payment-logos/mastercard.svg", padded: false },
  { name: "American Express", src: "/payment-logos/amex.svg", padded: false },
  { name: "Discover", src: "/payment-logos/discover.svg", padded: false },
  { name: "PayPal", src: "/payment-logos/paypal.svg", padded: false },
  { name: "Apple Pay", src: "/payment-logos/apple-pay.svg", padded: true },
  { name: "Google Pay", src: "/payment-logos/google-pay.svg", padded: true },
];

export function Footer() {
  const { currency, setCurrency } = useCart();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    text: string;
    isError: boolean;
  } | null>(null);

  async function handleNewsletterSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) {
      setStatusMessage({
        text: "Please enter your email address.",
        isError: true,
      });
      return;
    }
    setSubmitting(true);
    setStatusMessage(null);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setStatusMessage({
          text: data.error || "Could not subscribe. Please try again.",
          isError: true,
        });
        return;
      }
      setEmail("");
      setStatusMessage({
        text: "You're on the list. Good things only.",
        isError: false,
      });
    } catch {
      setStatusMessage({
        text: "Network error. Please try again.",
        isError: true,
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <footer className="border-t border-hairline bg-paper-ivory text-ink-black">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-14 pt-14 sm:pt-16 pb-8">
        {/* Top Section: Newsletter */}
        <div className="pb-12">
          <div className="max-w-xl">
            <h2 className="font-serif italic text-[30px] sm:text-[34px] leading-[1.1] text-vintage-cherry mb-2">
              Good moods in your inbox.
            </h2>
            <p className="font-sans text-[14px] leading-relaxed text-ink-black/80 mb-5">
              New eras, little surprises and things you&apos;ll love wearing.
              Straight to your inbox.
            </p>

            <form
              onSubmit={handleNewsletterSubmit}
              className="flex flex-col sm:flex-row items-stretch gap-2.5"
              noValidate
            >
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (statusMessage) setStatusMessage(null);
                }}
                placeholder="Your email address"
                aria-label="Your email address"
                className="flex-1 h-[48px] px-4 rounded-[2px] border border-ink-black/25 bg-paper-ivory font-sans text-[13px] text-ink-black placeholder:text-ink-black/45 focus:outline-none focus:border-ink-black transition-colors duration-200"
              />
              <Button
                type="submit"
                variant="primary"
                disabled={submitting}
                className="shrink-0"
              >
                {submitting ? "Joining..." : "Count me in!"}
              </Button>
            </form>

            {statusMessage ? (
              <p
                className={`mt-2.5 font-sans text-[12px] ${
                  statusMessage.isError
                    ? "text-vintage-cherry"
                    : "text-forest-green font-medium"
                }`}
              >
                {statusMessage.text}
              </p>
            ) : (
              <p className="mt-2.5 font-sans text-[12px] text-ink-black/55">
                Good things only. Unsubscribe whenever you like.
              </p>
            )}
          </div>
        </div>

        {/* Middle Section: Balanced Navigation + Customer Contact */}
        <div className="py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-3">
            <p className="font-sans text-[12px] font-semibold tracking-[0.06em] uppercase text-ink-black mb-4">
              Explore
            </p>
            <ul className="space-y-2.5 font-sans text-[13px] text-ink-black/80">
              {EXPLORE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="hover:text-vintage-cherry transition-colors duration-200"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <p className="font-sans text-[12px] font-semibold tracking-[0.06em] uppercase text-ink-black mb-4">
              Here to Help
            </p>
            <ul className="space-y-2.5 font-sans text-[13px] text-ink-black/80">
              {HELP_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="hover:text-vintage-cherry transition-colors duration-200"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {SOCIAL_LINKS.length > 0 && (
            <div className="lg:col-span-2">
              <p className="font-sans text-[12px] font-semibold tracking-[0.06em] uppercase text-ink-black mb-4">
                Find Us
              </p>
              <ul className="space-y-2.5 font-sans text-[13px] text-ink-black/80">
                {SOCIAL_LINKS.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-vintage-cherry transition-colors duration-200"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div
            className={
              SOCIAL_LINKS.length > 0 ? "lg:col-span-4" : "lg:col-span-6"
            }
          >
            <h3 className="font-serif italic text-[24px] leading-snug text-ink-black mb-2">
              A little hello goes a long way.
            </h3>
            <p className="font-sans text-[13px] leading-relaxed text-ink-black/75 max-w-md mb-3">
              Questions, little concerns or just something nice to say?
              We&apos;d love to hear from you.
            </p>
            <a
              href="mailto:hello@themoodera.com"
              className="inline-block font-sans text-[13px] font-medium text-ink-black underline underline-offset-4 decoration-hairline hover:decoration-vintage-cherry hover:text-vintage-cherry transition-colors duration-200"
            >
              hello@themoodera.com
            </a>
          </div>
        </div>

        {/* Brand Presentation: Original Custom Logo */}
        <div className="py-12 sm:py-14 flex flex-col items-center text-center">
          <Link href="/" aria-label="The Mood Era — Home" className="inline-block">
            <Image
              src="/brand-assets/logo/themooderalogo.png"
              alt="The Mood Era"
              width={240}
              height={150}
              className="h-24 sm:h-28 w-auto object-contain"
            />
          </Link>
          <p className="mt-4 font-serif italic text-[20px] sm:text-[22px] text-vintage-cherry">
            Wear Your Era.
          </p>
        </div>

        {/* Bottom Legal, Payment Methods & Currency Row */}
        <div className="pt-6 flex flex-col md:flex-row items-center justify-between gap-5 font-sans text-[12px] text-ink-black/60">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-6 gap-y-2">
            <p>&copy; 2026 The Mood Era</p>
            <Link
              href="/privacy-policy"
              className="hover:text-ink-black transition-colors duration-200"
            >
              Privacy
            </Link>
            <Link
              href="/terms-of-service"
              className="hover:text-ink-black transition-colors duration-200"
            >
              Terms
            </Link>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event("tme-open-consent"))}
              className="hover:text-ink-black transition-colors duration-200 cursor-pointer"
            >
              Cookie Preferences
            </button>
            <select
              aria-label="Select currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as SupportedCurrency)}
              className="bg-transparent text-ink-black/80 font-medium cursor-pointer focus:outline-none"
            >
              {SUPPORTED_CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div
            className="flex flex-wrap items-center justify-center gap-1.5"
            aria-label="Accepted payment methods"
          >
            {PAYMENT_METHODS.map((pm) => (
              <span
                key={pm.name}
                title={pm.name}
                className={`inline-flex items-center justify-center h-7 rounded-[2px] border border-hairline bg-paper-ivory ${
                  pm.padded ? "px-2 w-11" : "overflow-hidden"
                }`}
              >
                <Image
                  src={pm.src}
                  alt={pm.name}
                  width={42}
                  height={26}
                  className={
                    pm.padded
                      ? "h-4 w-auto object-contain"
                      : "h-7 w-auto object-contain"
                  }
                />
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
