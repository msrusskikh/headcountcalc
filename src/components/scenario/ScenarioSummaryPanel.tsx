"use client";

type Props = {
  baselineHeadcount: number;
  baselineCost: number;
  plannedHeadcount: number;
  plannedCost: number;
  targetHeadcount?: number | null;
  targetCost?: number | null;
};

export function ScenarioSummaryPanel({
  baselineHeadcount,
  baselineCost,
  plannedHeadcount,
  plannedCost,
  targetHeadcount,
  targetCost,
}: Props) {
  const headcountDelta = plannedHeadcount - baselineHeadcount;
  const costDelta = plannedCost - baselineCost;

  const headcountToTarget =
    targetHeadcount != null ? plannedHeadcount - targetHeadcount : null;
  const costToTarget =
    targetCost != null ? plannedCost - targetCost : null;

  return (
    <aside className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 text-sm">
      <h2 className="text-sm font-semibold text-slate-900">
        Scenario summary
      </h2>

      <div className="space-y-2">
        <div className="flex justify-between">
          <span className="text-slate-600">Baseline headcount</span>
          <span className="font-medium text-slate-900">
            {baselineHeadcount}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-600">Planned headcount</span>
          <span className="font-medium text-slate-900">
            {plannedHeadcount}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-600">Change</span>
          <span
            className={`font-medium ${
              headcountDelta <= 0 ? "text-emerald-700" : "text-amber-700"
            }`}
          >
            {headcountDelta}
          </span>
        </div>
      </div>

      <div className="border-t border-slate-200 pt-3 space-y-2">
        <div className="flex justify-between">
          <span className="text-slate-600">Baseline annual cost</span>
          <span className="font-medium text-slate-900">
            ${baselineCost.toLocaleString()}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-600">Planned annual cost</span>
          <span className="font-medium text-slate-900">
            ${plannedCost.toLocaleString()}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-600">Change</span>
          <span
            className={`font-medium ${
              costDelta <= 0 ? "text-emerald-700" : "text-amber-700"
            }`}
          >
            ${costDelta.toLocaleString()}
          </span>
        </div>
      </div>

      {targetHeadcount != null || targetCost != null ? (
        <div className="border-t border-slate-200 pt-3 space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Against team goal
          </h3>
          {targetHeadcount != null && (
            <div className="flex justify-between">
              <span className="text-slate-600">Headcount gap</span>
              <span
                className={`font-medium ${
                  (headcountToTarget ?? 0) <= 0
                    ? "text-emerald-700"
                    : "text-amber-700"
                }`}
              >
                {headcountToTarget}
              </span>
            </div>
          )}
          {targetCost != null && (
            <div className="flex justify-between">
              <span className="text-slate-600">Cost gap</span>
              <span
                className={`font-medium ${
                  (costToTarget ?? 0) <= 0
                    ? "text-emerald-700"
                    : "text-amber-700"
                }`}
              >
                ${costToTarget?.toLocaleString()}
              </span>
            </div>
          )}
        </div>
      ) : null}
    </aside>
  );
}

