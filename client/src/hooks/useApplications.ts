import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { applicationsApi, interviewsApi } from "../api/resources";
import type { Application, ApplicationStatus, CreateApplicationInput, Interview } from "../types";

export const applicationKeys = {
  all: ["applications"] as const,
  list: () => ["applications", "list"] as const,
  detail: (id: string) => ["applications", "detail", id] as const,
};

export function useApplications() {
  return useQuery({
    queryKey: applicationKeys.list(),
    queryFn: () => applicationsApi.list(),
  });
}

export function useApplication(id: string | undefined) {
  return useQuery({
    queryKey: applicationKeys.detail(id ?? ""),
    queryFn: () => applicationsApi.get(id!),
    enabled: Boolean(id),
  });
}

export function useCreateApplication() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateApplicationInput) => applicationsApi.create(input),
    onSuccess: () => client.invalidateQueries({ queryKey: applicationKeys.all }),
  });
}

export function useUpdateApplication(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: Record<string, unknown>) => applicationsApi.update(id, body),
    onSuccess: (data) => {
      client.setQueryData(applicationKeys.detail(id), data);
      client.invalidateQueries({ queryKey: applicationKeys.list() });
    },
  });
}

export function useDeleteApplication() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => applicationsApi.remove(id),
    onSuccess: () => client.invalidateQueries({ queryKey: applicationKeys.all }),
  });
}

export function useMoveApplication() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string; status: ApplicationStatus; sortOrder: number }) =>
      applicationsApi.move(input.id, input.status, input.sortOrder),
    onMutate: async (input) => {
      await client.cancelQueries({ queryKey: applicationKeys.list() });
      const previous = client.getQueryData<Application[]>(applicationKeys.list());
      if (previous) {
        const next = applyOptimisticMove(previous, input.id, input.status, input.sortOrder);
        client.setQueryData(applicationKeys.list(), next);
      }
      return { previous };
    },
    onError: (_err, _input, ctx) => {
      if (ctx?.previous) client.setQueryData(applicationKeys.list(), ctx.previous);
    },
    onSettled: (data) => {
      client.invalidateQueries({ queryKey: applicationKeys.list() });
      if (data) client.invalidateQueries({ queryKey: applicationKeys.detail(data.id) });
    },
  });
}

export function applyOptimisticMove(
  items: Application[],
  id: string,
  status: ApplicationStatus,
  sortOrder: number,
) {
  const moving = items.find((item) => item.id === id);
  if (!moving) return items;
  const rest = items.filter((item) => item.id !== id);
  const target = rest
    .filter((item) => item.status === status)
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const others = rest.filter((item) => item.status !== status);
  const clamped = Math.max(0, Math.min(sortOrder, target.length));
  const moved = { ...moving, status, sortOrder: clamped };
  target.splice(clamped, 0, moved);
  const reindexed = target.map((item, index) => ({ ...item, sortOrder: index }));
  return [...others, ...reindexed];
}

export function useAddNote(applicationId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: string) => applicationsApi.addNote(applicationId, body),
    onSuccess: () => client.invalidateQueries({ queryKey: applicationKeys.detail(applicationId) }),
  });
}

export function useAddInterview(applicationId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: Partial<Interview>) => applicationsApi.addInterview(applicationId, body),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: applicationKeys.detail(applicationId) });
      client.invalidateQueries({ queryKey: applicationKeys.list() });
    },
  });
}

export function useUpdateInterview(applicationId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string; body: Partial<Interview> }) => interviewsApi.update(input.id, input.body),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: applicationKeys.detail(applicationId) });
      client.invalidateQueries({ queryKey: applicationKeys.list() });
    },
  });
}
