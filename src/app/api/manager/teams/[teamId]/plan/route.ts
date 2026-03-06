import { NextResponse } from "next/server";

import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(
  request: Request,
  { params }: { params: { teamId: string } },
) {
  let session;
  try {
    session = await requireRole(["MANAGER", "HR_ADMIN"]);
  } catch {
    return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
  }

  const userId = (session.user as any).id as string;
  const role = (session.user as any).role as string;

  const team = await prisma.team.findUnique({
    where: { id: params.teamId },
    select: { id: true, name: true, manager: { select: { id: true } } },
  });

  if (!team) {
    return NextResponse.json({ error: "Team not found" }, { status: 404 });
  }

  if (role === "MANAGER" && team.manager?.id !== userId) {
    return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
  }

  const body = await request.json();
  const { scenarioId, submit, items } = body as {
    scenarioId?: string;
    submit?: boolean;
    items: {
      employeeId: string;
      remove: boolean;
      removalMonth?: number | null;
      newAnnualCost?: number | null;
    }[];
  };

  if (!items || !Array.isArray(items)) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const year = new Date().getFullYear();

  let scenario =
    scenarioId &&
    (await prisma.scenario.findUnique({
      where: { id: scenarioId },
    }));

  if (!scenario) {
    scenario = await prisma.scenario.create({
      data: {
        name: `${team.name} ${year} plan`,
        type: submit ? "MANAGER_SUBMITTED" : "MANAGER_DRAFT",
        status: submit ? "SUBMITTED" : "DRAFT",
        year,
        ownerUserId: userId,
        teamId: team.id,
      },
    });
  } else {
    scenario = await prisma.scenario.update({
      where: { id: scenario.id },
      data: {
        type: submit ? "MANAGER_SUBMITTED" : "MANAGER_DRAFT",
        status: submit ? "SUBMITTED" : "DRAFT",
      },
    });
  }

  await prisma.changeItem.deleteMany({
    where: { scenarioId: scenario.id },
  });

  const employees = await prisma.employee.findMany({
    where: {
      id: { in: items.map((i) => i.employeeId) },
    },
    select: {
      id: true,
      baseAnnualCost: true,
    },
  });

  const employeeMap = new Map(
    employees.map((e) => [e.id, Number(e.baseAnnualCost)] as const),
  );

  const changeData = [];

  for (const item of items) {
    const baseCost = employeeMap.get(item.employeeId);
    if (!baseCost) continue;

    if (item.remove && item.removalMonth != null) {
      changeData.push({
        scenarioId: scenario.id,
        employeeId: item.employeeId,
        action: "REMOVE",
        effectiveMonth: item.removalMonth,
        newTeamId: null,
        newAnnualCost: null,
        comment: null,
      });
    }

    if (
      item.newAnnualCost != null &&
      Math.round(item.newAnnualCost) !== Math.round(baseCost)
    ) {
      changeData.push({
        scenarioId: scenario.id,
        employeeId: item.employeeId,
        action: "COST_ADJUST",
        effectiveMonth: 1,
        newTeamId: null,
        newAnnualCost: item.newAnnualCost,
        comment: null,
      });
    }
  }

  if (changeData.length > 0) {
    await prisma.changeItem.createMany({
      data: changeData,
    });
  }

  if (submit) {
    await prisma.proposal.upsert({
      where: { scenarioId: scenario.id },
      create: {
        scenarioId: scenario.id,
        submittedByUserId: userId,
      },
      update: {
        submittedByUserId: userId,
        submittedAt: new Date(),
        reviewStatus: "PENDING",
        reviewComment: null,
      },
    });
  }

  return NextResponse.json({ ok: true });
}

