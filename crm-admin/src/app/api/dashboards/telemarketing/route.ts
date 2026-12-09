import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import {
  buildLeadScopeWhere,
  buildOrderScopeWhere,
  canAccessDashboard,
} from "@/lib/rbac";

export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!canAccessDashboard(user.role, "telemarketing")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const startDate = searchParams.get("startDate");
  const endDate = searchParams.get("endDate");
  const picIdParam = searchParams.get("picId");

  const leadScope = buildLeadScopeWhere(user);
  const orderScope = buildOrderScopeWhere(user);

  const picFilter =
    picIdParam && user.role !== "TELEMARKETING"
      ? { picId: Number(picIdParam) }
      : {};

  const dateOrderFilter =
    startDate || endDate
      ? {
          orderDate: {
            ...(startDate ? { gte: new Date(startDate) } : {}),
            ...(endDate ? { lte: new Date(endDate + "T23:59:59") } : {}),
          },
        }
      : {};

  const [leads, orders, sources] = await Promise.all([
    prisma.lead.findMany({
      where: { AND: [leadScope, picFilter] },
      select: {
        id: true,
        sourceId: true,
        orderCount: true,
        lastFollowUpAt: true,
        nextFollowUpAt: true,
        isFinished: true,
        isInvalid: true,
      },
    }),
    prisma.order.findMany({
      where: { AND: [orderScope, picFilter, dateOrderFilter] },
      select: {
        id: true,
        leadId: true,
        amount: true,
        sourceId: true,
        picId: true,
        orderDate: true,
      },
    }),
    prisma.source.findMany({ orderBy: { id: "asc" } }),
  ]);

  const totalOmset = orders.reduce((sum, o) => sum + Number(o.amount), 0);
  const totalOrders = orders.length;
  const leadsContacted = leads.filter((l) => l.lastFollowUpAt !== null).length;
  const uniqueClosingLeads = new Set(orders.map((o) => o.leadId)).size;
  const winRate =
    leads.length > 0
      ? Math.round((uniqueClosingLeads / leads.length) * 10000) / 100
      : 0;

  // Per Database Source table
  const bySource = sources.map((src) => {
    const srcLeads = leads.filter((l) => l.sourceId === src.id);
    const srcOrders = orders.filter((o) => o.sourceId === src.id);
    const srcOmset = srcOrders.reduce((s, o) => s + Number(o.amount), 0);
    return {
      sourceId: src.id,
      sourceName: src.name,
      totalDatabase: srcLeads.length,
      realisasiQty: srcOrders.length,
      capaianRp: srcOmset,
      persenCapaian:
        totalOmset > 0 ? Math.round((srcOmset / totalOmset) * 10000) / 100 : 0,
    };
  });

  const now = new Date();
  const followUpSummary = {
    terlambat: leads.filter(
      (l) => !l.isFinished && !l.isInvalid && l.nextFollowUpAt && l.nextFollowUpAt < now
    ).length,
    selesai: leads.filter((l) => l.isFinished).length,
    invalid: leads.filter((l) => l.isInvalid).length,
  };

  return NextResponse.json({
    kpi: {
      totalOmset,
      totalOrders,
      leadsContacted,
      totalLeads: leads.length,
      uniqueClosingLeads,
      winRate,
    },
    bySource,
    followUpSummary,
  });
}
