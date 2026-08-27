import { useMemo } from "react";
import type { Company } from "../../types";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";

type Props = {
  companies: Company[];
  value: string;
  onChange: (companyId: string) => void;
  onCreate: (name: string) => void;
  draftName: string;
  onDraftNameChange: (name: string) => void;
};

export function CompanyPicker({
  companies,
  value,
  onChange,
  onCreate,
  draftName,
  onDraftNameChange,
}: Props) {
  const query = draftName;
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return companies.slice(0, 8);
    return companies.filter((company) => company.name.toLowerCase().includes(q)).slice(0, 8);
  }, [companies, query]);

  const exact = companies.some((company) => company.name.toLowerCase() === query.trim().toLowerCase());

  return (
    <div className="space-y-2">
      <Input
        label="Company"
        placeholder="Search or create…"
        value={query || companies.find((c) => c.id === value)?.name || ""}
        onChange={(event) => {
          onDraftNameChange(event.target.value);
          onChange("");
        }}
      />
      <div className="max-h-40 overflow-y-auto rounded-lg border border-white/[0.06]">
        {matches.map((company) => (
          <button
            key={company.id}
            type="button"
            onClick={() => {
              onChange(company.id);
              onDraftNameChange("");
            }}
            className={`flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-[13px] hover:bg-white/[0.04] ${value === company.id ? "bg-white/[0.06] text-ink" : "text-muted"}`}
          >
            <span className="h-2 w-2 rounded-full" style={{ background: company.accentColor || "#52525b" }} />
            {company.name}
          </button>
        ))}
        {query.trim() && !exact ? (
          <div className="border-t border-white/[0.06] p-2">
            <Button size="sm" variant="primary" onClick={() => onCreate(query.trim())}>
              Create “{query.trim()}”
            </Button>
          </div>
        ) : null}
        {companies.length === 0 && !query.trim() ? (
          <p className="px-2.5 py-2 text-[12px] text-subtle">No companies yet — type a name to create one.</p>
        ) : null}
      </div>
    </div>
  );
}
