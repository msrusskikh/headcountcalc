"use client";

export type EmployeeRow = {
  id: string;
  name: string;
  title?: string | null;
  location?: string | null;
  baseAnnualCost: number;
  remove: boolean;
  removalMonth?: number | null;
  newAnnualCost?: number | null;
};

type Props = {
  rows: EmployeeRow[];
  onChange(rows: EmployeeRow[]): void;
};

export function EmployeeTable({ rows, onChange }: Props) {
  const updateRow = (id: string, patch: Partial<EmployeeRow>) => {
    const next = rows.map((row) =>
      row.id === id ? { ...row, ...patch } : row,
    );
    onChange(next);
  };

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50">
          <tr>
            <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              Employee
            </th>
            <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              Role / Location
            </th>
            <th className="px-4 py-2 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
              Base cost
            </th>
            <th className="px-4 py-2 text-center text-xs font-semibold uppercase tracking-wide text-slate-500">
              Remove
            </th>
            <th className="px-4 py-2 text-center text-xs font-semibold uppercase tracking-wide text-slate-500">
              Month
            </th>
            <th className="px-4 py-2 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
              New annual cost
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {rows.map((row) => (
            <tr key={row.id}>
              <td className="px-4 py-2 text-slate-900">{row.name}</td>
              <td className="px-4 py-2 text-slate-600">
                <div>{row.title}</div>
                <div className="text-xs text-slate-500">
                  {row.location || ""}
                </div>
              </td>
              <td className="px-4 py-2 text-right text-slate-900">
                ${row.baseAnnualCost.toLocaleString()}
              </td>
              <td className="px-4 py-2 text-center">
                <input
                  type="checkbox"
                  checked={row.remove}
                  onChange={(e) =>
                    updateRow(row.id, {
                      remove: e.target.checked,
                      removalMonth: e.target.checked
                        ? row.removalMonth || 1
                        : null,
                    })
                  }
                />
              </td>
              <td className="px-4 py-2 text-center">
                <select
                  value={row.removalMonth ?? ""}
                  onChange={(e) =>
                    updateRow(row.id, {
                      removalMonth: e.target.value
                        ? Number(e.target.value)
                        : null,
                    })
                  }
                  className="rounded-md border border-slate-300 px-2 py-1 text-xs text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                  disabled={!row.remove}
                >
                  <option value="">—</option>
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </td>
              <td className="px-4 py-2 text-right">
                <input
                  type="number"
                  min={0}
                  step={100}
                  value={row.newAnnualCost ?? ""}
                  onChange={(e) =>
                    updateRow(row.id, {
                      newAnnualCost: e.target.value
                        ? Number(e.target.value)
                        : null,
                    })
                  }
                  className="w-28 rounded-md border border-slate-300 px-2 py-1 text-right text-xs text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

