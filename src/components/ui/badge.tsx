import * as React from "react";
import { cn } from "@/lib/utils";

export type BadgeVariant =
  | "default"
  | "secondary"
  | "success"
  | "warning"
  | "destructive"
  | "outline";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const BADGE_VARIANTS: Record<BadgeVariant, string> = {
  default: "bg-[#E6F2EC] text-[#14452F] border-[#1B5E3F]/20",
  secondary: "bg-[#F3EDE2] text-[#334239] border-[#E6DDD0]",
  success: "bg-[#ECFDF5] text-[#065F46] border-[#10B981]/30",
  warning: "bg-[#FEF3C7] text-[#9A5416] border-[#C26D1F]/30",
  destructive: "bg-[#FEE2E2] text-[#B91C1C] border-[#B91C1C]/25",
  outline: "bg-white text-[#334239] border-[#D5C8B6]",
};

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = "default", ...props }, ref) => (
    <span
      ref={ref}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold leading-5 whitespace-nowrap",
        BADGE_VARIANTS[variant],
        className,
      )}
      {...props}
    />
  ),
);

Badge.displayName = "Badge";
