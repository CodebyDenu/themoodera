"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  addToCart as fwAddToCart,
  changeCartItems as fwChangeCartItems,
  createCart as fwCreateCart,
  decodeHtmlEntities,
  FourthwallApiError,
  type FourthwallCartItem,
  getCart as fwGetCart,
  getCheckoutUrl,
  getCollectionProducts,
  hasStorefrontToken,
  removeFromCart as fwRemoveFromCart,
} from "@/lib/fourthwall";
import {
  safeLocalGet,
  safeLocalRemove,
  safeLocalSet,
} from "@/lib/storage";
import {
  isSupportedCurrency,
  type SupportedCurrency,
} from "@/lib/currency";
import {
  FIXTURE_PRODUCTS,
  enrichLiveProduct,
  type StoreProduct,
} from "@/lib/catalog";
import { trackEvent } from "@/lib/analytics";

export interface CartLineItem {
  variantId: string;
  productId: string;
  productName: string;
  productSlug: string;
  variantLabel: string;
  imageUrl: string;
  unitPrice: number;
  currency: string;
  quantity: number;
}

interface AddItemInput {
  variantId: string;
  productId: string;
  productName: string;
  productSlug: string;
  variantLabel: string;
  imageUrl: string;
  unitPrice: number;
  currency: string;
  quantity: number;
}

interface CartContextValue {
  items: CartLineItem[];
  cartId: string | null;
  isOpen: boolean;
  isLoading: boolean;
  error: string | null;
  isLiveCart: boolean;
  totalItems: number;
  subtotal: number;
  currency: SupportedCurrency;
  catalogProducts: StoreProduct[];
  reviewSummary: Record<string, { avgRating: number; count: number }>;
  refreshReviewSummary: () => void;
  setCurrency: (next: SupportedCurrency) => void;
  getLivePrice: (
    variantId: string | undefined,
    fallbackPrice: number,
    fallbackCurrency?: string
  ) => { value: number; currency: string };
  openDrawer: () => void;
  closeDrawer: () => void;
  clearError: () => void;
  addItem: (item: AddItemInput) => Promise<boolean>;
  updateQuantity: (variantId: string, quantity: number) => Promise<void>;
  removeItem: (variantId: string) => Promise<void>;
  proceedToCheckout: () => Promise<void>;
}

function mapFourthwallCartItems(fwItems: FourthwallCartItem[]): CartLineItem[] {
  return fwItems.map((it) => ({
    variantId: it.variant.id,
    productId: it.variant.product.id,
    productName: decodeHtmlEntities(it.variant.product.name),
    productSlug: it.variant.product.slug,
    variantLabel: decodeHtmlEntities(it.variant.name),
    imageUrl: it.variant.images?.[0]?.url ?? "",
    unitPrice: it.variant.unitPrice.value,
    currency: it.variant.unitPrice.currency,
    quantity: it.quantity,
  }));
}

const CartContext = createContext<CartContextValue | null>(null);

