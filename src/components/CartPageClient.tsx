"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, X } from "lucide-react";
import { useCart } from "@/components/CartProvider";
import { Button } from "@/components/ui/Button";
import { ProductCard } from "@/components/ProductCard";
import { formatMoney } from "@/lib/currency";
import { hasMarketingConsent, trackEvent } from "@/lib/analytics";

export function CartPageClient() {
  const {
    items,
    isLoading,
    error,
    totalItems,
    subtotal,
    currency,
    catalogProducts,
    updateQuantity,
    removeItem,
    proceedToCheckout,
  } = useCart();

  const formattedSubtotal = formatMoney(subtotal, currency);
  const trackedCartRef = useRef(false);

  useEffect(() => {
    if (trackedCartRef.current || items.length === 0 || !hasMarketingConsent()) {
      return;
    }
    trackedCartRef.current = true;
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
  }, [items, currency, subtotal]);

  const recommendations = catalogProducts
    .filter((p) => !items.some((it) => it.productSlug === p.slug))
    .slice(0, 4);

  return (
    <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-14 pt-10 sm:pt-14 pb-20">
      <div className="border-b border-hairline pb-6 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-sans font-medium tracking-[0.14em] uppercase text-vintage-cherry mb-2">
            YOUR BAG
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl leading-[1.02]">
            {totalItems > 0
              ? `${totalItems} ${totalItems === 1 ? "item" : "items"} in your bag for ${formattedSubtotal}`
              : "Your shopping bag is empty"}
          </h1>
        </div>
        <Link
          href="/shop"
          className="font-sans text-[12px] font-medium tracking-[0.08em] uppercase underline underline-offset-4 decoration-hairline hover:decoration-ink-black"
        >
          Continue Shopping
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="py-16 text-center">
          <p className="font-serif italic text-3xl text-ink-black mb-3">
            Nothing here just yet.
          </p>
          <p className="font-sans text-[14px] text-ink-black/70 max-w-md mx-auto mb-8">
            Discover small-batch holiday crewnecks, garment-dyed fleece, and
            embroidered corduroy.
          </p>
          <Button href="/shop" variant="primary" withArrow>
            Explore All Pieces
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left: Product List */}
          <div className="lg:col-span-8">
            <div className="hidden sm:grid grid-cols-12 pb-3 border-b border-hairline text-[11px] font-sans font-medium tracking-[0.08em] uppercase text-ink-black/55">
              <div className="col-span-7">Item</div>
              <div className="col-span-3 text-center">Quantity</div>
              <div className="col-span-2 text-right">Price</div>
            </div>

            <div className="divide-y divide-hairline">
              {items.map((item) => {
                const lineTotal = new Intl.NumberFormat("en-US", {
                  style: "currency",
                  currency: item.currency,
                }).format(item.unitPrice * item.quantity);

                return (
                  <div
                    key={item.variantId}
                    className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center"
                  >
                    <div className="sm:col-span-7 flex items-center gap-4">
                      <Link
                        href={`/products/${item.productSlug}`}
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
                      <div>
                        <Link
                          href={`/products/${item.productSlug}`}
                          className="font-sans text-[14px] font-medium text-ink-black hover:text-vintage-cherry transition-colors"
                        >
                          {item.productName}
                        </Link>
                        <p className="mt-1 font-sans text-[12px] text-ink-black/60">
                          {item.variantLabel}
                        </p>
                      </div>
                    </div>

                    <div className="sm:col-span-3 flex items-center sm:justify-center gap-4">
                      <div className="inline-flex items-center border border-hairline rounded-[2px] h-9">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          disabled={isLoading || item.quantity <= 1}
                          onClick={() =>
                            updateQuantity(item.variantId, item.quantity - 1)
                          }
                          className="w-8 h-full flex items-center justify-center text-ink-black disabled:opacity-35 hover:text-vintage-cherry cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </button>
                        <span className="w-8 text-center text-[13px] font-sans tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          disabled={isLoading}
                          onClick={() =>
                            updateQuantity(item.variantId, item.quantity + 1)
                          }
                          className="w-8 h-full flex items-center justify-center text-ink-black disabled:opacity-35 hover:text-vintage-cherry cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </button>
                      </div>
                    </div>

                    <div className="sm:col-span-2 flex items-center justify-between sm:justify-end gap-4">
                      <span className="font-sans text-[14px] font-medium tabular-nums">
                        {lineTotal}
                      </span>
                      <button
                        type="button"
                        aria-label={`Remove ${item.productName}`}
                        disabled={isLoading}
                        onClick={() => removeItem(item.variantId)}
                        className="p-1 text-ink-black/45 hover:text-vintage-cherry transition-colors cursor-pointer"
                      >
                        <X className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Order Summary */}
          <aside className="lg:col-span-4 bg-soft-grey p-6 sm:p-8">
            <h2 className="font-serif text-[26px] leading-none pb-4 border-b border-hairline">
              Order Summary
            </h2>

            <div className="py-5 space-y-3 text-[13px] font-sans border-b border-hairline">
              <div className="flex items-center justify-between">
                <span className="text-ink-black/75">Merchandise Subtotal</span>
                <span className="font-medium tabular-nums">
                  {formattedSubtotal}
                </span>
              </div>
              <div className="flex items-center justify-between text-ink-black/65">
                <span>Shipping &amp; Taxes</span>
                <span>Calculated at checkout</span>
              </div>
            </div>

            <div className="py-5 flex items-baseline justify-between">
              <span className="font-sans text-[14px] font-medium">
                Estimated Total
              </span>
              <span className="font-sans text-[18px] font-semibold tabular-nums">
                {formattedSubtotal}
              </span>
            </div>

            {error && (
              <p className="mb-4 font-sans text-[12px] text-vintage-cherry">
                {error}
              </p>
            )}

            <Button
              variant="purchase"
              onClick={proceedToCheckout}
              disabled={isLoading}
              className="w-full"
            >
              Proceed to Checkout
            </Button>

            <p className="mt-4 font-sans text-[12px] leading-relaxed text-ink-black/60">
              Every piece is made to order. Payment, shipping methods, and
              discount codes are handled securely on Fourthwall&apos;s hosted
              checkout.
            </p>
          </aside>
        </div>
      )}

      {/* Optional Recommendations Below Main Cart Experience */}
      {recommendations.length > 0 && (
        <section className="mt-20 pt-14 border-t border-hairline">
          <h2 className="font-serif text-3xl sm:text-4xl mb-8">
            You may <span className="italic">also like</span>
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-6">
            {recommendations.map((rec) => (
              <ProductCard key={rec.id} product={rec} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
