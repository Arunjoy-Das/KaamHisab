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
    "bg-[#14452F] text-white hover:bg-[#1B5E3F] active:bg-[#0D2E1F] shadow-sm border border-transparent",
  primary:
    "bg-[#14452F] text-white hover:bg-[#1B5E3F] active:bg-[#0D2E1F] shadow-sm border border-transparent",
  secondary:
    "bg-[#F3EDE2] text-[#16221B] hover:bg-[#E6DDD0] active:bg-[#D5C8B6] border border-[#E6DDD0]",
  outline:
    "bg-white text-[#16221B] border border-[#D5C8B6] hover:bg-[#FAF7F2] hover:border-[#1B5E3F]/50",
  ghost:
    "bg-transparent text-[#334239] hover:bg-[#F3EDE2] hover:text-[#14452F] border border-transparent",
  destructive:
    "bg-[#B91C1C] text-white hover:bg-[#991B1B] active:bg-[#7F1D1D] shadow-sm border border-transparent",
  amber:
    "bg-[#FEF3C7] text-[#9A5416] border border-[#C26D1F]/30 hover:bg-[#FDE68A]",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  default: "min-h-[48px] px-5 py-2.5 text-sm sm:text-base rounded-xl",
  sm: "min-h-[44px] px-3.5 py-2 text-sm rounded-lg",
  lg: "min-h-[54px] px-6 py-3 text-base rounded-xl",
  icon: "min-h-[48px] min-w-[48px] h-12 w-12 p-0 rounded-xl",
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
          "inline-flex items-center justify-center gap-2 font-semibold whitespace-nowrap transition-colors duration-150 select-none cursor-pointer",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E3F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF7F2]",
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
