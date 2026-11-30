import * as React from "react";
import { cn } from "@/lib/utils";

interface TabsContextValue {
  value: string;
  onValueChange: (value: string) => void;
  baseId: string;
}

const TabsContext = React.createContext<TabsContextValue | null>(null);

function useTabsContext(component: string): TabsContextValue {
  const ctx = React.useContext(TabsContext);
  if (!ctx) {
    throw new Error(`${component} must be used within <Tabs>`);
  }
  return ctx;
}

export interface TabsProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

export function Tabs({
  value,
  defaultValue = "",
  onValueChange,
  className,
  children,
  ...props
}: TabsProps) {
  const [internalValue, setInternalValue] = React.useState(defaultValue);
  const baseId = React.useId();

  const activeValue = value !== undefined ? value : internalValue;
  const handleChange = React.useCallback(
    (next: string) => {
      if (value === undefined) {
        setInternalValue(next);
      }
      onValueChange?.(next);
    },
    [value, onValueChange],
  );

  const ctxValue = React.useMemo(
    () => ({ value: activeValue, onValueChange: handleChange, baseId }),
    [activeValue, handleChange, baseId],
  );

  return (
    <TabsContext.Provider value={ctxValue}>
      <div className={cn("w-full", className)} {...props}>
        {children}
      </div>
    </TabsContext.Provider>
  );
}

export const TabsList = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => {
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const keys = ["ArrowLeft", "ArrowRight", "Home", "End"];
    if (!keys.includes(event.key)) return;

    const tabs = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>(
        '[role="tab"]:not([disabled])',
      ),
    );
    if (tabs.length === 0) return;

    const currentIndex = tabs.indexOf(
      document.activeElement as HTMLButtonElement,
    );
    let nextIndex = 0;

    if (event.key === "ArrowRight") {
      nextIndex = currentIndex >= 0 ? (currentIndex + 1) % tabs.length : 0;
    } else if (event.key === "ArrowLeft") {
      nextIndex =
        currentIndex >= 0
          ? (currentIndex - 1 + tabs.length) % tabs.length
          : tabs.length - 1;
    } else if (event.key === "End") {
      nextIndex = tabs.length - 1;
    }

    event.preventDefault();
    tabs[nextIndex]?.focus();
    tabs[nextIndex]?.click();
  };

  return (
    <div
      ref={ref}
      role="tablist"
      onKeyDown={handleKeyDown}
      className={cn(
        "inline-flex w-full sm:w-auto items-center gap-1 overflow-x-auto rounded-none border border-[#3B1013]/20 bg-[#F2E5DE] p-1",
        className,
      )}
      {...props}
    />
  );
});
TabsList.displayName = "TabsList";

export interface TabsTriggerProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string;
}

export const TabsTrigger = React.forwardRef<HTMLButtonElement, TabsTriggerProps>(
  ({ className, value, onClick, ...props }, ref) => {
    const { value: activeValue, onValueChange, baseId } =
      useTabsContext("TabsTrigger");
    const isActive = activeValue === value;

    return (
      <button
        ref={ref}
        type="button"
        role="tab"
        id={`${baseId}-tab-${value}`}
        aria-selected={isActive}
        aria-controls={`${baseId}-panel-${value}`}
        tabIndex={isActive ? 0 : -1}
        onClick={(event) => {
          onValueChange(value);
          onClick?.(event);
        }}
        className={cn(
          "inline-flex min-h-[48px] flex-1 sm:flex-initial items-center justify-center gap-2 rounded-none px-4 py-2 font-sans text-xs sm:text-sm font-bold uppercase tracking-[0.06em] whitespace-nowrap transition-colors duration-200 ease-[cubic-bezier(0.33,1,0.68,1)] cursor-pointer",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5240A]",
          "disabled:pointer-events-none disabled:opacity-50",
          isActive
            ? "bg-[#3B1013] text-[#F6EDE8]"
            : "text-[#3B1013] hover:bg-[#EBD1BA]/65 hover:text-[#000000]",
          className,
        )}
        {...props}
      />
    );
  },
);
TabsTrigger.displayName = "TabsTrigger";

export interface TabsContentProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string;
  forceMount?: boolean;
}

export const TabsContent = React.forwardRef<HTMLDivElement, TabsContentProps>(
  ({ className, value, forceMount = false, children, ...props }, ref) => {
    const { value: activeValue, baseId } = useTabsContext("TabsContent");
    const isActive = activeValue === value;

    if (!isActive && !forceMount) {
      return null;
    }

    return (
      <div
        ref={ref}
        role="tabpanel"
        id={`${baseId}-panel-${value}`}
        aria-labelledby={`${baseId}-tab-${value}`}
        hidden={!isActive}
        tabIndex={0}
        className={cn("mt-4 focus:outline-none", className)}
        {...props}
      >
        {children}
      </div>
    );
  },
);
TabsContent.displayName = "TabsContent";