const CART_ID_KEY = "tme_fourthwall_cart_id";
const DEV_CART_KEY = "tme_dev_cart_items";
const CURRENCY_KEY = "tme_currency";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const isLiveCart = hasStorefrontToken();
  const [items, setItems] = useState<CartLineItem[]>([]);
  const [cartId, setCartId] = useState<string | null>(null);
  const [currency, setCurrencyState] = useState<SupportedCurrency>("GBP");
  const [catalogProducts, setCatalogProducts] = useState<StoreProduct[]>(
    isLiveCart ? [] : FIXTURE_PRODUCTS
  );
  const [reviewSummary, setReviewSummary] = useState<
    Record<string, { avgRating: number; count: number }>
  >({});
  const [variantPrices, setVariantPrices] = useState<
    Record<string, { value: number; currency: string }>
  >({});
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cartIdRef = useRef<string | null>(null);
  const checkoutInFlightRef = useRef(false);

  const persistCartId = useCallback((id: string | null) => {
    cartIdRef.current = id;
    setCartId(id);
    if (id) {
      safeLocalSet(CART_ID_KEY, id);
    } else {
      safeLocalRemove(CART_ID_KEY);
    }
  }, []);

  // Fetch live Fourthwall catalog & variant prices
  const syncLivePrices = useCallback(
    async (targetCurrency: SupportedCurrency) => {
      if (!isLiveCart) return;
      try {
        const data = await getCollectionProducts("all", targetCurrency);
        const map: Record<string, { value: number; currency: string }> = {};
        const enriched: StoreProduct[] = [];
        for (const p of data.results) {
          enriched.push(enrichLiveProduct(p));
          for (const v of p.variants) {
            map[v.id] = v.unitPrice;
          }
        }
        setCatalogProducts(enriched);
        setVariantPrices(map);
      } catch {
        // Keep existing prices if transient error
      }
    },
    [isLiveCart]
  );

  const refreshReviewSummary = useCallback(() => {
    fetch("/api/reviews/summary")
      .then((r) => r.json())
      .then(
        (data: {
          summary?: Record<string, { avgRating: number; count: number }>;
        }) => {
          if (data.summary) setReviewSummary(data.summary);
        }
      )
      .catch(() => {});
  }, []);

  // Hydrate currency, reviews summary & cart on mount
  useEffect(() => {
    let active = true;
    refreshReviewSummary();
    async function hydrate() {
      const urlCurrency = new URLSearchParams(window.location.search).get(
        "currency"
      );
      const savedCurrency = safeLocalGet(CURRENCY_KEY);
      const initialCurrency: SupportedCurrency =
        urlCurrency && isSupportedCurrency(urlCurrency)
          ? urlCurrency
          : savedCurrency && isSupportedCurrency(savedCurrency)
            ? savedCurrency
            : "GBP";

      if (urlCurrency && isSupportedCurrency(urlCurrency)) {
        safeLocalSet(CURRENCY_KEY, urlCurrency);
      }

      if (active) {
        setCurrencyState(initialCurrency);
      }

      if (initialCurrency !== "GBP") {
        void syncLivePrices(initialCurrency);
      } else {
        setTimeout(() => {
          if (active) void syncLivePrices(initialCurrency);
        }, 1200);
      }

      if (isLiveCart) {
        const storedId = safeLocalGet(CART_ID_KEY);
        if (!storedId) return;
        try {
          const fwCart = await fwGetCart(storedId, initialCurrency);
          if (!active) return;
          cartIdRef.current = fwCart.id;
          setCartId(fwCart.id);
          setItems(mapFourthwallCartItems(fwCart.items));
        } catch {
          persistCartId(null);
        }
      } else {
        try {
          const raw = safeLocalGet(DEV_CART_KEY);
          if (raw && active) {
            setItems(JSON.parse(raw) as CartLineItem[]);
          }
        } catch {
          // ignore malformed local storage
        }
      }
    }
    hydrate();
    return () => {
      active = false;
    };
  }, [isLiveCart, persistCartId, refreshReviewSummary, syncLivePrices]);

  // Persist dev cart items when in fixture mode
  useEffect(() => {
    if (!isLiveCart) {
      safeLocalSet(DEV_CART_KEY, JSON.stringify(items));
    }
  }, [items, isLiveCart]);

  const setCurrency = useCallback(
    async (next: SupportedCurrency) => {
      setCurrencyState(next);
      safeLocalSet(CURRENCY_KEY, next);

      void syncLivePrices(next);

      if (isLiveCart && cartId) {
        try {
          const fwCart = await fwGetCart(cartId, next);
          setItems(mapFourthwallCartItems(fwCart.items));
        } catch {
          // ignore
        }
      }
    },
    [cartId, isLiveCart, syncLivePrices]
  );

  const getLivePrice = useCallback(
    (
      variantId: string | undefined,
      fallbackPrice: number,
      fallbackCurrency = "GBP"
    ) => {
      if (variantId && variantPrices[variantId]) {
        return variantPrices[variantId];
      }
      return { value: fallbackPrice, currency: fallbackCurrency };
    },
    [variantPrices]
  );

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [items]
  );

  const openDrawer = useCallback(() => setIsOpen(true), []);
  const closeDrawer = useCallback(() => setIsOpen(false), []);
  const clearError = useCallback(() => setError(null), []);

  const addItem = useCallback(
    async (input: AddItemInput): Promise<boolean> => {
      setError(null);
      setIsLoading(true);
      let resolvedCartId = cartIdRef.current ?? cartId;
      try {
        if (isLiveCart) {
          let updated;
          if (!resolvedCartId) {
            updated = await fwCreateCart(
              [{ variantId: input.variantId, quantity: input.quantity }],
              currency
            );
            resolvedCartId = updated.id;
            persistCartId(updated.id);
          } else {
            try {
              updated = await fwAddToCart(
                resolvedCartId,
                [{ variantId: input.variantId, quantity: input.quantity }],
                currency
              );
            } catch (addErr) {
              if (addErr instanceof FourthwallApiError && addErr.status === 404) {
                persistCartId(null);
                const rebuildItems = [
                  ...items.map((i) => ({
                    variantId: i.variantId,
                    quantity: i.quantity,
                  })),
                  { variantId: input.variantId, quantity: input.quantity },
                ];
                updated = await fwCreateCart(rebuildItems, currency);
                resolvedCartId = updated.id;
                persistCartId(updated.id);
              } else {
                throw addErr;
              }
            }
          }
          setItems(mapFourthwallCartItems(updated.items));
        } else {
          setItems((prev) => {
            const existing = prev.find((i) => i.variantId === input.variantId);
            if (existing) {
              return prev.map((i) =>
                i.variantId === input.variantId
                  ? { ...i, quantity: i.quantity + input.quantity }
                  : i
              );
            }
            return [...prev, input];
          });
        }

        void trackEvent({
          eventName: "AddToCart",
          productId: input.productId,
          productSlug: input.productSlug,
          variantId: input.variantId,
          contentName: input.productName,
          variantLabel: input.variantLabel,
          unitPrice: input.unitPrice,
          quantity: input.quantity,
          contents: [
            {
              id: input.variantId || input.productId,
              quantity: input.quantity,
              item_price: input.unitPrice,
            },
          ],
          value: input.unitPrice * input.quantity,
          currency: input.currency,
          cartId: resolvedCartId ?? undefined,
        });

        setIsOpen(true);
        return true;
      } catch {
        setError("Could not add item to bag. Please check your connection and try again.");
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [cartId, currency, isLiveCart, items, persistCartId]
  );

  const updateQuantity = useCallback(
    async (variantId: string, quantity: number) => {
      if (quantity < 1) return;
      setError(null);
      setIsLoading(true);
      const activeCartId = cartIdRef.current ?? cartId;
      try {
        if (isLiveCart && activeCartId) {
          try {
            const updated = await fwChangeCartItems(
              activeCartId,
              [{ variantId, quantity }],
              currency
            );
            setItems(mapFourthwallCartItems(updated.items));
          } catch (err) {
            if (err instanceof FourthwallApiError && err.status === 404) {
              persistCartId(null);
              const rebuilt = items.map((i) => ({
                variantId: i.variantId,
                quantity: i.variantId === variantId ? quantity : i.quantity,
              }));
              const updated = await fwCreateCart(rebuilt, currency);
              persistCartId(updated.id);
              setItems(mapFourthwallCartItems(updated.items));
            } else {
              throw err;
            }
          }
        } else {
          setItems((prev) =>
            prev.map((i) =>
              i.variantId === variantId ? { ...i, quantity } : i
            )
          );
        }
      } catch {
        setError("Could not update quantity. Please try again.");
      } finally {
        setIsLoading(false);
      }
    },
    [cartId, currency, isLiveCart, items, persistCartId]
  );

  const removeItem = useCallback(
    async (variantId: string) => {
      setError(null);
      setIsLoading(true);
      const removed = items.find((i) => i.variantId === variantId);
      const activeCartId = cartIdRef.current ?? cartId;
      try {
        if (isLiveCart && activeCartId) {
          try {
            const updated = await fwRemoveFromCart(
              activeCartId,
              [{ variantId }],
              currency
            );
            setItems(mapFourthwallCartItems(updated.items));
          } catch (err) {
            if (err instanceof FourthwallApiError && err.status === 404) {
              persistCartId(null);
              const remaining = items
                .filter((i) => i.variantId !== variantId)
                .map((i) => ({ variantId: i.variantId, quantity: i.quantity }));
              if (remaining.length > 0) {
                const updated = await fwCreateCart(remaining, currency);
                persistCartId(updated.id);
                setItems(mapFourthwallCartItems(updated.items));
              } else {
                setItems([]);
              }
            } else {
              throw err;
            }
          }
        } else {
          setItems((prev) => prev.filter((i) => i.variantId !== variantId));
        }
        if (removed) {
          void trackEvent({
            eventName: "RemoveFromCart",
            productId: removed.productId,
            productSlug: removed.productSlug,
            variantId: removed.variantId,
            contentName: removed.productName,
            variantLabel: removed.variantLabel,
            unitPrice: removed.unitPrice,
            quantity: removed.quantity,
            value: removed.unitPrice * removed.quantity,
            currency: removed.currency,
            cartId: activeCartId ?? undefined,
          });
        }
      } catch {
        setError("Could not remove item. Please try again.");
      } finally {
        setIsLoading(false);
      }
    },
    [cartId, currency, isLiveCart, items, persistCartId]
  );

  const proceedToCheckout = useCallback(async () => {
    setError(null);
    if (items.length === 0 || checkoutInFlightRef.current) return;

    if (!isLiveCart) {
      setError("Checkout is temporarily unavailable. Please try again shortly.");
      return;
    }

    checkoutInFlightRef.current = true;
    setIsLoading(true);

    try {
      let activeCartId = cartIdRef.current ?? cartId;
      if (!activeCartId) {
        const created = await fwCreateCart(
          items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
          currency
        );
        activeCartId = created.id;
        persistCartId(created.id);
      } else {
        try {
          await fwGetCart(activeCartId, currency);
        } catch (err) {
          if (err instanceof FourthwallApiError && err.status === 404) {
            persistCartId(null);
            const recreated = await fwCreateCart(
              items.map((i) => ({
                variantId: i.variantId,
                quantity: i.quantity,
              })),
              currency
            );
            activeCartId = recreated.id;
            persistCartId(recreated.id);
          }
        }
      }

      void trackEvent({
        eventName: "InitiateCheckout",
        numItems: totalItems,
        contents: items.map((i) => ({
          id: i.variantId || i.productId,
          quantity: i.quantity,
          item_price: i.unitPrice,
        })),
        gaItems: items.map((i) => ({
          item_id: i.variantId || i.productId,
          item_name: i.productName,
          item_variant: i.variantLabel,
          price: i.unitPrice,
          quantity: i.quantity,
        })),
        value: subtotal,
        currency,
        cartId: activeCartId,
      });

      const { appendAttributionToUrl } = await import("@/lib/analytics");
      window.location.href = appendAttributionToUrl(
        getCheckoutUrl(activeCartId, currency)
      );
    } catch {
      checkoutInFlightRef.current = false;
      setIsLoading(false);
      setError("Unable to open checkout right now. Please try again.");
    }
  }, [cartId, currency, isLiveCart, items, persistCartId, subtotal, totalItems]);

  return (
    <CartContext.Provider
      value={{
        items,
        cartId,
        isOpen,
        isLoading,
        error,
        isLiveCart,
        totalItems,
        subtotal,
        currency,
        catalogProducts,
        reviewSummary,
        refreshReviewSummary,
        setCurrency,
        getLivePrice,
        openDrawer,
        closeDrawer,
        clearError,
        addItem,
        updateQuantity,
        removeItem,
        proceedToCheckout,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
