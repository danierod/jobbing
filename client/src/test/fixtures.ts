import type { Application, OfferComparison } from "../types";

export function makeApplication(overrides: Partial<Application> = {}): Application {
  return {
    id: "app-1",
    companyId: "co-1",
    roleTitle: "Staff Engineer",
    status: "interviewing",
    jobUrl: "https://example.com",
    location: "Berlin",
    workMode: "hybrid",
    appliedAt: "2026-08-01T10:00:00.000Z",
    nextInterviewAt: "2026-09-01T14:00:00.000Z",
    nextInterviewPhase: "system_design",
    description: null,
    sortOrder: 0,
    createdAt: "2026-08-01T10:00:00.000Z",
    updatedAt: "2026-08-01T10:00:00.000Z",
    company: {
      id: "co-1",
      name: "Acme Robotics",
      website: "https://example.com",
      location: "Berlin",
      industry: "Robotics",
      description: null,
      accentColor: "#5e6ad2",
      createdAt: "2026-08-01T10:00:00.000Z",
      updatedAt: "2026-08-01T10:00:00.000Z",
    },
    ...overrides,
  };
}

export function makeOffer(overrides: Partial<OfferComparison> = {}): OfferComparison {
  return {
    id: "off-1",
    applicationId: "app-1",
    companyId: "co-1",
    companyName: "Acme",
    roleTitle: "Staff Engineer",
    status: "offer",
    accentColor: "#5e6ad2",
    baseSalary: 90000,
    currency: "EUR",
    equity: "RSUs",
    bonus: 5000,
    bonusKind: "sign-on",
    level: "L5",
    location: "Berlin",
    workMode: "hybrid",
    pto: "30 days",
    deadline: "2026-09-10T00:00:00.000Z",
    notes: "Solid",
    createdAt: "2026-08-01T10:00:00.000Z",
    updatedAt: "2026-08-01T10:00:00.000Z",
    ...overrides,
  };
}
