import type { WorkMode } from "../../domain/enums";

const DESCRIPTION_LIMIT = 2000;

const ENTITY_MAP: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  rsquo: "\u2019",
  lsquo: "\u2018",
  rdquo: "\u201D",
  ldquo: "\u201C",
  ndash: "\u2013",
  mdash: "\u2014",
  hellip: "\u2026",
};

export function decodeEntities(value: string): string {
  return value
    .replace(/&([a-z]+);/gi, (match, name: string) => ENTITY_MAP[name.toLowerCase()] ?? match)
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec: string) => fromCodePoint(Number(dec)));
}

function fromCodePoint(code: number): string {
  if (!Number.isFinite(code) || code < 0) return "";
  try {
    return String.fromCodePoint(code);
  } catch {
    return "";
  }
}

export function stripTags(html: string): string {
  const withBreaks = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|h[1-6]|li|tr)>/gi, "\n")
    .replace(/<[^>]+>/g, " ");
  const decoded = decodeEntities(withBreaks);
  return decoded
    .replace(/\u00a0/g, " ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim()
    .slice(0, DESCRIPTION_LIMIT);
}

export function trimToNull(value: string | null | undefined): string | null {
  if (value == null) return null;
  const trimmed = decodeEntities(value).replace(/\s+/g, " ").trim();
  return trimmed || null;
}

export function guessWorkMode(location?: string | null, description?: string | null): WorkMode | null {
  const text = `${location ?? ""} ${description ?? ""}`.toLowerCase();
  if (/\b(fully\s+)?remote\b|\bwork from home\b|\bwfh\b|\btelecommute\b/.test(text)) return "remote";
  if (/\bhybrid\b/.test(text)) return "hybrid";
  if (/\bon[-\s]?site\b|\bin[-\s]?office\b|\bin office\b/.test(text)) return "on_site";
  return null;
}

export function originWebsite(url: URL): string {
  return `${url.protocol}//${url.host}`;
}
