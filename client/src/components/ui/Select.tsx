import { cn } from "../../lib/cn";
import type { SelectHTMLAttributes } from "react";

type Option = { value: string; label: string };

type Props = SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string;
  options: Option[];
  placeholder?: string;
};

export function Select({ label, options, placeholder, className, ...props }: Props) {
  return (
    <label className="flex flex-col gap-1.5">
      {label ? <span className="text-[12px] font-medium text-muted">{label}</span> : null}
      <select
        className={cn(
          "h-8 w-full rounded-lg border border-white/[0.08] bg-white/[0.03] px-2 text-[13px] text-ink outline-none focus:border-accent/60",
          className,
        )}
        {...props}
      >
        {placeholder ? (
          <option value="" className="bg-surface">
            {placeholder}
          </option>
        ) : null}
        {options.map((option) => (
          <option key={option.value} value={option.value} className="bg-surface">
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
