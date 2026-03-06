import { notFound, redirect } from "next/navigation";

import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

type Props = {
  params: { id: string };
};

export default async function ProposalDetailPage({ params }: Props) {
  try {
    await requireAdmin();
  } catch {
    redirect("/login");
  }

  const proposal = await prisma.proposal.findUnique({
    where: { id: params.id },
    include: {
      submittedBy: true,
      reviewedBy: true,
      scenario: {
        include: {
          team: true,
          owner: true,
          changeItems: {
            include: { employee: true },
          },
        },
      },
    },
  });

  if (!proposal) {
    notFound();
  }

  const changeItems = proposal.scenario.changeItems;

  const removals = changeItems.filter((c) => c.action === "REMOVE");

  return (
    <div className="mx-auto flex min-h-screen max-w-5xl flex-col gap-8 px-6 py-10">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold text-slate-900">
          Proposal – {proposal.scenario.team?.name ?? "Unassigned team"}
        </h1>
        <p className="text-sm text-slate-600">
          Submitted by {proposal.submittedBy.name ?? proposal.submittedBy.email}{" "}
          on {proposal.submittedAt.toLocaleString()}.
        </p>
      </header>

      <section className="grid gap-4 md:grid-cols-[minmax(0,2fr)_minmax(260px,1fr)]">
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4">
          <h2 className="text-sm font-semibold text-slate-900">
            Removals and adjustments
          </h2>
          {removals.length === 0 ? (
            <p className="text-sm text-slate-600">
              No removals are proposed in this scenario.
            </p>
          ) : (
            <table className="mt-2 min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Employee
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Role
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Month
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {removals.map((c) => (
                  <tr key={c.id}>
                    <td className="px-3 py-2 text-slate-900">
                      {c.employee.name}
                    </td>
                    <td className="px-3 py-2 text-slate-700">
                      {c.employee.title}
                    </td>
                    <td className="px-3 py-2 text-slate-700">
                      {c.effectiveMonth}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <ReviewPanel proposalId={proposal.id} currentStatus={proposal.reviewStatus} />
      </section>
    </div>
  );
}

type ReviewPanelProps = {
  proposalId: string;
  currentStatus: string;
};

async function reviewAction(formData: FormData) {
  "use server";

  const proposalId = formData.get("proposalId") as string;
  const action = formData.get("action") as string;
  const comment = (formData.get("comment") as string) || null;

  await requireAdmin();

  const status =
    action === "approve"
      ? "APPROVED"
      : action === "reject"
      ? "REJECTED"
      : "NEEDS_CHANGES";

  await prisma.proposal.update({
    where: { id: proposalId },
    data: {
      reviewStatus: status as any,
      reviewComment: comment,
      reviewedAt: new Date(),
    },
  });
}

function ReviewPanel({ proposalId, currentStatus }: ReviewPanelProps) {
  return (
    <aside className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 text-sm">
      <h2 className="text-sm font-semibold text-slate-900">
        Review proposal
      </h2>
      <p className="text-xs text-slate-600">
        Current status: <span className="font-medium">{currentStatus}</span>
      </p>
      <form action={reviewAction} className="space-y-3">
        <input type="hidden" name="proposalId" value={proposalId} />
        <div className="space-y-1">
          <label className="block text-slate-700 text-xs">Comment</label>
          <textarea
            name="comment"
            rows={3}
            className="w-full rounded-md border border-slate-300 px-2 py-1 text-xs text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            name="action"
            value="approve"
            className="inline-flex items-center justify-center rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-emerald-700"
          >
            Approve
          </button>
          <button
            type="submit"
            name="action"
            value="needs_changes"
            className="inline-flex items-center justify-center rounded-md bg-amber-500 px-3 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-amber-600"
          >
            Request changes
          </button>
          <button
            type="submit"
            name="action"
            value="reject"
            className="inline-flex items-center justify-center rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-red-700"
          >
            Reject
          </button>
        </div>
      </form>
    </aside>
  );
}

