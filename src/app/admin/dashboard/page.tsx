import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

function getCurrentYear() {
  return new Date().getFullYear();
}

async function saveOrgGoal(formData: FormData) {
  "use server";

  await requireAdmin();

  const year = getCurrentYear();
  const headcountPct = parseFloat(
    (formData.get("targetHeadcountReductionPct") as string) || "0",
  );
  const costPct = parseFloat(
    (formData.get("targetCostReductionPct") as string) || "0",
  );
  const notes = (formData.get("notes") as string) || null;

  await prisma.orgGoal.upsert({
    where: { year },
    create: {
      year,
      targetHeadcountReductionPct: headcountPct,
      targetCostReductionPct: costPct,
      notes,
    },
    update: {
      targetHeadcountReductionPct: headcountPct,
      targetCostReductionPct: costPct,
      notes,
    },
  });

  revalidatePath("/admin/dashboard");
}

export default async function AdminDashboardPage() {
  try {
    await requireAdmin();
  } catch {
    redirect("/login");
  }

  const year = getCurrentYear();

  const [orgGoal, employees, teams, scenariosWithChanges] = await Promise.all([
    prisma.orgGoal.findUnique({
      where: { year },
    }),
    prisma.employee.findMany({
      where: { active: true },
      include: { changeItems: true },
    }),
    prisma.team.findMany({
      include: {
        employees: {
          where: { active: true },
        },
      },
      orderBy: { name: "asc" },
    }),
    prisma.scenario.findMany({
      where: {
        year,
        status: {
          in: ["SUBMITTED", "APPROVED"],
        },
      },
      include: {
        changeItems: {
          include: { employee: true },
        },
      },
    }),
  ]);

  const baselineHeadcount = employees.length;
  const baselineCost = employees.reduce(
    (sum, e) => sum + Number(e.baseAnnualCost),
    0,
  );

  let submittedHeadcountDelta = 0;
  let submittedCostDelta = 0;

  for (const scenario of scenariosWithChanges) {
    for (const change of scenario.changeItems) {
      if (change.action === "REMOVE") {
        submittedHeadcountDelta -= 1;
        const m = change.effectiveMonth;
        const annualCost = Number(change.employee.baseAnnualCost);
        const savings = annualCost * ((13 - m) / 12);
        submittedCostDelta -= savings;
      }
    }
  }

  const targetHeadcount =
    orgGoal && orgGoal.targetHeadcountReductionPct != null
      ? Math.round(
          baselineHeadcount *
            (1 - orgGoal.targetHeadcountReductionPct / 100.0),
        )
      : null;

  const targetCost =
    orgGoal && orgGoal.targetCostReductionPct != null
      ? baselineCost * (1 - orgGoal.targetCostReductionPct / 100.0)
      : null;

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col gap-8 px-6 py-10">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold text-slate-900">
          HR Admin Dashboard
        </h1>
        <p className="text-sm text-slate-600">
          Overview of baseline headcount and cost, reduction targets, and the
          impact of submitted proposals.
        </p>
      </header>

      <section className="grid gap-4 md:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Baseline headcount
          </div>
          <div className="mt-2 text-2xl font-semibold text-slate-900">
            {baselineHeadcount}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Baseline annual cost
          </div>
          <div className="mt-2 text-2xl font-semibold text-slate-900">
            ${baselineCost.toLocaleString()}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Target headcount
          </div>
          <div className="mt-2 text-2xl font-semibold text-slate-900">
            {targetHeadcount ?? "—"}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Target annual cost
          </div>
          <div className="mt-2 text-2xl font-semibold text-slate-900">
            {targetCost != null ? `$${targetCost.toLocaleString()}` : "—"}
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-slate-900">
          Set global reduction targets ({year})
        </h2>
        <form action={saveOrgGoal} className="mt-4 grid gap-4 md:grid-cols-3">
          <div className="space-y-1 text-sm">
            <label className="block text-slate-700">
              Headcount reduction %
            </label>
            <input
              type="number"
              name="targetHeadcountReductionPct"
              min={0}
              max={100}
              step={0.5}
              defaultValue={orgGoal?.targetHeadcountReductionPct ?? ""}
              className="w-full rounded-md border border-slate-300 px-2 py-1 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
            />
          </div>
          <div className="space-y-1 text-sm">
            <label className="block text-slate-700">Cost reduction %</label>
            <input
              type="number"
              name="targetCostReductionPct"
              min={0}
              max={100}
              step={0.5}
              defaultValue={orgGoal?.targetCostReductionPct ?? ""}
              className="w-full rounded-md border border-slate-300 px-2 py-1 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
            />
          </div>
          <div className="space-y-1 text-sm md:col-span-1">
            <label className="block text-slate-700">Notes</label>
            <input
              type="text"
              name="notes"
              defaultValue={orgGoal?.notes ?? ""}
              className="w-full rounded-md border border-slate-300 px-2 py-1 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
            />
          </div>
          <div className="md:col-span-3">
            <button
              type="submit"
              className="inline-flex items-center justify-center rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-slate-800"
            >
              Save targets
            </button>
          </div>
        </form>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Submitted proposals headcount delta
          </div>
          <div className="mt-2 text-2xl font-semibold text-emerald-700">
            {submittedHeadcountDelta}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Submitted proposals cost delta
          </div>
          <div className="mt-2 text-2xl font-semibold text-emerald-700">
            ${submittedCostDelta.toLocaleString(undefined, {
              maximumFractionDigits: 0,
            })}
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-4 py-3">
          <h2 className="text-sm font-semibold text-slate-900">
            Per-team baseline summary
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Team
                </th>
                <th className="px-4 py-2 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Headcount
                </th>
                <th className="px-4 py-2 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Annual cost
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {teams.map((team) => {
                const teamHeadcount = team.employees.length;
                const teamCost = team.employees.reduce(
                  (sum, e) => sum + Number(e.baseAnnualCost),
                  0,
                );
                return (
                  <tr key={team.id}>
                    <td className="px-4 py-2 text-slate-900">{team.name}</td>
                    <td className="px-4 py-2 text-right text-slate-900">
                      {teamHeadcount}
                    </td>
                    <td className="px-4 py-2 text-right text-slate-900">
                      ${teamCost.toLocaleString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

