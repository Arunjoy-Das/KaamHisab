import * as React from "react";
import { cn } from "@/lib/utils";

export type AlertVariant =
  | "default"
  | "info"
  | "success"
  | "warning"
  | "destructive";

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: AlertVariant;
}

const ALERT_VARIANTS: Record<AlertVariant, string> = {
  default: "bg-[#F3EDE2] border-[#E6DDD0] text-[#16221B]",
  info: "bg-[#F2F8F5] border-[#1B5E3F]/25 text-[#14452F]",
  success: "bg-[#ECFDF5] border-[#10B981]/30 text-[#065F46]",
  warning: "bg-[#FEF3C7] border-[#C26D1F]/35 text-[#9A5416]",
  destructive: "bg-[#FEF2F2] border-[#B91C1C]/30 text-[#991B1B]",
};

export const Alert = React.forwardRef<HTMLDivElement, AlertProps>(
  ({ className, variant = "default", role, ...props }, ref) => (
    <div
      ref={ref}
      role={
        role ??
        (variant === "destructive" || variant === "warning" ? "alert" : "status")
      }
      className={cn(
        "relative w-full rounded-xl border p-4 text-sm leading-relaxed",
        "[&>svg~*]:pl-7 [&>svg]:absolute [&>svg]:left-4 [&>svg]:top-4 [&>svg]:h-5 [&>svg]:w-5",
        ALERT_VARIANTS[variant],
        className,
      )}
      {...props}
    />
  ),
);
Alert.displayName = "Alert";

export const AlertTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h4
    ref={ref}
    className={cn("font-bold leading-snug tracking-tight mb-1", className)}
    {...props}
  />
));
AlertTitle.displayName = "AlertTitle";

export const AlertDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("text-sm opacity-95 leading-relaxed", className)}
    {...props}
  />
));
AlertDescription.displayName = "AlertDescription";
