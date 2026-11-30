import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { LanguageCode } from "@/types/kaamhisaab";

/**
 * Merges Tailwind CSS class names cleanly, resolving utility conflicts.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export interface FormatINROptions {
  /** Prefix positive amounts with '+' when true (useful for ledger breakdowns). */
  showSign?: boolean;
  /** Maximum decimal digits to display (defaults to 0 for whole-rupee clarity, or 2 if fractional). */
  maximumFractionDigits?: number;
}

/**
 * Formats a numeric rupee amount in the Indian numbering system (`en-IN`), e.g. `₹1,250`.
 */
export function formatINR(amount: number, options: FormatINROptions = {}): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const isNegative = safeAmount < 0;
  const absValue = Math.abs(safeAmount);

  const hasFraction = Math.round(absValue * 100) % 100 !== 0;
  const maxDigits = options.maximumFractionDigits ?? (hasFraction ? 2 : 0);

  const formattedNumber = new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: maxDigits,
    minimumFractionDigits: hasFraction && maxDigits >= 2 ? 2 : 0,
  }).format(absValue);

  if (isNegative) {
    return `-₹${formattedNumber}`;
  }
  if (options.showSign && safeAmount > 0) {
    return `+₹${formattedNumber}`;
  }
  return `₹${formattedNumber}`;
}

const LOCALE_BY_LANG: Record<LanguageCode, string> = {
  or: "or-IN",
  hi: "hi-IN",
  en: "en-IN",
};

/**
 * Formats a `YYYY-MM-DD` or ISO date string for display in Odia (`or`), Hindi (`hi`), or English (`en`).
 * Parses `YYYY-MM-DD` as a local calendar date to avoid UTC midnight off-by-one shifts.
 */
export function formatDisplayDate(
  isoDate: string,
  lang: LanguageCode = "en",
): string {
  if (!isoDate) return "";

  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  let parsed: Date;
  if (dateOnlyMatch) {
    const year = Number(dateOnlyMatch[1]);
    const month = Number(dateOnlyMatch[2]) - 1;
    const day = Number(dateOnlyMatch[3]);
    parsed = new Date(year, month, day);
  } else {
    parsed = new Date(isoDate);
  }

  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }

  const locale = LOCALE_BY_LANG[lang] ?? "en-IN";
  try {
    return new Intl.DateTimeFormat(locale, {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(parsed);
  } catch {
    return new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(parsed);
  }
}
