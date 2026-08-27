import { describe, expect, it, vi } from "vitest";
import { HttpError } from "../../http/errors";
import { parseLinkedInJobUrl } from "./linkedin";
import { JobImporterService, type FetchLike } from "./JobImporterService";

const JSON_LD_HTML = `<!doctype html>
<html>
  <head>
    <title>Staff Engineer - Acme Robotics</title>
    <meta property="og:title" content="Staff Engineer at Acme Robotics" />
    <script type="application/ld+json">
      {
        "@context": "https://schema.org/",
        "@type": "JobPosting",
        "title": "Staff Engineer",
        "description": "<p>Build robots in a <b>hybrid</b> team.</p>",
        "url": "https://jobs.acme.test/staff-engineer",
        "hiringOrganization": {
          "@type": "Organization",
          "name": "Acme Robotics",
          "sameAs": "https://www.acme.test",
          "url": "https://www.acme.test/about"
        },
        "jobLocation": {
          "@type": "Place",
          "address": {
            "@type": "PostalAddress",
            "addressLocality": "Berlin",
            "addressCountry": "DE"
          }
        }
      }
    </script>
  </head>
  <body></body>
</html>`;

function htmlResponse(body: string, status = 200, headers: Record<string, string> = {}) {
  return new Response(body, {
    status,
    headers: { "content-type": "text/html; charset=utf-8", ...headers },
  });
}

function importerWith(fetchFn: FetchLike) {
  return new JobImporterService(fetchFn);
}

describe("parseLinkedInJobUrl", () => {
  it("reads role, company, and id from a public jobs/view slug", () => {
    expect(
      parseLinkedInJobUrl("https://www.linkedin.com/jobs/view/staff-engineer-at-acme-robotics-4290123456"),
    ).toEqual({
      roleTitle: "Staff Engineer",
      companyName: "Acme Robotics",
      jobId: "4290123456",
    });
  });

  it("handles trailing slash, query params, and roman-numeral tokens", () => {
    expect(
      parseLinkedInJobUrl(
        "https://www.linkedin.com/jobs/view/senior-software-engineer-i-at-spotify-1234567890/?trk=public_jobs",
      ),
    ).toEqual({
      roleTitle: "Senior Software Engineer I",
      companyName: "Spotify",
      jobId: "1234567890",
    });
  });

  it("parses a numeric-only view URL", () => {
    expect(parseLinkedInJobUrl("https://linkedin.com/jobs/view/4123456789")).toEqual({
      roleTitle: null,
      companyName: null,
      jobId: "4123456789",
    });
  });

  it("reads currentJobId from collections URLs", () => {
    expect(
      parseLinkedInJobUrl("https://www.linkedin.com/jobs/collections/recommended/?currentJobId=4290123456"),
    ).toEqual({
      roleTitle: null,
      companyName: null,
      jobId: "4290123456",
    });
  });
});

describe("JobImporterService", () => {
  it("extracts a JSON-LD JobPosting from company career HTML", async () => {
    const fetchFn = vi.fn(async () => htmlResponse(JSON_LD_HTML)) as FetchLike;
    const result = await importerWith(fetchFn).importFromUrl("https://jobs.acme.test/staff-engineer");

    expect(result).toMatchObject({
      source: "generic",
      roleTitle: "Staff Engineer",
      companyName: "Acme Robotics",
      companyWebsite: "https://www.acme.test",
      location: "Berlin, DE",
      workMode: "hybrid",
      confidence: "high",
    });
    expect(result.description).toContain("Build robots");
    expect(result.jobUrl).toBe("https://jobs.acme.test/staff-engineer");
  });

  it("rejects non-http URLs", async () => {
    const fetchFn = vi.fn() as FetchLike;
    const service = importerWith(fetchFn);

    await expect(service.importFromUrl("javascript:alert(1)")).rejects.toMatchObject({
      status: 400,
    });
    await expect(service.importFromUrl("ftp://jobs.example/role")).rejects.toMatchObject({
      status: 400,
    });
    await expect(service.importFromUrl("not a url")).rejects.toMatchObject({ status: 400 });
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it("falls back to the LinkedIn slug when the page is blocked", async () => {
    const fetchFn = vi.fn(async () => htmlResponse("authwall", 403)) as FetchLike;
    const result = await importerWith(fetchFn).importFromUrl(
      "https://www.linkedin.com/jobs/view/staff-engineer-at-acme-robotics-4290123456",
    );

    expect(result).toMatchObject({
      source: "linkedin",
      roleTitle: "Staff Engineer",
      companyName: "Acme Robotics",
      confidence: "low",
      companyWebsite: null,
    });
    expect(result.jobUrl).toContain("linkedin.com/jobs/view/staff-engineer-at-acme-robotics-4290123456");
  });

  it("ignores a generic LinkedIn homepage title and uses the slug", async () => {
    const fetchFn = vi.fn(async () =>
      htmlResponse("<html><head><title>LinkedIn</title><meta property=\"og:site_name\" content=\"LinkedIn\" /></head><body></body></html>"),
    ) as FetchLike;
    const result = await importerWith(fetchFn).importFromUrl(
      "https://www.linkedin.com/jobs/view/staff-engineer-at-acme-robotics-4290123456",
    );
    expect(result).toMatchObject({
      source: "linkedin",
      roleTitle: "Staff Engineer",
      companyName: "Acme Robotics",
      confidence: "low",
    });
  });

  it("returns 422 for a successful fetch with nothing useful", async () => {
    const fetchFn = vi.fn(async () => htmlResponse("<html><body>Hello</body></html>")) as FetchLike;
    try {
      await importerWith(fetchFn).importFromUrl("https://example.test/no-job");
      throw new Error("expected failure");
    } catch (err) {
      expect(err).toBeInstanceOf(HttpError);
      expect(err).toMatchObject({
        status: 422,
        extras: { jobUrl: "https://example.test/no-job" },
      });
    }
  });

  it("returns 502 when the upstream fetch fails", async () => {
    const fetchFn = vi.fn(async () => {
      throw new Error("network down");
    }) as FetchLike;
    await expect(importerWith(fetchFn).importFromUrl("https://jobs.example.test/role")).rejects.toMatchObject({
      status: 502,
    });
  });
});
