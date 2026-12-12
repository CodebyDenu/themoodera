"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Star } from "lucide-react";
import type { StoreProduct } from "@/lib/catalog";
import { useCart } from "@/components/CartProvider";
import { formatMoney } from "@/lib/currency";
import { trackEvent } from "@/lib/analytics";

interface ColorOption {
  name: string;
  swatch: string;
  imageUrl: string;
  secondaryImageUrl?: string;
}

export function ProductCard({ product }: { product: StoreProduct }) {
  const { getLivePrice, reviewSummary } = useCart();
  const revStats = reviewSummary[product.slug];
  // Custom/dropped editorial images for this product
  const editorialImages = useMemo(
    () =>
      (product.images ?? []).filter(
        (img) =>
          img.url.startsWith("/product-images/") ||
          img.url.startsWith("/brand-assets/products/")
      ),
    [product.images]
  );

  // Deduplicate color options from variants
  const colorOptions = useMemo<ColorOption[]>(() => {
    const map = new Map<string, ColorOption>();
    let idx = 0;
    for (const v of product.variants) {
      const colorName = v.attributes?.color?.name;
      const swatch = v.attributes?.color?.swatch;
      if (!colorName || !swatch || map.has(colorName)) continue;

      const colorKey = `-${colorName.toLowerCase().replace(/\s+/g, "-")}-`;
      const colorEditorial = editorialImages.filter((img) =>
        img.url.toLowerCase().includes(colorKey)
      );

      // Prefer color-matched editorial images, or default editorial hero for the first colorway
      const activeSet =
        colorEditorial.length > 0
          ? colorEditorial
          : idx === 0
            ? editorialImages
            : [];

      const primaryImg =
        activeSet[0]?.url ?? v.images?.[0]?.url ?? product.images?.[0]?.url ?? "";
      const secondaryImg =
        activeSet[1]?.url ||
        v.images?.[4]?.url ||
        product.images?.[4]?.url ||
        v.images?.[0]?.url ||
        undefined;

      map.set(colorName, {
        name: colorName,
        swatch,
        imageUrl: primaryImg,
        secondaryImageUrl:
          secondaryImg && secondaryImg !== primaryImg
            ? secondaryImg
            : undefined,
      });
      idx += 1;
    }
    return Array.from(map.values());
  }, [editorialImages, product]);

  const [selectedColor, setSelectedColor] = useState<string | null>(
    colorOptions[0]?.name ?? null
  );
  const [isHovered, setIsHovered] = useState(false);

  const activeOption = colorOptions.find((c) => c.name === selectedColor);
  const primaryImage =
    activeOption?.imageUrl || product.images?.[0]?.url || "";
  const secondaryImage =
    activeOption?.secondaryImageUrl || product.images?.[1]?.url;

  const firstVariant = product.variants?.[0];
  const livePrice = getLivePrice(
    firstVariant?.id,
    firstVariant?.unitPrice?.value ?? 0,
    firstVariant?.unitPrice?.currency ?? "GBP"
  );
  const formattedPrice = formatMoney(livePrice.value, livePrice.currency);
  const compareAtPrice = formatMoney(
    Math.ceil(livePrice.value / 0.75) - 0.01,
    livePrice.currency
  );

  return (
    <article
      className="group flex flex-col"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link
        href={`/products/${product.slug}`}
        onClick={() => {
          void trackEvent({
            eventName: "SelectItem",
            productId: product.id,
            productSlug: product.slug,
            variantId: firstVariant?.id,
            contentName: product.name,
            itemCategory: product.collectionLabel,
            itemListId: product.collectionSlugs[0] || "all",
            itemListName: product.collectionLabel,
            unitPrice: livePrice.value,
            value: livePrice.value,
            currency: livePrice.currency,
          });
        }}
        className="relative block aspect-[4/5] w-full overflow-hidden bg-soft-grey focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vintage-cherry"
      >
        {product.slug === "little-festive-sausage-christmas-crewneck" && (
          <span className="absolute top-2.5 left-2.5 z-10 bg-vintage-cherry text-paper-ivory px-2.5 py-1 text-[10px] font-sans font-medium tracking-[0.08em] uppercase rounded-[1px]">
            Top Selling · Men &amp; Women
          </span>
        )}
        {primaryImage && (
          <motion.div
            animate={{ scale: isHovered ? 1.025 : 1 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full h-full"
          >
            <Image
              src={primaryImage}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className={
                primaryImage.includes("01-hero") ||
                primaryImage.includes("bg-removed") ||
                primaryImage.includes("imgproxy.fourthwall.dev")
                  ? "object-contain p-2 sm:p-3"
                  : "object-cover object-top"
              }
            />
          </motion.div>
        )}

        {/* Secondary Image on Hover (when available) */}
        {secondaryImage && (
          <div
            className={`absolute inset-0 transition-opacity duration-300 ${
              isHovered ? "opacity-100" : "opacity-0"
            }`}
          >
            <Image
              src={secondaryImage}
              alt={`${product.name} alternate view`}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className={
                secondaryImage.includes("bg-removed") ||
                secondaryImage.includes("imgproxy.fourthwall.dev")
                  ? "object-contain p-2 sm:p-3 bg-soft-grey"
                  : "object-cover object-top bg-soft-grey"
              }
            />
          </div>
        )}
      </Link>

      {/* Editorial Centered Metadata (matching Fourthwall reference) */}
      <div className="pt-3.5 text-center px-1">
        <Link
          href={`/products/${product.slug}`}
          className="block font-sans text-[13px] sm:text-[14px] font-medium leading-snug text-ink-black hover:text-vintage-cherry transition-colors duration-200"
        >
          {product.name}
        </Link>

        <div className="mt-1 flex flex-wrap items-baseline justify-center gap-x-1.5 gap-y-0.5 font-sans text-[12px] sm:text-[13px] tabular-nums">
          <span className="text-vintage-cherry line-through decoration-vintage-cherry">
            {compareAtPrice}
          </span>
          <span className="font-medium text-ink-black">{formattedPrice}</span>
          <span className="text-[10px] font-semibold tracking-[0.05em] uppercase text-vintage-cherry">
            25% OFF
          </span>
        </div>

        <Link
          href={`/products/${product.slug}#reviews`}
          className="mt-1.5 inline-flex items-center justify-center gap-1 font-sans text-[11px] text-ink-black/60 hover:text-vintage-cherry transition-colors"
        >
          <Star className="w-3 h-3 fill-ink-black text-ink-black" strokeWidth={1.5} />
          <span className="tabular-nums">
            {revStats ? `${revStats.avgRating.toFixed(1)} (${revStats.count})` : "5.0"}
          </span>
          <span className="text-ink-black/35">·</span>
          <span className="underline underline-offset-2 decoration-hairline">
            Add review
          </span>
        </Link>

        {/* Color Swatches */}
        {colorOptions.length > 0 && (
          <div
            className="mt-2.5 flex items-center justify-center gap-2"
            role="group"
            aria-label={`Color options for ${product.name}`}
          >
            {colorOptions.map((color) => {
              const isSelected = color.name === selectedColor;
              return (
                <button
                  key={color.name}
                  type="button"
                  aria-label={`Select ${color.name}`}
                  aria-pressed={isSelected}
                  title={color.name}
                  onClick={() => setSelectedColor(color.name)}
                  className={`w-[18px] h-[18px] rounded-full cursor-pointer transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vintage-cherry ${
                    isSelected
                      ? "ring-1 ring-ink-black ring-offset-2 ring-offset-paper-ivory scale-105"
                      : "border border-ink-black/20 hover:scale-110"
                  }`}
                  style={{ backgroundColor: color.swatch }}
                />
              );
            })}
          </div>
        )}
      </div>
    </article>
  );
}
