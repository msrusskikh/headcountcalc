import { NextResponse } from "next/server";

import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
  }

  const teams = await prisma.team.findMany({
    include: {
      employees: {
        where: { active: true },
      },
    },
    orderBy: { name: "asc" },
  });

  let csv = "Team,Headcount,AnnualCost\n";

  for (const team of teams) {
    const headcount = team.employees.length;
    const cost = team.employees.reduce(
      (sum, e) => sum + Number(e.baseAnnualCost),
      0,
    );
    csv += `"${team.name.replace(/"/g, '""')}",${headcount},${cost}\n`;
  }

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="team-summary.csv"',
    },
  });
}

