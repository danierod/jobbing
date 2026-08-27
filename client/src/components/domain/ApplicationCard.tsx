import type { Application } from "../../types";
import { absoluteTime, relativeTime } from "../../lib/dates";
import { PhaseBadge } from "./PhaseBadge";
import { Tooltip } from "../ui/Tooltip";
import { cn } from "../../lib/cn";
import { CalendarClock } from "lucide-react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

type CardProps = {
  application: Application;
  onOpen?: () => void;
  className?: string;
};

export function ApplicationCard({ application, onOpen, className }: CardProps) {
  const relative = relativeTime(application.nextInterviewAt);
  const absolute = absoluteTime(application.nextInterviewAt);

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpen?.();
        }
      }}
      className={cn(
        "group cursor-pointer rounded-lg border border-white/[0.08] bg-[#141416] p-3 text-left transition-colors hover:bg-[#19191c]",
        className,
      )}
    >
      <div className="flex gap-2.5">
        <span
          className="mt-0.5 h-8 w-0.5 shrink-0 rounded-full"
          style={{ background: application.company.accentColor || "#3f3f46" }}
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-medium text-ink">{application.company.name}</p>
          <p className="mt-0.5 truncate text-[12px] text-muted">{application.roleTitle}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
            {application.nextInterviewAt ? (
              <Tooltip content={absolute ?? ""}>
                <span className="inline-flex items-center gap-1 text-[11px] text-muted">
                  <CalendarClock size={12} />
                  {relative}
                </span>
              </Tooltip>
            ) : (
              <span className="text-[11px] text-subtle">No interview yet</span>
            )}
            {application.nextInterviewPhase ? <PhaseBadge phase={application.nextInterviewPhase} compact /> : null}
          </div>
        </div>
      </div>
    </article>
  );
}

export function SortableApplicationCard({
  application,
  onOpen,
}: {
  application: Application;
  onOpen: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: application.id,
    data: { status: application.status },
  });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(isDragging && "opacity-40")}
      {...attributes}
      {...listeners}
    >
      <ApplicationCard application={application} onOpen={onOpen} />
    </div>
  );
}
