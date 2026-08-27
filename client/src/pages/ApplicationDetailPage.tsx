import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  useAddInterview,
  useAddNote,
  useApplication,
  useDeleteApplication,
  useUpdateApplication,
  useUpdateInterview,
} from "../hooks/useApplications";
import { interviewsApi } from "../api/resources";
import { useApplicationPrep, usePrepTemplates, useSaveApplicationPrep } from "../hooks/usePrep";
import { useToast } from "../hooks/useToast";
import { Spinner } from "../components/ui/Spinner";
import { EmptyState } from "../components/ui/EmptyState";
import { Button } from "../components/ui/Button";
import { IconButton } from "../components/ui/IconButton";
import { Input } from "../components/ui/Input";
import { Textarea } from "../components/ui/Textarea";
import { Select } from "../components/ui/Select";
import { DateTimeInput } from "../components/ui/DateTimeInput";
import { ConfirmDialog } from "../components/ui/ConfirmDialog";
import { Tabs } from "../components/ui/Tabs";
import { StatusBadge } from "../components/domain/StatusBadge";
import { ActivityTimeline } from "../components/domain/ActivityTimeline";
import { NoteComposer } from "../components/domain/NoteComposer";
import { InterviewList } from "../components/domain/InterviewList";
import { OfferEditor } from "../components/domain/OfferEditor";
import {
  APPLICATION_STATUSES,
  INTERVIEW_PHASES,
  PHASE_LABELS,
  STATUS_LABELS,
  WORK_MODES,
  WORK_MODE_LABELS,
  type ApplicationStatus,
  type InterviewPhase,
} from "../types";
import { fromDateTimeLocal, toDateTimeLocal } from "../lib/dates";
import { shortId } from "../lib/cn";
import { ArrowLeft, ExternalLink, Trash2 } from "lucide-react";

