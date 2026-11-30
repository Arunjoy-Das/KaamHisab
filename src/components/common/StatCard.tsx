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
  default: "bg-[#F3EDE2] text-[#14452F] border-[#E6DDD0]",
  forest: "bg-[#E6F2EC] text-[#14452F] border-[#1B5E3F]/20",
  emerald: "bg-[#ECFDF5] text-[#065F46] border-[#10B981]/25",
  amber: "bg-[#FEF3C7] text-[#C26D1F] border-[#C26D1F]/25",
  danger: "bg-[#FEE2E2] text-[#B91C1C] border-[#B91C1C]/20",
};

const TONE_VALUE_STYLES: Record<StatCardTone, string> = {
  default: "text-[#16221B]",
  forest: "text-[#14452F]",
  emerald: "text-[#065F46]",
  amber: "text-[#9A5416]",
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
          <p className="text-xs sm:text-sm font-semibold uppercase tracking-wide text-[#5B6B61]">
            {label}
          </p>
          {badgeText && (
            <Badge variant={badgeVariant} className="text-[11px]">
              {badgeText}
            </Badge>
          )}
        </div>
        <p
          className={cn(
            "mt-2 text-2xl sm:text-[1.75rem] font-bold tracking-tight leading-none",
            typeof value === "number" ? "font-money" : "font-sans",
            TONE_VALUE_STYLES[tone],
          )}
        >
          {formattedValue}
        </p>
        {sublabel && (
          <p className="mt-2 text-xs sm:text-sm text-[#5B6B61] leading-snug">
            {sublabel}
          </p>
        )}
      </div>

      {icon && (
        <div
          aria-hidden="true"
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border",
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
          className="w-full p-5 text-left transition-colors hover:bg-[#FAF7F2]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1B5E3F] cursor-pointer"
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
