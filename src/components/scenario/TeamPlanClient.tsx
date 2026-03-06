"use client";

import * as React from "react";

import { EmployeeTable, type EmployeeRow } from "@/components/tables/EmployeeTable";
import { ScenarioSummaryPanel } from "@/components/scenario/ScenarioSummaryPanel";

function computePlanned(rows: EmployeeRow[]) {
  let plannedHeadcount = 0;
  let plannedCost = 0;

  for (const row of rows) {
    const removed = row.remove && row.removalMonth != null;
    if (!removed) {
      plannedHeadcount += 1;
      plannedCost += row.newAnnualCost ?? row.baseAnnualCost;
      continue;
    }

    const m = row.removalMonth!;
    plannedCost += ((m - 1) / 12) * (row.newAnnualCost ?? row.baseAnnualCost);
  }

  return { plannedHeadcount, plannedCost };
}

export type TeamPlanClientProps = {
  initialRows: EmployeeRow[];
  apiUrl: string;
  baselineHeadcount: number;
  baselineCost: number;
  targetHeadcount: number | null;
  targetCost: number | null;
  initialPlanned: { plannedHeadcount: number; plannedCost: number };
  scenarioId: string;
};

export function TeamPlanClient({
  initialRows,
  apiUrl,
  baselineHeadcount,
  baselineCost,
  targetHeadcount,
  targetCost,
  initialPlanned,
  scenarioId,
}: TeamPlanClientProps) {
  const [rows, setRows] = React.useState<EmployeeRow[]>(initialRows);
  const [planned, setPlanned] = React.useState(initialPlanned);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [message, setMessage] = React.useState<string | null>(null);

  React.useEffect(() => {
    setPlanned(computePlanned(rows));
  }, [rows]);

  const handleSave = async (submit: boolean) => {
    setSaving(true);
    setError(null);
    setMessage(null);

    try {
      const res = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          scenarioId,
          submit,
          items: rows.map((r) => ({
            employeeId: r.id,
            remove: r.remove,
            removalMonth: r.removalMonth,
            newAnnualCost: r.newAnnualCost,
          })),
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || "Failed to save plan");
      }

      setMessage(submit ? "Proposal submitted to HR." : "Plan saved.");
    } catch (e: any) {
      setError(e.message || "Unexpected error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="space-y-4">
        <EmployeeTable rows={rows} onChange={setRows} />
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => handleSave(false)}
            disabled={saving}
            className="inline-flex items-center justify-center rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {saving ? "Saving..." : "Save draft"}
          </button>
          <button
            type="button"
            onClick={() => handleSave(true)}
            disabled={saving}
            className="inline-flex items-center justify-center rounded-md bg-sky-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {saving ? "Submitting..." : "Submit proposal"}
          </button>
          {message && (
            <span className="text-sm text-emerald-700">{message}</span>
          )}
          {error && <span className="text-sm text-red-600">{error}</span>}
        </div>
      </div>

      <ScenarioSummaryPanel
        baselineHeadcount={baselineHeadcount}
        baselineCost={baselineCost}
        plannedHeadcount={planned.plannedHeadcount}
        plannedCost={planned.plannedCost}
        targetHeadcount={targetHeadcount}
        targetCost={targetCost}
      />
    </>
  );
}

