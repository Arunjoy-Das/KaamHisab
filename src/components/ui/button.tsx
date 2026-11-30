import * as React from "react";
import { cn } from "@/lib/utils";

export type ButtonVariant =
  | "default"
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "destructive"
  | "amber";

export type ButtonSize = "default" | "sm" | "lg" | "icon";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  default:
    "bg-[#3B1013] text-[#F6EDE8] border border-[#3B1013] hover:bg-[#000000] hover:border-[#000000] active:bg-[#161110]",
  primary:
    "bg-[#3B1013] text-[#F6EDE8] border border-[#3B1013] hover:bg-[#000000] hover:border-[#000000] active:bg-[#161110]",
  secondary:
    "bg-[#F2E5DE] text-[#161110] border border-[#3B1013]/20 hover:bg-[#EBD1BA] hover:border-[#3B1013]/35 active:bg-[#E2C2A6]",
  outline:
    "bg-transparent text-[#3B1013] border border-[#E5240A]/35 hover:bg-[#3B1013] hover:text-[#F6EDE8] hover:border-[#3B1013]",
  ghost:
    "bg-transparent text-[#3B1013] border border-transparent hover:bg-[#F2E5DE] hover:text-[#000000]",
  destructive:
    "bg-[#B91C1C] text-[#F6EDE8] border border-[#B91C1C] hover:bg-[#991B1B] hover:border-[#991B1B] active:bg-[#7F1D1D]",
  amber:
    "bg-[#EBD1BA] text-[#3B1013] border border-[#E5240A]/30 hover:bg-[#E3C1A3] hover:border-[#E5240A]/50",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  default: "min-h-[48px] px-5 py-2.5 text-xs sm:text-sm rounded-none",
  sm: "min-h-[44px] px-4 py-2 text-xs rounded-none",
  lg: "min-h-[54px] px-7 py-3 text-sm rounded-none",
  icon: "min-h-[48px] min-w-[48px] h-12 w-12 p-0 rounded-none",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "default",
      size = "default",
      type = "button",
      isLoading = false,
      disabled,
      children,
      ...props
    },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        aria-busy={isLoading || undefined}
        className={cn(
          "inline-flex items-center justify-center gap-2 font-sans font-bold uppercase tracking-[0.06em] whitespace-nowrap transition-colors duration-200 ease-[cubic-bezier(0.33,1,0.68,1)] select-none cursor-pointer",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5240A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6EDE8]",
          "disabled:pointer-events-none disabled:opacity-50",
          VARIANT_CLASSES[variant],
          SIZE_CLASSES[size],
          className,
        )}
        {...props}
      >
        {children}
      </button>
    );
  },
);

Button.displayName = "Button";
