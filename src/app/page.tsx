export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-4xl rounded-2xl bg-white p-10 shadow-sm">
        <h1 className="text-3xl font-semibold text-slate-900">
          Headcount & Cost Planner
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-slate-600">
          An internal tool for HR and people managers to plan headcount
          reductions and yearly employee costs while tracking progress against
          company targets.
        </p>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="space-y-3 rounded-xl border border-slate-200 p-5">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              HR Admins
            </h2>
            <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
              <li>Set global headcount and cost reduction targets.</li>
              <li>View per-team impact and proposal pipeline.</li>
              <li>Review and approve or adjust team proposals.</li>
            </ul>
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 p-5">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              People Managers
            </h2>
            <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
              <li>See team targets for headcount and cost.</li>
              <li>Plan removals by month and adjust yearly costs.</li>
              <li>Submit proposals to HR and iterate together.</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <a
            href="/login"
            className="inline-flex items-center justify-center rounded-md bg-sky-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-sky-700"
          >
            Sign in to continue
          </a>
          <p className="text-xs text-slate-500">
            Access is restricted to HR and people managers.
          </p>
        </div>
      </div>
    </div>
  );
}
