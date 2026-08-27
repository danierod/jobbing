import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import type { Application, ApplicationStatus } from "../../types";
import { STATUS_LABELS } from "../../types";
import { SortableApplicationCard } from "./ApplicationCard";
import { useNavigate } from "react-router-dom";
import { columnId } from "../../lib/kanban";
import { EmptyState } from "../ui/EmptyState";

type Props = {
  status: ApplicationStatus;
  applications: Application[];
};

export function KanbanColumn({ status, applications }: Props) {
  const navigate = useNavigate();
  const { setNodeRef } = useDroppable({ id: columnId(status) });
  return (
    <section className="flex h-full w-[272px] shrink-0 flex-col rounded-xl border border-white/[0.06] bg-[#121214]">
      <header className="flex items-center justify-between px-3 py-2.5">
        <h2 className="text-[12px] font-medium text-ink">{STATUS_LABELS[status]}</h2>
        <span className="rounded-full bg-white/[0.06] px-1.5 text-[11px] text-muted">{applications.length}</span>
      </header>
      <div ref={setNodeRef} className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-2 pb-2">
        <SortableContext items={applications.map((item) => item.id)} strategy={verticalListSortingStrategy}>
          {applications.map((application) => (
            <SortableApplicationCard
              key={application.id}
              application={application}
              onOpen={() => navigate(`/applications/${application.id}`)}
            />
          ))}
        </SortableContext>
        {applications.length === 0 ? (
          <div className="rounded-lg border border-dashed border-white/[0.06]">
            <EmptyState title="Nothing here" body="Drop a card or add an application." />
          </div>
        ) : null}
      </div>
    </section>
  );
}
