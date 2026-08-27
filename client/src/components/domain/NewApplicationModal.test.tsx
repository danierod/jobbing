import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { NewApplicationModal } from "./NewApplicationModal";
import { ToastProvider } from "../../hooks/useToast";
import { Toaster } from "../ui/Toaster";
import type { Company } from "../../types";

const acme: Company = {
  id: "co-1",
  name: "Acme Robotics",
  website: "https://acme.test",
  location: "Berlin",
  industry: "Robotics",
  description: null,
  accentColor: "#5e6ad2",
  createdAt: "2026-08-01T10:00:00.000Z",
  updatedAt: "2026-08-01T10:00:00.000Z",
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function renderModal() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <ToastProvider>
        <NewApplicationModal open onClose={() => undefined} />
        <Toaster />
      </ToastProvider>
    </QueryClientProvider>,
  );
}

describe("NewApplicationModal import", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        const method = init?.method ?? "GET";
        if (url.endsWith("/companies") && method === "GET") return json([acme]);
        if (url.endsWith("/jobs/import") && method === "POST") {
          return json({
            source: "linkedin",
            jobUrl: "https://www.linkedin.com/jobs/view/staff-engineer-at-acme-robotics-1",
            roleTitle: "Staff Engineer",
            companyName: "Acme Robotics",
            companyWebsite: null,
            location: "Berlin",
            workMode: "hybrid",
            description: "Build robots.",
            confidence: "low",
          });
        }
        return json({ error: "unhandled" }, 500);
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("shows a Job URL field in the new application form", async () => {
    renderModal();
    expect(await screen.findByLabelText("Job URL")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Paste a LinkedIn or company job link…")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Import" })).toBeInTheDocument();
  });

  it("prefills company and role after a successful import", async () => {
    const user = userEvent.setup();
    renderModal();
    const urlField = await screen.findByLabelText("Job URL");
    await user.type(urlField, "https://www.linkedin.com/jobs/view/staff-engineer-at-acme-robotics-1");
    await user.click(screen.getByRole("button", { name: "Import" }));

    await waitFor(() => {
      expect(screen.getByLabelText("Role")).toHaveValue("Staff Engineer");
    });
    expect(screen.getByLabelText("Company")).toHaveValue("Acme Robotics");
    expect(screen.getByLabelText("Location")).toHaveValue("Berlin");
    expect(screen.getByLabelText("Description")).toHaveValue("Build robots.");
  });
});

describe("NewApplicationModal import failure", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        const method = init?.method ?? "GET";
        if (url.endsWith("/companies") && method === "GET") return json([]);
        if (url.endsWith("/jobs/import") && method === "POST") {
          return json({ error: "Couldn't extract job details", jobUrl: "https://example.test/job" }, 422);
        }
        if (url.endsWith("/applications") && method === "POST") {
          return json({ id: "app-1" }, 201);
        }
        return json({ error: "unhandled" }, 500);
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("keeps the URL and still allows a manual fill after a failed import", async () => {
    const user = userEvent.setup();
    renderModal();
    const urlField = await screen.findByLabelText("Job URL");
    await user.type(urlField, "https://example.test/job");
    await user.click(screen.getByRole("button", { name: "Import" }));

    expect(await screen.findByText("Couldn’t read that page — fill in the details")).toBeInTheDocument();
    expect(urlField).toHaveValue("https://example.test/job");

    await user.type(screen.getByLabelText("Company"), "Globex");
    await user.type(screen.getByLabelText("Role"), "Platform Engineer");
    expect(screen.getByLabelText("Role")).toHaveValue("Platform Engineer");
    expect(screen.getByRole("button", { name: "Create" })).toBeEnabled();
  });
});
