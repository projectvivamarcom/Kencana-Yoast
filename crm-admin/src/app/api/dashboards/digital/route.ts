import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { canAccessDashboard, DIGITAL_SOURCE_NAMES } from "@/lib/rbac";

export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!canAccessDashboard(user.role, "digital")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const startDate = searchParams.get("startDate");
  const endDate = searchParams.get("endDate");

  const dateFilter =
    startDate || endDate
      ? {
          entryDate: {
            ...(startDate ? { gte: new Date(startDate) } : {}),
            ...(endDate ? { lte: new Date(endDate + "T23:59:59") } : {}),
          },
        }
      : {};

  const digitalSources = await prisma.source.findMany({
    where: { name: { in: DIGITAL_SOURCE_NAMES } },
    orderBy: { id: "asc" },
  });
  const digitalSourceIds = digitalSources.map((s) => s.id);

  // IMPORTANT: Never include contactLogs / internal tele notes for DM dashboard
  const leads = await prisma.lead.findMany({
    where: {
      sourceId: { in: digitalSourceIds },
      ...dateFilter,
    },
    select: {
      id: true,
      leadCode: true,
      name: true,
      phoneNormalized: true,
      location: true,
      entryDate: true,
      sourceId: true,
      source: { select: { id: true, name: true } },
      prospectTypeId: true,
      prospectType: { select: { id: true, name: true } },
      orderCount: true,
      orders: {
        select: { id: true, amount: true, orderDate: true },
      },
    },
    orderBy: { entryDate: "desc" },
  });

  const bySource = digitalSources.map((src) => {
    const srcLeads = leads.filter((l) => l.sourceId === src.id);
    const orderedLeads = srcLeads.filter((l) => l.orders.length > 0);
    const totalOrders = srcLeads.reduce((s, l) => s + l.orders.length, 0);
    const omset = srcLeads.reduce(
      (s, l) => s + l.orders.reduce((os, o) => os + Number(o.amount), 0),
      0
    );
    return {
      sourceId: src.id,
      sourceName: src.name,
      totalLeads: srcLeads.length,
      orderedLeads: orderedLeads.length,
      totalOrders,
      omset,
    };
  });

  const ptMap = new Map<
    string,
    { name: string; leads: number; orders: number; omset: number }
  >();
  const monthMap = new Map<
    string,
    { month: string; leads: number; orders: number; omset: number }
  >();

  for (const l of leads) {
    const ptName = l.prospectType?.name ?? "Lainnya";
    const ptEntry = ptMap.get(ptName) ?? {
      name: ptName,
      leads: 0,
      orders: 0,
      omset: 0,
    };
    ptEntry.leads += 1;
    ptEntry.orders += l.orders.length;
    ptEntry.omset += l.orders.reduce((s, o) => s + Number(o.amount), 0);
    ptMap.set(ptName, ptEntry);

    const mKey = `${l.entryDate.getFullYear()}-${String(
      l.entryDate.getMonth() + 1
    ).padStart(2, "0")}`;
    const mEntry = monthMap.get(mKey) ?? {
      month: mKey,
      leads: 0,
      orders: 0,
      omset: 0,
    };
    mEntry.leads += 1;
    mEntry.orders += l.orders.length;
    mEntry.omset += l.orders.reduce((s, o) => s + Number(o.amount), 0);
    monthMap.set(mKey, mEntry);
  }

  return NextResponse.json({
    bySource,
    byProspectType: Array.from(ptMap.values()),
    byMonth: Array.from(monthMap.values()).sort((a, b) =>
      a.month.localeCompare(b.month)
    ),
    leads: leads.slice(0, 100).map((l) => ({
      id: l.id,
      leadCode: l.leadCode,
      name: l.name,
      phoneNormalized: l.phoneNormalized,
      source: l.source?.name ?? "-",
      prospectType: l.prospectType?.name ?? "-",
      entryDate: l.entryDate,
      orderCount: l.orders.length,
      totalOmset: l.orders.reduce((s, o) => s + Number(o.amount), 0),
    })),
  });
}
