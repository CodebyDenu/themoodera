import {
  decodeHtmlEntities,
  FourthwallProduct,
  FourthwallVariant,
  getCollectionProducts,
  getProductBySlug,
  hasStorefrontToken,
} from "./fourthwall";

export interface CollectionMeta {
  slug: string;
  name: string;
  eyebrow: string;
  description: string;
  campaignImage?: string;
}

export interface StoreProduct extends FourthwallProduct {
  collectionSlugs: string[];
  collectionLabel: string;
  shortIntro: string;
  artworkType: "Printed Artwork" | "Genuine Embroidery";
  materialSummary: string;
  detailsBullets: string[];
  fabricAndCare: string[];
  sizeAndFit: string[];
  isFixture?: boolean;
}

export const COLLECTIONS: CollectionMeta[] = [
  {
    slug: "the-christmas-era",
    name: "The Christmas Era",
    eyebrow: "SEASONAL COLLECTION · EDITION I",
    description:
      "Playful holiday nostalgia printed and stitched on classic silhouettes — made to order for December gatherings and slow winter mornings.",
    campaignImage: "/slider/Cosy Christmas Market Couple.png",
  },
  {
    slug: "the-cozy-edit",
    name: "The Cozy Edit",
    eyebrow: "ERA 001 · LESS NOISE. MORE COZY.",
    description:
      "Heavyweight garment-dyed fleece and textured cotton cord designed to outlast the holiday season.",
    campaignImage: "/slider/Cosy Christmas Market Couple.png",
  },
];

const SIZES = ["S", "M", "L", "XL", "2XL", "3XL"];

function buildFixtureVariants(
  productId: string,
  price: number,
  colors: Array<{ name: string; swatch: string; imageUrl: string }>,
  unavailableCombos: string[] = []
): FourthwallVariant[] {
  const variants: FourthwallVariant[] = [];
  for (const color of colors) {
    for (const size of SIZES) {
      const key = `${color.name}-${size}`;
      const isUnavailable = unavailableCombos.includes(key);
      variants.push({
        id: `${productId}-${color.name.toLowerCase().replace(/\s+/g, "-")}-${size.toLowerCase()}`,
        name: `${color.name} / ${size}`,
        sku: `TME-${productId.slice(0, 4).toUpperCase()}-${size}`,
        unitPrice: { value: price, currency: "USD" },
        stock: {
          type: isUnavailable ? "OUT_OF_STOCK" : "UNLIMITED",
          inStock: isUnavailable ? 0 : undefined,
        },
        attributes: {
          color: { name: color.name, swatch: color.swatch },
          size: { name: size },
        },
        images: [
          {
            id: `${productId}-${color.name}-front`,
            url: color.imageUrl,
            width: 1200,
            height: 1400,
            alt: `${color.name} front view`,
          },
        ],
      });
    }
  }
  return variants;
}

/**
 * Development catalog fixtures mirroring The Mood Era's 7 live Fourthwall products.
 * Automatically replaced by live Fourthwall Storefront API data when NEXT_PUBLIC_FOURTHWALL_STOREFRONT_TOKEN is set.
 */
