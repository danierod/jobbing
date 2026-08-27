import { cn } from "../../lib/cn";
import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  tone?: "neutral" | "blue" | "yellow" | "green" | "red" | "cyan" | "purple";
  className?: string;
};

const tones: Record<NonNullable<Props["tone"]>, string> = {
  neutral: "bg-white/[0.06] text-muted",
  blue: "bg-blue-500/15 text-blue-300",
  yellow: "bg-amber-500/15 text-amber-300",
  green: "bg-emerald-500/15 text-emerald-300",
  red: "bg-red-500/15 text-red-300",
  cyan: "bg-cyan-500/15 text-cyan-300",
  purple: "bg-violet-500/15 text-violet-300",
};

export function Badge({ children, tone = "neutral", className }: Props) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
