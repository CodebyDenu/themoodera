import React from "react";
import Link from "next/link";

export function ShopTrustBand() {
  return (
    <section
      aria-label="Fabric, sizing, and UK delivery information"
      className="border-t border-hairline bg-soft-grey/50"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-14 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <p className="text-[11px] font-sans font-medium tracking-[0.12em] uppercase text-vintage-cherry mb-2">
              MATERIAL &amp; PRINT
            </p>
            <p className="font-serif text-xl mb-1.5">
              Soft Fleece &amp; Cotton Cord
            </p>
            <p className="font-sans text-[13px] leading-relaxed text-ink-black/75">
              Printed unisex fleece sweatshirts (8.0–9.5 oz) and embroidered
              cotton cord — a lighter, softer everyday alternative to heavy
              knitted jumpers.
            </p>
          </div>

          <div>
            <p className="text-[11px] font-sans font-medium tracking-[0.12em] uppercase text-vintage-cherry mb-2">
              UNISEX SIZING
            </p>
            <p className="font-serif text-xl mb-1.5">
              Relaxed Fit for Men &amp; Women
            </p>
            <p className="font-sans text-[13px] leading-relaxed text-ink-black/75">
              Available in unisex sizes from XS/S up to 5XL on selected styles.{" "}
              <Link
                href="/size-guide"
                className="underline underline-offset-4 hover:text-vintage-cherry"
              >
                Check Size Guide (in / cm)
              </Link>
            </p>
          </div>

          <div>
            <p className="text-[11px] font-sans font-medium tracking-[0.12em] uppercase text-vintage-cherry mb-2">
              UK DELIVERY
            </p>
            <p className="font-serif text-xl mb-1.5">
              Made to Order in 2–5 Days
            </p>
            <p className="font-sans text-[13px] leading-relaxed text-ink-black/75">
              Printed or embroidered to order after checkout, with live UK
              shipping rates and transit estimates shown before payment.{" "}
              <Link
                href="/shipping"
                className="underline underline-offset-4 hover:text-vintage-cherry"
              >
                Shipping details
              </Link>
            </p>
          </div>

          <div>
            <p className="text-[11px] font-sans font-medium tracking-[0.12em] uppercase text-vintage-cherry mb-2">
              SUPPORT &amp; RETURNS
            </p>
            <p className="font-serif text-xl mb-1.5">
              Transparent Checkout &amp; Care
            </p>
            <p className="font-sans text-[13px] leading-relaxed text-ink-black/75">
              Secure GBP checkout via Fourthwall. Questions on sizing or
              damaged items?{" "}
              <Link
                href="/returns"
                className="underline underline-offset-4 hover:text-vintage-cherry"
              >
                Returns policy
              </Link>{" "}
              ·{" "}
              <Link
                href="/contact"
                className="underline underline-offset-4 hover:text-vintage-cherry"
              >
                Contact us
              </Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
