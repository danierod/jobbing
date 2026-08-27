import { useMemo, useState } from "react";
import { PageHeader } from "../components/ui/PageHeader";
import { Input } from "../components/ui/Input";
import { Textarea } from "../components/ui/Textarea";
import { Button } from "../components/ui/Button";
import { Modal } from "../components/ui/Modal";
import { ConfirmDialog } from "../components/ui/ConfirmDialog";
import { Spinner } from "../components/ui/Spinner";
import { EmptyState } from "../components/ui/EmptyState";
import { useCompanies, useCreateCompany, useDeleteCompany, useUpdateCompany } from "../hooks/useCompanies";
import type { Company } from "../types";
import { useToast } from "../hooks/useToast";
import { IconButton } from "../components/ui/IconButton";
import { Pencil, Plus, Trash2 } from "lucide-react";

export function CompaniesPage() {
  const { data, isLoading, isError, refetch } = useCompanies();
  const create = useCreateCompany();
  const update = useUpdateCompany();
  const remove = useDeleteCompany();
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Partial<Company> | null>(null);
  const [deleting, setDeleting] = useState<Company | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data ?? []).filter((company) =>
      [company.name, company.location, company.industry].filter(Boolean).join(" ").toLowerCase().includes(q),
    );
  }, [data, query]);

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title="Companies"
        description="Names, sites, and notes you reuse across applications."
        actions={
          <Button variant="primary" onClick={() => setEditing({ name: "", accentColor: "#5e6ad2" })}>
            <Plus size={14} />
            New company
          </Button>
        }
      />
      <div className="min-h-0 flex-1 overflow-auto px-6 py-5">
        <div className="mb-4 max-w-sm">
          <Input placeholder="Search companies…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        {isLoading ? (
          <div className="flex justify-center py-16">
            <Spinner className="h-6 w-6" />
          </div>
        ) : isError ? (
          <EmptyState title="Couldn’t load companies" actionLabel="Retry" onAction={() => void refetch()} />
        ) : filtered.length === 0 ? (
          <EmptyState title="No companies" body="Add a company when you create an application, or create one here." />
        ) : (
          <ul className="divide-y divide-white/[0.06] rounded-xl border border-white/[0.08]">
            {filtered.map((company) => (
              <li key={company.id} className="flex items-start justify-between gap-4 px-4 py-3">
                <div className="flex gap-3">
                  <span className="mt-1 h-2.5 w-2.5 rounded-full" style={{ background: company.accentColor || "#52525b" }} />
                  <div>
                    <p className="text-sm font-medium text-ink">{company.name}</p>
                    <p className="text-[12px] text-muted">
                      {[company.industry, company.location].filter(Boolean).join(" · ") || "No details"}
                      {` · ${company.applicationCount ?? 0} application${(company.applicationCount ?? 0) === 1 ? "" : "s"}`}
                    </p>
                    {company.website ? (
                      <a href={company.website} className="text-[12px] text-accent hover:underline" target="_blank" rel="noreferrer">
                        {company.website}
                      </a>
                    ) : null}
                  </div>
                </div>
                <div className="flex">
                  <IconButton label="Edit company" onClick={() => setEditing(company)}>
                    <Pencil size={13} />
                  </IconButton>
                  <IconButton label="Delete company" onClick={() => setDeleting(company)}>
                    <Trash2 size={13} />
                  </IconButton>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      <Modal
        open={Boolean(editing)}
        title={editing?.id ? "Edit company" : "New company"}
        onClose={() => setEditing(null)}
        footer={
          <>
            <Button onClick={() => setEditing(null)}>Cancel</Button>
            <Button
              variant="primary"
              onClick={() => {
                if (!editing?.name?.trim()) {
                  toast.push("Name is required", "error");
                  return;
                }
                const body = {
                  name: editing.name,
                  website: editing.website ?? "",
                  location: editing.location ?? "",
                  industry: editing.industry ?? "",
                  description: editing.description ?? "",
                  accentColor: editing.accentColor ?? "",
                };
                const req = editing.id
                  ? update.mutateAsync({ id: editing.id, body })
                  : create.mutateAsync({ ...body, name: editing.name });
                req
                  .then(() => {
                    setEditing(null);
                    toast.push("Company saved", "success");
                  })
                  .catch((err) => toast.push(err instanceof Error ? err.message : "Save failed", "error"));
              }}
            >
              Save
            </Button>
          </>
        }
      >
        {editing ? (
          <div className="space-y-3">
            <Input label="Name" value={editing.name ?? ""} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            <Input label="Website" value={editing.website ?? ""} onChange={(e) => setEditing({ ...editing, website: e.target.value })} />
            <div className="grid grid-cols-2 gap-3">
              <Input label="Location" value={editing.location ?? ""} onChange={(e) => setEditing({ ...editing, location: e.target.value })} />
              <Input label="Industry" value={editing.industry ?? ""} onChange={(e) => setEditing({ ...editing, industry: e.target.value })} />
            </div>
            <Input label="Accent color" value={editing.accentColor ?? ""} onChange={(e) => setEditing({ ...editing, accentColor: e.target.value })} placeholder="#5e6ad2" />
            <Textarea label="About" value={editing.description ?? ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
          </div>
        ) : null}
      </Modal>
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete company?"
        body="Applications at this company will be deleted too."
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (!deleting) return;
          remove.mutate(deleting.id, {
            onSuccess: () => {
              setDeleting(null);
              toast.push("Company deleted", "success");
            },
            onError: (err) => toast.push(err instanceof Error ? err.message : "Delete failed", "error"),
          });
        }}
      />
    </div>
  );
}
