import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import type { OfferComparison } from "../../types";
import { formatMoney, toEur } from "../../lib/cn";
import { absoluteDate } from "../../lib/dates";
import { WORK_MODE_LABELS } from "../../types";
import { cn } from "../../lib/cn";

type SortKey = "company" | "baseSalary" | "deadline";

type Props = {
  offers: OfferComparison[];
};

export function OfferCompareTable({ offers }: Props) {
  const [sort, setSort] = useState<SortKey>("deadline");

  const sorted = useMemo(() => {
    const copy = [...offers];
    copy.sort((a, b) => {
      if (sort === "company") return (a.companyName ?? "").localeCompare(b.companyName ?? "");
      if (sort === "baseSalary") return (toEur(b.baseSalary, b.currency) ?? -1) - (toEur(a.baseSalary, a.currency) ?? -1);
      const da = a.deadline ? new Date(a.deadline).getTime() : Number.POSITIVE_INFINITY;
      const db = b.deadline ? new Date(b.deadline).getTime() : Number.POSITIVE_INFINITY;
      return da - db;
    });
    return copy;
  }, [offers, sort]);

  const maxSalary = Math.max(...offers.map((offer) => toEur(offer.baseSalary, offer.currency) ?? -Infinity));
  const maxBonus = Math.max(...offers.map((offer) => toEur(offer.bonus, offer.currency) ?? -Infinity));

  return (
    <div className="overflow-x-auto">
      <div className="mb-3 flex gap-1">
        {([
          ["deadline", "Deadline"],
          ["baseSalary", "Base salary"],
          ["company", "Company"],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setSort(key)}
            className={cn(
              "rounded-full px-2.5 py-1 text-[12px]",
              sort === key ? "bg-white/[0.08] text-ink" : "text-muted hover:text-ink",
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <table className="w-full min-w-[980px] border-collapse text-left text-[13px]">
        <thead>
          <tr className="text-[11px] uppercase tracking-wide text-subtle">
            {[
              "Company / role",
              "Base",
              "Equity",
              "Bonus",
              "Level",
              "Location",
              "PTO",
              "Deadline",
              "Notes",
            ].map((header) => (
              <th key={header} className="border-b border-white/[0.06] px-3 py-2 font-medium">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((offer) => {
            const salaryBest = toEur(offer.baseSalary, offer.currency) === maxSalary && maxSalary > 0;
            const bonusBest = toEur(offer.bonus, offer.currency) === maxBonus && maxBonus > 0;
            return (
              <tr key={offer.id} className="align-top hover:bg-white/[0.02]">
                <td className="border-b border-white/[0.06] px-3 py-3">
                  <Link to={`/applications/${offer.applicationId}`} className="font-medium text-ink hover:underline">
                    {offer.companyName}
                  </Link>
                  <div className="text-[12px] text-muted">{offer.roleTitle}</div>
                </td>
                <td className={cn("border-b border-white/[0.06] px-3 py-3", salaryBest && "text-emerald-300")}>
                  {formatMoney(offer.baseSalary, offer.currency)}
                  {salaryBest ? <div className="text-[10px] uppercase tracking-wide text-emerald-400">Highest</div> : null}
                </td>
                <td className="border-b border-white/[0.06] px-3 py-3 text-muted">{offer.equity || "—"}</td>
                <td className={cn("border-b border-white/[0.06] px-3 py-3", bonusBest && "text-emerald-300")}>
                  {formatMoney(offer.bonus, offer.currency)}
                  {offer.bonusKind ? <div className="text-[11px] text-subtle">{offer.bonusKind}</div> : null}
                </td>
                <td className="border-b border-white/[0.06] px-3 py-3 text-muted">{offer.level || "—"}</td>
                <td className="border-b border-white/[0.06] px-3 py-3 text-muted">
                  {offer.location || "—"}
                  {offer.workMode ? <div className="text-[11px] text-subtle">{WORK_MODE_LABELS[offer.workMode]}</div> : null}
                </td>
                <td className="border-b border-white/[0.06] px-3 py-3 text-muted">{offer.pto || "—"}</td>
                <td className="border-b border-white/[0.06] px-3 py-3 text-muted">{absoluteDate(offer.deadline) ?? "—"}</td>
                <td className="border-b border-white/[0.06] px-3 py-3 text-muted">{offer.notes || "—"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
