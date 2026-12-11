const BASE_URL = "https://storefront-api.fourthwall.com/v1";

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

  const res = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  if (!res.ok) {
    throw new Error(`Fourthwall API error (${res.status}): ${await res.text()}`);
  }

  return res.json() as Promise<T>;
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
  currency = "USD"
): Promise<{ results: FourthwallProduct[] }> {
  return fwFetch(`/collections/${collectionSlug}/products?currency=${currency}`);
}

/** Fetch a single product by slug from Fourthwall. */
export async function getProductBySlug(
  slug: string,
  currency = "USD"
): Promise<FourthwallProduct> {
  return fwFetch(`/products/${encodeURIComponent(slug)}?currency=${currency}`);
}

/** Create a new Fourthwall cart with initial items. */
export async function createCart(
  items: Array<{ variantId: string; quantity: number }> = [],
  currency = "USD"
): Promise<FourthwallCart> {
  return fwFetch(`/carts?currency=${encodeURIComponent(currency)}`, {
    method: "POST",
    body: JSON.stringify({ items }),
  });
}

/** Add one or more variant items to an existing Fourthwall cart. */
export async function addToCart(
  cartId: string,
  items: Array<{ variantId: string; quantity: number }>
): Promise<FourthwallCart> {
  return fwFetch(`/carts/${cartId}/add`, {
    method: "POST",
    body: JSON.stringify({ items }),
  });
}

/** Update item quantities in an existing Fourthwall cart. */
export async function changeCartItems(
  cartId: string,
  items: Array<{ variantId: string; quantity: number }>
): Promise<FourthwallCart> {
  return fwFetch(`/carts/${cartId}/change`, {
    method: "POST",
    body: JSON.stringify({ items }),
  });
}

/** Remove items from an existing Fourthwall cart. */
export async function removeFromCart(
  cartId: string,
  items: Array<{ variantId: string }>
): Promise<FourthwallCart> {
  return fwFetch(`/carts/${cartId}/remove`, {
    method: "POST",
    body: JSON.stringify({ items }),
  });
}

/** Retrieve an existing Fourthwall cart by ID. */
export async function getCart(
  cartId: string,
  currency = "USD"
): Promise<FourthwallCart> {
  return fwFetch(`/carts/${cartId}?currency=${encodeURIComponent(currency)}`);
}

/** Build the hosted Fourthwall checkout redirect URL for a cart. */
export function getCheckoutUrl(cartId: string, currency = "USD"): string {
  const configured = process.env.NEXT_PUBLIC_FOURTHWALL_SHOP_DOMAIN?.trim();
  const domain =
    configured && !configured.endsWith(".fourthwall.com")
      ? configured
      : "checkout.themoodera.com";
  return `https://${domain}/checkout/?cartCurrency=${encodeURIComponent(currency)}&cartId=${encodeURIComponent(cartId)}`;
}
