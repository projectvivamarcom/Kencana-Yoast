import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { buildLeadScopeWhere, canAccessDashboard } from "@/lib/rbac";
import { getNumericSetting, getSettingsMap } from "@/lib/settings";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!canAccessDashboard(user.role, "telemarketing")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
  const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

  const scopeWhere = buildLeadScopeWhere(user);

  // Leads without PIC or without phone or Invalid or Finished do NOT enter queue
  const queueLeads = await prisma.lead.findMany({
    where: {
      AND: [
        scopeWhere,
        { picId: { not: null } },
        { needsCompletion: false },
        { isFinished: false },
        { isInvalid: false },
      ],
    },
    include: {
      source: { select: { id: true, name: true } },
      prospectType: { select: { id: true, name: true } },
      event: { select: { id: true, name: true } },
      pic: { select: { id: true, name: true } },
    },
    orderBy: { nextFollowUpAt: "asc" },
  });

  const terlambat = queueLeads.filter(
    (l) => l.nextFollowUpAt && l.nextFollowUpAt < startOfToday
  );
  const hariIni = queueLeads.filter(
    (l) =>
      !l.nextFollowUpAt ||
      (l.nextFollowUpAt >= startOfToday && l.nextFollowUpAt <= endOfToday)
  );
  const terjadwal = queueLeads.filter(
    (l) => l.nextFollowUpAt && l.nextFollowUpAt > endOfToday
  );

  // Daily summary
  const settings = await getSettingsMap();
  const dailyCallTarget = await getNumericSetting("daily_call_target", settings);

  const dailyActivity = await prisma.dailyCallActivity.findUnique({
    where: {
      picId_date: {
        picId: user.id,
        date: startOfToday,
      },
    },
  });

  const ordersToday = await prisma.order.count({
    where: {
      ...(user.role === "TELEMARKETING" ? { picId: user.id } : {}),
      orderDate: { gte: startOfToday, lte: endOfToday },
    },
  });

  return NextResponse.json({
    terlambat,
    hariIni,
    terjadwal,
    summary: {
      callsToday: dailyActivity?.callCount ?? 0,
      dailyCallTarget,
      ordersToday,
    },
  });
}
