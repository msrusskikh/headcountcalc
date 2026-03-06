import { redirect } from "next/navigation";

import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/db";

function getCurrentYear() {
  return new Date().getFullYear();
}

export default async function ManagerDashboardPage() {
  const session = await (async () => {
    try {
      return await requireRole(["MANAGER", "HR_ADMIN"]);
    } catch {
      redirect("/login");
    }
  })();

  const year = getCurrentYear();
  const userId = (session!.user as any).id as string;

  const [user, proposals] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      include: {
        managerTeam: {
          include: {
            employees: {
              where: { active: true },
            },
            teamGoals: {
              where: { year },
            },
          },
        },
      },
    }),
    prisma.proposal.findMany({
      where: {
        submittedByUserId: userId,
      },
      orderBy: { submittedAt: "desc" },
      take: 10,
    }),
  ]);

  if (!user?.managerTeam) {
    return (
      <div className="mx-auto flex min-h-screen max-w-3xl items-center justify-center px-6">
        <p className="text-sm text-slate-600">
          Your account is not yet linked to a managed team. Please ask HR to
          assign you as a manager for a team.
        </p>
      </div>
    );
  }

  const team = user.managerTeam;
  const headcount = team.employees.length;
  const cost = team.employees.reduce(
    (sum, e) => sum + Number(e.baseAnnualCost),
    0,
  );

  const teamGoal = team.teamGoals[0];

  return (
    <div className="mx-auto flex min-h-screen max-w-4xl flex-col gap-8 px-6 py-10">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold text-slate-900">
          Manager dashboard
        </h1>
        <p className="text-sm text-slate-600">
          Current snapshot of your primary team and its goals.
        </p>
      </header>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Team
          </div>
          <div className="mt-2 text-lg font-semibold text-slate-900">
            {team.name}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Headcount
          </div>
          <div className="mt-2 text-2xl font-semibold text-slate-900">
            {headcount}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Annual cost
          </div>
          <div className="mt-2 text-2xl font-semibold text-slate-900">
            ${cost.toLocaleString()}
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <h2 className="text-sm font-semibold text-slate-900">
            Team goal ({year})
          </h2>
          {teamGoal ? (
            <dl className="mt-3 space-y-1 text-sm text-slate-700">
              <div className="flex justify-between">
                <dt>Target headcount</dt>
                <dd className="font-medium">
                  {teamGoal.targetHeadcount ?? "Not set"}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt>Target annual cost</dt>
                <dd className="font-medium">
                  {teamGoal.targetAnnualCost != null
                    ? `$${Number(teamGoal.targetAnnualCost).toLocaleString()}`
                    : "Not set"}
                </dd>
              </div>
            </dl>
          ) : (
            <p className="mt-3 text-sm text-slate-600">
              HR has not yet set a goal for this team.
            </p>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <h2 className="text-sm font-semibold text-slate-900">
            Plan your team
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Adjust your team composition, mark removals by month, and submit a
            proposal to HR.
          </p>
          <a
            href={`/manager/teams/${team.id}/plan`}
            className="mt-4 inline-flex items-center justify-center rounded-md bg-sky-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-sky-700"
          >
            Open team planner
          </a>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-slate-900">
          Recent proposals
        </h2>
        {proposals.length === 0 ? (
          <p className="mt-2 text-sm text-slate-600">
            You have not submitted any proposals yet.
          </p>
        ) : (
          <ul className="mt-2 space-y-1 text-sm text-slate-700">
            {proposals.map((p) => (
              <li key={p.id} className="flex items-center justify-between">
                <span>
                  {p.submittedAt.toLocaleDateString()} – {p.reviewStatus}
                </span>
                {p.reviewComment && (
                  <span className="text-xs text-slate-500">
                    {p.reviewComment}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

