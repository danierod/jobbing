import { HttpError } from "../../http/errors";
import type { WorkMode } from "../../domain/enums";
import { extractJobFromHtml, skipGenericJobTitle } from "./html";
import { isLinkedInHost, isLinkedInJobUrl, parseLinkedInJobUrl } from "./linkedin";
import { guessWorkMode, originWebsite, trimToNull } from "./normalize";

export type JobImportSource = "linkedin" | "generic";
export type JobImportConfidence = "high" | "medium" | "low";

export type JobImportResult = {
  source: JobImportSource;
  jobUrl: string;
  roleTitle: string | null;
  companyName: string | null;
  companyWebsite: string | null;
  location: string | null;
  workMode: WorkMode | null;
  description: string | null;
  confidence: JobImportConfidence;
};

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

const USER_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36";
const FETCH_TIMEOUT_MS = 10_000;
const MAX_REDIRECTS = 5;
const MAX_BODY_BYTES = 1_500_000;
const BLOCKED_STATUSES = new Set([401, 403, 407, 429, 999]);

type FetchOutcome = {
  html: string;
  finalUrl: URL;
  status: number;
  blocked: boolean;
};

export class JobImporterService {
  constructor(private readonly fetchFn: FetchLike = (input, init) => fetch(input, init)) {}

  async importFromUrl(rawUrl: unknown): Promise<JobImportResult> {
    const requested = requireHttpUrl(rawUrl);
    const source: JobImportSource = isLinkedInJobUrl(requested) ? "linkedin" : "generic";
    const slug = source === "linkedin" ? parseLinkedInJobUrl(requested.href) : null;

    let outcome: FetchOutcome | null = null;
    let fetchFailed = false;

    try {
      outcome = await this.fetchPage(requested);
    } catch {
      fetchFailed = true;
    }

    const extracted = outcome?.html ? extractJobFromHtml(outcome.html) : extractJobFromHtml("");
    const finalUrl = outcome?.finalUrl ?? requested;
    const blocked = Boolean(outcome?.blocked) || isAuthWallUrl(finalUrl);

    const roleTitle =
      skipGenericJobTitle(trimToNull(extracted.roleTitle)) ?? slug?.roleTitle ?? null;
    const companyName =
      skipLinkedInName(trimToNull(extracted.companyName)) ?? slug?.companyName ?? null;
    const location = trimToNull(extracted.location);
    const description = trimToNull(extracted.description);
    const workMode = extracted.workMode ?? guessWorkMode(location, description);
    const jobUrl = canonicalJobUrl(extracted.canonicalUrl, finalUrl, requested);
    const companyWebsite = pickCompanyWebsite(extracted.companyWebsite, finalUrl, source);

    const result: JobImportResult = {
      source,
      jobUrl,
      roleTitle,
      companyName,
      companyWebsite,
      location,
      workMode,
      description,
      confidence: resolveConfidence({
        source,
        blocked,
        fetchFailed,
        fromJsonLd: extracted.fromJsonLd,
        fromOg: extracted.fromOg,
        usedSlug: Boolean((slug?.roleTitle || slug?.companyName) && (!extracted.roleTitle || !extracted.companyName)),
        roleTitle,
        companyName,
      }),
    };

    if (hasUsefulFields(result)) return result;

    if (fetchFailed) {
      throw new HttpError(502, "Could not fetch that page", { jobUrl });
    }
    throw new HttpError(422, "Couldn't extract job details", { jobUrl });
  }

  private async fetchPage(start: URL): Promise<FetchOutcome> {
    let current = start;
    for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
      const response = await this.fetchFn(current.href, {
        method: "GET",
        redirect: "manual",
        headers: {
          "User-Agent": USER_AGENT,
          Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          "Accept-Language": "en-US,en;q=0.9",
        },
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      });

      if (isRedirect(response.status)) {
        const location = response.headers.get("location");
        if (!location) {
          throw new Error("Redirect without Location");
        }
        current = requireHttpUrl(new URL(location, current).href);
        continue;
      }

      const html = await readLimitedBody(response, MAX_BODY_BYTES);
      const blocked = BLOCKED_STATUSES.has(response.status) || looksLikeChallenge(html, current);
      return { html, finalUrl: current, status: response.status, blocked };
    }
    throw new Error("Too many redirects");
  }
}

export function requireHttpUrl(value: unknown): URL {
  if (typeof value !== "string" || !value.trim()) {
    throw new HttpError(400, "url is required");
  }
  let parsed: URL;
  try {
    parsed = new URL(value.trim());
  } catch {
    throw new HttpError(400, "url is invalid");
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new HttpError(400, "url must be http or https");
  }
  return parsed;
}

function isRedirect(status: number): boolean {
  return status === 301 || status === 302 || status === 303 || status === 307 || status === 308;
}

function isAuthWallUrl(url: URL): boolean {
  const haystack = `${url.hostname}${url.pathname}${url.search}`.toLowerCase();
  return /authwall|checkpoint|challenge|signup/.test(haystack) && isLinkedInHost(url.hostname);
}

function looksLikeChallenge(html: string, url: URL): boolean {
  if (isAuthWallUrl(url)) return true;
  if (!isLinkedInHost(url.hostname)) return false;
  return /name=["']excluded[-_]reason["']|authwall|captcha|security challenge/i.test(html);
}

function hasUsefulFields(result: JobImportResult): boolean {
  return Boolean(result.roleTitle || result.companyName);
}

function skipLinkedInName(name: string | null): string | null {
  if (!name) return null;
  if (/^linkedin$/i.test(name)) return null;
  return name;
}

function canonicalJobUrl(fromHtml: string | null, finalUrl: URL, requested: URL): string {
  if (fromHtml) {
    try {
      const parsed = new URL(fromHtml);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") return parsed.href;
    } catch {
      // ignore invalid canonical
    }
  }
  return (isLinkedInJobUrl(finalUrl) ? finalUrl : requested).href;
}

function pickCompanyWebsite(
  extracted: string | null,
  jobUrl: URL,
  source: JobImportSource,
): string | null {
  if (extracted) {
    try {
      const parsed = new URL(extracted);
      if (!isLinkedInHost(parsed.hostname)) return parsed.origin;
    } catch {
      // ignore
    }
  }
  if (source === "generic" && !isLinkedInHost(jobUrl.hostname)) {
    return originWebsite(jobUrl);
  }
  return null;
}

function resolveConfidence(input: {
  source: JobImportSource;
  blocked: boolean;
  fetchFailed: boolean;
  fromJsonLd: boolean;
  fromOg: boolean;
  usedSlug: boolean;
  roleTitle: string | null;
  companyName: string | null;
}): JobImportConfidence {
  if (input.blocked || input.fetchFailed || (input.source === "linkedin" && input.usedSlug && !input.fromJsonLd)) {
    return "low";
  }
  if (input.fromJsonLd && input.roleTitle && input.companyName) return "high";
  if ((input.fromJsonLd || input.fromOg) && (input.roleTitle || input.companyName)) return "medium";
  return "low";
}

async function readLimitedBody(response: Response, maxBytes: number): Promise<string> {
  if (!response.body) {
    const text = await response.text();
    return text.slice(0, maxBytes);
  }
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let received = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    received += value.byteLength;
    if (received > maxBytes) {
      chunks.push(value.slice(0, Math.max(0, maxBytes - (received - value.byteLength))));
      await reader.cancel();
      break;
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks.map((chunk) => Buffer.from(chunk))).toString("utf8");
}
