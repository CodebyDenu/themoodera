import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { isSupportedCurrency, type SupportedCurrency } from "@/lib/currency";
import {
  decodeHtmlEntities,
  getCollectionProducts,
  getProductBySlug,
  hasStorefrontToken,
  type FourthwallProduct,
  type FourthwallVariant,
} from "@/lib/fourthwall";
import { enrichLiveProduct, FIXTURE_PRODUCTS } from "@/lib/catalog";

const SITE_URL = "https://themoodera.com";
const IMAGE_EXT_RE = /\.(jpe?g|png|webp|avif)$/i;

const CSV_HEADERS = [
  "id",
  "item_group_id",
  "title",
  "description",
  "availability",
  "condition",
  "price",
  "sale_price",
  "link",
  "image_link",
  "additional_image_link",
  "brand",
  "color",
  "size",
  "gender",
  "age_group",
  "google_product_category",
] as const;

function escapeCsvCell(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function toAbsoluteUrl(url: string): string {
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `${SITE_URL}${url.startsWith("/") ? url : `/${url}`}`;
}

function getEnhancedProductImages(slug: string): string[] {
  try {
    const dir = path.join(process.cwd(), "public", "product-images", slug);
    if (!fs.existsSync(dir)) return [];
    return fs
      .readdirSync(dir)
      .filter((f) => IMAGE_EXT_RE.test(f) && !/\s/.test(f))
      .sort((a, b) => a.localeCompare(b))
      .map((file) => `${SITE_URL}/product-images/${slug}/${file}`);
  } catch {
    return [];
  }
}

function selectVariantImages(
  product: FourthwallProduct,
  variant: FourthwallVariant,
  enhancedUrls: string[],
  primaryColorName: string | undefined
): { imageLink: string; additionalImageLinks: string[] } {
  const colorName = variant.attributes?.color?.name;
  const colorLower = colorName?.toLowerCase() ?? "";

  const fwVariantUrls = (variant.images ?? [])
    .map((img) => toAbsoluteUrl(img.url))
    .filter((u) => !/\s/.test(u));
  const fwProductUrls = (product.images ?? [])
    .map((img) => toAbsoluteUrl(img.url))
    .filter((u) => !/\s/.test(u));

  // 1. Check if enhanced images include color-specific filenames (e.g. "01-white-...", "05-sand-...")
  const colorMatchedEnhanced = colorLower
    ? enhancedUrls.filter((u) =>
        path.basename(u).toLowerCase().includes(colorLower)
      )
    : [];

  let ordered: string[] = [];

  if (colorMatchedEnhanced.length > 0) {
    ordered = [...colorMatchedEnhanced, ...fwVariantUrls];
  } else if (
    enhancedUrls.length > 0 &&
    (!colorName || !primaryColorName || colorName === primaryColorName)
  ) {
    // Primary colorway uses enhanced studio/lifestyle photography first
    ordered = [...enhancedUrls, ...fwVariantUrls];
  } else if (fwVariantUrls.length > 0) {
    // Secondary colorway without dedicated studio shoot uses exact color mockup first
    // so garment color in the ad matches the selected variant, plus lifestyle shots
    const nonStudioExtras = enhancedUrls.filter(
      (u) => !path.basename(u).toLowerCase().includes("studio")
    );
    ordered = [...fwVariantUrls, ...nonStudioExtras];
  } else {
    ordered = [...enhancedUrls, ...fwProductUrls];
  }

  const deduped = Array.from(new Set(ordered.filter(Boolean)));
  const imageLink = deduped[0] ?? `${SITE_URL}/og-image.png`;
  const additionalImageLinks = deduped.slice(1, 11);

  return { imageLink, additionalImageLinks };
}

function buildPlainDescription(
  product: FourthwallProduct,
  shortIntro: string,
  materialSummary: string
): string {
  const rawDesc = decodeHtmlEntities(product.description || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const base = shortIntro || rawDesc || "Editorial unisex apparel by The Mood Era.";
  const parts = [
    base,
    materialSummary ? `Material: ${materialSummary}.` : "",
    "Relaxed unisex fit. Made to order in small batches by The Mood Era.",
  ].filter(Boolean);
  return parts.join(" ").slice(0, 5000);
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const requestedCurrency = searchParams.get("currency")?.toUpperCase();
  const currency: SupportedCurrency =
    requestedCurrency && isSupportedCurrency(requestedCurrency)
      ? requestedCurrency
      : "GBP";

  let rawProducts: FourthwallProduct[] = [];
  if (hasStorefrontToken()) {
    try {
      const data = await getCollectionProducts("all", currency);
      const liveSlugs = new Set(data.results.map((p) => p.slug));
      const missingSlugs = FIXTURE_PRODUCTS.map((f) => f.slug).filter(
        (slug) => !liveSlugs.has(slug)
      );
      let extra: FourthwallProduct[] = [];
      if (missingSlugs.length > 0) {
        const fetched = await Promise.allSettled(
          missingSlugs.map((slug) => getProductBySlug(slug, currency))
        );
        extra = fetched
          .filter(
            (r): r is PromiseFulfilledResult<FourthwallProduct> =>
              r.status === "fulfilled" && Boolean(r.value?.slug)
          )
          .map((r) => r.value);
      }
      rawProducts = [...data.results, ...extra];
    } catch {
      rawProducts = FIXTURE_PRODUCTS;
    }
  } else {
    rawProducts = FIXTURE_PRODUCTS;
  }

  const rows: string[] = [CSV_HEADERS.join(",")];

  for (const rawProduct of rawProducts) {
    const product = enrichLiveProduct(rawProduct);
    const enhancedUrls = getEnhancedProductImages(product.slug);
    const primaryColorName = product.variants[0]?.attributes?.color?.name;
    const description = buildPlainDescription(
      product,
      product.shortIntro,
      product.materialSummary
    );

    for (const variant of product.variants) {
      if (variant.stock?.type === "OUT_OF_STOCK") continue;
      if (!variant.unitPrice?.value || variant.unitPrice.value <= 0) continue;

      const color = variant.attributes?.color?.name ?? "";
      const size = variant.attributes?.size?.name ?? "";
      const variantSuffix = [color, size].filter(Boolean).join(" / ");
      const title = (
        variantSuffix ? `${product.name} — ${variantSuffix}` : product.name
      ).slice(0, 150);

      const priceCurrency = variant.unitPrice.currency || currency;
      const price = `${variant.unitPrice.value.toFixed(2)} ${priceCurrency}`;
      const link = `${SITE_URL}/products/${product.slug}?variant=${encodeURIComponent(
        variant.id
      )}&currency=${encodeURIComponent(priceCurrency)}`;

      const { imageLink, additionalImageLinks } = selectVariantImages(
        product,
        variant,
        enhancedUrls,
        primaryColorName
      );

      const cells = [
        variant.id,
        product.id,
        title,
        description,
        "in stock",
        "new",
        price,
        "",
        link,
        imageLink,
        additionalImageLinks.join(","),
        "The Mood Era",
        color,
        size,
        "unisex",
        "adult",
        "Apparel & Accessories > Clothing > Shirts & Tops",
      ];

      rows.push(cells.map(escapeCsvCell).join(","));
    }
  }

  const csvBody = `\uFEFF${rows.join("\r\n")}`;

  return new NextResponse(csvBody, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'inline; filename="meta-catalog.csv"',
      "Cache-Control": "public, s-maxage=900, stale-while-revalidate=1800",
      "X-Robots-Tag": "noindex",
    },
  });
}
