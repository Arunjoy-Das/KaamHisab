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
  default: "bg-[#3B1013] text-[#F6EDE8] border-[#3B1013]",
  secondary: "bg-[#F2E5DE] text-[#3B1013] border-[#3B1013]/20",
  success: "bg-[#ECFDF5] text-[#14532D] border-[#166534]/30",
  warning: "bg-[#EBD1BA] text-[#3B1013] border-[#E5240A]/30",
  destructive: "bg-[#FEE2E2] text-[#991B1B] border-[#E5240A]/40",
  outline: "bg-transparent text-[#3B1013] border-[#3B1013]/30",
};

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = "default", ...props }, ref) => (
    <span
      ref={ref}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-[2px] border px-2.5 py-0.5 font-sans text-[11px] font-bold uppercase tracking-[0.06em] leading-5 whitespace-nowrap",
        BADGE_VARIANTS[variant],
        className,
      )}
      {...props}
    />
  ),
);

Badge.displayName = "Badge";
