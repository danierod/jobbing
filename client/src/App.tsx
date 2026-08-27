import { useEffect, useState } from "react";
import { LayoutGrid, Gem, BookOpen, Building2, Menu } from "lucide-react";
import { SidebarNav } from "./components/ui/SidebarNav";
import { IconButton } from "./components/ui/IconButton";
import { NewApplicationModal } from "./components/domain/NewApplicationModal";
import { Navigate, Route, Routes } from "react-router-dom";
import { BoardPage } from "./pages/BoardPage";
import { OffersPage } from "./pages/OffersPage";
import { PrepPage } from "./pages/PrepPage";
import { CompaniesPage } from "./pages/CompaniesPage";
import { ApplicationDetailPage } from "./pages/ApplicationDetailPage";
import { cn } from "./lib/cn";

export default function App() {
  const [collapsed, setCollapsed] = useState(false);
  const [composer, setComposer] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1100px)");
    setCollapsed(mq.matches);
    const onChange = () => setCollapsed(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "c" && event.key !== "C") return;
      const target = event.target as HTMLElement;
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable) return;
      event.preventDefault();
      setComposer(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="flex h-full bg-canvas text-ink">
      <aside
        className={cn(
          "flex shrink-0 flex-col border-r border-white/[0.06] bg-[#0c0c0e] py-3",
          collapsed ? "w-[56px]" : "w-[220px]",
        )}
      >
        <div className={cn("mb-4 flex items-center gap-2 px-3", collapsed && "justify-center px-0")}>
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-accent text-[11px] font-bold text-white">
            J
          </span>
          {collapsed ? null : <span className="text-[13px] font-semibold tracking-tight">Jobbing</span>}
          <IconButton label={collapsed ? "Expand sidebar" : "Collapse sidebar"} className="ml-auto" onClick={() => setCollapsed((v) => !v)}>
            <Menu size={14} />
          </IconButton>
        </div>
        <SidebarNav
          collapsed={collapsed}
          items={[
            { to: "/", label: "Board", icon: LayoutGrid },
            { to: "/offers", label: "Offers", icon: Gem },
            { to: "/prep", label: "Prep Guides", icon: BookOpen },
            { to: "/companies", label: "Companies", icon: Building2 },
          ]}
        />
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <Routes>
          <Route path="/" element={<BoardPage onNew={() => setComposer(true)} />} />
          <Route path="/offers" element={<OffersPage />} />
          <Route path="/prep" element={<PrepPage />} />
          <Route path="/companies" element={<CompaniesPage />} />
          <Route path="/applications/:id" element={<ApplicationDetailPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      <NewApplicationModal open={composer} onClose={() => setComposer(false)} />
    </div>
  );
}
