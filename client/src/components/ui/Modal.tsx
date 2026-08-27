import { useEffect, type ReactNode } from "react";
import { cn } from "../../lib/cn";
import { IconButton } from "./IconButton";
import { X } from "lucide-react";

type Props = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  width?: string;
};

export function Modal({ open, title, onClose, children, footer, width = "max-w-lg" }: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]">
      <button className="absolute inset-0 bg-black/55" aria-label="Close dialog" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className={cn(
          "relative w-full rounded-xl border border-white/[0.08] bg-surface shadow-panel",
          width,
        )}
      >
        <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3">
          <h2 id="modal-title" className="text-sm font-semibold text-ink">
            {title}
          </h2>
          <IconButton label="Close" onClick={onClose}>
            <X size={14} />
          </IconButton>
        </div>
        <div className="px-4 py-4">{children}</div>
        {footer ? (
          <div className="flex justify-end gap-2 border-t border-white/[0.06] px-4 py-3">{footer}</div>
        ) : null}
      </div>
    </div>
  );
}
