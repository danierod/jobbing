import { HttpError } from "../http/errors";
import {
  APPLICATION_STATUSES,
  CURRENCIES,
  INTERVIEW_OUTCOMES,
  INTERVIEW_PHASES,
  WORK_MODES,
  type ApplicationStatus,
  type Currency,
  type InterviewOutcome,
  type InterviewPhase,
  type WorkMode,
} from "../domain/enums";

export function optionalString(value: unknown): string | undefined {
  if (value === undefined) return undefined;
  if (value === null) return "";
  if (typeof value !== "string") throw new HttpError(400, "Expected a string");
  return value.trim();
}

export function requireString(value: unknown, field: string): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new HttpError(400, `${field} is required`);
  }
  return value.trim();
}

export function optionalNumber(value: unknown, field: string): number | null | undefined {
  if (value === undefined) return undefined;
  if (value === null || value === "") return null;
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) throw new HttpError(400, `${field} must be a number`);
  return n;
}

export function requireNumber(value: unknown, field: string): number {
  const n = optionalNumber(value, field);
  if (n === undefined || n === null) throw new HttpError(400, `${field} is required`);
  return n;
}

export function optionalDate(value: unknown, field: string): Date | null | undefined {
  if (value === undefined) return undefined;
  if (value === null || value === "") return null;
  if (typeof value !== "string" && !(value instanceof Date)) {
    throw new HttpError(400, `${field} must be a date`);
  }
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) throw new HttpError(400, `${field} is not a valid date`);
  return d;
}

export function optionalEnum<T extends string>(
  value: unknown,
  allowed: readonly T[],
  field: string,
): T | null | undefined {
  if (value === undefined) return undefined;
  if (value === null || value === "") return null;
  if (typeof value !== "string" || !(allowed as readonly string[]).includes(value)) {
    throw new HttpError(400, `${field} is invalid`);
  }
  return value as T;
}

export function requireEnum<T extends string>(value: unknown, allowed: readonly T[], field: string): T {
  const v = optionalEnum(value, allowed, field);
  if (v === undefined || v === null) throw new HttpError(400, `${field} is required`);
  return v;
}

export function asStatus(value: unknown, required = false): ApplicationStatus | undefined {
  return required
    ? requireEnum(value, APPLICATION_STATUSES, "status")
    : (optionalEnum(value, APPLICATION_STATUSES, "status") ?? undefined);
}

export function asPhase(value: unknown, required = false): InterviewPhase | null | undefined {
  return required
    ? requireEnum(value, INTERVIEW_PHASES, "phase")
    : optionalEnum(value, INTERVIEW_PHASES, "phase");
}

export function asWorkMode(value: unknown): WorkMode | null | undefined {
  return optionalEnum(value, WORK_MODES, "workMode");
}

export function asOutcome(value: unknown): InterviewOutcome | undefined {
  return optionalEnum(value, INTERVIEW_OUTCOMES, "outcome") ?? undefined;
}

export function asCurrency(value: unknown): Currency | undefined {
  return optionalEnum(value, CURRENCIES, "currency") ?? undefined;
}
