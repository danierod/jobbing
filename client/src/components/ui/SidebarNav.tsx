import { NavLink } from "react-router-dom";
import { cn } from "../../lib/cn";
import type { LucideIcon } from "lucide-react";

export type NavItem = {
  to: string;
  label: string;
  icon: LucideIcon;
};

type Props = {
  items: NavItem[];
  collapsed?: boolean;
};

export function SidebarNav({ items, collapsed }: Props) {
  return (
    <nav className="flex flex-col gap-0.5 px-2">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-2 rounded-md px-2 py-1.5 text-[13px] font-medium transition-colors",
                isActive ? "bg-white/[0.08] text-ink" : "text-muted hover:bg-white/[0.04] hover:text-ink",
                collapsed && "justify-center px-0",
              )
            }
          >
            <Icon size={15} strokeWidth={1.75} />
            {collapsed ? null : item.label}
          </NavLink>
        );
      })}
    </nav>
  );
}
