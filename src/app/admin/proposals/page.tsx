import { redirect } from "next/navigation";

import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

export default async function ProposalsListPage() {
  try {
    await requireAdmin();
  } catch {
    redirect("/login");
  }

  const proposals = await prisma.proposal.findMany({
    orderBy: { submittedAt: "desc" },
    include: {
      scenario: {
        include: {
          team: true,
          owner: true,
        },
      },
      submittedBy: true,
    },
  });

  return (
    <div className="mx-auto flex min-h-screen max-w-5xl flex-col gap-8 px-6 py-10">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold text-slate-900">
          Team proposals
        </h1>
        <p className="text-sm text-slate-600">
          Review submitted team plans and track their status.
        </p>
      </header>

      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-4 py-3">
          <h2 className="text-sm font-semibold text-slate-900">
            Proposals ({proposals.length})
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Team
                </th>
                <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Manager
                </th>
                <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Status
                </th>
                <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Submitted at
                </th>
                <th className="px-4 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {proposals.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-2 text-slate-900">
                    {p.scenario.team?.name ?? "—"}
                  </td>
                  <td className="px-4 py-2 text-slate-700">
                    {p.submittedBy.name ?? p.submittedBy.email}
                  </td>
                  <td className="px-4 py-2 text-slate-700">
                    {p.reviewStatus}
                  </td>
                  <td className="px-4 py-2 text-slate-700">
                    {p.submittedAt.toLocaleString()}
                  </td>
                  <td className="px-4 py-2 text-right">
                    <a
                      href={`/admin/proposals/${p.id}`}
                      className="text-sm font-medium text-sky-700 hover:underline"
                    >
                      View
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