export const FIXTURE_PRODUCTS: StoreProduct[] = [
  {
    id: "prod-little-festive-sausage",
    name: "Little Festive Sausage — Christmas Crewneck",
    slug: "little-festive-sausage-christmas-crewneck",
    collectionSlugs: ["the-christmas-era"],
    collectionLabel: "The Christmas Era",
    shortIntro:
      "A playful dachshund Christmas sweatshirt in soft crimson fleece — a cosy, breathable printed alternative to itchy knitted sausage dog Christmas jumpers.",
    artworkType: "Printed Artwork",
    materialSummary: "Midweight cotton-polyester fleece",
    description:
      "Featuring our original Little Festive Sausage printed dachshund artwork on a warm crimson unisex crewneck sweatshirt. Made to order for cosy December days and dog-lover gifting.",
    detailsBullets: [
      "Midweight 8.0 oz cotton-polyester fleece",
      "50% cotton, 50% polyester air-jet spun yarn",
      "Crisp DTG printed front artwork",
      "Classic unisex crewneck fit",
      "Made to order, especially for you",
    ],
    fabricAndCare: [
      "50% pre-shrunk cotton, 50% polyester (8.0 oz / 271 g/m²).",
      "Printed artwork: wash inside out in cold water with mild detergent.",
      "Tumble dry low or hang dry to preserve print vibrancy.",
    ],
    sizeAndFit: [
      "Classic unisex relaxed fit — true to size.",
      "Size up one size for an oversized market-stroll silhouette.",
    ],
    images: [
      {
        id: "lfs-1",
        url: "/slider/Cosy Christmas Market Couple.png",
        width: 1400,
        height: 1000,
        alt: "Little Festive Sausage — Christmas Crewneck worn in holiday lookbook",
      },
    ],
    variants: buildFixtureVariants(
      "lfs",
      39.99,
      [{ name: "Crimson Red", swatch: "#C8282B", imageUrl: "/slider/Cosy Christmas Market Couple.png" }],
      ["Crimson Red-3XL"]
    ),
    isFixture: true,
  },
  {
    id: "prod-pigs-in-blankets",
    name: "Pigs in Blankets — Ugly Christmas Sweatshirt",
    slug: "pigs-in-blankets-ugly-christmas-sweatshirt",
    collectionSlugs: ["the-christmas-era"],
    collectionLabel: "The Christmas Era",
    shortIntro:
      "The ultimate Christmas sweatshirt for food lovers, dog lovers, and anyone here for the festive snacks — all-over printed unisex fleece.",
    artworkType: "Printed Artwork",
    materialSummary: "Recycled polyester-spandex fleece",
    description:
      "Featuring our playful Here For The Pigs in Blankets all-over print on a soft, cosy unisex sweatshirt. Made to order for Christmas parties, dinners, and winter lounging.",
    detailsBullets: [
      "All-over printed design (front, back & sleeves)",
      "Soft recycled polyester-elastane fabric",
      "Relaxed unisex fit for men & women",
      "Made to order — zero overproduction",
    ],
    fabricAndCare: [
      "95% recycled polyester, 5% spandex soft brushed fleece.",
      "Machine wash cold inside out with mild detergent. Tumble dry low.",
    ],
    sizeAndFit: [
      "Classic unisex relaxed fit — true to size.",
      "Size up one size for an oversized festive jumper feel.",
    ],
    images: [
      {
        id: "pib-1",
        url: "/slider/Cosy Christmas Market Couple.png",
        width: 1400,
        height: 1000,
        alt: "Pigs in Blankets — Ugly Christmas Sweatshirt",
      },
    ],
    variants: buildFixtureVariants(
      "pib",
      49.99,
      [{ name: "Red & Forest", swatch: "#941F35", imageUrl: "/slider/Cosy Christmas Market Couple.png" }],
      []
    ),
    isFixture: true,
  },
  {
    id: "prod-dont-worry-pigs-in-blankets",
    name: "Don't Worry — Pigs in Blankets Novelty Christmas Sweatshirt",
    slug: "dont-worry-pigs-in-blankets-novelty-christmas-sweatshirt",
    collectionSlugs: ["the-christmas-era"],
    collectionLabel: "The Christmas Era",
    shortIntro:
      "Playful festive comfort in soft unisex fleece — a lighthearted novelty Christmas sweatshirt for food lovers and relaxed holiday gatherings.",
    artworkType: "Printed Artwork",
    materialSummary: "Soft brushed cotton-blend fleece",
    description:
      "Featuring our Don't Worry — Pigs in Blankets novelty Christmas design on a comfortable unisex sweatshirt. Made to order for festive parties and cosy winter days.",
    detailsBullets: [
      "Crisp printed novelty Christmas artwork",
      "Soft brushed unisex fleece interior",
      "Relaxed fit for men & women",
      "Made to order — zero overproduction",
    ],
    fabricAndCare: [
      "Soft cotton-blend fleece.",
      "Machine wash cold inside out with mild detergent. Tumble dry low.",
    ],
    sizeAndFit: [
      "Classic unisex relaxed fit — true to size.",
      "Size up one size for an oversized novelty jumper feel.",
    ],
    images: [
      {
        id: "dwpib-1",
        url: "/slider/Cosy Christmas Market Couple.png",
        width: 1400,
        height: 1000,
        alt: "Don't Worry — Pigs in Blankets Novelty Christmas Sweatshirt",
      },
    ],
    variants: buildFixtureVariants(
      "dwpib",
      39.99,
      [{ name: "Red", swatch: "#941F35", imageUrl: "/slider/Cosy Christmas Market Couple.png" }],
      []
    ),
    isFixture: true,
  },
  {
    id: "prod-christmas-chaos-club",
    name: "Christmas Chaos Club — Novelty Christmas Sweatshirt",
    slug: "christmas-chaos-club-novelty-christmas-sweatshirt",
    collectionSlugs: ["the-christmas-era"],
    collectionLabel: "The Christmas Era",
    shortIntro:
      "For the ones who bring the festive energy — soft brushed unisex fleece with our Christmas Chaos Club illustration.",
    artworkType: "Printed Artwork",
    materialSummary: "Soft brushed cotton-blend fleece",
    description:
      "Featuring our original Christmas Chaos Club printed artwork on a relaxed unisex crewneck sweatshirt. Made to order for holiday parties and cosy winter days.",
    detailsBullets: [
      "Crisp printed novelty Christmas artwork",
      "Soft brushed unisex fleece interior",
      "Relaxed fit for men & women",
      "Made to order — zero overproduction",
    ],
    fabricAndCare: [
      "Soft cotton-blend fleece.",
      "Machine wash cold inside out with mild detergent. Tumble dry low.",
    ],
    sizeAndFit: [
      "Classic unisex relaxed fit — true to size.",
      "Size up one size for an oversized novelty jumper feel.",
    ],
    images: [
      {
        id: "ccc-1",
        url: "/slider/Cosy Christmas Market Couple.png",
        width: 1400,
        height: 1000,
        alt: "Christmas Chaos Club — Novelty Christmas Sweatshirt",
      },
    ],
    variants: buildFixtureVariants(
      "ccc",
      39.99,
      [{ name: "Red", swatch: "#941F35", imageUrl: "/slider/Cosy Christmas Market Couple.png" }],
      []
    ),
    isFixture: true,
  },
  {
    id: "prod-santas-little-troublemakers",
    name: "Santa's Little Troublemakers — Christmas Crewneck",
    slug: "santas-little-troublemakers-christmas-crewneck",
    collectionSlugs: ["the-christmas-era", "the-cozy-edit"],
    collectionLabel: "The Christmas Era",
    shortIntro:
      "A lineup of festive pups ready for fireside lounging. Printed in fine detail across Sport Grey and Sand fleece.",
    artworkType: "Printed Artwork",
    materialSummary: "Midweight cotton-polyester fleece",
    description:
      "Santa's Little Troublemakers brings playful illustrated charm to an easy everyday winter crewneck.",
    detailsBullets: [
      "Midweight 8.0 oz cotton-polyester fleece",
      "50% cotton, 50% polyester brushed interior",
      "High-detail printed chest illustration",
      "Relaxed unisex fit with ribbed cuffs",
      "Made to order, especially for you",
    ],
    fabricAndCare: [
      "50% cotton, 50% polyester midweight fleece.",
      "Machine wash cold inside out; lay flat or tumble dry low.",
    ],
    sizeAndFit: [
      "True to unisex sizing. Model wears size M for a relaxed drape.",
    ],
    images: [
      {
        id: "slt-1",
        url: "/slider/Cosy Christmas Market Couple.png",
        width: 1400,
        height: 1000,
        alt: "Santa's Little Troublemakers — Christmas Crewneck",
      },
    ],
    variants: buildFixtureVariants("slt", 39.99, [
      { name: "Sport Grey", swatch: "#A6AAB0", imageUrl: "/slider/Cosy Christmas Market Couple.png" },
      { name: "Sand", swatch: "#DFD1BA", imageUrl: "/slider/Cosy Christmas Market Couple.png" },
    ]),
    isFixture: true,
  },
  {
    id: "prod-the-cookie-club",
    name: "The Cookie Club — Embroidered Cord Sweatshirt",
    slug: "the-cookie-club-embroidered-cord-sweatshirt",
    collectionSlugs: ["the-christmas-era", "the-cozy-edit"],
    collectionLabel: "ERA 001 — The Cozy Edit",
    shortIntro:
      "Tactile ribbed cotton cord meets genuine multi-thread embroidery. Built with quiet weight and artisanal texture.",
    artworkType: "Genuine Embroidery",
    materialSummary: "Textured 100% cotton cord",
    description:
      "Our signature holiday heirloom piece: The Cookie Club features genuine stitched embroidery on textured ivory cotton cord.",
    detailsBullets: [
      "Textured heavyweight cotton cord fabric",
      "Genuine multi-thread chest embroidery (not printed)",
      "Soft ribbed collar, cuffs, and hem",
      "Relaxed boxy unisex silhouette",
      "Made to order, especially for you",
    ],
    fabricAndCare: [
      "100% textured cotton cord with reinforced embroidery backing.",
      "Gentle cold wash inside out; reshape and dry flat.",
    ],
    sizeAndFit: [
      "Slightly boxy, generous fit through the chest and shoulders.",
    ],
    images: [
      {
        id: "tcc-1",
        url: "/slider/Cosy Christmas Market Couple.png",
        width: 1400,
        height: 1000,
        alt: "The Cookie Club — Embroidered Cord Sweatshirt",
      },
    ],
    variants: buildFixtureVariants(
      "tcc",
      74.99,
      [{ name: "Paper Ivory", swatch: "#EFECE4", imageUrl: "/slider/Cosy Christmas Market Couple.png" }],
      ["Paper Ivory-2XL"]
    ),
    isFixture: true,
  },
  {
    id: "prod-little-evergreen",
    name: "Little Evergreen — Garment-Dyed Crewneck",
    slug: "little-evergreen-garment-dyed-crewneck",
    collectionSlugs: ["the-cozy-edit", "the-christmas-era"],
    collectionLabel: "ERA 001 — The Cozy Edit",
    shortIntro:
      "A little winter magic, without the noise. Five illustrated evergreen trees on a muted garment-dyed green canvas.",
    artworkType: "Printed Artwork",
    materialSummary: "Heavyweight 9.5 oz garment-dyed fleece",
    description:
      "With its vintage-washed finish, heavyweight fabric and relaxed silhouette, Little Evergreen is the kind of sweatshirt you'll reach for long after Christmas.",
    detailsBullets: [
      "Premium heavyweight 9.5 oz fabric",
      "80% ring-spun cotton, 20% polyester",
      "Garment-dyed for a soft, vintage-washed appearance",
      "Relaxed unisex fit",
      "Minimalist evergreen front printed artwork",
      "Made to order, especially for you",
    ],
    fabricAndCare: [
      "80% ring-spun cotton, 20% polyester (9.5 oz heavyweight fleece).",
      "Garment-dyed finish softens naturally with every cold wash.",
    ],
    sizeAndFit: [
      "Relaxed unisex fit. Take your usual size for an effortless drape.",
    ],
    images: [
      {
        id: "le-1",
        url: "/slider/Cosy Christmas Market Couple.png",
        width: 1400,
        height: 1000,
        alt: "Little Evergreen — Garment-Dyed Crewneck in Forest Green",
      },
    ],
    variants: buildFixtureVariants("le", 49.99, [
      { name: "Forest Green", swatch: "#4B6451", imageUrl: "/slider/Cosy Christmas Market Couple.png" },
    ]),
    isFixture: true,
  },
  {
    id: "prod-you-and-snacks",
    name: "You & Snacks — Christmas Crewneck Sweatshirt",
    slug: "you-snacks-christmas-crewneck-sweatshirt",
    collectionSlugs: ["the-christmas-era"],
    collectionLabel: "The Christmas Era",
    shortIntro:
      "All I want for Christmas is you (and snacks). Warm, witty holiday fleece in Sand, Sport Grey, and White.",
    artworkType: "Printed Artwork",
    materialSummary: "Midweight cotton-polyester fleece",
    description:
      "Our playful illustrated holiday crewneck celebrating cosy nights in, warm drinks, and shared snacks.",
    detailsBullets: [
      "Midweight 8.0 oz cotton-polyester fleece",
      "Crisp printed front illustration",
      "Double-needle stitched seams",
      "Made to order, especially for you",
    ],
    fabricAndCare: [
      "50% cotton, 50% polyester fleece. Wash cold inside out.",
    ],
    sizeAndFit: ["Classic unisex fit across S–3XL."],
    images: [
      {
        id: "yas-1",
        url: "/slider/Cosy Christmas Market Couple.png",
        width: 1400,
        height: 1000,
        alt: "You & Snacks — Christmas Crewneck Sweatshirt",
      },
    ],
    variants: buildFixtureVariants("yas", 39.99, [
      { name: "Sand", swatch: "#DFD1BA", imageUrl: "/slider/Cosy Christmas Market Couple.png" },
      { name: "Sport Grey", swatch: "#A6AAB0", imageUrl: "/slider/Cosy Christmas Market Couple.png" },
      { name: "White", swatch: "#F5F4F0", imageUrl: "/slider/Cosy Christmas Market Couple.png" },
    ]),
    isFixture: true,
  },
  {
    id: "prod-out-of-office",
    name: "Out of Office — Christmas Long Sleeve Tee",
    slug: "out-of-office-christmas-long-sleeve-tee",
    collectionSlugs: ["the-christmas-era"],
    collectionLabel: "The Christmas Era",
    shortIntro:
      "Officially clocked out for the season. Lightweight combed cotton long-sleeve tee for layering under winter coats.",
    artworkType: "Printed Artwork",
    materialSummary: "100% combed ring-spun cotton long sleeve",
    description:
      "A breathable cotton long-sleeve tee with crisp holiday print — easy to layer or wear solo indoors.",
    detailsBullets: [
      "100% combed ring-spun cotton",
      "Lightweight 4.2 oz breathable jersey",
      "Ribbed crew collar and sleeve cuffs",
      "Printed front holiday artwork",
      "Made to order, especially for you",
    ],
    fabricAndCare: [
      "100% ring-spun cotton. Machine wash cold, tumble dry low.",
    ],
    sizeAndFit: ["Retail unisex fit — clean shoulder line."],
    images: [
      {
        id: "ooo-1",
        url: "/slider/Cosy Christmas Market Couple.png",
        width: 1400,
        height: 1000,
        alt: "Out of Office — Christmas Long Sleeve Tee",
      },
    ],
    variants: buildFixtureVariants("ooo", 32.99, [
      { name: "Solid White Blend", swatch: "#F5F4F0", imageUrl: "/slider/Cosy Christmas Market Couple.png" },
    ]),
    isFixture: true,
  },
  {
    id: "prod-merry-little-moments",
    name: "Merry Little Moments — Unisex Christmas Tee",
    slug: "merry-little-moments-unisex-christmas-tee",
    collectionSlugs: ["the-christmas-era"],
    collectionLabel: "The Christmas Era",
    shortIntro:
      "An everyday holiday tee celebrating small, unhurried winter rituals. Soft lightweight cotton jersey.",
    artworkType: "Printed Artwork",
    materialSummary: "Lightweight 100% cotton jersey",
    description:
      "Crafted from ultra-soft lightweight cotton with crisp vintage-inspired holiday lettering.",
    detailsBullets: [
      "Lightweight 4.2 oz 100% combed cotton",
      "Printed front typography artwork",
      "Pre-shrunk unisex silhouette",
      "Made to order, especially for you",
    ],
    fabricAndCare: [
      "100% combed cotton jersey. Wash cold, do not iron directly on print.",
    ],
    sizeAndFit: ["Classic unisex tee fit."],
    images: [
      {
        id: "mlm-1",
        url: "/slider/Cosy Christmas Market Couple.png",
        width: 1400,
        height: 1000,
        alt: "Merry Little Moments — Unisex Christmas Tee",
      },
    ],
    variants: buildFixtureVariants("mlm", 24.99, [
      { name: "Solid White Blend", swatch: "#F5F4F0", imageUrl: "/slider/Cosy Christmas Market Couple.png" },
    ]),
    isFixture: true,
  },
];

