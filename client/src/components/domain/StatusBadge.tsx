import { Badge } from "../ui/Badge";
import { STATUS_LABELS, type ApplicationStatus } from "../../types";

const TONE: Record<ApplicationStatus, "neutral" | "blue" | "yellow" | "green" | "red" | "cyan" | "purple"> = {
  wishlist: "neutral",
  applied: "blue",
  screening: "cyan",
  interviewing: "yellow",
  offer: "green",
  accepted: "green",
  rejected: "red",
  withdrawn: "neutral",
};

const DOT: Record<ApplicationStatus, string> = {
  wishlist: "bg-zinc-400",
  applied: "bg-blue-400",
  screening: "bg-cyan-400",
  interviewing: "bg-amber-400",
  offer: "bg-emerald-400",
  accepted: "bg-emerald-500",
  rejected: "bg-red-400",
  withdrawn: "bg-zinc-500",
};

export function StatusBadge({ status }: { status: ApplicationStatus }) {
  return (
    <Badge tone={TONE[status]}>
      <span className={`h-1.5 w-1.5 rounded-full ${DOT[status]}`} />
      {STATUS_LABELS[status]}
    </Badge>
  );
}
