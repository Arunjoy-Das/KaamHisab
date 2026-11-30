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
  default: "bg-[#F2E5DE] border-[#3B1013]/20 text-[#161110]",
  info: "bg-[#F6EDE8] border-[#3B1013]/25 text-[#3B1013]",
  success: "bg-[#ECFDF5] border-[#166534]/30 text-[#14532D]",
  warning: "bg-[#EBD1BA]/70 border-[#E5240A]/35 text-[#3B1013]",
  destructive: "bg-[#FEF2F2] border-[#E5240A]/50 text-[#991B1B]",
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
        "relative w-full rounded-none border p-4 font-serif text-sm leading-relaxed",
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
    className={cn(
      "font-sans text-xs sm:text-sm font-bold uppercase tracking-[0.05em] leading-snug mb-1",
      className,
    )}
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
    className={cn("font-serif text-sm opacity-95 leading-relaxed", className)}
    {...props}
  />
));
AlertDescription.displayName = "AlertDescription";
