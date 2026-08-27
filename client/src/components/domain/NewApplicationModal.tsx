import { useEffect, useState } from "react";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";
import { Textarea } from "../ui/Textarea";
import { DateTimeInput } from "../ui/DateTimeInput";
import { Spinner } from "../ui/Spinner";
import { CompanyPicker } from "../domain/CompanyPicker";
import { useCompanies, useCreateCompany } from "../../hooks/useCompanies";
import { useCreateApplication } from "../../hooks/useApplications";
import { useToast } from "../../hooks/useToast";
import { jobsApi } from "../../api/resources";
import {
  APPLICATION_STATUSES,
  INTERVIEW_PHASES,
  PHASE_LABELS,
  STATUS_LABELS,
  WORK_MODES,
  WORK_MODE_LABELS,
  type ApplicationStatus,
  type InterviewPhase,
  type JobImportResult,
  type WorkMode,
} from "../../types";
import { fromDateTimeLocal } from "../../lib/dates";

type Props = {
  open: boolean;
  onClose: () => void;
};

function looksLikeHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function NewApplicationModal({ open, onClose }: Props) {
  const { data: companies = [] } = useCompanies();
  const createCompany = useCreateCompany();
  const createApplication = useCreateApplication();
  const toast = useToast();
  const [companyId, setCompanyId] = useState("");
  const [companyDraft, setCompanyDraft] = useState("");
  const [companyWebsite, setCompanyWebsite] = useState("");
  const [roleTitle, setRoleTitle] = useState("");
  const [status, setStatus] = useState<ApplicationStatus>("applied");
  const [jobUrl, setJobUrl] = useState("");
  const [location, setLocation] = useState("");
  const [workMode, setWorkMode] = useState<WorkMode | "">("");
  const [description, setDescription] = useState("");
  const [nextAt, setNextAt] = useState("");
  const [phase, setPhase] = useState<InterviewPhase | "">("");
  const [importing, setImporting] = useState(false);

  useEffect(() => {
    if (!open) {
      setCompanyId("");
      setCompanyDraft("");
      setCompanyWebsite("");
      setRoleTitle("");
      setStatus("applied");
      setJobUrl("");
      setLocation("");
      setWorkMode("");
      setDescription("");
      setNextAt("");
      setPhase("");
      setImporting(false);
    }
  }, [open]);

  useEffect(() => {
    if (companyId || !companyDraft.trim()) return;
    const match = companies.find(
      (company) => company.name.trim().toLowerCase() === companyDraft.trim().toLowerCase(),
    );
    if (match) {
      setCompanyId(match.id);
      setCompanyDraft("");
    }
  }, [companies, companyDraft, companyId]);

  function applyImport(result: JobImportResult) {
    if (result.jobUrl) setJobUrl(result.jobUrl);
    if (result.roleTitle) setRoleTitle(result.roleTitle);
    if (result.location) setLocation(result.location);
    if (result.workMode) setWorkMode(result.workMode);
    if (result.description) setDescription(result.description);
    if (result.companyWebsite) setCompanyWebsite(result.companyWebsite);

    const name = result.companyName?.trim() ?? "";
    if (!name) return;
    const match = companies.find((company) => company.name.trim().toLowerCase() === name.toLowerCase());
    if (match) {
      setCompanyId(match.id);
      setCompanyDraft("");
    } else {
      setCompanyId("");
      setCompanyDraft(name);
    }
  }

  async function importJob(urlOverride?: string) {
    const url = (urlOverride ?? jobUrl).trim();
    if (!looksLikeHttpUrl(url)) {
      toast.push("Paste an http(s) job link first", "error");
      return;
    }
    setJobUrl(url);
    setImporting(true);
    try {
      const result = await jobsApi.importUrl(url);
      applyImport(result);
    } catch {
      toast.push("Couldn’t read that page — fill in the details", "error");
    } finally {
      setImporting(false);
    }
  }

  async function submit() {
    if (!roleTitle.trim()) {
      toast.push("Role is required", "error");
      return;
    }
    try {
      let nextCompanyId = companyId;
      const draftName = companyDraft.trim();
      if (!nextCompanyId && draftName) {
        const existing = companies.find(
          (company) => company.name.trim().toLowerCase() === draftName.toLowerCase(),
        );
        if (existing) {
          nextCompanyId = existing.id;
        }
      }
      if (!nextCompanyId && !draftName) {
        toast.push("Pick or create a company", "error");
        return;
      }
      await createApplication.mutateAsync({
        ...(nextCompanyId
          ? { companyId: nextCompanyId }
          : {
              companyName: draftName,
              companyWebsite: companyWebsite.trim() || undefined,
            }),
        roleTitle: roleTitle.trim(),
        status,
        jobUrl: jobUrl.trim() || undefined,
        location: location.trim() || undefined,
        workMode: workMode || undefined,
        description: description.trim() || undefined,
        nextInterviewAt: fromDateTimeLocal(nextAt),
        nextInterviewPhase: phase || undefined,
      });
      toast.push("Application added", "success");
      onClose();
    } catch (err) {
      toast.push(err instanceof Error ? err.message : "Could not create", "error");
    }
  }

  return (
    <Modal
      open={open}
      title="New application"
      onClose={onClose}
      width="max-w-xl"
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={() => void submit()} disabled={createApplication.isPending}>
            Create
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <div className="flex items-end gap-2">
          <div className="min-w-0 flex-1">
            <Input
              label="Job URL"
              value={jobUrl}
              onChange={(e) => setJobUrl(e.target.value)}
              placeholder="Paste a LinkedIn or company job link…"
              onKeyDown={(event) => {
                if (event.key !== "Enter") return;
                event.preventDefault();
                void importJob();
              }}
              onPaste={(event) => {
                const text = event.clipboardData.getData("text").trim();
                if (!looksLikeHttpUrl(text)) return;
                window.setTimeout(() => void importJob(text), 0);
              }}
            />
          </div>
          <Button onClick={() => void importJob()} disabled={importing || !jobUrl.trim()}>
            {importing ? <Spinner className="h-3.5 w-3.5" /> : null}
            Import
          </Button>
        </div>
        <CompanyPicker
          companies={companies}
          value={companyId}
          draftName={companyDraft}
          onChange={setCompanyId}
          onDraftNameChange={setCompanyDraft}
          onCreate={async (name) => {
            const created = await createCompany.mutateAsync({
              name,
              website: companyWebsite.trim() || undefined,
              location: location.trim() || undefined,
            });
            setCompanyId(created.id);
            setCompanyDraft("");
          }}
        />
        <Input label="Role" value={roleTitle} onChange={(e) => setRoleTitle(e.target.value)} placeholder="Staff Engineer" />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Location" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Berlin" />
          <Select
            label="Work mode"
            value={workMode}
            onChange={(e) => setWorkMode(e.target.value as WorkMode | "")}
            placeholder="Optional"
            options={WORK_MODES.map((item) => ({ value: item, label: WORK_MODE_LABELS[item] }))}
          />
        </div>
        <Textarea
          label="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Optional notes from the posting"
        />
        <Select
          label="Status"
          value={status}
          onChange={(e) => setStatus(e.target.value as ApplicationStatus)}
          options={APPLICATION_STATUSES.map((item) => ({ value: item, label: STATUS_LABELS[item] }))}
        />
        <div className="grid grid-cols-2 gap-3">
          <DateTimeInput label="Next interview" value={nextAt} onChange={(e) => setNextAt(e.target.value)} />
          <Select
            label="Phase"
            value={phase}
            onChange={(e) => setPhase(e.target.value as InterviewPhase | "")}
            placeholder="Optional"
            options={INTERVIEW_PHASES.map((item) => ({ value: item, label: PHASE_LABELS[item] }))}
          />
        </div>
      </div>
    </Modal>
  );
}
