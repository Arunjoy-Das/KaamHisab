import * as React from "react";
import { Card } from "@/components/ui/card";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { cn, formatINR } from "@/lib/utils";

export type StatCardTone = "default" | "forest" | "emerald" | "amber" | "danger";

export interface StatCardProps {
  label: string;
  /** Numeric rupee amount (formatted via formatINR) or preformatted display value. */
  value: number | string;
  icon?: React.ReactNode;
  sublabel?: string;
  badgeText?: string;
  badgeVariant?: BadgeVariant;
  tone?: StatCardTone;
  onClick?: () => void;
  className?: string;
}

const TONE_ICON_STYLES: Record<StatCardTone, string> = {
  default: "bg-[#F2E5DE] text-[#3B1013] border-[#3B1013]/20",
  forest: "bg-[#3B1013] text-[#F6EDE8] border-[#3B1013]",
  emerald: "bg-[#ECFDF5] text-[#14532D] border-[#166534]/25",
  amber: "bg-[#EBD1BA] text-[#3B1013] border-[#E5240A]/30",
  danger: "bg-[#FEE2E2] text-[#991B1B] border-[#E5240A]/35",
};

const TONE_VALUE_STYLES: Record<StatCardTone, string> = {
  default: "text-[#161110]",
  forest: "text-[#3B1013]",
  emerald: "text-[#14532D]",
  amber: "text-[#A31705]",
  danger: "text-[#B91C1C]",
};

export function StatCard({
  label,
  value,
  icon,
  sublabel,
  badgeText,
  badgeVariant = "secondary",
  tone = "default",
  onClick,
  className,
}: StatCardProps) {
  const formattedValue =
    typeof value === "number" ? formatINR(value) : value;

  const content = (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-sans text-[11px] sm:text-xs font-bold uppercase tracking-[0.07em] text-[#5C4A46]">
            {label}
          </p>
          {badgeText && (
            <Badge variant={badgeVariant} className="text-[10px]">
              {badgeText}
            </Badge>
          )}
        </div>
        <p
          className={cn(
            "mt-2.5 text-2xl sm:text-[1.75rem] font-bold tracking-tight leading-none",
            typeof value === "number" ? "font-money" : "font-sans",
            TONE_VALUE_STYLES[tone],
          )}
        >
          {formattedValue}
        </p>
        {sublabel && (
          <p className="mt-2 font-serif text-xs sm:text-sm text-[#5C4A46] leading-snug">
            {sublabel}
          </p>
        )}
      </div>

      {icon && (
        <div
          aria-hidden="true"
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-none border",
            TONE_ICON_STYLES[tone],
          )}
        >
          {icon}
        </div>
      )}
    </div>
  );

  if (onClick) {
    return (
      <Card interactive className={cn("overflow-hidden", className)}>
        <button
          type="button"
          onClick={onClick}
          className="w-full p-5 text-left transition-colors duration-200 hover:bg-[#F2E5DE]/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#E5240A] cursor-pointer"
        >
          {content}
        </button>
      </Card>
    );
  }

  return (
    <Card interactive className={cn("p-5", className)}>
      {content}
    </Card>
  );
}