export function ApplicationDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, isLoading, isError, refetch } = useApplication(id);
  const update = useUpdateApplication(id ?? "");
  const addNote = useAddNote(id ?? "");
  const addInterview = useAddInterview(id ?? "");
  const updateInterview = useUpdateInterview(id ?? "");
  const removeApp = useDeleteApplication();
  const toast = useToast();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [phaseTab, setPhaseTab] = useState<InterviewPhase>("screening");

  useEffect(() => {
    if (!data) return;
    setTitle(data.roleTitle);
    setDescription(data.description ?? "");
    if (data.nextInterviewPhase) setPhaseTab(data.nextInterviewPhase);
  }, [data?.id]);

  const templates = usePrepTemplates();
  const prep = useApplicationPrep(id, phaseTab);
  const savePrep = useSaveApplicationPrep(id ?? "");
  const [prepBody, setPrepBody] = useState("");
  const savedPrepRef = useRef("");

  useEffect(() => {
    if (prep.isLoading) return;
    const body = prep.data?.body ?? "";
    setPrepBody(body);
    savedPrepRef.current = body;
  }, [prep.isLoading, prep.data?.body, phaseTab]);

  useEffect(() => {
    if (!id || prep.isLoading) return;
    if (prepBody === savedPrepRef.current) return;
    const handle = window.setTimeout(() => {
      const body = prepBody;
      savePrep.mutate(
        { phase: phaseTab, body },
        { onSuccess: () => { savedPrepRef.current = body; } },
      );
    }, 600);
    return () => window.clearTimeout(handle);
  }, [prepBody, phaseTab, id, prep.isLoading, savePrep]);

  const phaseTemplate = useMemo(
    () => (templates.data ?? []).find((item) => item.phase === phaseTab),
    [templates.data, phaseTab],
  );

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Spinner className="h-6 w-6" />
      </div>
    );
  }
  if (isError || !data || !id) {
    return <EmptyState title="Application not found" actionLabel="Back to board" onAction={() => navigate("/")} />;
  }

  function patch(body: Record<string, unknown>) {
    update.mutate(body, {
      onError: (err) => toast.push(err instanceof Error ? err.message : "Update failed", "error"),
    });
  }

  const showOffer = data.status === "offer" || data.status === "accepted";

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-white/[0.06] px-6 py-3">
        <div className="flex items-center gap-2 text-[13px] text-muted">
          <IconButton label="Back to board" onClick={() => navigate("/")}>
            <ArrowLeft size={14} />
          </IconButton>
          <Link to="/" className="hover:text-ink">
            Board
          </Link>
          <span className="text-subtle">/</span>
          <span className="font-medium text-ink">{shortId(data.id)}</span>
          <StatusBadge status={data.status} />
        </div>
        <IconButton label="Delete application" onClick={() => setConfirmDelete(true)}>
          <Trash2 size={14} />
        </IconButton>
      </div>

      <div className="min-h-0 flex-1 overflow-auto">
        <div className="mx-auto grid max-w-5xl gap-10 px-6 py-8 lg:grid-cols-[minmax(0,1fr)_280px]">
          <div>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={() => {
                if (title.trim() && title.trim() !== data.roleTitle) patch({ roleTitle: title.trim() });
              }}
              className="w-full bg-transparent text-[28px] font-semibold tracking-tight text-ink outline-none"
            />
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onBlur={() => {
                if (description !== (data.description ?? "")) patch({ description });
              }}
              placeholder="Add a description…"
              className="mt-3 min-h-[72px] border-0 bg-transparent px-0 text-muted"
            />

            <section className="mt-8">
              <h2 className="mb-3 text-[12px] font-medium uppercase tracking-wide text-subtle">Company</h2>
              <div className="rounded-lg border border-white/[0.08] bg-[#141416] p-4">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: data.company.accentColor || "#52525b" }} />
                  <p className="text-sm font-medium">{data.company.name}</p>
                  {data.company.website ? (
                    <a href={data.company.website} target="_blank" rel="noreferrer" className="text-muted hover:text-ink">
                      <ExternalLink size={13} />
                    </a>
                  ) : null}
                </div>
                <p className="mt-1 text-[12px] text-muted">
                  {[data.company.industry, data.company.location].filter(Boolean).join(" · ") || "No company details"}
                </p>
                {data.company.description ? (
                  <p className="mt-2 text-[13px] leading-relaxed text-muted">{data.company.description}</p>
                ) : null}
                <Link to="/companies" className="mt-2 inline-block text-[12px] text-accent hover:underline">
                  Edit companies
                </Link>
              </div>
            </section>

            <section className="mt-8">
              <h2 className="mb-3 text-[12px] font-medium uppercase tracking-wide text-subtle">Interviews</h2>
              <InterviewList
                interviews={data.interviews ?? []}
                onAdd={(input) => addInterview.mutateAsync(input)}
                onUpdate={(interviewId, body) => updateInterview.mutateAsync({ id: interviewId, body })}
                onDelete={async (interviewId) => {
                  await interviewsApi.remove(interviewId);
                  await refetch();
                }}
              />
            </section>

            <section className="mt-8">
              <h2 className="mb-3 text-[12px] font-medium uppercase tracking-wide text-subtle">Prep</h2>
              <Tabs
                tabs={INTERVIEW_PHASES.map((phase) => ({ id: phase, label: PHASE_LABELS[phase] }))}
                value={phaseTab}
                onChange={setPhaseTab}
              >
                {phaseTemplate ? (
                  <div className="mb-3 rounded-lg border border-white/[0.06] bg-white/[0.02] p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <p className="text-[12px] font-medium text-ink">{phaseTemplate.title}</p>
                      <Button
                        size="sm"
                        onClick={() => setPrepBody((current) => (current ? `${current}\n\n${phaseTemplate.body}` : phaseTemplate.body))}
                      >
                        Insert template
                      </Button>
                    </div>
                    <pre className="max-h-40 overflow-auto whitespace-pre-wrap font-sans text-[12px] leading-relaxed text-muted">
                      {phaseTemplate.body}
                    </pre>
                  </div>
                ) : (
                  <p className="mb-3 text-[12px] text-subtle">No template for this phase.</p>
                )}
                <Textarea
                  label="Notes for this application"
                  className="min-h-[140px]"
                  value={prepBody}
                  onChange={(e) => setPrepBody(e.target.value)}
                />
                <p className="mt-1 text-[11px] text-subtle">{savePrep.isPending ? "Saving…" : "Autosaves"}</p>
              </Tabs>
            </section>

            {showOffer ? (
              <section className="mt-8">
                <h2 className="mb-3 text-[12px] font-medium uppercase tracking-wide text-subtle">Offer</h2>
                <OfferEditor applicationId={id} offer={data.offer} />
              </section>
            ) : null}

            <section className="mt-10">
              <h2 className="mb-4 text-[12px] font-medium uppercase tracking-wide text-subtle">Activity</h2>
              <ActivityTimeline
                notes={data.notes ?? []}
                events={data.activity ?? []}
                interviews={data.interviews ?? []}
              />
              <div className="mt-4">
                <NoteComposer
                  onSubmit={async (body) => {
                    await addNote.mutateAsync(body);
                  }}
                />
              </div>
            </section>
          </div>

          <aside className="space-y-3 lg:sticky lg:top-6 lg:self-start">
            <Select
              label="Status"
              value={data.status}
              onChange={(e) => patch({ status: e.target.value as ApplicationStatus })}
              options={APPLICATION_STATUSES.map((item) => ({ value: item, label: STATUS_LABELS[item] }))}
            />
            <DateTimeInput
              label="Next interview"
              value={toDateTimeLocal(data.nextInterviewAt)}
              onChange={(e) =>
                patch({
                  nextInterviewAt: fromDateTimeLocal(e.target.value),
                  nextInterviewPhase: data.nextInterviewPhase,
                })
              }
            />
            <Select
              label="Phase"
              value={data.nextInterviewPhase ?? ""}
              onChange={(e) =>
                patch({
                  nextInterviewPhase: e.target.value || null,
                  nextInterviewAt: data.nextInterviewAt,
                })
              }
              placeholder="—"
              options={INTERVIEW_PHASES.map((item) => ({ value: item, label: PHASE_LABELS[item] }))}
            />
            <Select
              label="Work mode"
              value={data.workMode ?? ""}
              onChange={(e) => patch({ workMode: e.target.value || null })}
              placeholder="—"
              options={WORK_MODES.map((item) => ({ value: item, label: WORK_MODE_LABELS[item] }))}
            />
            <Input
              label="Applied"
              type="date"
              value={data.appliedAt ? data.appliedAt.slice(0, 10) : ""}
              onChange={(e) => patch({ appliedAt: e.target.value ? new Date(e.target.value).toISOString() : null })}
            />
            <Input key={`${data.id}-jobUrl`} label="Job URL" defaultValue={data.jobUrl ?? ""} onBlur={(e) => patch({ jobUrl: e.target.value })} />
            <Input key={`${data.id}-location`} label="Location" defaultValue={data.location ?? ""} onBlur={(e) => patch({ location: e.target.value })} />
          </aside>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete application?"
        body="This removes interviews, notes, prep, and offer data for this role."
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => {
          removeApp.mutate(id, {
            onSuccess: () => navigate("/"),
            onError: (err) => toast.push(err instanceof Error ? err.message : "Delete failed", "error"),
          });
        }}
      />
    </div>
  );
}
