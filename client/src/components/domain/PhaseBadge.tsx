import {
  Braces,
  Briefcase,
  CircuitBoard,
  Gem,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Network,
  Users,
} from "lucide-react";
import { PHASE_LABELS, type InterviewPhase } from "../../types";
import { cn } from "../../lib/cn";

const ICONS: Record<InterviewPhase, typeof MessageCircle> = {
  screening: MessageCircle,
  technical_code_challenge: Braces,
  tech_pair_programming: Users,
  system_design: Network,
  behavioral: Heart,
  hiring_manager: Briefcase,
  team_fit: Users,
  offer_discussion: Gem,
  other: MoreHorizontal,
};

export function PhaseIcon({ phase, size = 13 }: { phase: InterviewPhase; size?: number }) {
  const Icon = ICONS[phase] ?? CircuitBoard;
  return <Icon size={size} strokeWidth={1.75} />;
}

export function PhaseBadge({ phase, compact }: { phase: InterviewPhase; compact?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-[11px] text-muted",
        compact ? "" : "rounded-full bg-white/[0.05] px-1.5 py-0.5",
      )}
    >
      <PhaseIcon phase={phase} />
      {PHASE_LABELS[phase]}
    </span>
  );
}
