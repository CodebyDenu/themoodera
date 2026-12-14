"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { COLLECTIONS, type StoreProduct } from "@/lib/catalog";
import { ProductCard } from "@/components/ProductCard";
import { ShopOfferModal } from "@/components/ShopOfferModal";
import {
  getActiveSearchTerm,
  sanitizeSearchTerm,
} from "@/components/ShopPersonalizationNotice";
import { hasMarketingConsent, trackEvent } from "@/lib/analytics";

type SortOption = "featured" | "price-asc" | "price-desc";

const FEATURED_ORDER = [
  "little-festive-sausage-christmas-crewneck",
  "pigs-in-blankets-ugly-christmas-sweatshirt",
  "dont-worry-pigs-in-blankets-novelty-christmas-sweatshirt",
  "christmas-chaos-club-novelty-christmas-sweatshirt",
  "you-snacks-christmas-crewneck-sweatshirt",
  "little-evergreen-garment-dyed-crewneck",
  "the-cookie-club-embroidered-cord-sweatshirt",
  "out-of-office-christmas-long-sleeve-tee",
  "santas-little-troublemakers-christmas-crewneck",
  "merry-little-moments-unisex-christmas-tee",
];

interface CatalogBrowserProps {
  products: StoreProduct[];
  activeCollectionSlug?: string;
  isLive: boolean;
}

function getKeywordPriorityOrder(rawTerm: string): string[] {
  const lower = sanitizeSearchTerm(rawTerm).toLowerCase();
  if (!lower) return FEATURED_ORDER;

  if (lower.includes("pigs in blankets") || lower.includes("pigs")) {
    return [
      "pigs-in-blankets-ugly-christmas-sweatshirt",
      "dont-worry-pigs-in-blankets-novelty-christmas-sweatshirt",
      ...FEATURED_ORDER,
    ];
  }
  if (lower.includes("dachshund") || lower.includes("sausage")) {
    return ["little-festive-sausage-christmas-crewneck", ...FEATURED_ORDER];
  }
  if (lower.includes("red")) {
    return [
      "little-festive-sausage-christmas-crewneck",
      "pigs-in-blankets-ugly-christmas-sweatshirt",
      "dont-worry-pigs-in-blankets-novelty-christmas-sweatshirt",
      ...FEATURED_ORDER,
    ];
  }
  if (
    lower.includes("expensive") ||
    lower.includes("luxury") ||
    lower.includes("premium")
  ) {
    return [
      "the-cookie-club-embroidered-cord-sweatshirt",
      "little-evergreen-garment-dyed-crewneck",
      ...FEATURED_ORDER,
    ];
  }
  if (lower.includes("couple") || lower.includes("matching")) {
    return [
      "you-snacks-christmas-crewneck-sweatshirt",
      "out-of-office-christmas-long-sleeve-tee",
      "pigs-in-blankets-ugly-christmas-sweatshirt",
      ...FEATURED_ORDER,
    ];
  }
  if (lower.includes("cute")) {
    return [
      "santas-little-troublemakers-christmas-crewneck",
      "the-cookie-club-embroidered-cord-sweatshirt",
      "little-festive-sausage-christmas-crewneck",
      "little-evergreen-garment-dyed-crewneck",
      ...FEATURED_ORDER,
    ];
  }
  if (lower.includes("women") || lower.includes("ladies")) {
    return [
      "the-cookie-club-embroidered-cord-sweatshirt",
      "little-festive-sausage-christmas-crewneck",
      "pigs-in-blankets-ugly-christmas-sweatshirt",
      "you-snacks-christmas-crewneck-sweatshirt",
      ...FEATURED_ORDER,
    ];
  }
  return FEATURED_ORDER;
}