export function enrichLiveProduct(fw: FourthwallProduct): StoreProduct {
  const fixtureMatch = FIXTURE_PRODUCTS.find((f) => f.slug === fw.slug);
  return {
    ...fw,
    name: decodeHtmlEntities(fw.name),
    variants: fw.variants.map((v) => ({
      ...v,
      name: decodeHtmlEntities(v.name),
    })),
    collectionSlugs: fixtureMatch?.collectionSlugs ?? ["the-christmas-era"],
    collectionLabel: fixtureMatch?.collectionLabel ?? "The Mood Era",
    shortIntro:
      fixtureMatch?.shortIntro ??
      "Made to order in small seasonal runs by The Mood Era.",
    artworkType: fixtureMatch?.artworkType ?? "Printed Artwork",
    materialSummary:
      fixtureMatch?.materialSummary ?? "Small-batch cotton blend",
    detailsBullets: fixtureMatch?.detailsBullets ?? [
      "Made to order, especially for you",
    ],
    fabricAndCare: fixtureMatch?.fabricAndCare ?? [
      "Machine wash cold inside out. Tumble dry low.",
    ],
    sizeAndFit: fixtureMatch?.sizeAndFit ?? ["Relaxed unisex fit."],
    isFixture: false,
  };
}

export async function fetchAllProducts(): Promise<{
  products: StoreProduct[];
  isLive: boolean;
}> {
  if (!hasStorefrontToken()) {
    return { products: FIXTURE_PRODUCTS, isLive: false };
  }
  try {
    const data = await getCollectionProducts("all", "USD");
    return {
      products: data.results.map(enrichLiveProduct),
      isLive: true,
    };
  } catch {
    return { products: FIXTURE_PRODUCTS, isLive: false };
  }
}

