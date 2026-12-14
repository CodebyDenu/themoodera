"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  ChevronDown,
  Minus,
  Plus,
  RotateCcw,
  Ruler,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  Users,
  X,
  ZoomIn,
} from "lucide-react";
import type { FourthwallImage } from "@/lib/fourthwall";
import type { StoreProduct } from "@/lib/catalog";
import { Button } from "@/components/ui/Button";
import { ProductCard } from "@/components/ProductCard";
import { ProductReviews } from "@/components/ProductReviews";
import { ChristmasCountdown } from "@/components/ChristmasCountdown";
import { useCart } from "@/components/CartProvider";
import { hasMarketingConsent, trackEvent } from "@/lib/analytics";
import { formatMoney } from "@/lib/currency";

interface ProductDetailClientProps {
  product: StoreProduct;
  relatedProducts: StoreProduct[];
  isLive: boolean;
}

const SIZE_CHART = [
  { size: "S", chest: '34–37"', length: '27"' },
  { size: "M", chest: '38–41"', length: '28"' },
  { size: "L", chest: '42–45"', length: '29"' },
  { size: "XL", chest: '46–49"', length: '30"' },
  { size: "2XL", chest: '50–53"', length: '31"' },
  { size: "3XL", chest: '54–57"', length: '32"' },
];

