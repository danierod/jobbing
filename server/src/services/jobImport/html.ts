import type { WorkMode } from "../../domain/enums";
import { decodeEntities, stripTags, trimToNull } from "./normalize";

export type ExtractedJob = {
  roleTitle: string | null;
  companyName: string | null;
  companyWebsite: string | null;
  location: string | null;
  workMode: WorkMode | null;
  description: string | null;
  canonicalUrl: string | null;
  fromJsonLd: boolean;
  fromOg: boolean;
};

export function emptyExtractedJob(): ExtractedJob {
  return {
    roleTitle: null,
    companyName: null,
    companyWebsite: null,
    location: null,
    workMode: null,
    description: null,
    canonicalUrl: null,
    fromJsonLd: false,
    fromOg: false,
  };
}

export function extractJobFromHtml(html: string): ExtractedJob {
  const result = emptyExtractedJob();
  const posting = findJobPosting(html);

  if (posting) {
    result.fromJsonLd = true;
    result.roleTitle = trimToNull(asString(posting.title));
    result.description = trimToNull(stripTags(asString(posting.description) ?? ""));
    const org = organizationFrom(posting);
    result.companyName = org.name;
    result.companyWebsite = org.website;
    result.location = locationFrom(posting);
    result.canonicalUrl = firstHttpUrl(posting.url);
    if (isTelecommute(posting)) result.workMode = "remote";
  }

  const ogTitle = metaContent(html, "og:title") ?? metaContent(html, "twitter:title");
  const ogDescription = metaContent(html, "og:description") ?? metaContent(html, "twitter:description");
  const ogSite = metaContent(html, "og:site_name");
  const ogUrl = metaContent(html, "og:url");

  if (ogTitle || ogDescription || ogSite || ogUrl) result.fromOg = true;

  if (!result.roleTitle && ogTitle) {
    const split = splitJobTitle(ogTitle);
    result.roleTitle = split.roleTitle;
    if (!result.companyName) result.companyName = split.companyName;
  }
  if (!result.companyName && ogSite && !isGenericSiteName(ogSite)) {
    result.companyName = ogSite;
  }
  if (!result.description && ogDescription) {
    result.description = trimToNull(stripTags(ogDescription));
  }
  if (!result.canonicalUrl && ogUrl) result.canonicalUrl = firstHttpUrl(ogUrl);

  const title = pageTitle(html);
  if (!result.roleTitle && title) {
    const split = splitJobTitle(title);
    result.roleTitle = split.roleTitle;
    if (!result.companyName) result.companyName = split.companyName;
  }

  return result;
}

function findJobPosting(html: string): Record<string, unknown> | null {
  const scriptRe = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match: RegExpExecArray | null;
  const postings: Record<string, unknown>[] = [];
  while ((match = scriptRe.exec(html))) {
    const parsed = parseJsonLd(match[1]);
    if (!parsed) continue;
    collectJobPostings(parsed, postings);
  }
  return postings[0] ?? null;
}

function parseJsonLd(raw: string): unknown {
  const cleaned = raw
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/^\s*<!\[CDATA\[/i, "")
    .replace(/\]\]>\s*$/i, "")
    .trim();
  if (!cleaned) return null;
  try {
    return JSON.parse(cleaned);
  } catch {
    try {
      return JSON.parse(cleaned.replace(/[\u0000-\u001F]+/g, " "));
    } catch {
      return null;
    }
  }
}

function collectJobPostings(node: unknown, out: Record<string, unknown>[]): void {
  if (!node) return;
  if (Array.isArray(node)) {
    for (const item of node) collectJobPostings(item, out);
    return;
  }
  if (typeof node !== "object") return;
  const obj = node as Record<string, unknown>;
  if (obj["@graph"]) collectJobPostings(obj["@graph"], out);
  if (isJobPostingType(obj["@type"])) out.push(obj);
}

