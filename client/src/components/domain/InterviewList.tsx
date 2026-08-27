import { useState } from "react";
import type { Interview, InterviewOutcome, InterviewPhase } from "../../types";
import { INTERVIEW_OUTCOMES, INTERVIEW_PHASES, PHASE_LABELS } from "../../types";
import { Button } from "../ui/Button";
import { Select } from "../ui/Select";
import { DateTimeInput } from "../ui/DateTimeInput";
import { Input } from "../ui/Input";
import { PhaseBadge } from "./PhaseBadge";
import { absoluteTime, fromDateTimeLocal } from "../../lib/dates";
import { IconButton } from "../ui/IconButton";
import { Trash2 } from "lucide-react";

type Props = {
  interviews: Interview[];
  onAdd: (input: { phase: InterviewPhase; scheduledAt: string; durationMinutes?: number; notes?: string }) => Promise<unknown>;
  onUpdate: (id: string, body: Partial<Interview>) => Promise<unknown>;
  onDelete: (id: string) => Promise<unknown>;
};

export function InterviewList({ interviews, onAdd, onUpdate, onDelete }: Props) {
  const [phase, setPhase] = useState<InterviewPhase>("screening");
  const [when, setWhen] = useState("");
  const [duration, setDuration] = useState("60");
  const upcoming = interviews.filter((item) => item.outcome === "scheduled");
  const past = interviews.filter((item) => item.outcome !== "scheduled");

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-[1fr_1fr_88px_auto] items-end gap-2">
        <Select
          label="Phase"
          value={phase}
          onChange={(e) => setPhase(e.target.value as InterviewPhase)}
          options={INTERVIEW_PHASES.map((item) => ({ value: item, label: PHASE_LABELS[item] }))}
        />
        <DateTimeInput label="When" value={when} onChange={(e) => setWhen(e.target.value)} />
        <Input label="Minutes" value={duration} onChange={(e) => setDuration(e.target.value)} />
        <Button
          variant="secondary"
          onClick={() => {
            const scheduledAt = fromDateTimeLocal(when);
            if (!scheduledAt) return;
            void onAdd({
              phase,
              scheduledAt,
              durationMinutes: Number(duration) || undefined,
            }).then(() => setWhen(""));
          }}
        >
          Add
        </Button>
      </div>
      <List
        title="Upcoming"
        items={upcoming}
        onUpdate={onUpdate}
        onDelete={onDelete}
      />
      <List title="Past" items={past} onUpdate={onUpdate} onDelete={onDelete} />
    </div>
  );
}

function List({
  title,
  items,
  onUpdate,
  onDelete,
}: {
  title: string;
  items: Interview[];
  onUpdate: Props["onUpdate"];
  onDelete: Props["onDelete"];
}) {
  if (items.length === 0) {
    return <p className="text-[12px] text-subtle">{title}: none</p>;
  }
  return (
    <div>
      <p className="mb-2 text-[11px] font-medium uppercase tracking-wide text-subtle">{title}</p>
      <ul className="space-y-2">
        {items.map((interview) => (
          <li key={interview.id} className="flex items-start justify-between gap-3 rounded-lg border border-white/[0.06] px-3 py-2">
            <div>
              <PhaseBadge phase={interview.phase} />
              <p className="mt-1 text-[12px] text-muted">{absoluteTime(interview.scheduledAt)}</p>
              {interview.notes ? <p className="mt-1 text-[12px] text-subtle">{interview.notes}</p> : null}
            </div>
            <div className="flex items-center gap-1">
              <Select
                value={interview.outcome}
                onChange={(e) => void onUpdate(interview.id, { outcome: e.target.value as InterviewOutcome })}
                options={INTERVIEW_OUTCOMES.map((item) => ({ value: item, label: item }))}
                className="h-7 w-[120px]"
              />
              <IconButton label="Delete interview" onClick={() => void onDelete(interview.id)}>
                <Trash2 size={13} />
              </IconButton>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
