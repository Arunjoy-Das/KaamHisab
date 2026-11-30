import { Languages } from "lucide-react";
import type { LanguageCode } from "@/types/kaamhisaab";
import { cn } from "@/lib/utils";

export interface LanguageOption {
  code: LanguageCode;
  nativeLabel: string;
  englishName: string;
}

export const LANGUAGE_OPTIONS: readonly LanguageOption[] = [
  { code: "or", nativeLabel: "ଓଡ଼ିଆ", englishName: "Odia" },
  { code: "hi", nativeLabel: "हिन्दी", englishName: "Hindi" },
  { code: "en", nativeLabel: "English", englishName: "English" },
] as const;

export interface LanguageSwitcherProps {
  value: LanguageCode;
  onChange: (lang: LanguageCode) => void;
  className?: string;
  showIcon?: boolean;
  ariaLabel?: string;
}

export function LanguageSwitcher({
  value,
  onChange,
  className,
  showIcon = false,
  ariaLabel = "Select language",
}: LanguageSwitcherProps) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-[#E6DDD0] bg-[#F3EDE2] p-1",
        className,
      )}
    >
      {showIcon && (
        <span
          aria-hidden="true"
          className="hidden sm:inline-flex items-center justify-center pl-2 pr-1 text-[#5B6B61]"
        >
          <Languages className="h-4 w-4" />
        </span>
      )}
      {LANGUAGE_OPTIONS.map((option) => {
        const isActive = value === option.code;
        return (
          <button
            key={option.code}
            type="button"
            lang={option.code}
            aria-pressed={isActive}
            aria-label={`${option.nativeLabel} (${option.englishName})`}
            onClick={() => onChange(option.code)}
            className={cn(
              "inline-flex min-h-[48px] items-center justify-center rounded-full px-3.5 py-2 text-sm font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E3F]",
              isActive
                ? "bg-[#14452F] text-white shadow-sm"
                : "text-[#334239] hover:bg-white/80 hover:text-[#14452F]",
            )}
          >
            {option.nativeLabel}
          </button>
        );
      })}
    </div>
  );
}
