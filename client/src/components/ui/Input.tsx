import { cn } from "../../lib/cn";
import type { InputHTMLAttributes, ReactNode } from "react";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  hint?: string;
  trailing?: ReactNode;
};

export function Input({ label, hint, trailing, className, id, ...props }: Props) {
  const inputId = id ?? props.name;
  return (
    <label className="flex flex-col gap-1.5">
      {label ? <span className="text-[12px] font-medium text-muted">{label}</span> : null}
      <span className="relative">
        <input
          id={inputId}
          className={cn(
            "h-8 w-full rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 text-[13px] text-ink outline-none transition-colors placeholder:text-subtle focus:border-accent/60 focus:bg-white/[0.04]",
            trailing && "pr-8",
            className,
          )}
          {...props}
        />
        {trailing ? <span className="absolute right-2 top-1/2 -translate-y-1/2 text-subtle">{trailing}</span> : null}
      </span>
      {hint ? <span className="text-[11px] text-subtle">{hint}</span> : null}
    </label>
  );
}
