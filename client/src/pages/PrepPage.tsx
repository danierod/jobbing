import { useMemo, useState } from "react";
import { PageHeader } from "../components/ui/PageHeader";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Textarea } from "../components/ui/Textarea";
import { Select } from "../components/ui/Select";
import { Modal } from "../components/ui/Modal";
import { ConfirmDialog } from "../components/ui/ConfirmDialog";
import { EmptyState } from "../components/ui/EmptyState";
import { Spinner } from "../components/ui/Spinner";
import { PhaseBadge } from "../components/domain/PhaseBadge";
import { useDeletePrepTemplate, usePrepTemplates, useSavePrepTemplate } from "../hooks/usePrep";
import { INTERVIEW_PHASES, PHASE_LABELS, type InterviewPhase, type PrepTemplate } from "../types";
import { useToast } from "../hooks/useToast";
import { IconButton } from "../components/ui/IconButton";
import { Pencil, Plus, Trash2 } from "lucide-react";

export function PrepPage() {
  const { data, isLoading, isError, refetch } = usePrepTemplates();
  const save = useSavePrepTemplate();
  const remove = useDeletePrepTemplate();
  const toast = useToast();
  const [editing, setEditing] = useState<Partial<PrepTemplate> | null>(null);
  const [deleting, setDeleting] = useState<PrepTemplate | null>(null);

  const grouped = useMemo(() => {
    const map = new Map<InterviewPhase, PrepTemplate[]>();
    for (const phase of INTERVIEW_PHASES) map.set(phase, []);
    for (const template of data ?? []) {
      map.get(template.phase)?.push(template);
    }
    return map;
  }, [data]);

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title="Prep Guides"
        description="Reusable templates by interview phase."
        actions={
          <Button variant="primary" onClick={() => setEditing({ phase: "screening", title: "", body: "" })}>
            <Plus size={14} />
            New template
          </Button>
        }
      />
      <div className="min-h-0 flex-1 overflow-auto px-6 py-5">
        {isLoading ? (
          <div className="flex justify-center py-16">
            <Spinner className="h-6 w-6" />
          </div>
        ) : isError ? (
          <EmptyState title="Couldn’t load templates" actionLabel="Retry" onAction={() => void refetch()} />
        ) : (
          <div className="space-y-8">
            {INTERVIEW_PHASES.map((phase) => {
              const templates = grouped.get(phase) ?? [];
              return (
                <section key={phase}>
                  <div className="mb-3 flex items-center gap-2">
                    <PhaseBadge phase={phase} />
                    <span className="text-[12px] text-subtle">{templates.length}</span>
                  </div>
                  {templates.length === 0 ? (
                    <p className="text-[13px] text-subtle">No template for this phase yet.</p>
                  ) : (
                    <ul className="space-y-2">
                      {templates.map((template) => (
                        <li key={template.id} className="rounded-lg border border-white/[0.08] bg-[#141416] p-4">
                          <div className="mb-2 flex items-start justify-between gap-3">
                            <h2 className="text-sm font-medium text-ink">{template.title}</h2>
                            <div className="flex">
                              <IconButton label="Edit template" onClick={() => setEditing(template)}>
                                <Pencil size={13} />
                              </IconButton>
                              <IconButton label="Delete template" onClick={() => setDeleting(template)}>
                                <Trash2 size={13} />
                              </IconButton>
                            </div>
                          </div>
                          <pre className="whitespace-pre-wrap font-sans text-[13px] leading-relaxed text-muted">{template.body}</pre>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              );
            })}
          </div>
        )}
      </div>
      <Modal
        open={Boolean(editing)}
        title={editing?.id ? "Edit template" : "New template"}
        onClose={() => setEditing(null)}
        footer={
          <>
            <Button onClick={() => setEditing(null)}>Cancel</Button>
            <Button
              variant="primary"
              onClick={() => {
                if (!editing?.title?.trim() || !editing.body?.trim() || !editing.phase) {
                  toast.push("Title, phase, and body are required", "error");
                  return;
                }
                save.mutate(
                  {
                    id: editing.id,
                    body: { phase: editing.phase, title: editing.title, body: editing.body },
                  },
                  {
                    onSuccess: () => {
                      setEditing(null);
                      toast.push("Template saved", "success");
                    },
                    onError: (err) => toast.push(err instanceof Error ? err.message : "Save failed", "error"),
                  },
                );
              }}
            >
              Save
            </Button>
          </>
        }
      >
        {editing ? (
          <div className="space-y-3">
            <Select
              label="Phase"
              value={editing.phase}
              onChange={(e) => setEditing({ ...editing, phase: e.target.value as InterviewPhase })}
              options={INTERVIEW_PHASES.map((item) => ({ value: item, label: PHASE_LABELS[item] }))}
            />
            <Input
              label="Title"
              value={editing.title ?? ""}
              onChange={(e) => setEditing({ ...editing, title: e.target.value })}
            />
            <Textarea
              label="Guide"
              className="min-h-[220px]"
              value={editing.body ?? ""}
              onChange={(e) => setEditing({ ...editing, body: e.target.value })}
            />
          </div>
        ) : null}
      </Modal>
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete template?"
        body="This only removes the reusable guide, not per-application notes."
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (!deleting) return;
          remove.mutate(deleting.id, {
            onSuccess: () => {
              setDeleting(null);
              toast.push("Template deleted", "success");
            },
            onError: (err) => toast.push(err instanceof Error ? err.message : "Delete failed", "error"),
          });
        }}
      />
    </div>
  );
}
