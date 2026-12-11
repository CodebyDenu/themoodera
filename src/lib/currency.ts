export type SupportedCurrency = "USD" | "GBP" | "EUR" | "CAD" | "AUD";

export const SUPPORTED_CURRENCIES: Array<{
  code: SupportedCurrency;
  label: string;
}> = [
  { code: "USD", label: "USD $" },
  { code: "GBP", label: "GBP £" },
  { code: "EUR", label: "EUR €" },
  { code: "CAD", label: "CAD $" },
  { code: "AUD", label: "AUD $" },
];

export function isSupportedCurrency(val: string): val is SupportedCurrency {
  return SUPPORTED_CURRENCIES.some((c) => c.code === val);
}

export function formatMoney(value: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(value);
}
