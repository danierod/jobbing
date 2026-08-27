import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { companiesApi } from "../api/resources";
import { applicationKeys } from "./useApplications";
import type { Company } from "../types";

export const companyKeys = {
  all: ["companies"] as const,
};

export function useCompanies() {
  return useQuery({
    queryKey: companyKeys.all,
    queryFn: () => companiesApi.list(),
  });
}

export function useCreateCompany() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: Partial<Company> & { name: string }) => companiesApi.create(body),
    onSuccess: () => client.invalidateQueries({ queryKey: companyKeys.all }),
  });
}

export function useUpdateCompany() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string; body: Partial<Company> }) => companiesApi.update(input.id, input.body),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: companyKeys.all });
      client.invalidateQueries({ queryKey: applicationKeys.all });
    },
  });
}

export function useDeleteCompany() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => companiesApi.remove(id),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: companyKeys.all });
      client.invalidateQueries({ queryKey: applicationKeys.all });
    },
  });
}
