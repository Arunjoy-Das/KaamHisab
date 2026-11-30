import { Cloud, Database, HardDrive } from "lucide-react";
import type { StorageMode } from "@/types/kaamhisaab";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface DemoBadgeProps {
  mode: StorageMode;
  isDemoData?: boolean;
  label?: string;
  onClick?: () => void;
  className?: string;
}

export function DemoBadge({
  mode,
  isDemoData = true,
  label,
  onClick,
  className,
}: DemoBadgeProps) {
  const isSupabase = mode === "supabase";

  const resolvedLabel =
    label ??
    (isSupabase
      ? "Connected (Supabase)"
      : isDemoData
        ? "Demo Data (Local)"
        : "Local Storage");

  const variant = isSupabase
    ? "success"
    : isDemoData
      ? "warning"
      : "secondary";

  const Icon = isSupabase ? Cloud : isDemoData ? Database : HardDrive;

  const badge = (
    <Badge
      variant={variant}
      className={cn(
        "px-3 py-1 text-[11px] font-bold gap-1.5",
        onClick && "cursor-pointer hover:opacity-90 transition-opacity duration-200",
        className,
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{resolvedLabel}</span>
    </Badge>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="inline-flex min-h-[48px] items-center rounded-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5240A]"
      >
        {badge}
      </button>
    );
  }

  return badge;
}
