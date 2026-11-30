import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", error = false, ...props }, ref) => {
    return (
      <input
        ref={ref}
        type={type}
        aria-invalid={error || undefined}
        className={cn(
          "flex min-h-[48px] w-full rounded-xl border bg-white px-3.5 py-2.5 text-base text-[#16221B] placeholder:text-[#7A8A80]",
          "transition-colors duration-150",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1",
          "disabled:cursor-not-allowed disabled:bg-[#F3EDE2] disabled:text-[#5B6B61]",
          error
            ? "border-[#B91C1C] focus-visible:border-[#B91C1C] focus-visible:ring-[#B91C1C]/35"
            : "border-[#D5C8B6] focus-visible:border-[#1B5E3F] focus-visible:ring-[#1B5E3F]/30",
          className,
        )}
        {...props}
      />
    );
  },
);

Input.displayName = "Input";
