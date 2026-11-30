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
            "flex min-h-[48px] w-full appearance-none rounded-none border bg-[#FFFFFF] pl-3.5 pr-10 py-2.5 font-serif text-base text-[#161110]",
            "transition-colors duration-200 ease-[cubic-bezier(0.33,1,0.68,1)] cursor-pointer",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1",
            "disabled:cursor-not-allowed disabled:bg-[#F2E5DE] disabled:text-[#5C4A46]",
            error
              ? "border-[#B91C1C] focus-visible:border-[#B91C1C] focus-visible:ring-[#B91C1C]/30"
              : "border-[#3B1013]/25 focus-visible:border-[#E5240A] focus-visible:ring-[#E5240A]/25",
            className,
          )}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[#3B1013]"
        />
      </div>
    );
  },
);

Select.displayName = "Select";
