import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import {
  buildLeadScopeWhere,
  canChangeLeadPic,
  canViewInternalTeleNotes,
} from "@/lib/rbac";
import { normalizePhone } from "@/lib/phone";
import { logAudit } from "@/lib/audit";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const leadId = Number(id);
  if (!Number.isInteger(leadId)) {
    return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
  }

  const scopeWhere = buildLeadScopeWhere(user);
  const lead = await prisma.lead.findFirst({
    where: { AND: [{ id: leadId }, scopeWhere] },
    include: {
      source: true,
      prospectType: true,
      event: true,
      pic: { select: { id: true, name: true, email: true } },
      orders: {
        include: {
          pic: { select: { id: true, name: true } },
          source: { select: { id: true, name: true } },
          event: { select: { id: true, name: true } },
        },
        orderBy: { orderDate: "desc" },
      },
      contactLogs: canViewInternalTeleNotes(user.role)
        ? {
            include: { pic: { select: { id: true, name: true } } },
            orderBy: { callDate: "desc" },
          }
        : false,
    },
  });

  if (!lead) {
    return NextResponse.json({ error: "Lead tidak ditemukan" }, { status: 404 });
  }

  return NextResponse.json({ lead });
}

const patchLeadSchema = z.object({
  picId: z.number().int().nullable().optional(),
  phone: z.string().nullable().optional(),
  name: z.string().min(1).optional(),
  location: z.string().nullable().optional(),
  need: z.string().nullable().optional(),
  status: z.string().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const leadId = Number(id);
  const scopeWhere = buildLeadScopeWhere(user);
  const existing = await prisma.lead.findFirst({
    where: { AND: [{ id: leadId }, scopeWhere] },
  });

  if (!existing) {
    return NextResponse.json({ error: "Lead tidak ditemukan" }, { status: 404 });
  }

  const body = await req.json();
  const parsed = patchLeadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Input tidak valid" }, { status: 400 });
  }

  const data: Record<string, unknown> = {};
  if (parsed.data.picId !== undefined) {
    if (!canChangeLeadPic(user.role)) {
      return NextResponse.json(
        { error: "Hanya Supervisor/Admin yang dapat mengganti PIC." },
        { status: 403 }
      );
    }
    data.picId = parsed.data.picId;
    await logAudit({
      userId: user.id,
      action: "CHANGE_PIC",
      entity: "Lead",
      entityId: leadId,
      detail: { fromPicId: existing.picId, toPicId: parsed.data.picId },
    });
  }

  if (parsed.data.phone !== undefined) {
    const norm = normalizePhone(parsed.data.phone);
    if (norm && norm !== existing.phoneNormalized) {
      const dup = await prisma.lead.findUnique({
        where: { phoneNormalized: norm },
      });
      if (dup) {
        return NextResponse.json(
          { error: `Nomor sudah dipakai oleh ${dup.leadCode}` },
          { status: 409 }
        );
      }
    }
    data.phoneRaw = parsed.data.phone;
    data.phoneNormalized = norm;
    data.needsCompletion = !norm;
    if (norm && existing.isInvalid) {
      data.isInvalid = false;
      data.status = "Follow Up";
      data.nextFollowUpAt = new Date();
    }
  }

  if (parsed.data.name !== undefined) data.name = parsed.data.name;
  if (parsed.data.location !== undefined) data.location = parsed.data.location;
  if (parsed.data.need !== undefined) data.need = parsed.data.need;
  if (parsed.data.status !== undefined) {
    data.status = parsed.data.status;
    data.isInvalid = parsed.data.status === "Invalid";
  }

  const updated = await prisma.lead.update({
    where: { id: leadId },
    data,
  });

  return NextResponse.json({ lead: updated });
}
