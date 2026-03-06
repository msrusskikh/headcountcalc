import { notFound, redirect } from "next/navigation";

import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { type EmployeeRow } from "@/components/tables/EmployeeTable";
import {
  TeamPlanClient,
  type TeamPlanClientProps,
} from "@/components/scenario/TeamPlanClient";

function getCurrentYear() {
  return new Date().getFullYear();
}

type Props = {
  params: { teamId: string };
};

export default async function TeamPlanPage({ params }: Props) {
  const session = await (async () => {
    try {
      return await requireRole(["MANAGER", "HR_ADMIN"]);
    } catch {
      redirect("/login");
    }
  })();

  const year = getCurrentYear();
  const userId = (session!.user as any).id as string;
  const role = (session!.user as any).role as string;

  const team = await prisma.team.findUnique({
    where: { id: params.teamId },
    include: {
      employees: {
        where: { active: true },
        orderBy: { name: "asc" },
      },
      teamGoals: {
        where: { year },
      },
    },
  });

  if (!team) {
    notFound();
  }

  if (role === "MANAGER") {
    const manager = await prisma.user.findUnique({
      where: { id: userId },
      select: { managerTeamId: true },
    });
    if (!manager || manager.managerTeamId !== team.id) {
      redirect("/manager/dashboard");
    }
  }

  let scenario = await prisma.scenario.findFirst({
    where: {
      year,
      teamId: team.id,
      ownerUserId: userId,
      type: {
        in: ["MANAGER_DRAFT", "MANAGER_SUBMITTED"],
      },
    },
    include: {
      changeItems: true,
    },
  });

  if (!scenario) {
    scenario = await prisma.scenario.create({
      data: {
        name: `${team.name} ${year} plan`,
        type: "MANAGER_DRAFT",
        status: "DRAFT",
        year,
        ownerUserId: userId,
        teamId: team.id,
      },
      include: {
        changeItems: true,
      },
    });
  }

  const rows: EmployeeRow[] = team.employees.map((e) => {
    const removalChange = scenario!.changeItems.find(
      (c) => c.employeeId === e.id && c.action === "REMOVE",
    );
    const costChange = scenario!.changeItems.find(
      (c) => c.employeeId === e.id && c.action === "COST_ADJUST",
    );
    return {
      id: e.id,
      name: e.name,
      title: e.title,
      location: e.location,
      baseAnnualCost: Number(e.baseAnnualCost),
      remove: Boolean(removalChange),
      removalMonth: removalChange?.effectiveMonth ?? null,
      newAnnualCost: costChange ? Number(costChange.newAnnualCost) : null,
    };
  });

  const baselineHeadcount = rows.length;
  const baselineCost = rows.reduce(
    (sum, r) => sum + r.baseAnnualCost,
    0,
  );

  const initialPlanned = computePlanned(rows);

  const teamGoal = team.teamGoals[0];
  const targetHeadcount = teamGoal?.targetHeadcount ?? null;
  const targetCost =
    teamGoal?.targetAnnualCost != null
      ? Number(teamGoal.targetAnnualCost)
      : null;

  const apiUrl = `/api/manager/teams/${team.id}/plan`;

  const clientProps: TeamPlanClientProps = {
    initialRows: rows,
    apiUrl,
    baselineHeadcount,
    baselineCost,
    targetHeadcount,
    targetCost,
    initialPlanned,
    scenarioId: scenario.id,
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col gap-8 px-6 py-10">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold text-slate-900">
          {team.name} – team planner
        </h1>
        <p className="text-sm text-slate-600">
          Mark removals by month and adjust annual costs to see the impact on
          headcount and budget, then save or submit a proposal to HR.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(260px,1fr)]">
        <TeamPlanClient {...clientProps} />
      </div>
    </div>
  );
}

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

