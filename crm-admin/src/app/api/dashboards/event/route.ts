import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { canAccessDashboard } from "@/lib/rbac";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!canAccessDashboard(user.role, "event")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // IMPORTANT: Never include contactLogs / internal tele notes for Event dashboard
  const events = await prisma.event.findMany({
    include: {
      leads: {
        select: {
          id: true,
          leadCode: true,
          name: true,
          phoneNormalized: true,
          orders: {
            select: { id: true, amount: true, orderDate: true },
          },
        },
      },
    },
    orderBy: { name: "asc" },
  });

  const summaryByEvent = events.map((ev) => {
    const totalLeads = ev.leads.length;
    const orderedLeads = ev.leads.filter((l) => l.orders.length > 0).length;
    const totalOrders = ev.leads.reduce((s, l) => s + l.orders.length, 0);
    const omset = ev.leads.reduce(
      (s, l) => s + l.orders.reduce((os, o) => os + Number(o.amount), 0),
      0
    );
    const conversionRate =
      totalLeads > 0 ? Math.round((orderedLeads / totalLeads) * 10000) / 100 : 0;

    return {
      eventId: ev.id,
      eventName: ev.name,
      totalLeads,
      orderedLeads,
      totalOrders,
      omset,
      conversionRate,
    };
  });

  const participants = events.flatMap((ev) =>
    ev.leads.map((l) => ({
      eventName: ev.name,
      leadId: l.id,
      leadCode: l.leadCode,
      name: l.name,
      phoneNormalized: l.phoneNormalized,
      orderCount: l.orders.length,
      totalOmset: l.orders.reduce((s, o) => s + Number(o.amount), 0),
    }))
  );

  return NextResponse.json({
    events: summaryByEvent,
    participants: participants.slice(0, 150),
  });
}
