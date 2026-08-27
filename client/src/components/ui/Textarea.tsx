import { cn } from "../../lib/cn";
import type { TextareaHTMLAttributes } from "react";

type Props = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: string;
};

export function Textarea({ label, className, ...props }: Props) {
  return (
    <label className="flex flex-col gap-1.5">
      {label ? <span className="text-[12px] font-medium text-muted">{label}</span> : null}
      <textarea
        className={cn(
          "min-h-[88px] w-full resize-y rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-2 text-[13px] leading-relaxed text-ink outline-none placeholder:text-subtle focus:border-accent/60",
          className,
        )}
        {...props}
      />
    </label>
  );
}
