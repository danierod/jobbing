export type LinkedInSlugFields = {
  roleTitle: string | null;
  companyName: string | null;
  jobId: string | null;
};

const LINKEDIN_HOST = /(^|\.)linkedin\.com$/i;
const LNKD_HOST = /^lnkd\.in$/i;

export function isLinkedInHost(hostname: string): boolean {
  const host = hostname.replace(/\.$/, "").toLowerCase();
  return LINKEDIN_HOST.test(host) || LNKD_HOST.test(host);
}

export function isLinkedInJobUrl(url: URL | string): boolean {
  try {
    const parsed = typeof url === "string" ? new URL(url) : url;
    return isLinkedInHost(parsed.hostname);
  } catch {
    return false;
  }
}

export function parseLinkedInJobUrl(urlString: string): LinkedInSlugFields {
  let url: URL;
  try {
    url = new URL(urlString);
  } catch {
    return { roleTitle: null, companyName: null, jobId: null };
  }

  const fromPath = parseViewSlug(url.pathname);
  const jobId = fromPath.jobId || url.searchParams.get("currentJobId") || url.searchParams.get("jobId");

  return {
    roleTitle: fromPath.roleTitle,
    companyName: fromPath.companyName,
    jobId,
  };
}

function parseViewSlug(pathname: string): LinkedInSlugFields {
  const empty: LinkedInSlugFields = { roleTitle: null, companyName: null, jobId: null };
  const match = pathname.match(/\/jobs\/view\/([^/]+)/i);
  if (!match) return empty;

  let slug = decodeURIComponent(match[1]).trim();
  slug = slug.replace(/\.html?$/i, "");

  if (/^\d+$/.test(slug)) {
    return { roleTitle: null, companyName: null, jobId: slug };
  }

  const idMatch = slug.match(/-(\d+)$/);
  const jobId = idMatch?.[1] ?? null;
  const withoutId = jobId ? slug.slice(0, -jobId.length - 1) : slug;

  const at = withoutId.toLowerCase().lastIndexOf("-at-");
  if (at === -1) {
    return { roleTitle: titleFromSlug(withoutId), companyName: null, jobId };
  }

  return {
    roleTitle: titleFromSlug(withoutId.slice(0, at)),
    companyName: titleFromSlug(withoutId.slice(at + 4)),
    jobId,
  };
}

const SMALL_WORDS = new Set(["and", "or", "of", "the", "for", "to", "in", "at"]);

function titleFromSlug(slug: string): string | null {
  const tokens = slug.split("-").filter(Boolean);
  if (!tokens.length) return null;
  const words = tokens.map((token, index) => {
    const lower = token.toLowerCase();
    if (token.length <= 2) return token.toUpperCase();
    if (index > 0 && SMALL_WORDS.has(lower)) return lower;
    return lower.charAt(0).toUpperCase() + lower.slice(1);
  });
  return words.join(" ");
}
