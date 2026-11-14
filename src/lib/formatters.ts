/**
 * Precision-safe financial and numerical formatters
 */

export interface CurrencyFormatOptions {
  currency?: string;
  locale?: string;
  fractionDigits?: number;
}

/**
 * Formats minor units (cents) into an explicit currency string.
 * Example: formatMinorCurrency(12500, 'USD') -> "$125.00"
 */
export function formatMinorCurrency(
  minorAmount: number,
  currency = "USD",
  locale = "en-US"
): string {
  const majorAmount = minorAmount / 100;
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(majorAmount);
}

/**
 * Formats a major currency amount (e.g. 125.50).
 */
export function formatCurrency(
  amount: number,
  currency = "USD",
  locale = "en-US"
): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Formats compact numbers (e.g. 1.2M, 45K) for dashboard metrics.
 */
export function formatCompactNumber(value: number, locale = "en-US"): string {
  return new Intl.NumberFormat(locale, {
    notation: "compact",
    compactDisplay: "short",
    maximumFractionDigits: 1,
  }).format(value);
}

/**
 * Formats numbers with comma separators (e.g. 1,234,567).
 */
export function formatNumber(value: number, locale = "en-US"): string {
  return new Intl.NumberFormat(locale).format(value);
}

/**
 * Formats diamond amounts (integer units).
 */
export function formatDiamonds(count: number): string {
  return `${formatNumber(count)} 💎`;
}
