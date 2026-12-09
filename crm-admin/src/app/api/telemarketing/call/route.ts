import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { buildLeadScopeWhere, canAccessDashboard } from "@/lib/rbac";
import { getNumericSetting, getSettingsMap } from "@/lib/settings";
import { addMonthsClamped } from "@/lib/business-rules";
import { logAudit } from "@/lib/audit";

const callSchema = z.object({
  leadId: z.number().int(),
  result: z.string().min(1),
  note: z.string().optional().nullable(),
  callDate: z.string().optional(),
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
  const parsed = callSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Input tidak valid" }, { status: 400 });
  }

  const scopeWhere = buildLeadScopeWhere(user);
  const lead = await prisma.lead.findFirst({
    where: { AND: [{ id: parsed.data.leadId }, scopeWhere] },
  });
  if (!lead) {
    return NextResponse.json({ error: "Lead tidak ditemukan" }, { status: 404 });
  }

  const callDate = parsed.data.callDate ? new Date(parsed.data.callDate) : new Date();
  const dateOnly = new Date(
    callDate.getFullYear(),
    callDate.getMonth(),
    callDate.getDate()
  );

  const settings = await getSettingsMap();
  const intervalMonths = await getNumericSetting("follow_up_interval_months", settings);

  const isInvalid = parsed.data.result === "Invalid";
  const nextFollowUpAt =
    parsed.data.result !== "Order" && !isInvalid
      ? addMonthsClamped(callDate, intervalMonths)
      : lead.nextFollowUpAt;

  const [contactLog, updatedLead] = await prisma.$transaction([
    prisma.contactLog.create({
      data: {
        leadId: lead.id,
        picId: user.id,
        callDate,
        result: parsed.data.result,
        note: parsed.data.note?.trim() || null,
      },
    }),
    prisma.lead.update({
      where: { id: lead.id },
      data: {
        status: parsed.data.result,
        isInvalid,
        lastFollowUpAt: callDate,
        nextFollowUpAt,
      },
    }),
    prisma.dailyCallActivity.upsert({
      where: { picId_date: { picId: user.id, date: dateOnly } },
      update: { callCount: { increment: 1 } },
      create: { picId: user.id, date: dateOnly, callCount: 1 },
    }),
  ]);

  if (isInvalid) {
    await logAudit({
      userId: user.id,
      action: "CHANGE_STATUS",
      entity: "Lead",
      entityId: lead.id,
      detail: { status: "Invalid" },
    });
  }

  return NextResponse.json({ contactLog, lead: updatedLead }, { status: 201 });
}
