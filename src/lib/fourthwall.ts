const BASE_URL = "https://storefront-api.fourthwall.com/v1";
const FW_TIMEOUT_MS = 10000;

export class FourthwallApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = "FourthwallApiError";
    this.status = status;
  }
}

/** Decode common HTML entities returned by Fourthwall API text fields. */
export function decodeHtmlEntities(text: string): string {
  if (!text || !text.includes("&")) return text;
  return text
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) =>
      String.fromCharCode(parseInt(hex, 16))
    )
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");
}

export function hasStorefrontToken(): boolean {
  const token = process.env.NEXT_PUBLIC_FOURTHWALL_STOREFRONT_TOKEN;
  return Boolean(token && token !== "your_storefront_token_here");
}

function getToken(): string {
  const token = process.env.NEXT_PUBLIC_FOURTHWALL_STOREFRONT_TOKEN;
  if (!token || token === "your_storefront_token_here") {
    throw new Error(
      "Missing NEXT_PUBLIC_FOURTHWALL_STOREFRONT_TOKEN environment variable."
    );
  }
  return token;
}

export interface FourthwallMoney {
  value: number;
  currency: string;
}

export interface FourthwallImage {
  id: string;
  url: string;
  width: number;
  height: number;
  alt?: string;
}

export interface FourthwallVariant {
  id: string;
  name: string;
  sku: string;
  unitPrice: FourthwallMoney;
  stock: {
    type: string;
    inStock?: number;
  };
  attributes?: {
    size?: { name: string };
    color?: { name: string; swatch: string };
  };
  images: FourthwallImage[];
}

export interface FourthwallProduct {
  id: string;
  name: string;
  slug: string;
  description: string;
  images: FourthwallImage[];
  variants: FourthwallVariant[];
}

export interface FourthwallCollection {
  id: string;
  name: string;
  slug: string;
  description?: string;
}

export interface FourthwallCartItem {
  variant: FourthwallVariant & {
    product: { id: string; name: string; slug: string };
  };
  quantity: number;
}

export interface FourthwallCart {
  id: string;
  items: FourthwallCartItem[];
}

async function fwFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const separator = path.includes("?") ? "&" : "?";
  const url = `${BASE_URL}${path}${separator}storefront_token=${encodeURIComponent(getToken())}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FW_TIMEOUT_MS);

  try {
    const res = await fetch(url, {
      ...init,
      signal: init?.signal ?? controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...init?.headers,
      },
    });

    if (!res.ok) {
      throw new FourthwallApiError(
        res.status,
        `Fourthwall API error (${res.status}): ${await res.text()}`
      );
    }

    return (await res.json()) as T;
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new FourthwallApiError(
        408,
        "Request timed out while connecting to store."
      );
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

/** Fetch all collections from Fourthwall. */
export async function getCollections(): Promise<{
  results: FourthwallCollection[];
}> {
  return fwFetch("/collections");
}

/** Fetch products from a Fourthwall collection (defaults to "all"). */
export async function getCollectionProducts(
  collectionSlug = "all",
  currency = "GBP"
): Promise<{ results: FourthwallProduct[] }> {
  return fwFetch(
    `/collections/${encodeURIComponent(collectionSlug)}/products?currency=${encodeURIComponent(currency)}`
  );
}

/** Fetch a single product by slug from Fourthwall. */
export async function getProductBySlug(
  slug: string,
  currency = "GBP"
): Promise<FourthwallProduct> {
  return fwFetch(
    `/products/${encodeURIComponent(slug)}?currency=${encodeURIComponent(currency)}`
  );
}

/** Create a new Fourthwall cart with initial items. */
export async function createCart(
  items: Array<{ variantId: string; quantity: number }> = [],
  currency = "GBP"
): Promise<FourthwallCart> {
  return fwFetch(`/carts?currency=${encodeURIComponent(currency)}`, {
    method: "POST",
    body: JSON.stringify({ items }),
  });
}

/** Add one or more variant items to an existing Fourthwall cart. */
export async function addToCart(
  cartId: string,
  items: Array<{ variantId: string; quantity: number }>,
  currency = "GBP"
): Promise<FourthwallCart> {
  return fwFetch(
    `/carts/${encodeURIComponent(cartId)}/add?currency=${encodeURIComponent(currency)}`,
    {
      method: "POST",
      body: JSON.stringify({ items }),
    }
  );
}

/** Update item quantities in an existing Fourthwall cart. */
export async function changeCartItems(
  cartId: string,
  items: Array<{ variantId: string; quantity: number }>,
  currency = "GBP"
): Promise<FourthwallCart> {
  return fwFetch(
    `/carts/${encodeURIComponent(cartId)}/change?currency=${encodeURIComponent(currency)}`,
    {
      method: "POST",
      body: JSON.stringify({ items }),
    }
  );
}

/** Remove items from an existing Fourthwall cart. */
export async function removeFromCart(
  cartId: string,
  items: Array<{ variantId: string }>,
  currency = "GBP"
): Promise<FourthwallCart> {
  return fwFetch(
    `/carts/${encodeURIComponent(cartId)}/remove?currency=${encodeURIComponent(currency)}`,
    {
      method: "POST",
      body: JSON.stringify({ items }),
    }
  );
}

/** Retrieve an existing Fourthwall cart by ID. */
export async function getCart(
  cartId: string,
  currency = "GBP"
): Promise<FourthwallCart> {
  return fwFetch(
    `/carts/${encodeURIComponent(cartId)}?currency=${encodeURIComponent(currency)}`
  );
}

/** Build the hosted Fourthwall checkout redirect URL for a cart. */
export function getCheckoutUrl(cartId: string, currency = "GBP"): string {
  const configured = process.env.NEXT_PUBLIC_FOURTHWALL_SHOP_DOMAIN?.trim();
  const domain =
    configured && !configured.endsWith(".fourthwall.com")
      ? configured
      : "checkout.themoodera.com";
  return `https://${domain}/checkout/?cartCurrency=${encodeURIComponent(currency)}&cartId=${encodeURIComponent(cartId)}`;
}