function isJobPostingType(value: unknown): boolean {
  const types = Array.isArray(value) ? value : value != null ? [value] : [];
  return types.some((item) => String(item).toLowerCase() === "jobposting");
}

function organizationFrom(job: Record<string, unknown>): { name: string | null; website: string | null } {
  const org = job.hiringOrganization;
  if (!org) return { name: null, website: null };
  if (typeof org === "string") return { name: trimToNull(org), website: null };
  if (typeof org !== "object") return { name: null, website: null };
  const record = org as Record<string, unknown>;
  return {
    name: trimToNull(asString(record.name)),
    website: firstHttpUrl(record.sameAs) ?? firstHttpUrl(record.url),
  };
}

function locationFrom(job: Record<string, unknown>): string | null {
  const loc = Array.isArray(job.jobLocation) ? job.jobLocation[0] : job.jobLocation;
  if (typeof loc === "string") return trimToNull(loc);
  if (loc && typeof loc === "object") {
    const place = loc as Record<string, unknown>;
    const named = trimToNull(asString(place.name));
    if (named) return named;
    const address = place.address;
    if (typeof address === "string") return trimToNull(address);
    if (address && typeof address === "object") {
      const addr = address as Record<string, unknown>;
      const parts = [addr.addressLocality, addr.addressRegion, addr.addressCountry]
        .map((part) => (typeof part === "string" ? part.trim() : ""))
        .filter(Boolean);
      if (parts.length) return parts.join(", ");
    }
  }
  if (isTelecommute(job)) return "Remote";
  return null;
}

function isTelecommute(job: Record<string, unknown>): boolean {
  const type = asString(job.jobLocationType);
  return Boolean(type && type.toUpperCase().includes("TELECOMMUTE"));
}

function metaContent(html: string, key: string): string | null {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const patterns = [
    new RegExp(`<meta[^>]+(?:property|name)=["']${escaped}["'][^>]*content=["']([^"']*)["']`, "i"),
    new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name)=["']${escaped}["']`, "i"),
  ];
  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match?.[1]) return trimToNull(decodeEntities(match[1]));
  }
  return null;
}

function pageTitle(html: string): string | null {
  const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return match ? trimToNull(stripTags(match[1])) : null;
}

export function splitJobTitle(title: string): { roleTitle: string | null; companyName: string | null } {
  const cleaned = title.replace(/\s*[|\-–—•]\s*LinkedIn\s*$/i, "").replace(/\s*\|\s*LinkedIn\s*$/i, "").trim();
  const separators = [" | ", " – ", " — ", " - ", " • ", " at ", " @ "];
  for (const sep of separators) {
    const idx = cleaned.toLowerCase().lastIndexOf(sep.toLowerCase());
    if (idx > 0) {
      return {
        roleTitle: skipGenericJobTitle(trimToNull(cleaned.slice(0, idx))),
        companyName: skipGenericSiteName(trimToNull(cleaned.slice(idx + sep.length))),
      };
    }
  }
  return { roleTitle: skipGenericJobTitle(trimToNull(cleaned)), companyName: null };
}

function isGenericSiteName(name: string): boolean {
  return /^(linkedin|indeed|greenhouse|lever|ashby|workday|jobs|careers|home|feed)$/i.test(name.trim());
}

function skipGenericSiteName(name: string | null): string | null {
  if (!name || isGenericSiteName(name)) return null;
  return name;
}

export function skipGenericJobTitle(title: string | null): string | null {
  if (!title || isGenericSiteName(title)) return null;
  return title;
}

function asString(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

function firstHttpUrl(value: unknown): string | null {
  const candidates = Array.isArray(value) ? value : [value];
  for (const candidate of candidates) {
    if (typeof candidate !== "string") continue;
    try {
      const url = new URL(candidate.trim());
      if (url.protocol === "http:" || url.protocol === "https:") return url.href;
    } catch {
      continue;
    }
  }
  return null;
}
