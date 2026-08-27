export const APPLICATION_STATUSES = [
  "wishlist",
  "applied",
  "screening",
  "interviewing",
  "offer",
  "accepted",
  "rejected",
  "withdrawn",
] as const;

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  wishlist: "Wishlist",
  applied: "Applied",
  screening: "Screening",
  interviewing: "Interviewing",
  offer: "Offer",
  accepted: "Accepted",
  rejected: "Rejected",
  withdrawn: "Withdrawn",
};

export const INTERVIEW_PHASES = [
  "screening",
  "technical_code_challenge",
  "tech_pair_programming",
  "system_design",
  "behavioral",
  "hiring_manager",
  "team_fit",
  "offer_discussion",
  "other",
] as const;

export type InterviewPhase = (typeof INTERVIEW_PHASES)[number];

export const PHASE_LABELS: Record<InterviewPhase, string> = {
  screening: "Screening",
  technical_code_challenge: "Technical code challenge",
  tech_pair_programming: "Tech pair programming",
  system_design: "System design",
  behavioral: "Behavioral",
  hiring_manager: "Hiring manager",
  team_fit: "Team fit",
  offer_discussion: "Offer discussion",
  other: "Other",
};

export const WORK_MODES = ["on_site", "hybrid", "remote"] as const;
export type WorkMode = (typeof WORK_MODES)[number];

export const WORK_MODE_LABELS: Record<WorkMode, string> = {
  on_site: "On-site",
  hybrid: "Hybrid",
  remote: "Remote",
};

export const INTERVIEW_OUTCOMES = ["scheduled", "completed", "cancelled"] as const;
export type InterviewOutcome = (typeof INTERVIEW_OUTCOMES)[number];

export const CURRENCIES = ["EUR", "USD", "GBP", "SEK"] as const;
export type Currency = (typeof CURRENCIES)[number];

export const ACTIVITY_TYPES = [
  "created",
  "status_change",
  "interview_scheduled",
  "interview_updated",
  "offer_updated",
] as const;
export type ActivityType = (typeof ACTIVITY_TYPES)[number];

export function isApplicationStatus(value: unknown): value is ApplicationStatus {
  return typeof value === "string" && (APPLICATION_STATUSES as readonly string[]).includes(value);
}

export function isInterviewPhase(value: unknown): value is InterviewPhase {
  return typeof value === "string" && (INTERVIEW_PHASES as readonly string[]).includes(value);
}

export function isWorkMode(value: unknown): value is WorkMode {
  return typeof value === "string" && (WORK_MODES as readonly string[]).includes(value);
}

export function isInterviewOutcome(value: unknown): value is InterviewOutcome {
  return typeof value === "string" && (INTERVIEW_OUTCOMES as readonly string[]).includes(value);
}

export function isCurrency(value: unknown): value is Currency {
  return typeof value === "string" && (CURRENCIES as readonly string[]).includes(value);
}
