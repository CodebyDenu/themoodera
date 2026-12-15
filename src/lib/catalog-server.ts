import fs from "fs";
import path from "path";
import { cacheLife } from "next/cache";
import type { RowDataPacket } from "mysql2";
import {
  getCollectionProducts,
  getProductBySlug,
  hasStorefrontToken,
  type FourthwallImage,
  type FourthwallProduct,
} from "./fourthwall";
import {
  COLLECTIONS,
  FIXTURE_PRODUCTS,
  enrichLiveProduct,
  type CollectionMeta,
  type StoreProduct,
} from "./catalog";
import { ensureTables, getPool, isMysqlConfigured } from "./db";

interface OverrideRow extends RowDataPacket {
  id: number;
  product_slug: string;
  image_url: string;
  alt_text: string | null;
}

const LIFESTYLE_GALLERY_MAP: Record<string, FourthwallImage[]> = {
  "little-evergreen-garment-dyed-crewneck": [
    {
      id: "lifestyle-le-1",
      url: "/slider/Cosy Christmas Market Couple.png",
      width: 1400,
      height: 1000,
      alt: "Little Evergreen worn in winter market lookbook",
    },
  ],
  "santas-little-troublemakers-christmas-crewneck": [
    {
      id: "editorial-slt-model",
      url: "/brand-assets/products/santas-little-troublemakers-christmas-crewneck/01-studio-model.jpg",
      width: 1200,
      height: 1600,
      alt: "Santa's Little Troublemakers worn in neutral studio lookbook",
    },
    {
      id: "lifestyle-slt-1",
      url: "/slider/Festive Cabin Cosy Moments.png",
      width: 1400,
      height: 1000,
      alt: "Santa's Little Troublemakers worn in cosy cabin lookbook",
    },
  ],
  "merry-little-moments-unisex-christmas-tee": [
    {
      id: "editorial-mlm-model",
      url: "/brand-assets/products/merry-little-moments-unisex-christmas-tee/01-studio-model.jpg",
      width: 1200,
      height: 1600,
      alt: "Merry Little Moments Unisex Christmas Tee studio model view",
    },
    {
      id: "editorial-mlm-lifestyle",
      url: "/brand-assets/products/merry-little-moments-unisex-christmas-tee/02-lifestyle.jpg",
      width: 1200,
      height: 1600,
      alt: "Merry Little Moments Unisex Christmas Tee morning kitchen lifestyle",
    },
    {
      id: "editorial-mlm-detail",
      url: "/brand-assets/products/merry-little-moments-unisex-christmas-tee/03-detail.jpg",
      width: 1200,
      height: 1600,
      alt: "Merry Little Moments cotton jersey print detail",
    },
  ],
  "you-snacks-christmas-crewneck-sweatshirt": [
    {
      id: "lifestyle-yas-1",
      url: "/slider/Joyful Christmas Cabin Couple in Festive Apparel.png",
      width: 1400,
      height: 1000,
      alt: "You & Snacks worn in snowy cabin lookbook",
    },
  ],
  "out-of-office-christmas-long-sleeve-tee": [
    {
      id: "lifestyle-ooo-1",
      url: "/slider/Joyful Christmas Cabin Couple in Festive Apparel.png",
      width: 1400,
      height: 1000,
      alt: "Out of Office worn in snowy cabin lookbook",
    },
  ],
};

async function getImageOverridesMap(): Promise<
  Record<string, FourthwallImage[]>
> {
  if (!isMysqlConfigured()) return {};
  try {
    await ensureTables();
    const pool = getPool();
    const [rows] = await pool.query<OverrideRow[]>(
      "SELECT id, product_slug, image_url, alt_text FROM product_image_overrides ORDER BY sort_order ASC, id DESC"
    );
    const map: Record<string, FourthwallImage[]> = {};
    for (const row of rows) {
      if (!map[row.product_slug]) map[row.product_slug] = [];
      map[row.product_slug].push({
        id: `custom-${row.id}`,
        url: row.image_url,
        width: 1200,
        height: 1500,
        alt: row.alt_text || undefined,
      });
    }
    return map;
  } catch {
    return {};
  }
}

const IMAGE_EXT_RE = /\.(jpe?g|png|webp|avif)$/i;

function getDroppedProductImages(
  slug: string,
  productName: string
): FourthwallImage[] {
  try {
    const dir = path.join(process.cwd(), "public", "product-images", slug);
    if (!fs.existsSync(dir)) return [];
    const files = fs
      .readdirSync(dir)
      .filter((f) => IMAGE_EXT_RE.test(f))
      .sort((a, b) => a.localeCompare(b));
    return files.map((file, idx) => ({
      id: `dropped-${slug}-${idx}`,
      url: `/product-images/${slug}/${file}`,
      width: 1200,
      height: 1500,
      alt: `${productName} — ${file.replace(IMAGE_EXT_RE, "").replace(/[-_]/g, " ")}`,
    }));
  } catch {
    return [];
  }
}