export function ProductDetailClient({
  product,
  relatedProducts,
}: ProductDetailClientProps) {
  const { addItem, getLivePrice, reviewSummary } = useCart();
  const revStats = reviewSummary[product.slug];
  // Unique colors & sizes from actual variants
  const colors = useMemo(() => {
    const map = new Map<string, { name: string; swatch: string }>();
    for (const v of product.variants) {
      const c = v.attributes?.color;
      if (c && !map.has(c.name)) {
        map.set(c.name, { name: c.name, swatch: c.swatch });
      }
    }
    return Array.from(map.values());
  }, [product.variants]);

  const sizes = useMemo(() => {
    const list: string[] = [];
    for (const v of product.variants) {
      const s = v.attributes?.size?.name;
      if (s && !list.includes(s)) list.push(s);
    }
    return list;
  }, [product.variants]);

  const [selectedColor, setSelectedColor] = useState<string>(
    colors[0]?.name ?? ""
  );
  const [selectedSize, setSelectedSize] = useState<string>(() => {
    const firstAvailable = product.variants.find(
      (v) =>
        (!colors[0] || v.attributes?.color?.name === colors[0].name) &&
        v.stock.type !== "OUT_OF_STOCK"
    );
    return firstAvailable?.attributes?.size?.name ?? sizes[0] ?? "";
  });

  const [quantity, setQuantity] = useState(1);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<string | null>(
    "Shipping & Delivery"
  );
  const [adding, setAdding] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showStickyCta, setShowStickyCta] = useState(false);

  const mainCtaRef = useRef<HTMLDivElement | null>(null);
  const trackedProductIdRef = useRef<string | null>(null);

  // Pre-select ?variant= from catalog ad links after hydration
  useEffect(() => {
    const paramVariantId = new URLSearchParams(window.location.search).get(
      "variant"
    );
    if (!paramVariantId) return;
    const match = product.variants.find(
      (v) => v.id === paramVariantId && v.stock.type !== "OUT_OF_STOCK"
    );
    if (!match) return;
    queueMicrotask(() => {
      if (match.attributes?.color?.name) {
        setSelectedColor(match.attributes.color.name);
      }
      if (match.attributes?.size?.name) {
        setSelectedSize(match.attributes.size.name);
      }
    });
  }, [product.variants]);

  // Track ViewContent once per product view after marketing consent is granted
  useEffect(() => {
    const fireViewContent = () => {
      if (!hasMarketingConsent() || trackedProductIdRef.current === product.id) {
        return;
      }
      trackedProductIdRef.current = product.id;

      const paramVariantId = new URLSearchParams(window.location.search).get(
        "variant"
      );
      const targetVariant =
        product.variants.find((v) => v.id === paramVariantId) ??
        product.variants[0];
      void trackEvent({
        eventName: "ViewContent",
        productId: product.id,
        productSlug: product.slug,
        variantId: targetVariant?.id,
        contentName: product.name,
        variantLabel: targetVariant?.name,
        itemCategory: product.collectionLabel,
        unitPrice: targetVariant?.unitPrice.value,
        value: targetVariant?.unitPrice.value,
        currency: targetVariant?.unitPrice.currency ?? "GBP",
      });
    };

    fireViewContent();
    window.addEventListener("tme-consent-change", fireViewContent);
    return () => window.removeEventListener("tme-consent-change", fireViewContent);
  }, [product.collectionLabel, product.id, product.name, product.slug, product.variants]);

  // Observe main Add to Bag button for mobile sticky bar
  useEffect(() => {
    const el = mainCtaRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowStickyCta(!entry.isIntersecting);
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Active variant matching exact color + size (no silent substitution)
  const activeVariant = useMemo(() => {
    return (
      product.variants.find((v) => {
        const colorMatch =
          !selectedColor || v.attributes?.color?.name === selectedColor;
        const sizeMatch =
          !selectedSize || v.attributes?.size?.name === selectedSize;
        return colorMatch && sizeMatch;
      }) ?? null
    );
  }, [product.variants, selectedColor, selectedSize]);

  const isVariantAvailable =
    Boolean(activeVariant) && activeVariant?.stock.type !== "OUT_OF_STOCK";

  // Curated gallery (max 6 best images): custom/dropped editorial photos + authoritative Fourthwall reference
  const galleryImages = useMemo<FourthwallImage[]>(() => {
    const colorVariant = product.variants.find(
      (v) =>
        (!selectedColor || v.attributes?.color?.name === selectedColor) &&
        v.images?.length > 0
    );
    const allEditorial = (product.images ?? []).filter(
      (img) =>
        img.url.startsWith("/product-images/") ||
        img.url.startsWith("/brand-assets/products/")
    );
    const colorKey = selectedColor
      ? `-${selectedColor.toLowerCase().replace(/\s+/g, "-")}-`
      : "";
    const colorEditorial = colorKey
      ? allEditorial.filter((img) => img.url.toLowerCase().includes(colorKey))
      : [];
    const editorial =
      colorEditorial.length > 0 ? colorEditorial : allEditorial;
    const fwVariantImgs = colorVariant?.images ?? [];
    const fwFront = fwVariantImgs[0] ?? product.images?.[0];
    const fwModel = fwVariantImgs[4] ?? product.images?.[4];
    const fwBack = fwVariantImgs[1] ?? product.images?.[1];

    const candidates =
      editorial.length > 0
        ? [...editorial.slice(0, 5), ...(fwFront ? [fwFront] : [])]
        : [fwFront, fwModel, fwBack, fwVariantImgs[2]].filter(
            (img): img is FourthwallImage => Boolean(img)
          );

    const merged: FourthwallImage[] = [];
    const seen = new Set<string>();
    for (const img of candidates) {
      if (img?.url && !seen.has(img.url)) {
        seen.add(img.url);
        merged.push(img);
      }
    }
    return merged.slice(0, 6);
  }, [product.images, product.variants, selectedColor]);

  const safeImageIdx =
    activeImageIdx < galleryImages.length ? activeImageIdx : 0;
  const activeImage = galleryImages[safeImageIdx];

  const targetVariant = activeVariant ?? product.variants[0];
  const livePrice = getLivePrice(
    targetVariant?.id,
    targetVariant?.unitPrice?.value ?? 0,
    targetVariant?.unitPrice?.currency ?? "GBP"
  );
  const formattedPrice = formatMoney(livePrice.value, livePrice.currency);
  const compareAtPrice = formatMoney(
    Math.ceil(livePrice.value / 0.75) - 0.01,
    livePrice.currency
  );

  function isSizeAvailableForColor(sizeName: string): boolean {
    const match = product.variants.find(
      (v) =>
        (!selectedColor || v.attributes?.color?.name === selectedColor) &&
        v.attributes?.size?.name === sizeName
    );
    return Boolean(match && match.stock.type !== "OUT_OF_STOCK");
  }

  async function handleAddToBag() {
    if (adding) return;
    if (!activeVariant || !isVariantAvailable) {
      setErrorMessage("Please select an available color and size.");
      return;
    }

    setErrorMessage(null);
    setAdding(true);

    try {
      const ok = await addItem({
        variantId: activeVariant.id,
        productId: product.id,
        productName: product.name,
        productSlug: product.slug,
        variantLabel: activeVariant.name,
        imageUrl:
          activeVariant.images?.[0]?.url ?? product.images?.[0]?.url ?? "",
        unitPrice: livePrice.value,
        currency: livePrice.currency,
        quantity,
      });

      if (ok) {
        setAddedFeedback(true);
        setTimeout(() => setAddedFeedback(false), 2000);
      } else {
        setErrorMessage("Could not add item to bag. Please try again.");
      }
    } catch {
      setErrorMessage("Could not add item to bag. Please try again.");
    } finally {
      setAdding(false);
    }
  }

  const accordions = [
    {
      title: "The Details",
      items: product.detailsBullets,
    },
    {
      title: "Fabric & Care",
      items: product.fabricAndCare,
    },
    {
      title: "Size & Fit",
      items: product.sizeAndFit,
    },
    {
      title: "Shipping & Delivery",
      items: [
        "Every garment is made to order, especially for you — reducing textile waste.",
        "Production typically takes 2–5 business days before dispatch.",
        "Shipping rates and estimated delivery windows are calculated at checkout.",
      ],
    },
    {
      title: "Returns & Exchanges",
      items: [
        "Need help with sizing or an order issue? Contact us at hello@themoodera.com within 30 days of delivery.",
      ],
    },
  ];

  return (
    <>
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-14 pt-6 sm:pt-10 pb-20">
        {/* Minimal Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-6 sm:mb-8 flex items-center gap-2 text-[11px] font-sans font-medium tracking-[0.08em] uppercase text-ink-black/55"
        >
          <Link href="/shop" className="hover:text-ink-black transition-colors">
            Shop
          </Link>
          <span>/</span>
          <Link
            href={`/collections/${product.collectionSlugs[0] ?? "the-christmas-era"}`}
            className="hover:text-ink-black transition-colors"
          >
            {product.collectionLabel}
          </Link>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* LEFT: Primary Hero & Vertical Thumbnails */}
          <div className="lg:col-span-5">
            {/* Desktop: Large Main Image + Compact Thumbnail Strip */}
            <div className="hidden sm:block space-y-3">
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-soft-grey group">
                {activeImage && (
                  <Image
                    src={activeImage.url}
                    alt={activeImage.alt || product.name}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className={
                      activeImage.url.includes("01-hero") ||
                      activeImage.url.includes("bg-removed") ||
                      activeImage.url.includes("imgproxy.fourthwall.dev")
                        ? "object-contain p-5"
                        : "object-cover object-top"
                    }
                  />
                )}
                <div className="pointer-events-none absolute top-4 left-4 text-paper-ivory drop-shadow-sm">
                  <p className="font-serif text-[13px] tracking-[0.14em] uppercase leading-none">
                    THE MOOD ERA
                  </p>
                  <p className="font-serif italic text-[11px] opacity-90">
                    Wear Your Era.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setZoomOpen(true)}
                  aria-label="Zoom product image"
                  className="absolute bottom-4 right-4 w-10 h-10 flex items-center justify-center bg-paper-ivory/90 border border-hairline text-ink-black opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer"
                >
                  <ZoomIn className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>

              {galleryImages.length > 1 && (
                <div className="grid grid-cols-5 gap-2.5">
                  {galleryImages.slice(0, 5).map((img, idx) => {
                    const active = idx === safeImageIdx;
                    return (
                      <button
                        key={img.id || idx}
                        type="button"
                        onClick={() => setActiveImageIdx(idx)}
                        aria-label={`View image ${idx + 1}`}
                        className={`relative aspect-[4/5] w-full overflow-hidden bg-soft-grey cursor-pointer transition-opacity duration-200 ${
                          active
                            ? "ring-1 ring-ink-black opacity-100"
                            : "opacity-60 hover:opacity-100"
                        }`}
                      >
                        <Image
                          src={img.url}
                          alt={img.alt || product.name}
                          fill
                          sizes="100px"
                          className={
                            img.url.includes("01-hero") ||
                            img.url.includes("bg-removed") ||
                            img.url.includes("imgproxy.fourthwall.dev")
                              ? "object-contain p-1"
                              : "object-cover object-top"
                          }
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Mobile: Swipeable Horizontal Gallery */}
            <div className="sm:hidden">
              <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 no-scrollbar">
                {galleryImages.map((img, idx) => (
                  <div
                    key={img.id || idx}
                    onClick={() => {
                      setActiveImageIdx(idx);
                      setZoomOpen(true);
                    }}
                    className="relative shrink-0 w-full aspect-[4/5] snap-center bg-soft-grey"
                  >
                    <Image
                      src={img.url}
                      alt={img.alt || product.name}
                      fill
                      priority={idx === 0}
                      sizes="100vw"
                      className={
                        product.isFixture
                          ? "object-cover object-center"
                          : "object-contain p-4"
                      }
                    />
                  </div>
                ))}
              </div>
              {galleryImages.length > 1 && (
                <div className="mt-3 flex items-center justify-center gap-2">
                  {galleryImages.map((img, idx) => (
                    <button
                      key={img.id || idx}
                      type="button"
                      aria-label={`Image ${idx + 1}`}
                      onClick={() => setActiveImageIdx(idx)}
                      className={`h-[2px] transition-all duration-200 ${
                        idx === safeImageIdx
                          ? "w-7 bg-ink-black"
                          : "w-4 bg-ink-black/25"
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* CENTER: Sticky Product Information & Purchase Controls */}
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="inline-block bg-vintage-cherry text-paper-ivory px-2 py-0.5 text-[10px] font-sans font-medium tracking-[0.1em] uppercase">
                {product.collectionLabel}
              </span>
              <span className="inline-block border border-hairline px-2 py-0.5 text-[10px] font-sans font-medium tracking-[0.1em] uppercase text-ink-black/70">
                Unisex · Men &amp; Women
              </span>
            </div>

            <h1 className="font-serif text-[32px] sm:text-[38px] leading-[1.08] tracking-[-0.01em] text-ink-black">
              {product.name}
            </h1>

            <div className="mt-2.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-sans text-[16px] text-vintage-cherry line-through decoration-vintage-cherry tabular-nums">
                {compareAtPrice}
              </span>
              <p className="font-sans text-[20px] font-semibold text-ink-black tabular-nums">
                {formattedPrice}
              </p>
              <span className="text-[11px] font-sans font-semibold tracking-[0.06em] uppercase text-vintage-cherry">
                25% OFF
              </span>
              <span className="text-[11px] font-sans tracking-[0.06em] uppercase text-ink-black/55">
                {product.artworkType} · {product.materialSummary}
              </span>
              <a
                href="#reviews"
                className="inline-flex items-center gap-1 text-[12px] font-sans text-ink-black/75 hover:text-vintage-cherry transition-colors"
              >
                <Star className="w-3.5 h-3.5 fill-ink-black text-ink-black" strokeWidth={1.5} />
                <span className="tabular-nums">
                  {revStats
                    ? `${revStats.avgRating.toFixed(1)} (${revStats.count})`
                    : "5.0"}
                </span>
                <span className="underline underline-offset-4 decoration-hairline">
                  Add review
                </span>
              </a>
            </div>

            <div className="mt-2.5">
              <ChristmasCountdown />
            </div>

            <p className="mt-5 font-sans text-[14px] leading-relaxed text-ink-black/80">
              {product.shortIntro}
            </p>

            {/* Key Product Highlights */}
            <ul className="mt-5 space-y-1.5 text-[13px] font-sans text-ink-black/75 border-t border-hairline pt-4">
              {product.detailsBullets.slice(0, 4).map((bullet) => (
                <li key={bullet} className="flex items-start gap-2">
                  <span className="text-vintage-cherry mt-0.5">·</span>
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>

            {/* Color Selection */}
            {colors.length > 0 && (
              <div className="mt-6">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-[12px] font-sans font-medium tracking-[0.06em] uppercase text-ink-black">
                    Color:{" "}
                    <span className="text-ink-black/65 font-normal normal-case tracking-normal">
                      {selectedColor}
                    </span>
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  {colors.map((color) => {
                    const isSelected = color.name === selectedColor;
                    return (
                      <button
                        key={color.name}
                        type="button"
                        aria-label={`Select color ${color.name}`}
                        aria-pressed={isSelected}
                        onClick={() => {
                          setSelectedColor(color.name);
                          setActiveImageIdx(0);
                          setErrorMessage(null);
                          const currentAvailable = product.variants.some(
                            (v) =>
                              v.attributes?.color?.name === color.name &&
                              v.attributes?.size?.name === selectedSize &&
                              v.stock.type !== "OUT_OF_STOCK"
                          );
                          if (!currentAvailable) {
                            const nextAvail = product.variants.find(
                              (v) =>
                                v.attributes?.color?.name === color.name &&
                                v.stock.type !== "OUT_OF_STOCK"
                            );
                            if (nextAvail?.attributes?.size?.name) {
                              setSelectedSize(nextAvail.attributes.size.name);
                            }
                          }
                        }}
                        className={`w-7 h-7 rounded-full cursor-pointer transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vintage-cherry ${
                          isSelected
                            ? "ring-1 ring-ink-black ring-offset-2 ring-offset-paper-ivory scale-105"
                            : "border border-ink-black/25 hover:scale-110"
                        }`}
                        style={{ backgroundColor: color.swatch }}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {/* Size Selection + Size Guide */}
            {sizes.length > 0 && (
              <div className="mt-6">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-[12px] font-sans font-medium tracking-[0.06em] uppercase text-ink-black">
                    Select Size
                  </span>
                  <button
                    type="button"
                    onClick={() => setSizeGuideOpen(true)}
                    className="inline-flex items-center gap-1.5 text-[12px] font-sans underline underline-offset-4 decoration-hairline hover:decoration-ink-black text-ink-black/75 hover:text-ink-black transition-colors cursor-pointer"
                  >
                    <Ruler className="w-3.5 h-3.5" strokeWidth={1.5} />
                    Size guide
                  </button>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {sizes.map((size) => {
                    const available = isSizeAvailableForColor(size);
                    const isSelected = size === selectedSize;
                    return (
                      <button
                        key={size}
                        type="button"
                        disabled={!available}
                        aria-pressed={isSelected}
                        onClick={() => {
                          setSelectedSize(size);
                          setErrorMessage(null);
                        }}
                        className={`h-11 rounded-[2px] font-sans text-[12px] font-medium tracking-[0.04em] transition-colors duration-200 border ${
                          !available
                            ? "border-hairline text-ink-black/30 line-through cursor-not-allowed bg-transparent"
                            : isSelected
                              ? "border-ink-black bg-ink-black text-paper-ivory cursor-pointer"
                              : "border-hairline bg-transparent text-ink-black hover:border-ink-black cursor-pointer"
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity + Primary Add to Bag */}
            <div ref={mainCtaRef} className="mt-7 space-y-3">
              <div className="flex flex-col sm:flex-row items-stretch gap-3">
                <div className="inline-flex items-center justify-between sm:justify-start border border-hairline rounded-[2px] h-[48px] w-full sm:w-auto">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-12 sm:w-10 h-full flex items-center justify-center text-ink-black hover:text-vintage-cherry transition-colors cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </button>
                  <span className="w-8 text-center text-[13px] font-sans font-medium tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                    className="w-12 sm:w-10 h-full flex items-center justify-center text-ink-black hover:text-vintage-cherry transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </button>
                </div>

                <Button
                  variant="purchase"
                  className="flex-1 w-full px-5 sm:px-[30px]"
                  disabled={adding || !isVariantAvailable}
                  onClick={handleAddToBag}
                >
                  {!isVariantAvailable ? (
                    "Unavailable"
                  ) : adding ? (
                    "Adding to Bag..."
                  ) : addedFeedback ? (
                    <span className="inline-flex items-center gap-2">
                      <Check className="w-4 h-4" strokeWidth={1.75} />
                      Added to Bag
                    </span>
                  ) : (
                    `Add to Bag — ${formattedPrice}`
                  )}
                </Button>
              </div>

              {errorMessage && (
                <p className="text-[12px] font-sans text-vintage-cherry">
                  {errorMessage}
                </p>
              )}

              {/* 3-Item Minimal Trust Strip */}
              <div className="pt-2 grid grid-cols-3 gap-3 border-t border-hairline text-[11px] font-sans text-ink-black/75">
                <div className="flex items-center gap-2 pt-2">
                  <Truck className="w-4 h-4 shrink-0 text-vintage-cherry" strokeWidth={1.5} />
                  <span className="leading-tight">2–5 Day Made to Order</span>
                </div>
                <div className="flex items-center gap-2 pt-2">
                  <RotateCcw className="w-4 h-4 shrink-0 text-vintage-cherry" strokeWidth={1.5} />
                  <span className="leading-tight">Quality Guarantee</span>
                </div>
                <div className="flex items-center gap-2 pt-2">
                  <ShieldCheck className="w-4 h-4 shrink-0 text-vintage-cherry" strokeWidth={1.5} />
                  <span className="leading-tight">Secure Checkout</span>
                </div>
              </div>
            </div>

            {/* Tasteful Expandable Accordions */}
            <div className="mt-8 border-t border-hairline divide-y divide-hairline">
              {accordions.map((acc) => {
                const isOpen = openAccordion === acc.title;
                return (
                  <div key={acc.title}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() =>
                        setOpenAccordion(isOpen ? null : acc.title)
                      }
                      className="w-full py-4 flex items-center justify-between text-left font-sans text-[13px] font-medium tracking-[0.04em] text-ink-black hover:text-vintage-cherry transition-colors cursor-pointer"
                    >
                      <span>{acc.title}</span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        strokeWidth={1.5}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.22 }}
                          className="overflow-hidden"
                        >
                          <ul className="pb-4 space-y-1.5 text-[13px] leading-relaxed text-ink-black/75">
                            {acc.items.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
          {/* RIGHT: Desktop Editorial Detail Rail (3 Stacked Highlights) */}
          {galleryImages.length > 1 && (
            <aside
              aria-label="Garment detail highlights"
              className="hidden lg:flex lg:col-span-2 flex-col gap-3"
            >
              {[
                {
                  img: galleryImages[1] ?? galleryImages[0],
                  idx: 1,
                  label: product.materialSummary,
                },
                {
                  img: galleryImages[2] ?? galleryImages[0],
                  idx: Math.min(2, galleryImages.length - 1),
                  label: product.artworkType,
                },
                {
                  img: galleryImages[3] ?? galleryImages[0],
                  idx: Math.min(3, galleryImages.length - 1),
                  label: "Relaxed Unisex Fit",
                },
              ].map((tile, tIdx) => (
                <button
                  key={`${tile.label}-${tIdx}`}
                  type="button"
                  onClick={() => setActiveImageIdx(tile.idx)}
                  className="group relative aspect-[4/5] w-full overflow-hidden bg-soft-grey text-left cursor-pointer"
                >
                  <Image
                    src={tile.img.url}
                    alt={`${product.name} — ${tile.label}`}
                    fill
                    sizes="220px"
                    className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink-black/80 via-ink-black/35 to-transparent p-3 pt-8">
                    <p className="font-sans text-[11px] font-medium tracking-[0.04em] text-paper-ivory leading-snug">
                      {tile.label}
                    </p>
                  </div>
                </button>
              ))}
            </aside>
          )}
        </div>

        {/* Below-the-Fold Editorial Views & Craftsmanship Strip */}
        {galleryImages.length > 1 && (
          <section
            aria-label="Garment views and craftsmanship"
            className="mt-14 pt-10 border-t border-hairline grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
          >
            <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {galleryImages.slice(0, 4).map((img, idx) => {
                const labels = [
                  "Primary View",
                  "Alternate View",
                  "Lifestyle Look",
                  "Detail & Flatlay",
                ];
                return (
                  <button
                    key={img.id || idx}
                    type="button"
                    onClick={() => {
                      setActiveImageIdx(idx);
                      setZoomOpen(true);
                    }}
                    className="group flex flex-col text-left cursor-pointer"
                  >
                    <div className="relative aspect-[4/5] w-full overflow-hidden bg-soft-grey mb-2">
                      <Image
                        src={img.url}
                        alt={img.alt || `${product.name} view ${idx + 1}`}
                        fill
                        sizes="(max-width: 640px) 50vw, 20vw"
                        className={
                          img.url.includes("01-hero") ||
                          img.url.includes("bg-removed") ||
                          img.url.includes("imgproxy.fourthwall.dev")
                            ? "object-contain p-2 transition-transform duration-300 group-hover:scale-[1.03]"
                            : "object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                        }
                      />
                    </div>
                    <span className="font-sans text-[11px] tracking-[0.06em] uppercase text-ink-black/65 group-hover:text-vintage-cherry transition-colors">
                      {labels[idx] ?? `View ${idx + 1}`}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-4 border border-hairline bg-soft-grey/40 p-6 flex flex-col justify-center gap-6">
              <div className="flex items-start gap-3.5">
                <Users
                  className="w-5 h-5 shrink-0 text-vintage-cherry mt-0.5"
                  strokeWidth={1.5}
                />
                <div>
                  <p className="font-serif text-xl text-ink-black leading-snug">
                    Unisex Fit
                  </p>
                  <p className="font-sans text-[12px] leading-relaxed text-ink-black/70 mt-0.5">
                    Relaxed, comfortable proportions designed for both men and
                    women—easy to style or gift.
                  </p>
                </div>
              </div>

              <div className="border-t border-hairline pt-6 flex items-start gap-3.5">
                <Sparkles
                  className="w-5 h-5 shrink-0 text-vintage-cherry mt-0.5"
                  strokeWidth={1.5}
                />
                <div>
                  <p className="font-serif text-xl text-ink-black leading-snug">
                    Made on Demand
                  </p>
                  <p className="font-sans text-[12px] leading-relaxed text-ink-black/70 mt-0.5">
                    {product.materialSummary}. Crafted individually to order so
                    there is zero deadstock or overproduction.
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Product Reviews Section */}
        <ProductReviews
          productSlug={product.slug}
          productName={product.name}
          defaultVariantLabel={activeVariant?.name}
        />

        {/* "You may also like" Section */}
        {relatedProducts.length > 0 && (
          <section className="mt-20 sm:mt-24 pt-14 border-t border-hairline">
            <div className="flex items-baseline justify-between mb-8">
              <h2 className="font-serif text-3xl sm:text-4xl tracking-[-0.01em]">
                You may <span className="italic">also like</span>
              </h2>
              <Link
                href="/shop"
                className="text-[12px] font-sans font-medium tracking-[0.08em] uppercase underline underline-offset-4 decoration-hairline hover:decoration-ink-black"
              >
                View All
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-6">
              {relatedProducts.map((rel) => (
                <ProductCard key={rel.id} product={rel} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Mobile Compact Sticky Add-to-Bag Bar */}
      <AnimatePresence>
        {showStickyCta && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed bottom-0 inset-x-0 z-30 lg:hidden bg-paper-ivory/95 backdrop-blur-sm border-t border-hairline px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <p className="font-sans text-[12px] font-medium truncate text-ink-black">
                {product.name}
              </p>
              {errorMessage ? (
                <p className="font-sans text-[11px] text-vintage-cherry truncate">
                  {errorMessage}
                </p>
              ) : (
                <p className="font-sans text-[12px] text-ink-black/70 tabular-nums">
                  {selectedSize ? `${selectedSize} · ` : ""}
                  {formattedPrice}
                </p>
              )}
            </div>
            <Button
              variant="purchase"
              onClick={handleAddToBag}
              disabled={adding || !isVariantAvailable}
              className="shrink-0 px-5"
            >
              {adding ? "Adding..." : "Add to Bag"}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Size Guide Modal */}
      <AnimatePresence>
        {sizeGuideOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSizeGuideOpen(false)}
              className="fixed inset-0 bg-ink-black/45"
            />
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              className="relative z-10 w-full max-w-md bg-paper-ivory border border-hairline p-6 sm:p-8"
            >
              <div className="flex items-center justify-between pb-4 border-b border-hairline">
                <h3 className="font-serif text-2xl">Size Guide (Unisex)</h3>
                <button
                  type="button"
                  aria-label="Close size guide"
                  onClick={() => setSizeGuideOpen(false)}
                  className="p-1 text-ink-black hover:text-vintage-cherry cursor-pointer"
                >
                  <X className="w-5 h-5" strokeWidth={1.5} />
                </button>
              </div>
              <table className="w-full mt-4 text-[13px] font-sans text-left">
                <thead>
                  <tr className="border-b border-hairline text-[11px] uppercase tracking-[0.08em] text-ink-black/60">
                    <th className="py-2">Size</th>
                    <th className="py-2">Chest</th>
                    <th className="py-2">Body Length</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline">
                  {SIZE_CHART.map((row) => (
                    <tr key={row.size}>
                      <td className="py-2.5 font-medium">{row.size}</td>
                      <td className="py-2.5 tabular-nums text-ink-black/80">
                        {row.chest}
                      </td>
                      <td className="py-2.5 tabular-nums text-ink-black/80">
                        {row.length}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-4 text-[12px] text-ink-black/65">
                Measurements are approximate garment dimensions in inches.
              </p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Lightbox Image Zoom */}
      <AnimatePresence>
        {zoomOpen && activeImage && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setZoomOpen(false)}
              className="fixed inset-0 bg-ink-black/75"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative z-10 w-full max-w-4xl aspect-[4/5] max-h-[88vh] bg-soft-grey"
            >
              <button
                type="button"
                aria-label="Close zoom"
                onClick={() => setZoomOpen(false)}
                className="absolute top-3 right-3 z-20 w-10 h-10 flex items-center justify-center bg-paper-ivory border border-hairline text-ink-black hover:text-vintage-cherry cursor-pointer"
              >
                <X className="w-5 h-5" strokeWidth={1.5} />
              </button>
              <Image
                src={activeImage.url}
                alt={activeImage.alt || product.name}
                fill
                sizes="90vw"
                className="object-contain p-4"
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
