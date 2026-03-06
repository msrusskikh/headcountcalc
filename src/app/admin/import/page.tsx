import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

async function importEmployees(formData: FormData) {
  "use server";

  await requireAdmin();

  const file = formData.get("file") as File | null;
  if (!file) {
    throw new Error("No file uploaded");
  }

  const text = await file.text();
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length < 2) {
    throw new Error("CSV must have a header and at least one row");
  }

  const header = lines[0].split(",").map((h) => h.trim());

  const nameIdx = header.indexOf("name");
  const titleIdx = header.indexOf("title");
  const teamIdx = header.indexOf("team");
  const locationIdx = header.indexOf("location");
  const employmentTypeIdx = header.indexOf("employmentType");
  const baseAnnualCostIdx = header.indexOf("baseAnnualCost");
  const currencyIdx = header.indexOf("currency");
  const externalEmployeeIdIdx = header.indexOf("externalEmployeeId");

  if (
    nameIdx === -1 ||
    teamIdx === -1 ||
    baseAnnualCostIdx === -1 ||
    currencyIdx === -1
  ) {
    throw new Error(
      "CSV must include at least name, team, baseAnnualCost, currency columns",
    );
  }

  const rows = lines.slice(1).map((line) =>
    line
      .split(",")
      .map((value) => value.trim().replace(/^"|"$/g, "")),
  );

  for (const row of rows) {
    if (!row[nameIdx] || !row[teamIdx]) continue;

    const teamName = row[teamIdx];

    const team = await prisma.team.upsert({
      where: { name: teamName },
      update: {},
      create: { name: teamName },
    });

    const employmentTypeValue =
      employmentTypeIdx !== -1 && row[employmentTypeIdx]
        ? row[employmentTypeIdx]
        : "FULL_TIME";

    const baseAnnualCostRaw =
      baseAnnualCostIdx !== -1 ? row[baseAnnualCostIdx] : "0";

    const baseAnnualCost = Number(baseAnnualCostRaw || "0");

    await prisma.employee.create({
      data: {
        name: row[nameIdx],
        title: titleIdx !== -1 ? row[titleIdx] || null : null,
        teamId: team.id,
        location: locationIdx !== -1 ? row[locationIdx] || null : null,
        employmentType: employmentTypeValue as any,
        baseAnnualCost,
        currency: currencyIdx !== -1 ? row[currencyIdx] || "USD" : "USD",
        externalEmployeeId:
          externalEmployeeIdIdx !== -1
            ? row[externalEmployeeIdIdx] || null
            : null,
      },
    });
  }

  revalidatePath("/admin/dashboard");
  redirect("/admin/dashboard");
}

export default async function ImportPage() {
  try {
    await requireAdmin();
  } catch {
    redirect("/login");
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col gap-8 px-6 py-10">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold text-slate-900">
          Import employees (CSV)
        </h1>
        <p className="text-sm text-slate-600">
          Upload a CSV export from your HR system. Expected columns:{" "}
          <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">
            name, title, team, location, employmentType, baseAnnualCost,
            currency, externalEmployeeId
          </code>
          .
        </p>
      </header>

      <form
        action={importEmployees}
        className="space-y-4 rounded-xl bg-white p-6 shadow-sm"
      >
        <input
          type="file"
          name="file"
          accept=".csv"
          className="block w-full text-sm text-slate-700 file:mr-4 file:rounded-md file:border-0 file:bg-sky-50 file:px-4 file:py-2 file:text-sm file:font-medium file:text-sky-700 hover:file:bg-sky-100"
          required
        />
        <button
          type="submit"
          className="rounded-md bg-sky-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-sky-700"
        >
          Upload and import
        </button>
      </form>
    </div>
  );
}

