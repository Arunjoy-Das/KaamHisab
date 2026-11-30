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
        "inline-flex items-center gap-1 rounded-none border border-[#3B1013]/25 bg-[#F2E5DE] p-1",
        className,
      )}
    >
      {showIcon && (
        <span
          aria-hidden="true"
          className="hidden sm:inline-flex items-center justify-center pl-2 pr-1 text-[#3B1013]"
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
              "inline-flex min-h-[48px] items-center justify-center rounded-none px-3.5 py-2 font-sans text-xs sm:text-sm font-bold tracking-[0.04em] transition-colors duration-200 ease-[cubic-bezier(0.33,1,0.68,1)] cursor-pointer whitespace-nowrap",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5240A]",
              isActive
                ? "bg-[#3B1013] text-[#F6EDE8]"
                : "text-[#3B1013] hover:bg-[#EBD1BA]/70 hover:text-[#000000]",
            )}
          >
            {option.nativeLabel}
          </button>
        );
      })}
    </div>
  );
}
