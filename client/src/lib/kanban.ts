import { APPLICATION_STATUSES, type Application, type ApplicationStatus } from "../types";

export function groupByStatus(applications: Application[]) {
  const grouped = Object.fromEntries(APPLICATION_STATUSES.map((status) => [status, [] as Application[]])) as Record<
    ApplicationStatus,
    Application[]
  >;
  for (const application of applications) {
    grouped[application.status].push(application);
  }
  for (const status of APPLICATION_STATUSES) {
    grouped[status].sort((a, b) => a.sortOrder - b.sortOrder);
  }
  return grouped;
}

export function columnId(status: ApplicationStatus) {
  return `column:${status}`;
}

export function parseColumnId(id: string | undefined): ApplicationStatus | null {
  if (!id?.startsWith("column:")) return null;
  const status = id.slice("column:".length) as ApplicationStatus;
  return APPLICATION_STATUSES.includes(status) ? status : null;
}

export function resolveKanbanDrop(input: {
  activeId: string;
  overId: string;
  grouped: Record<ApplicationStatus, Application[]>;
}): { id: string; status: ApplicationStatus; sortOrder: number } | null {
  const { activeId, overId, grouped } = input;
  let targetStatus: ApplicationStatus | null = parseColumnId(overId);
  let insertIndex: number | null = null;

  if (!targetStatus) {
    for (const status of APPLICATION_STATUSES) {
      const index = grouped[status].findIndex((item) => item.id === overId);
      if (index >= 0) {
        targetStatus = status;
        insertIndex = index;
        break;
      }
    }
  }

  if (!targetStatus) return null;

  const fromStatus = APPLICATION_STATUSES.find((status) => grouped[status].some((item) => item.id === activeId));
  const column = grouped[targetStatus].filter((item) => item.id !== activeId);
  let sortOrder = insertIndex ?? column.length;
  if (fromStatus === targetStatus && insertIndex != null) {
    const fromIndex = grouped[targetStatus].findIndex((item) => item.id === activeId);
    if (fromIndex < insertIndex) sortOrder = insertIndex;
  }
  sortOrder = Math.max(0, Math.min(sortOrder, column.length));
  return { id: activeId, status: targetStatus, sortOrder };
}
