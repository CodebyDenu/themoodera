"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import type { StoreProduct } from "@/lib/catalog";
import { useCart } from "@/components/CartProvider";
import { formatMoney } from "@/lib/currency";
import { ChristmasCountdown } from "@/components/ChristmasCountdown";
import { Button } from "@/components/ui/Button";
import {
  getActiveSearchTerm,
  sanitizeSearchTerm,
} from "@/components/ShopPersonalizationNotice";
import { safeLocalGet, safeLocalSet } from "@/lib/storage";

const OFFER_SEEN_KEY = "tme_shop_offer_seen_at";
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

function pickFeaturedProduct(
  products: StoreProduct[],
  rawTerm: string
): StoreProduct | undefined {
  if (products.length === 0) return undefined;
  const lower = sanitizeSearchTerm(rawTerm).toLowerCase();

  let targetSlug = "little-festive-sausage-christmas-crewneck";
  if (lower.includes("pigs")) {
    targetSlug = "pigs-in-blankets-ugly-christmas-sweatshirt";
  } else if (
    lower.includes("expensive") ||
    lower.includes("cord") ||
    lower.includes("embroidered")
  ) {
    targetSlug = "the-cookie-club-embroidered-cord-sweatshirt";
  } else if (lower.includes("couple") || lower.includes("matching")) {
    targetSlug = "you-snacks-christmas-crewneck-sweatshirt";
  } else if (lower.includes("cute")) {
    targetSlug = "santas-little-troublemakers-christmas-crewneck";
  }

  return products.find((p) => p.slug === targetSlug) ?? products[0];
}

export function ShopOfferModal({ products }: { products: StoreProduct[] }) {
  const { isOpen: isCartOpen, getLivePrice } = useCart();
  const [visible, setVisible] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const term = getActiveSearchTerm();
    if (term) {
      queueMicrotask(() => setSearchTerm(term));
    }

    const lastSeenRaw = safeLocalGet(OFFER_SEEN_KEY);
    if (lastSeenRaw) {
      const elapsed = Date.now() - Number(lastSeenRaw);
      if (Number.isFinite(elapsed) && elapsed < SEVEN_DAYS_MS) {
        return;
      }
    }

    let triggered = false;
    const triggerOnce = () => {
      if (triggered || isCartOpen) return;
      triggered = true;
      safeLocalSet(OFFER_SEEN_KEY, String(Date.now()));
      setVisible(true);
    };

    const timer = setTimeout(triggerOnce, 12000);

    const onMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 4) triggerOnce();
    };

    const onScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0 && window.scrollY / docHeight >= 0.4) {
        triggerOnce();
      }
    };

    document.addEventListener("mouseleave", onMouseLeave);
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      clearTimeout(timer);
      document.removeEventListener("mouseleave", onMouseLeave);
      window.removeEventListener("scroll", onScroll);
    };
  }, [isCartOpen]);

  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setVisible(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [visible]);

  const featured = useMemo(
    () => pickFeaturedProduct(products, searchTerm),
    [products, searchTerm]
  );

  if (!featured) return null;

  const firstVariant = featured.variants[0];
  const livePrice = getLivePrice(
    firstVariant?.id,
    firstVariant?.unitPrice.value ?? 31.48,
    firstVariant?.unitPrice.currency ?? "GBP"
  );
  const formattedPrice = formatMoney(livePrice.value, livePrice.currency);
  const compareAtPrice = formatMoney(
    Math.ceil(livePrice.value / 0.75) - 0.01,
    livePrice.currency
  );
  const primaryImage = featured.images[0]?.url ?? "/og-image.png";

  return (
    <AnimatePresence>
      {visible && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Seasonal holiday batch notice"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setVisible(false)}
            className="fixed inset-0 bg-ink-black/55"
          />

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 14 }}
            transition={{ duration: 0.25 }}
            className="relative z-10 w-full max-w-2xl bg-paper-ivory text-ink-black border border-ink-black/20 grid grid-cols-1 sm:grid-cols-12 overflow-hidden"
          >
            <button
              type="button"
              aria-label="Close offer modal"
              onClick={() => setVisible(false)}
              className="absolute top-2 right-2 z-20 min-w-[44px] min-h-[44px] flex items-center justify-center bg-paper-ivory/85 text-ink-black hover:text-vintage-cherry transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" strokeWidth={1.5} />
            </button>

            {/* Left Editorial Product Image */}
            <Link
              href={`/products/${featured.slug}`}
              onClick={() => setVisible(false)}
              className="sm:col-span-5 relative aspect-[4/3] sm:aspect-auto sm:min-h-[340px] bg-soft-grey block overflow-hidden"
            >
              <Image
                src={primaryImage}
                alt={featured.name}
                fill
                sizes="(max-width: 640px) 100vw, 280px"
                className="object-cover object-top"
              />
            </Link>

            {/* Right Offer Details */}
            <div className="sm:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
              <p className="text-[10px] font-sans font-semibold tracking-[0.14em] uppercase text-vintage-cherry mb-2">
                LIMITED SEASONAL RUN · CLOSES DEC 25
              </p>

              <h2 className="font-serif text-3xl sm:text-[34px] leading-[1.06] text-ink-black mb-3">
                Wait — this era{" "}
                <span className="italic text-vintage-cherry">closes soon.</span>
              </h2>

              <p className="font-sans text-[13px] leading-relaxed text-ink-black/75 mb-4">
                Every piece is made to order in small batches. Once our
                Christmas batch closes on December 25, these holiday prices and
                designs won&apos;t be restocked.
              </p>

              <div className="mb-4 py-2.5 px-3 border border-hairline bg-soft-grey/60 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-sans text-[12px] font-medium text-ink-black truncate">
                    {featured.name}
                  </p>
                  <div className="flex items-baseline gap-2 text-[12px] tabular-nums mt-0.5">
                    <span className="text-vintage-cherry line-through">
                      {compareAtPrice}
                    </span>
                    <span className="font-semibold text-ink-black">
                      {formattedPrice}
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.05em] text-vintage-cherry">
                      25% OFF
                    </span>
                  </div>
                </div>
              </div>

              <div className="mb-5 text-[11px] font-sans text-ink-black/75 flex items-center gap-2">
                <span className="uppercase tracking-[0.08em] text-ink-black/55">
                  Ends in:
                </span>
                <ChristmasCountdown compact />
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <Button
                  href={`/products/${featured.slug}`}
                  variant="primary"
                  onClick={() => setVisible(false)}
                  withArrow
                  className="flex-1"
                >
                  View This Piece
                </Button>
                <button
                  type="button"
                  onClick={() => setVisible(false)}
                  className="min-h-[48px] px-5 border border-hairline font-sans text-[12px] font-medium uppercase tracking-[0.06em] text-ink-black/70 hover:text-ink-black hover:border-ink-black transition-colors cursor-pointer"
                >
                  Keep Browsing
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