export function CatalogBrowser({
  products,
  activeCollectionSlug,
  isLive,
}: CatalogBrowserProps) {
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [searchTerm, setSearchTerm] = useState("");
  const trackedListKeyRef = useRef<string | null>(null);

  useEffect(() => {
    const term = getActiveSearchTerm();
    if (term) {
      queueMicrotask(() => setSearchTerm(term));
    }
  }, []);

  useEffect(() => {
    const listId = activeCollectionSlug || "all";
    const listName =
      COLLECTIONS.find((c) => c.slug === activeCollectionSlug)?.name ??
      "Shop All";
    const key = `${listId}:${products.length}`;

    const fireList = () => {
      if (!hasMarketingConsent() || trackedListKeyRef.current === key) return;
      trackedListKeyRef.current = key;
      void trackEvent({
        eventName: "ViewItemList",
        itemListId: listId,
        itemListName: listName,
        currency: products[0]?.variants[0]?.unitPrice.currency ?? "GBP",
        gaItems: products.map((p, idx) => ({
          item_id: p.variants[0]?.id || p.id,
          item_name: p.name,
          item_variant: p.variants[0]?.name,
          item_category: p.collectionLabel,
          price: p.variants[0]?.unitPrice.value,
          quantity: 1,
          index: idx,
        })),
      });
    };

    fireList();
    window.addEventListener("tme-consent-change", fireList);
    return () => window.removeEventListener("tme-consent-change", fireList);
  }, [activeCollectionSlug, products]);

  const sortedProducts = useMemo(() => {
    const copy = [...products];
    if (sortBy === "price-asc") {
      copy.sort(
        (a, b) =>
          (a.variants[0]?.unitPrice.value ?? 0) -
          (b.variants[0]?.unitPrice.value ?? 0)
      );
    } else if (sortBy === "price-desc") {
      copy.sort(
        (a, b) =>
          (b.variants[0]?.unitPrice.value ?? 0) -
          (a.variants[0]?.unitPrice.value ?? 0)
      );
    } else {
      const order = getKeywordPriorityOrder(searchTerm);
      copy.sort((a, b) => {
        const ia = order.indexOf(a.slug);
        const ib = order.indexOf(b.slug);
        return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
      });
    }
    return copy;
  }, [products, searchTerm, sortBy]);

  return (
    <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-14 pb-20">
      {/* Collection Navigation + Count + Minimal Sort */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 mb-10">
        <nav
          aria-label="Collection filter"
          className="flex items-center gap-6 overflow-x-auto no-scrollbar"
        >
          <Link
            href="/shop"
            className={`whitespace-nowrap py-1 text-[12px] font-sans font-medium tracking-[0.08em] uppercase transition-colors duration-200 border-b ${
              !activeCollectionSlug
                ? "border-vintage-cherry text-vintage-cherry"
                : "border-transparent text-ink-black/70 hover:text-ink-black"
            }`}
          >
            All Pieces
          </Link>
          {COLLECTIONS.map((col) => {
            const isActive = activeCollectionSlug === col.slug;
            return (
              <Link
                key={col.slug}
                href={`/collections/${col.slug}`}
                className={`whitespace-nowrap py-1 text-[12px] font-sans font-medium tracking-[0.08em] uppercase transition-colors duration-200 border-b ${
                  isActive
                    ? "border-vintage-cherry text-vintage-cherry"
                    : "border-transparent text-ink-black/70 hover:text-ink-black"
                }`}
              >
                {col.name}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center justify-between md:justify-end gap-6 text-[12px] font-sans">
          <span className="text-ink-black/60 tracking-[0.04em] tabular-nums">
            {sortedProducts.length}{" "}
            {sortedProducts.length === 1 ? "piece" : "pieces"}
          </span>

          <label className="flex items-center gap-2 text-ink-black/75">
            <span className="uppercase tracking-[0.08em] text-[11px] text-ink-black/55">
              Sort
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="bg-transparent font-sans text-[12px] font-medium text-ink-black focus:outline-none cursor-pointer pr-1"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </label>
        </div>
      </div>

      {/* Product Grid — 2 cols mobile, 3 tablet, 4 desktop */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-14">
        {sortedProducts.map((product, idx) => (
          <ProductCard key={product.id} product={product} priority={idx < 2} />
        ))}
      </div>

      <ShopOfferModal products={sortedProducts} />

      {/* Transparent Dev Fixture Notice */}
      {!isLive && (
        <p className="mt-14 pt-6 border-t border-hairline text-[11px] font-sans tracking-[0.04em] text-ink-black/55 text-center">
          Development Catalog Preview — Connect{" "}
          <code className="font-mono">
            NEXT_PUBLIC_FOURTHWALL_STOREFRONT_TOKEN
          </code>{" "}
          to load live Fourthwall product photography, variants, and inventory.
        </p>
      )}
    </div>
  );
}
