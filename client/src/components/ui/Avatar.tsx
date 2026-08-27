import { cn } from "../../lib/cn";

type Props = {
  name: string;
  color?: string | null;
  size?: "sm" | "md";
  className?: string;
};

export function Avatar({ name, color, size = "sm", className }: Props) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-full font-semibold text-white",
        size === "sm" ? "h-5 w-5 text-[9px]" : "h-7 w-7 text-[11px]",
        className,
      )}
      style={{ background: color || "#3f3f46" }}
    >
      {initials || "?"}
    </span>
  );
}
