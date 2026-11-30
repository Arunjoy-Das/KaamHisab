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
          "flex min-h-[48px] w-full rounded-none border bg-[#FFFFFF] px-3.5 py-2.5 font-serif text-base text-[#161110] placeholder:text-[#7D6863]",
          "transition-colors duration-200 ease-[cubic-bezier(0.33,1,0.68,1)]",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1",
          "disabled:cursor-not-allowed disabled:bg-[#F2E5DE] disabled:text-[#5C4A46]",
          error
            ? "border-[#B91C1C] focus-visible:border-[#B91C1C] focus-visible:ring-[#B91C1C]/30"
            : "border-[#3B1013]/25 focus-visible:border-[#E5240A] focus-visible:ring-[#E5240A]/25",
          className,
        )}
        {...props}
      />
    );
  },
);

Input.displayName = "Input";
