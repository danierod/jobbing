import { useToast } from "../../hooks/useToast";
import { cn } from "../../lib/cn";
import { IconButton } from "./IconButton";
import { X } from "lucide-react";

export function Toaster() {
  const { toasts, dismiss } = useToast();
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-80 flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={cn(
            "pointer-events-auto flex items-start gap-2 rounded-lg border px-3 py-2.5 text-[13px] shadow-panel",
            toast.tone === "error" && "border-red-500/30 bg-[#2a1618] text-red-200",
            toast.tone === "success" && "border-emerald-500/30 bg-[#14241c] text-emerald-200",
            toast.tone === "info" && "border-white/[0.08] bg-surface text-ink",
          )}
        >
          <p className="flex-1 leading-snug">{toast.message}</p>
          <IconButton label="Dismiss" onClick={() => dismiss(toast.id)}>
            <X size={12} />
          </IconButton>
        </div>
      ))}
    </div>
  );
}
