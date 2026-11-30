import * as React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  actionIcon?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  actionIcon,
  className,
  children,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-none border border-dashed border-[#3B1013]/25 bg-[#F2E5DE]/60 px-6 py-10 text-center",
        className,
      )}
    >
      {icon && (
        <div
          aria-hidden="true"
          className="mb-4 flex h-14 w-14 items-center justify-center rounded-none border border-[#3B1013]/20 bg-[#F6EDE8] text-[#E5240A]"
        >
          {icon}
        </div>
      )}
      <h3 className="font-sans text-base sm:text-lg font-bold uppercase tracking-[0.05em] text-[#3B1013]">
        {title}
      </h3>
      {description && (
        <p className="mt-2 max-w-md font-serif text-sm text-[#5C4A46] leading-relaxed">
          {description}
        </p>
      )}
      {actionLabel && onAction && (
        <div className="mt-5">
          <Button type="button" onClick={onAction} variant="primary">
            {actionIcon}
            {actionLabel}
          </Button>
        </div>
      )}
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}
