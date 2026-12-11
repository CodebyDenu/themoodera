"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { StoreProduct } from "@/lib/catalog";
import { useCart } from "@/components/CartProvider";
import { formatMoney } from "@/lib/currency";
import { Button } from "@/components/ui/Button";

interface DuoItemSelectorProps {
  product: StoreProduct;
  selectedVariantId: string;
  onSelectVariant: (variantId: string) => void;
}

function DuoItemSelector({
  product,
  selectedVariantId,
  onSelectVariant,
}: DuoItemSelectorProps) {
  const { getLivePrice } = useCart();

  const colors = useMemo(() => {
    const map = new Map<string, { name: string; swatch: string }>();
    for (const v of product.variants) {
      const c = v.attributes?.color;
      if (c && !map.has(c.name)) map.set(c.name, c);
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

  const currentVariant =
    product.variants.find((v) => v.id === selectedVariantId) ??
    product.variants[0];
  const currentColor = currentVariant?.attributes?.color?.name ?? "";
  const currentSize = currentVariant?.attributes?.size?.name ?? "";

  const livePrice = getLivePrice(
    currentVariant?.id,
    currentVariant?.unitPrice.value ?? 0,
    currentVariant?.unitPrice.currency ?? "GBP"
  );

  const displayImg =
    currentVariant?.images?.[0]?.url ?? product.images?.[0]?.url ?? "";

  function pickVariant(nextColor: string, nextSize: string) {
    const exact = product.variants.find(
      (v) =>
        (!nextColor || v.attributes?.color?.name === nextColor) &&
        (!nextSize || v.attributes?.size?.name === nextSize) &&
        v.stock.type !== "OUT_OF_STOCK"
    );
    if (exact) {
      onSelectVariant(exact.id);
      return;
    }
    const fallback = product.variants.find(
      (v) =>
        (!nextColor || v.attributes?.color?.name === nextColor) &&
        v.stock.type !== "OUT_OF_STOCK"
    );
    if (fallback) onSelectVariant(fallback.id);
  }

  return (
    <div className="flex gap-4 items-start py-4">
      <Link
        href={`/products/${product.slug}`}
        className="relative w-20 h-24 shrink-0 bg-soft-grey overflow-hidden"
      >
        {displayImg && (
          <Image
            src={displayImg}
            alt={product.name}
            fill
            sizes="80px"
            className="object-contain p-1.5"
          />
        )}
      </Link>

      <div className="flex-1 min-w-0 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <Link
            href={`/products/${product.slug}`}
            className="font-sans text-[13px] font-medium text-ink-black hover:text-vintage-cherry transition-colors"
          >
            {product.name}
          </Link>
          <span className="font-sans text-[13px] font-medium tabular-nums shrink-0">
            {formatMoney(livePrice.value, livePrice.currency)}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {colors.length > 0 && (
            <select
              aria-label={`Color for ${product.name}`}
              value={currentColor}
              onChange={(e) => pickVariant(e.target.value, currentSize)}
              className="h-9 px-2.5 rounded-[2px] border border-hairline bg-paper-ivory text-[12px] font-sans focus:outline-none focus:border-ink-black"
            >
              {colors.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          )}

          {sizes.length > 0 && (
            <select
              aria-label={`Size for ${product.name}`}
              value={currentSize}
              onChange={(e) => pickVariant(currentColor, e.target.value)}
              className="h-9 px-2.5 rounded-[2px] border border-hairline bg-paper-ivory text-[12px] font-sans focus:outline-none focus:border-ink-black"
            >
              {sizes.map((s) => {
                const avail = product.variants.some(
                  (v) =>
                    (!currentColor ||
                      v.attributes?.color?.name === currentColor) &&
                    v.attributes?.size?.name === s &&
                    v.stock.type !== "OUT_OF_STOCK"
                );
                return (
                  <option key={s} value={s} disabled={!avail}>
                    {s} {!avail ? "(Unavailable)" : ""}
                  </option>
                );
              })}
            </select>
          )}
        </div>
      </div>
    </div>
  );
}

interface DuoPairCardProps {
  title: string;
  first: StoreProduct;
  second: StoreProduct;
}

function DuoPairCard({ title, first, second }: DuoPairCardProps) {
  const { addItem, getLivePrice } = useCart();
  const [firstId, setFirstId] = useState(
    () =>
      first.variants.find((v) => v.stock.type !== "OUT_OF_STOCK")?.id ??
      first.variants[0]?.id ??
      ""
  );
  const [secondId, setSecondId] = useState(
    () =>
      second.variants.find((v) => v.stock.type !== "OUT_OF_STOCK")?.id ??
      second.variants[0]?.id ??
      ""
  );
  const [adding, setAdding] = useState(false);

  const v1 = first.variants.find((v) => v.id === firstId) ?? first.variants[0];
  const v2 =
    second.variants.find((v) => v.id === secondId) ?? second.variants[0];

  const p1 = getLivePrice(
    v1?.id,
    v1?.unitPrice.value ?? 0,
    v1?.unitPrice.currency ?? "GBP"
  );
  const p2 = getLivePrice(
    v2?.id,
    v2?.unitPrice.value ?? 0,
    v2?.unitPrice.currency ?? "GBP"
  );
  const combined = formatMoney(p1.value + p2.value, p1.currency);

  async function handleAddBoth() {
    if (adding || !v1 || !v2) return;
    setAdding(true);
    try {
      await addItem({
        variantId: v1.id,
        productId: first.id,
        productName: first.name,
        productSlug: first.slug,
        variantLabel: v1.name,
        imageUrl: v1.images?.[0]?.url ?? first.images?.[0]?.url ?? "",
        unitPrice: p1.value,
        currency: p1.currency,
        quantity: 1,
      });
      await addItem({
        variantId: v2.id,
        productId: second.id,
        productName: second.name,
        productSlug: second.slug,
        variantLabel: v2.name,
        imageUrl: v2.images?.[0]?.url ?? second.images?.[0]?.url ?? "",
        unitPrice: p2.value,
        currency: p2.currency,
        quantity: 1,
      });
    } finally {
      setAdding(false);
    }
  }

  return (
    <div className="bg-soft-grey/60 p-6 sm:p-8 flex flex-col justify-between">
      <div>
        <p className="text-[11px] font-sans font-medium tracking-[0.12em] uppercase text-vintage-cherry mb-4">
          {title}
        </p>
        <div className="divide-y divide-hairline">
          <DuoItemSelector
            product={first}
            selectedVariantId={firstId}
            onSelectVariant={setFirstId}
          />
          <DuoItemSelector
            product={second}
            selectedVariantId={secondId}
            onSelectVariant={setSecondId}
          />
        </div>
      </div>

      <div className="pt-5 mt-2 border-t border-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.08em] text-ink-black/60">
            Combined Total
          </p>
          <p className="font-sans text-[16px] font-medium tabular-nums">
            {combined}
          </p>
        </div>
        <Button
          variant="purchase"
          onClick={handleAddBoth}
          disabled={adding}
          className="w-full sm:w-auto"
        >
          {adding ? "Adding Pair..." : "Add Both to Bag"}
        </Button>
      </div>
    </div>
  );
}

export function BetterTogetherSection({
  products,
}: {
  products: StoreProduct[];
}) {
  const bySlug = (slug: string) => products.find((p) => p.slug === slug);

  const youSnacks = bySlug("you-snacks-christmas-crewneck-sweatshirt");
  const outOfOffice = bySlug("out-of-office-christmas-long-sleeve-tee");
  const sausage = bySlug("little-festive-sausage-christmas-crewneck");
  const troublemakers = bySlug("santas-little-troublemakers-christmas-crewneck");

  if (!youSnacks || !outOfOffice || !sausage || !troublemakers) {
    return null;
  }

  return (
    <section className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-14 py-16 sm:py-24">
      <div className="max-w-xl mb-10">
        <p className="text-[11px] font-sans font-medium tracking-[0.14em] uppercase text-vintage-cherry mb-2">
          BETTER TOGETHER
        </p>
        <h2 className="font-serif text-4xl sm:text-5xl leading-[1.04] mb-3">
          For your <span className="italic">favorite human.</span>
        </h2>
        <p className="font-sans text-[14px] leading-relaxed text-ink-black/75">
          Different personalities. Matching Christmas energy. Find something for
          the person who makes your season a little brighter.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
        <DuoPairCard
          title="The Cabin Duo"
          first={youSnacks}
          second={outOfOffice}
        />
        <DuoPairCard
          title="The Playful Pair"
          first={sausage}
          second={troublemakers}
        />
      </div>
    </section>
  );
}
