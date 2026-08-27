import { cn } from "../../lib/cn";
import type { ReactNode } from "react";

type Tab<T extends string> = { id: T; label: string };

type Props<T extends string> = {
  tabs: Tab<T>[];
  value: T;
  onChange: (id: T) => void;
  children?: ReactNode;
};

export function Tabs<T extends string>({ tabs, value, onChange, children }: Props<T>) {
  return (
    <div>
      <div className="flex gap-1 overflow-x-auto border-b border-white/[0.06] pb-px">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={cn(
              "whitespace-nowrap rounded-t-md px-2.5 py-1.5 text-[12px] font-medium transition-colors",
              value === tab.id ? "bg-white/[0.06] text-ink" : "text-muted hover:text-ink",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {children ? <div className="pt-3">{children}</div> : null}
    </div>
  );
}
