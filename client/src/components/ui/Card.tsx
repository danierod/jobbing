import { cn } from "../../lib/cn";
import type { HTMLAttributes, ReactNode } from "react";

type Props = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
};

export function Card({ className, children, ...props }: Props) {
  return (
    <div
      className={cn("rounded-lg border border-white/[0.08] bg-white/[0.03]", className)}
      {...props}
    >
      {children}
    </div>
  );
}
