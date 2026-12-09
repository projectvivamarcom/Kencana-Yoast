import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { buildLeadScopeWhere, canAccessDashboard } from "@/lib/rbac";
import {
  getBooleanSetting,
  getNumericSetting,
  getSettingsMap,
} from "@/lib/settings";
import { addMonthsClamped, validateOmset } from "@/lib/business-rules";
import { logAudit } from "@/lib/audit";

const orderSchema = z.object({
  leadId: z.number().int(),
  orderDate: z.string().optional(),
  spNumber: z.string().min(1, "No. SP wajib diisi"),
  customerIdText: z.string().optional().nullable(),
  amount: z.number(),
  need: z.string().optional().nullable(),
  note: z.string().optional().nullable(),
});

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!canAccessDashboard(user.role, "telemarketing")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = orderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Input tidak valid" },
      { status: 400 }
    );
  }

  const settings = await getSettingsMap();
  const maxOmset = await getNumericSetting("max_reasonable_omset", settings);
  const omsetCheck = validateOmset(parsed.data.amount, maxOmset);
  if (!omsetCheck.valid) {
    return NextResponse.json({ error: omsetCheck.error }, { status: 400 });
  }

  const dupSp = await prisma.order.findUnique({
    where: { spNumber: parsed.data.spNumber.trim() },
  });
  if (dupSp) {
    return NextResponse.json(
      { error: `No. SP "${parsed.data.spNumber}" sudah terdaftar.` },
      { status: 409 }
    );
  }

  const scopeWhere = buildLeadScopeWhere(user);
  const lead = await prisma.lead.findFirst({
    where: { AND: [{ id: parsed.data.leadId }, scopeWhere] },
  });
  if (!lead) {
    return NextResponse.json({ error: "Lead tidak ditemukan" }, { status: 404 });
  }

  const orderDate = parsed.data.orderDate
    ? new Date(parsed.data.orderDate)
    : new Date();
  const maxOrders = await getNumericSetting("max_orders_before_stop", settings);
  const intervalMonths = await getNumericSetting("follow_up_interval_months", settings);
  const followUpAfterOrder = await getBooleanSetting("follow_up_after_order", settings);

  const newOrderCount = lead.orderCount + 1;
  const isFinished = newOrderCount >= maxOrders;
  const nextFollowUpAt =
    !isFinished && followUpAfterOrder
      ? addMonthsClamped(orderDate, intervalMonths)
      : null;

  const [order, updatedLead] = await prisma.$transaction([
    prisma.order.create({
      data: {
        leadId: lead.id,
        orderDate,
        spNumber: parsed.data.spNumber.trim(),
        customerIdText: parsed.data.customerIdText?.trim() || null,
        amount: parsed.data.amount,
        need: parsed.data.need?.trim() || lead.need,
        note: parsed.data.note?.trim() || null,
        picId: user.id,
        sourceId: lead.sourceId,
        eventId: lead.eventId,
      },
    }),
    prisma.lead.update({
      where: { id: lead.id },
      data: {
        status: "Order",
        orderCount: newOrderCount,
        isFinished,
        lastFollowUpAt: orderDate,
        nextFollowUpAt,
      },
    }),
  ]);

  await logAudit({
    userId: user.id,
    action: "ORDER",
    entity: "Order",
    entityId: order.id,
    detail: {
      leadId: lead.id,
      spNumber: order.spNumber,
      amount: parsed.data.amount,
      orderCount: newOrderCount,
      isFinished,
    },
  });

  return NextResponse.json({ order, lead: updatedLead }, { status: 201 });
}
