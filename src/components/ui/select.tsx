import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: boolean;
  onValueChange?: (value: string) => void;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, children, error = false, onChange, onValueChange, ...props }, ref) => {
    const handleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
      onChange?.(event);
      onValueChange?.(event.target.value);
    };

    return (
      <div className="relative w-full">
        <select
          ref={ref}
          aria-invalid={error || undefined}
          onChange={handleChange}
          className={cn(
            "flex min-h-[48px] w-full appearance-none rounded-xl border bg-white pl-3.5 pr-10 py-2.5 text-base text-[#16221B]",
            "transition-colors duration-150 cursor-pointer",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1",
            "disabled:cursor-not-allowed disabled:bg-[#F3EDE2] disabled:text-[#5B6B61]",
            error
              ? "border-[#B91C1C] focus-visible:border-[#B91C1C] focus-visible:ring-[#B91C1C]/35"
              : "border-[#D5C8B6] focus-visible:border-[#1B5E3F] focus-visible:ring-[#1B5E3F]/30",
            className,
          )}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[#5B6B61]"
        />
      </div>
    );
  },
);

Select.displayName = "Select";
