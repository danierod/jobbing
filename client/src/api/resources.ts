import { api } from "./client";
import type {
  Application,
  ApplicationPrep,
  ApplicationStatus,
  Company,
  CreateApplicationInput,
  Interview,
  InterviewPhase,
  JobImportResult,
  Note,
  OfferComparison,
  PrepTemplate,
} from "../types";

export const companiesApi = {
  list: () => api.get<Company[]>("/companies"),
  get: (id: string) => api.get<Company>(`/companies/${id}`),
  create: (body: Partial<Company> & { name: string }) => api.post<Company>("/companies", body),
  update: (id: string, body: Partial<Company>) => api.patch<Company>(`/companies/${id}`, body),
  remove: (id: string) => api.delete(`/companies/${id}`),
};

export const applicationsApi = {
  list: (status?: ApplicationStatus) =>
    api.get<Application[]>(status ? `/applications?status=${status}` : "/applications"),
  get: (id: string) => api.get<Application>(`/applications/${id}`),
  create: (body: CreateApplicationInput) => api.post<Application>("/applications", body),
  update: (id: string, body: Record<string, unknown>) => api.patch<Application>(`/applications/${id}`, body),
  remove: (id: string) => api.delete(`/applications/${id}`),
  move: (id: string, status: ApplicationStatus, sortOrder: number) =>
    api.post<Application>(`/applications/${id}/move`, { status, sortOrder }),
  addInterview: (id: string, body: Partial<Interview>) =>
    api.post<Interview>(`/applications/${id}/interviews`, body),
  addNote: (id: string, body: string) => api.post<Note>(`/applications/${id}/notes`, { body }),
  getPrep: (id: string, phase: InterviewPhase) =>
    api.get<ApplicationPrep>(`/applications/${id}/prep/${phase}`),
  savePrep: (id: string, phase: InterviewPhase, body: string) =>
    api.put<ApplicationPrep>(`/applications/${id}/prep/${phase}`, { body }),
  saveOffer: (id: string, body: Record<string, unknown>) =>
    api.put<OfferComparison>(`/applications/${id}/offer`, body),
};

export const interviewsApi = {
  update: (id: string, body: Partial<Interview>) => api.patch<Interview>(`/interviews/${id}`, body),
  remove: (id: string) => api.delete(`/interviews/${id}`),
};

export const prepApi = {
  listTemplates: () => api.get<PrepTemplate[]>("/prep-templates"),
  createTemplate: (body: Pick<PrepTemplate, "phase" | "title" | "body">) =>
    api.post<PrepTemplate>("/prep-templates", body),
  updateTemplate: (id: string, body: Partial<PrepTemplate>) =>
    api.patch<PrepTemplate>(`/prep-templates/${id}`, body),
  removeTemplate: (id: string) => api.delete(`/prep-templates/${id}`),
};

export const offersApi = {
  list: () => api.get<OfferComparison[]>("/offers"),
  remove: (id: string) => api.delete(`/offers/${id}`),
};

export const jobsApi = {
  importUrl: (url: string) => api.post<JobImportResult>("/jobs/import", { url }),
};
