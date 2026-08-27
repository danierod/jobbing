import { PageHeader } from "../components/ui/PageHeader";
import { Button } from "../components/ui/Button";
import { Kbd } from "../components/ui/Kbd";
import { Spinner } from "../components/ui/Spinner";
import { EmptyState } from "../components/ui/EmptyState";
import { KanbanBoard } from "../components/domain/KanbanBoard";
import { useApplications, useMoveApplication } from "../hooks/useApplications";
import { useToast } from "../hooks/useToast";
import { Plus } from "lucide-react";

export function BoardPage({ onNew }: { onNew: () => void }) {
  const { data, isLoading, isError, refetch } = useApplications();
  const move = useMoveApplication();
  const toast = useToast();

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title="Board"
        description={data ? `${data.length} application${data.length === 1 ? "" : "s"}` : " "}
        actions={
          <>
            <span className="hidden items-center gap-1 text-[12px] text-subtle sm:flex">
              New <Kbd>C</Kbd>
            </span>
            <Button variant="primary" onClick={onNew}>
              <Plus size={14} />
              New application
            </Button>
          </>
        }
      />
      <div className="min-h-0 flex-1">
        {isLoading ? (
          <div className="flex h-full items-center justify-center">
            <Spinner className="h-6 w-6" />
          </div>
        ) : isError ? (
          <EmptyState title="Couldn’t load the board" actionLabel="Retry" onAction={() => void refetch()} />
        ) : data && data.length === 0 ? (
          <EmptyState
            title="No applications yet"
            body="Track companies you’ve applied to. Press C or use the button to add the first one."
            actionLabel="New application"
            onAction={onNew}
          />
        ) : (
          <KanbanBoard
            applications={data ?? []}
            onMove={(id, status, sortOrder) => {
              move.mutate(
                { id, status, sortOrder },
                { onError: (err) => toast.push(err instanceof Error ? err.message : "Move failed", "error") },
              );
            }}
          />
        )}
      </div>
    </div>
  );
}
