export type SupportedCurrency = "GBP" | "USD" | "EUR" | "CAD" | "AUD";

export const DEFAULT_CURRENCY: SupportedCurrency = "GBP";

export const SUPPORTED_CURRENCIES: Array<{
  code: SupportedCurrency;
  label: string;
}> = [
  { code: "GBP", label: "GBP £" },
  { code: "USD", label: "USD $" },
  { code: "EUR", label: "EUR €" },
  { code: "CAD", label: "CAD $" },
  { code: "AUD", label: "AUD $" },
];

export function isSupportedCurrency(val: string): val is SupportedCurrency {
  return SUPPORTED_CURRENCIES.some((c) => c.code === val);
}

export function formatMoney(
  value: number,
  currency: string = DEFAULT_CURRENCY
): string {
  const locale = currency === "GBP" ? "en-GB" : "en-US";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
  }).format(value);
}
