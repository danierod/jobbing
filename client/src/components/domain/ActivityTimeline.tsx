import type { ActivityEvent, Interview, Note } from "../../types";
import { PHASE_LABELS } from "../../types";
import { Avatar } from "../ui/Avatar";
import { relativeTime } from "../../lib/dates";
import { CalendarClock, MessageSquare, MoveRight, Sparkles } from "lucide-react";

type Item =
  | { kind: "note"; at: string; note: Note }
  | { kind: "event"; at: string; event: ActivityEvent }
  | { kind: "interview"; at: string; interview: Interview };

type Props = {
  notes: Note[];
  events: ActivityEvent[];
  interviews: Interview[];
};

export function ActivityTimeline({ notes, events, interviews }: Props) {
  const items: Item[] = [
    ...notes.map((note) => ({ kind: "note" as const, at: note.createdAt, note })),
    ...events.map((event) => ({ kind: "event" as const, at: event.createdAt, event })),
    ...interviews.map((interview) => ({ kind: "interview" as const, at: interview.createdAt, interview })),
  ].sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime());

  if (items.length === 0) {
    return <p className="text-[13px] text-subtle">No activity yet.</p>;
  }

  return (
    <ol className="relative space-y-4 border-l border-white/[0.08] pl-5">
      {items.map((item) => (
        <li key={`${item.kind}-${item.kind === "note" ? item.note.id : item.kind === "event" ? item.event.id : item.interview.id}`} className="relative">
          <span className="absolute -left-[25px] top-1 flex h-[18px] w-[18px] items-center justify-center rounded-full bg-[#1a1a1d] text-muted">
            {item.kind === "note" ? <MessageSquare size={11} /> : item.kind === "interview" ? <CalendarClock size={11} /> : item.event.type === "status_change" ? <MoveRight size={11} /> : <Sparkles size={11} />}
          </span>
          {item.kind === "note" ? (
            <div className="rounded-lg border border-white/[0.08] bg-[#141416] p-3">
              <div className="mb-1.5 flex items-center gap-2">
                <Avatar name="You" color="#5e6ad2" />
                <span className="text-[12px] font-medium text-ink">You</span>
                <span className="text-[11px] text-subtle">{relativeTime(item.note.createdAt)}</span>
              </div>
              <p className="whitespace-pre-wrap text-[13px] leading-relaxed text-[#d4d4d8]">{item.note.body}</p>
            </div>
          ) : item.kind === "event" ? (
            <p className="text-[12px] text-muted">
              Jobbing {item.event.message}
              <span className="ml-2 text-subtle">{relativeTime(item.event.createdAt)}</span>
            </p>
          ) : (
            <p className="text-[12px] text-muted">
              {item.interview.outcome === "scheduled" ? "scheduled" : item.interview.outcome} {PHASE_LABELS[item.interview.phase]}
              <span className="ml-2 text-subtle">{relativeTime(item.interview.createdAt)}</span>
            </p>
          )}
        </li>
      ))}
    </ol>
  );
}
