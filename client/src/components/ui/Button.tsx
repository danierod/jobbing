import { cn } from "../../lib/cn";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "subtle";
type Size = "sm" | "md" | "lg";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
};

const variants: Record<Variant, string> = {
  primary: "bg-accent text-white hover:bg-accent-hover",
  secondary: "bg-white/[0.06] text-ink hover:bg-white/[0.1] border border-white/[0.08]",
  ghost: "text-muted hover:text-ink hover:bg-white/[0.06]",
  danger: "bg-red-500/15 text-red-300 hover:bg-red-500/25",
  subtle: "bg-transparent text-muted hover:text-ink hover:bg-white/[0.05]",
};

const sizes: Record<Size, string> = {
  sm: "h-7 px-2.5 text-xs rounded-md gap-1.5",
  md: "h-8 px-3 text-[13px] rounded-lg gap-1.5",
  lg: "h-10 px-4 text-sm rounded-lg gap-2",
};

export function Button({ variant = "secondary", size = "md", className, children, type = "button", ...props }: Props) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center font-medium transition-colors disabled:opacity-40 disabled:pointer-events-none",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
