import type { StoreProduct } from "@/lib/catalog";

export const SITE_URL = "https://themoodera.com";
export const BRAND_NAME = "The Mood Era";

export function buildOrganizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: BRAND_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/brand-assets/logo/themooderalogo.png`,
    description:
      "The Mood Era is an independent fashion and lifestyle brand celebrating individuality through playful, expressive, and thoughtfully crafted unisex apparel.",
    slogan: "Wear Your Era.",
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      email: "hello@themoodera.com",
      availableLanguage: ["English"],
    },
  };
}

export function buildWebsiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: BRAND_NAME,
    url: SITE_URL,
    description:
      "Clothes for every version of you. Unisex holiday crewnecks, embroidered cord sweatshirts, and seasonal graphic tees.",
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}

export function buildCollectionJsonLd(
  name: string,
  description: string,
  path: string,
  products: StoreProduct[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name,
    description,
    url: `${SITE_URL}${path}`,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: products.length,
      itemListElement: products.map((product, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: `${SITE_URL}/products/${product.slug}`,
        name: product.name,
      })),
    },
  };
}

export function buildProductJsonLd(product: StoreProduct) {
  const prices = product.variants
    .map((v) => v.unitPrice.value)
    .filter((p) => Number.isFinite(p) && p > 0);
  const minPrice = prices.length > 0 ? Math.min(...prices) : undefined;
  const maxPrice = prices.length > 0 ? Math.max(...prices) : undefined;
  const currency = product.variants[0]?.unitPrice.currency ?? "GBP";
  const anyInStock = product.variants.some(
    (v) => v.stock.type !== "OUT_OF_STOCK"
  );
  const availability = anyInStock
    ? "https://schema.org/InStock"
    : "https://schema.org/OutOfStock";

  const colors = Array.from(
    new Set(
      product.variants
        .map((v) => v.attributes?.color?.name)
        .filter((c): c is string => Boolean(c))
    )
  );

  const productUrl = `${SITE_URL}/products/${product.slug}`;

  const offers =
    minPrice !== undefined && maxPrice !== undefined && minPrice !== maxPrice
      ? {
          "@type": "AggregateOffer",
          url: productUrl,
          priceCurrency: currency,
          lowPrice: minPrice.toFixed(2),
          highPrice: maxPrice.toFixed(2),
          offerCount: product.variants.length,
          availability,
        }
      : minPrice !== undefined
        ? {
            "@type": "Offer",
            url: productUrl,
            priceCurrency: currency,
            price: minPrice.toFixed(2),
            availability,
            itemCondition: "https://schema.org/NewCondition",
          }
        : undefined;

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortIntro,
    url: productUrl,
    sku: product.variants[0]?.sku || product.id,
    image: product.images.map((i) =>
      i.url.startsWith("http") ? i.url : `${SITE_URL}${i.url}`
    ),
    brand: {
      "@type": "Brand",
      name: BRAND_NAME,
    },
    category: product.collectionLabel,
    material: product.materialSummary,
    ...(colors.length > 0 ? { color: colors.join(", ") } : {}),
    ...(offers ? { offers } : {}),
  };
}

export function buildFaqJsonLd(faqs: Array<{ q: string; a: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };
}
