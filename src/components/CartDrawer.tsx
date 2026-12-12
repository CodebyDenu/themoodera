"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, X } from "lucide-react";
import { useCart } from "@/components/CartProvider";
import { Button } from "@/components/ui/Button";
import { formatMoney } from "@/lib/currency";
import { hasMarketingConsent, trackEvent } from "@/lib/analytics";

export function CartDrawer() {
  const {
    items,
    isOpen,
    isLoading,
    error,
    totalItems,
    subtotal,
    currency,
    catalogProducts,
    closeDrawer,
    updateQuantity,
    removeItem,
    proceedToCheckout,
  } = useCart();

  const formattedSubtotal = formatMoney(subtotal, currency);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (isOpen && !wasOpenRef.current && items.length > 0 && hasMarketingConsent()) {
      void trackEvent({
        eventName: "ViewCart",
        currency,
        value: subtotal,
        gaItems: items.map((i) => ({
          item_id: i.variantId || i.productId,
          item_name: i.productName,
          item_variant: i.variantLabel,
          price: i.unitPrice,
          quantity: i.quantity,
        })),
      });
    }
    wasOpenRef.current = isOpen;
  }, [isOpen, items, currency, subtotal]);

  const recommendations = catalogProducts
    .filter((p) => !items.some((it) => it.productSlug === p.slug))
    .slice(0, 2);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping Bag"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-ink-black/40"
          />

          {/* Drawer Panel */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full sm:max-w-[440px] h-full bg-paper-ivory text-ink-black border-l border-hairline flex flex-col"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-hairline flex items-center justify-between">
              <div className="flex items-baseline gap-2.5">
                <h2 className="font-serif text-[26px] leading-none">
                  Shopping Bag
                </h2>
                <span className="font-sans text-[12px] text-ink-black/60 tabular-nums">
                  ({totalItems})
                </span>
              </div>

              <button
                type="button"
                aria-label="Close shopping bag"
                onClick={closeDrawer}
                className="p-1.5 -mr-1.5 text-ink-black hover:text-vintage-cherry transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <p className="font-serif italic text-3xl text-ink-black mb-2">
                    Your bag is currently empty.
                  </p>
                  <p className="font-sans text-[13px] text-ink-black/65 max-w-xs mb-7">
                    Explore our small-batch holiday crewnecks and embroidered
                    corduroy pieces.
                  </p>
                  <Button
                    href="/collections/the-christmas-era"
                    variant="primary"
                    onClick={closeDrawer}
                    withArrow
                  >
                    Shop Holiday Collection
                  </Button>
                </div>
              ) : (
                <div className="divide-y divide-hairline">
                  {items.map((item) => {
                    const lineTotal = new Intl.NumberFormat("en-US", {
                      style: "currency",
                      currency: item.currency,
                    }).format(item.unitPrice * item.quantity);

                    return (
                      <div
                        key={item.variantId}
                        className="py-5 first:pt-0 flex gap-4"
                      >
                        <Link
                          href={`/products/${item.productSlug}`}
                          onClick={closeDrawer}
                          className="relative w-20 h-24 shrink-0 bg-soft-grey overflow-hidden"
                        >
                          {item.imageUrl && (
                            <Image
                              src={item.imageUrl}
                              alt={item.productName}
                              fill
                              sizes="80px"
                              className="object-cover"
                            />
                          )}
                        </Link>

                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <Link
                                href={`/products/${item.productSlug}`}
                                onClick={closeDrawer}
                                className="font-sans text-[13px] font-medium leading-snug text-ink-black hover:text-vintage-cherry transition-colors"
                              >
                                {item.productName}
                              </Link>
                              <span className="font-sans text-[13px] font-medium tabular-nums shrink-0">
                                {lineTotal}
                              </span>
                            </div>
                            <p className="mt-1 font-sans text-[12px] text-ink-black/60">
                              {item.variantLabel}
                            </p>
                          </div>

                          <div className="mt-3 flex items-center justify-between">
                            <div className="inline-flex items-center border border-hairline rounded-[2px] h-8">
                              <button
                                type="button"
                                aria-label="Decrease quantity"
                                disabled={isLoading || item.quantity <= 1}
                                onClick={() =>
                                  updateQuantity(
                                    item.variantId,
                                    item.quantity - 1
                                  )
                                }
                                className="w-7 h-full flex items-center justify-center text-ink-black disabled:opacity-35 hover:text-vintage-cherry cursor-pointer"
                              >
                                <Minus className="w-3 h-3" strokeWidth={1.5} />
                              </button>
                              <span className="w-7 text-center text-[12px] font-sans tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                aria-label="Increase quantity"
                                disabled={isLoading}
                                onClick={() =>
                                  updateQuantity(
                                    item.variantId,
                                    item.quantity + 1
                                  )
                                }
                                className="w-7 h-full flex items-center justify-center text-ink-black disabled:opacity-35 hover:text-vintage-cherry cursor-pointer"
                              >
                                <Plus className="w-3 h-3" strokeWidth={1.5} />
                              </button>
                            </div>

                            <button
                              type="button"
                              disabled={isLoading}
                              onClick={() => removeItem(item.variantId)}
                              className="font-sans text-[11px] tracking-[0.06em] uppercase text-ink-black/55 hover:text-vintage-cherry underline underline-offset-4 transition-colors cursor-pointer"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Subtle "You may also like" inside Drawer */}
              {items.length > 0 && recommendations.length > 0 && (
                <div className="mt-8 pt-6 border-t border-hairline">
                  <p className="font-sans text-[11px] font-medium tracking-[0.1em] uppercase text-ink-black/60 mb-4">
                    You may also like
                  </p>
                  <div className="space-y-4">
                    {recommendations.map((rec) => (
                      <Link
                        key={rec.id}
                        href={`/products/${rec.slug}`}
                        onClick={closeDrawer}
                        className="flex items-center gap-3.5 group"
                      >
                        <div className="relative w-14 h-16 shrink-0 bg-soft-grey overflow-hidden">
                          {rec.images[0] && (
                            <Image
                              src={rec.images[0].url}
                              alt={rec.name}
                              fill
                              sizes="56px"
                              className={
                                rec.isFixture
                                  ? "object-cover"
                                  : "object-contain p-1"
                              }
                            />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-sans text-[12px] font-medium text-ink-black group-hover:text-vintage-cherry truncate transition-colors">
                            {rec.name}
                          </p>
                          <p className="font-sans text-[12px] text-ink-black/65 tabular-nums">
                            {formatMoney(
                              rec.variants[0]?.unitPrice.value ?? 0,
                              rec.variants[0]?.unitPrice.currency ?? currency
                            )}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer Actions */}
            {items.length > 0 && (
              <div className="px-6 py-5 border-t border-hairline bg-paper-ivory space-y-4">
                {error && (
                  <p className="font-sans text-[12px] text-vintage-cherry">
                    {error}
                  </p>
                )}

                <div className="flex items-baseline justify-between">
                  <span className="font-sans text-[13px] font-medium">
                    Subtotal
                  </span>
                  <span className="font-sans text-[16px] font-medium tabular-nums">
                    {formattedSubtotal}
                  </span>
                </div>
                <p className="font-sans text-[11px] text-ink-black/60">
                  Shipping, taxes, and discount codes calculated at checkout.
                </p>

                <div className="grid grid-cols-2 gap-3">
                  <Button
                    href="/cart"
                    variant="secondary"
                    onClick={closeDrawer}
                    className="w-full px-4"
                  >
                    View Bag
                  </Button>
                  <Button
                    variant="purchase"
                    onClick={proceedToCheckout}
                    disabled={isLoading}
                    className="w-full px-4"
                  >
                    Checkout
                  </Button>
                </div>

                <button
                  type="button"
                  onClick={closeDrawer}
                  className="w-full text-center font-sans text-[11px] tracking-[0.08em] uppercase text-ink-black/65 hover:text-ink-black underline underline-offset-4 cursor-pointer"
                >
                  Continue Shopping
                </button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