export async function fetchCollectionProducts(slug: string): Promise<{
  collection: CollectionMeta | null;
  products: StoreProduct[];
  isLive: boolean;
}> {
  const collection = COLLECTIONS.find((c) => c.slug === slug) ?? null;
  if (!hasStorefrontToken()) {
    const filtered = FIXTURE_PRODUCTS.filter((p) =>
      p.collectionSlugs.includes(slug)
    );
    return { collection, products: filtered, isLive: false };
  }
  try {
    const data = await getCollectionProducts(slug, "USD");
    return {
      collection,
      products: data.results.map(enrichLiveProduct),
      isLive: true,
    };
  } catch {
    // If the collection slug isn't defined in Fourthwall yet, fetch "all" and filter by our curated mapping.
    try {
      const allData = await getCollectionProducts("all", "USD");
      const enriched = allData.results
        .map(enrichLiveProduct)
        .filter((p) => p.collectionSlugs.includes(slug));
      return { collection, products: enriched, isLive: true };
    } catch {
      const filtered = FIXTURE_PRODUCTS.filter((p) =>
        p.collectionSlugs.includes(slug)
      );
      return { collection, products: filtered, isLive: false };
    }
  }
}

export async function fetchProductBySlug(slug: string): Promise<{
  product: StoreProduct | null;
  related: StoreProduct[];
  isLive: boolean;
}> {
  if (!hasStorefrontToken()) {
    const product = FIXTURE_PRODUCTS.find((p) => p.slug === slug) ?? null;
    const related = FIXTURE_PRODUCTS.filter((p) => p.slug !== slug).slice(0, 4);
    return { product, related, isLive: false };
  }
  try {
    const fwProduct = await getProductBySlug(slug, "USD");
    const all = await getCollectionProducts("all", "USD");
    const product = enrichLiveProduct(fwProduct);
    const related = all.results
      .filter((p) => p.slug !== slug)
      .slice(0, 4)
      .map(enrichLiveProduct);
    return { product, related, isLive: true };
  } catch {
    const product = FIXTURE_PRODUCTS.find((p) => p.slug === slug) ?? null;
    const related = FIXTURE_PRODUCTS.filter((p) => p.slug !== slug).slice(0, 4);
    return { product, related, isLive: false };
  }
}
