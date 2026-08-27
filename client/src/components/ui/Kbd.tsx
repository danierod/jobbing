import { cn } from "../../lib/cn";
import type { ReactNode } from "react";

export function Kbd({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <kbd
      className={cn(
        "inline-flex h-5 min-w-[20px] items-center justify-center rounded border border-white/[0.1] bg-white/[0.04] px-1 font-sans text-[10px] font-medium text-muted",
        className,
      )}
    >
      {children}
    </kbd>
  );
}
