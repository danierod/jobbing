import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { applicationsApi, prepApi } from "../api/resources";
import type { InterviewPhase, PrepTemplate } from "../types";
import { applicationKeys } from "./useApplications";

export function usePrepTemplates() {
  return useQuery({
    queryKey: ["prep-templates"],
    queryFn: () => prepApi.listTemplates(),
  });
}

export function useSavePrepTemplate() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { id?: string; body: Pick<PrepTemplate, "phase" | "title" | "body"> | Partial<PrepTemplate> }) =>
      input.id ? prepApi.updateTemplate(input.id, input.body) : prepApi.createTemplate(input.body as Pick<PrepTemplate, "phase" | "title" | "body">),
    onSuccess: () => client.invalidateQueries({ queryKey: ["prep-templates"] }),
  });
}

export function useDeletePrepTemplate() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => prepApi.removeTemplate(id),
    onSuccess: () => client.invalidateQueries({ queryKey: ["prep-templates"] }),
  });
}

export function useApplicationPrep(applicationId: string | undefined, phase: InterviewPhase) {
  return useQuery({
    queryKey: ["prep", applicationId, phase],
    queryFn: () => applicationsApi.getPrep(applicationId!, phase),
    enabled: Boolean(applicationId),
  });
}

export function useSaveApplicationPrep(applicationId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { phase: InterviewPhase; body: string }) =>
      applicationsApi.savePrep(applicationId, input.phase, input.body),
    onSuccess: (_data, vars) => {
      client.invalidateQueries({ queryKey: ["prep", applicationId, vars.phase] });
      client.invalidateQueries({ queryKey: applicationKeys.detail(applicationId) });
    },
  });
}
