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

export type Company = {
  id: string;
  name: string;
  website: string | null;
  location: string | null;
  industry: string | null;
  description: string | null;
  accentColor: string | null;
  createdAt: string;
  updatedAt: string;
  applicationCount?: number;
};

export type Interview = {
  id: string;
  applicationId: string;
  phase: InterviewPhase;
  scheduledAt: string;
  durationMinutes: number | null;
  outcome: InterviewOutcome;
  notes: string | null;
  createdAt: string;
};

export type Note = {
  id: string;
  applicationId: string;
  body: string;
  createdAt: string;
};

export type ApplicationPrep = {
  id: string | null;
  applicationId: string;
  phase: InterviewPhase;
  body: string;
  updatedAt: string | null;
};

export type PrepTemplate = {
  id: string;
  phase: InterviewPhase;
  title: string;
  body: string;
  createdAt: string;
  updatedAt: string;
};

export type Offer = {
  id: string;
  applicationId: string;
  baseSalary: number | null;
  currency: Currency;
  equity: string | null;
  bonus: number | null;
  bonusKind: string | null;
  level: string | null;
  location: string | null;
  workMode: WorkMode | null;
  pto: string | null;
  deadline: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};

export type OfferComparison = Offer & {
  companyId: string | null;
  companyName: string | null;
  roleTitle: string | null;
  status: ApplicationStatus | null;
  accentColor: string | null;
};

export type ActivityEvent = {
  id: string;
  applicationId: string;
  type: ActivityType;
  message: string;
  metadata: string | null;
  createdAt: string;
};

export type Application = {
  id: string;
  companyId: string;
  roleTitle: string;
  status: ApplicationStatus;
  jobUrl: string | null;
  location: string | null;
  workMode: WorkMode | null;
  appliedAt: string | null;
  nextInterviewAt: string | null;
  nextInterviewPhase: InterviewPhase | null;
  description: string | null;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  company: Company;
  interviews?: Interview[];
  notes?: Note[];
  prep?: ApplicationPrep[];
  offer?: Offer | null;
  activity?: ActivityEvent[];
};

export type CreateApplicationInput = {
  companyId?: string;
  company?: Partial<Pick<Company, "name" | "website" | "location" | "industry" | "description" | "accentColor">>;
  companyName?: string;
  companyWebsite?: string;
  roleTitle: string;
  status: ApplicationStatus;
  jobUrl?: string;
  location?: string;
  workMode?: WorkMode | null;
  nextInterviewAt?: string | null;
  nextInterviewPhase?: InterviewPhase | null;
  description?: string;
};

export type JobImportResult = {
  source: "linkedin" | "generic";
  jobUrl: string;
  roleTitle: string | null;
  companyName: string | null;
  companyWebsite: string | null;
  location: string | null;
  workMode: WorkMode | null;
  description: string | null;
  confidence: "high" | "medium" | "low";
};
