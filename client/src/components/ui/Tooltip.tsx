import { cn } from "../../lib/cn";
import type { ReactNode } from "react";

type Props = {
  content: string;
  children: ReactNode;
  className?: string;
};

export function Tooltip({ content, children, className }: Props) {
  return (
    <span className={cn("group relative inline-flex", className)}>
      {children}
      <span className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-md border border-white/[0.08] bg-[#1a1a1d] px-2 py-1 text-[11px] text-ink opacity-0 shadow-panel transition-opacity group-hover:opacity-100">
        {content}
      </span>
    </span>
  );
}
