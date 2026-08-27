import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { useMemo, useState } from "react";
import { APPLICATION_STATUSES, type Application, type ApplicationStatus } from "../../types";
import { KanbanColumn } from "./KanbanColumn";
import { ApplicationCard } from "./ApplicationCard";
import { groupByStatus, resolveKanbanDrop } from "../../lib/kanban";

type Props = {
  applications: Application[];
  onMove: (id: string, status: ApplicationStatus, sortOrder: number) => void;
};

export function KanbanBoard({ applications, onMove }: Props) {
  const grouped = useMemo(() => groupByStatus(applications), [applications]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  const active = applications.find((item) => item.id === activeId);

  function onDragStart(event: DragStartEvent) {
    setActiveId(String(event.active.id));
  }

  function onDragEnd(event: DragEndEvent) {
    setActiveId(null);
    const overId = event.over?.id ? String(event.over.id) : null;
    const dragged = String(event.active.id);
    if (!overId) return;
    const result = resolveKanbanDrop({ activeId: dragged, overId, grouped });
    if (!result) return;
    const current = applications.find((item) => item.id === result.id);
    if (current && current.status === result.status && current.sortOrder === result.sortOrder) return;
    onMove(result.id, result.status, result.sortOrder);
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={onDragStart} onDragEnd={onDragEnd}>
      <div className="flex h-full gap-3 overflow-x-auto px-6 pb-6 pt-4">
        {APPLICATION_STATUSES.map((status) => (
          <KanbanColumn key={status} status={status} applications={grouped[status]} />
        ))}
      </div>
      <DragOverlay>{active ? <ApplicationCard application={active} className="shadow-panel" /> : null}</DragOverlay>
    </DndContext>
  );
}
