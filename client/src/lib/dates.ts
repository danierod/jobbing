import { format, formatDistanceToNow, isValid, parseISO } from "date-fns";

export function asDate(value: string | Date | null | undefined) {
  if (!value) return null;
  const date = value instanceof Date ? value : parseISO(value);
  return isValid(date) ? date : null;
}

export function relativeTime(value: string | Date | null | undefined) {
  const date = asDate(value);
  if (!date) return null;
  return formatDistanceToNow(date, { addSuffix: true });
}

export function absoluteTime(value: string | Date | null | undefined) {
  const date = asDate(value);
  if (!date) return null;
  return format(date, "MMM d, yyyy · HH:mm");
}

export function absoluteDate(value: string | Date | null | undefined) {
  const date = asDate(value);
  if (!date) return null;
  return format(date, "MMM d, yyyy");
}

export function toDateTimeLocal(value: string | Date | null | undefined) {
  const date = asDate(value);
  if (!date) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function fromDateTimeLocal(value: string) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}
