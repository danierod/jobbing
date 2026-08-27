import { useEffect, useState } from "react";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";
import { DateTimeInput } from "../ui/DateTimeInput";
import { CompanyPicker } from "../domain/CompanyPicker";
import { useCompanies, useCreateCompany } from "../../hooks/useCompanies";
import { useCreateApplication } from "../../hooks/useApplications";
import { useToast } from "../../hooks/useToast";
import {
  APPLICATION_STATUSES,
  INTERVIEW_PHASES,
  PHASE_LABELS,
  STATUS_LABELS,
  type ApplicationStatus,
  type InterviewPhase,
} from "../../types";
import { fromDateTimeLocal } from "../../lib/dates";

type Props = {
  open: boolean;
  onClose: () => void;
};

export function NewApplicationModal({ open, onClose }: Props) {
  const { data: companies = [] } = useCompanies();
  const createCompany = useCreateCompany();
  const createApplication = useCreateApplication();
  const toast = useToast();
  const [companyId, setCompanyId] = useState("");
  const [roleTitle, setRoleTitle] = useState("");
  const [status, setStatus] = useState<ApplicationStatus>("applied");
  const [jobUrl, setJobUrl] = useState("");
  const [nextAt, setNextAt] = useState("");
  const [phase, setPhase] = useState<InterviewPhase | "">("");

  useEffect(() => {
    if (!open) {
      setCompanyId("");
      setRoleTitle("");
      setStatus("applied");
      setJobUrl("");
      setNextAt("");
      setPhase("");
    }
  }, [open]);

  async function submit() {
    if (!roleTitle.trim()) {
      toast.push("Role is required", "error");
      return;
    }
    try {
      let nextCompanyId = companyId;
      if (!nextCompanyId) {
        toast.push("Pick or create a company", "error");
        return;
      }
      await createApplication.mutateAsync({
        companyId: nextCompanyId,
        roleTitle: roleTitle.trim(),
        status,
        jobUrl: jobUrl.trim() || undefined,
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
        <CompanyPicker
          companies={companies}
          value={companyId}
          onChange={setCompanyId}
          onCreate={async (name) => {
            const created = await createCompany.mutateAsync({ name });
            setCompanyId(created.id);
          }}
        />
        <Input label="Role" value={roleTitle} onChange={(e) => setRoleTitle(e.target.value)} placeholder="Staff Engineer" />
        <Select
          label="Status"
          value={status}
          onChange={(e) => setStatus(e.target.value as ApplicationStatus)}
          options={APPLICATION_STATUSES.map((item) => ({ value: item, label: STATUS_LABELS[item] }))}
        />
        <Input label="Job URL" value={jobUrl} onChange={(e) => setJobUrl(e.target.value)} placeholder="https://" />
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
