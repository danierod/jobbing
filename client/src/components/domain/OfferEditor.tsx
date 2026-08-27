import { useEffect, useState } from "react";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";
import { DateInput } from "../ui/DateTimeInput";
import { Textarea } from "../ui/Textarea";
import { CURRENCIES, WORK_MODES, WORK_MODE_LABELS, type Currency, type Offer, type WorkMode } from "../../types";
import { applicationsApi } from "../../api/resources";
import { useQueryClient } from "@tanstack/react-query";
import { applicationKeys } from "../../hooks/useApplications";
import { useToast } from "../../hooks/useToast";
import { toDateTimeLocal } from "../../lib/dates";

type Props = {
  applicationId: string;
  offer: Offer | null | undefined;
};

export function OfferEditor({ applicationId, offer }: Props) {
  const toast = useToast();
  const client = useQueryClient();
  const [form, setForm] = useState(emptyForm(offer));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(emptyForm(offer));
  }, [offer]);

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function save() {
    setSaving(true);
    try {
      await applicationsApi.saveOffer(applicationId, {
        baseSalary: form.baseSalary === "" ? null : Number(form.baseSalary),
        currency: form.currency,
        equity: form.equity,
        bonus: form.bonus === "" ? null : Number(form.bonus),
        bonusKind: form.bonusKind,
        level: form.level,
        location: form.location,
        workMode: form.workMode || null,
        pto: form.pto,
        deadline: form.deadline ? new Date(form.deadline).toISOString() : null,
        notes: form.notes,
      });
      await client.invalidateQueries({ queryKey: applicationKeys.detail(applicationId) });
      await client.invalidateQueries({ queryKey: ["offers"] });
      toast.push("Offer saved", "success");
    } catch (err) {
      toast.push(err instanceof Error ? err.message : "Could not save offer", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <Input label="Base salary" type="number" value={form.baseSalary} onChange={(e) => set("baseSalary", e.target.value)} />
        <Select
          label="Currency"
          value={form.currency}
          onChange={(e) => set("currency", e.target.value as Currency)}
          options={CURRENCIES.map((item) => ({ value: item, label: item }))}
        />
        <Input label="Equity / RSUs / options" value={form.equity} onChange={(e) => set("equity", e.target.value)} />
        <Input label="Sign-on / annual bonus" type="number" value={form.bonus} onChange={(e) => set("bonus", e.target.value)} />
        <Input label="Bonus kind" value={form.bonusKind} onChange={(e) => set("bonusKind", e.target.value)} placeholder="sign-on / annual / both" />
        <Input label="Level / title" value={form.level} onChange={(e) => set("level", e.target.value)} />
        <Input label="Location / remote policy" value={form.location} onChange={(e) => set("location", e.target.value)} />
        <Select
          label="Work mode"
          value={form.workMode}
          onChange={(e) => set("workMode", e.target.value as WorkMode | "")}
          placeholder="—"
          options={WORK_MODES.map((item) => ({ value: item, label: WORK_MODE_LABELS[item] }))}
        />
        <Input label="PTO / holidays" value={form.pto} onChange={(e) => set("pto", e.target.value)} />
        <DateInput label="Offer deadline" value={form.deadline} onChange={(e) => set("deadline", e.target.value)} />
      </div>
      <Textarea label="Notes" value={form.notes} onChange={(e) => set("notes", e.target.value)} />
      <div className="flex justify-end">
        <Button variant="primary" onClick={() => void save()} disabled={saving}>
          Save offer
        </Button>
      </div>
    </div>
  );
}

function emptyForm(offer: Offer | null | undefined) {
  return {
    baseSalary: offer?.baseSalary?.toString() ?? "",
    currency: (offer?.currency ?? "EUR") as Currency,
    equity: offer?.equity ?? "",
    bonus: offer?.bonus?.toString() ?? "",
    bonusKind: offer?.bonusKind ?? "",
    level: offer?.level ?? "",
    location: offer?.location ?? "",
    workMode: (offer?.workMode ?? "") as WorkMode | "",
    pto: offer?.pto ?? "",
    deadline: offer?.deadline ? toDateTimeLocal(offer.deadline).slice(0, 10) : "",
    notes: offer?.notes ?? "",
  };
}