function applyImageOverrides(
  product: StoreProduct,
  overrides: Record<string, FourthwallImage[]>
): StoreProduct {
  const custom = overrides[product.slug] ?? [];
  const dropped = getDroppedProductImages(product.slug, product.name);
  const lifestyle = LIFESTYLE_GALLERY_MAP[product.slug] ?? [];
  if (custom.length === 0 && dropped.length === 0 && lifestyle.length === 0) {
    return product;
  }
  return {
    ...product,
    images: [...custom, ...dropped, ...product.images, ...lifestyle],
  };
}

// Cached Fourthwall API calls (60s revalidation) so price updates sync quickly.
async function fetchCachedFourthwallAll(): Promise<{
  products: StoreProduct[];
  isLive: boolean;
}> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 60, expire: 300 });
  if (!hasStorefrontToken()) {
    return { products: FIXTURE_PRODUCTS, isLive: false };
  }
  try {
    const data = await getCollectionProducts("all", "GBP");
    const liveSlugs = new Set(data.results.map((p) => p.slug));
    const missingSlugs = FIXTURE_PRODUCTS.map((f) => f.slug).filter(
      (slug) => !liveSlugs.has(slug)
    );
    let extraProducts: FourthwallProduct[] = [];
    if (missingSlugs.length > 0) {
      const fetched = await Promise.allSettled(
        missingSlugs.map((slug) => getProductBySlug(slug, "GBP"))
      );
      extraProducts = fetched
        .filter(
          (r): r is PromiseFulfilledResult<FourthwallProduct> =>
            r.status === "fulfilled" && Boolean(r.value?.slug)
        )
        .map((r) => r.value);
    }
    return {
      products: [...data.results, ...extraProducts].map(enrichLiveProduct),
      isLive: true,
    };
  } catch {
    return { products: FIXTURE_PRODUCTS, isLive: false };
  }
}

async function fetchCachedFourthwallCollection(slug: string): Promise<{
  products: StoreProduct[];
  isLive: boolean;
}> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 60, expire: 300 });
  if (!hasStorefrontToken()) {
    return {
      products: FIXTURE_PRODUCTS.filter((p) => p.collectionSlugs.includes(slug)),
      isLive: false,
    };
  }
  try {
    const data = await getCollectionProducts(slug, "GBP");
    return {
      products: data.results.map(enrichLiveProduct),
      isLive: true,
    };
  } catch {
    try {
      const allData = await getCollectionProducts("all", "GBP");
      return {
        products: allData.results
          .map(enrichLiveProduct)
          .filter((p) => p.collectionSlugs.includes(slug)),
        isLive: true,
      };
    } catch {
      return {
        products: FIXTURE_PRODUCTS.filter((p) =>
          p.collectionSlugs.includes(slug)
        ),
        isLive: false,
      };
    }
  }
}

async function fetchCachedFourthwallProduct(slug: string): Promise<{
  product: StoreProduct | null;
  related: StoreProduct[];
  isLive: boolean;
}> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 60, expire: 300 });
  if (!hasStorefrontToken()) {
    return {
      product: FIXTURE_PRODUCTS.find((p) => p.slug === slug) ?? null,
      related: FIXTURE_PRODUCTS.filter((p) => p.slug !== slug).slice(0, 4),
      isLive: false,
    };
  }
  try {
    const [fwProduct, all] = await Promise.all([
      getProductBySlug(slug, "GBP"),
      getCollectionProducts("all", "GBP"),
    ]);
    return {
      product: enrichLiveProduct(fwProduct),
      related: all.results
        .filter((p) => p.slug !== slug)
        .slice(0, 4)
        .map(enrichLiveProduct),
      isLive: true,
    };
  } catch {
    return {
      product: FIXTURE_PRODUCTS.find((p) => p.slug === slug) ?? null,
      related: FIXTURE_PRODUCTS.filter((p) => p.slug !== slug).slice(0, 4),
      isLive: false,
    };
  }
}

export async function fetchAllProducts(): Promise<{
  products: StoreProduct[];
  isLive: boolean;
}> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 60, expire: 300 });
  const [{ products, isLive }, overrides] = await Promise.all([
    fetchCachedFourthwallAll(),
    getImageOverridesMap(),
  ]);
  return {
    products: products.map((p) => applyImageOverrides(p, overrides)),
    isLive,
  };
}

export async function fetchCollectionProducts(slug: string): Promise<{
  collection: CollectionMeta | null;
  products: StoreProduct[];
  isLive: boolean;
}> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 60, expire: 300 });
  const collection = COLLECTIONS.find((c) => c.slug === slug) ?? null;
  const [{ products, isLive }, overrides] = await Promise.all([
    fetchCachedFourthwallCollection(slug),
    getImageOverridesMap(),
  ]);
  return {
    collection,
    products: products.map((p) => applyImageOverrides(p, overrides)),
    isLive,
  };
}

export async function fetchProductBySlug(slug: string): Promise<{
  product: StoreProduct | null;
  related: StoreProduct[];
  isLive: boolean;
}> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 60, expire: 300 });
  const [{ product, related, isLive }, overrides] = await Promise.all([
    fetchCachedFourthwallProduct(slug),
    getImageOverridesMap(),
  ]);
  return {
    product: product ? applyImageOverrides(product, overrides) : null,
    related: related.map((p) => applyImageOverrides(p, overrides)),
    isLive,
  };
}
