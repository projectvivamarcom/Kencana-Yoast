import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { buildLeadScopeWhere } from "@/lib/rbac";
import { normalizePhone } from "@/lib/phone";
import { Prisma } from "@prisma/client";

export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim() || "";
  const status = searchParams.get("status") || "";
  const sourceId = searchParams.get("sourceId");
  const picId = searchParams.get("picId");
  const page = Math.max(1, Number(searchParams.get("page") ?? 1));
  const pageSize = Math.min(100, Math.max(1, Number(searchParams.get("pageSize") ?? 25)));
  const sortBy = searchParams.get("sortBy") || "createdAt";
  const sortDir = searchParams.get("sortDir") === "asc" ? "asc" : "desc";

  const scopeWhere = buildLeadScopeWhere(user);
  const andConditions: Prisma.LeadWhereInput[] = [scopeWhere];

  if (q) {
    const normQ = normalizePhone(q);
    andConditions.push({
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { leadCode: { contains: q, mode: "insensitive" } },
        { phoneRaw: { contains: q, mode: "insensitive" } },
        ...(normQ ? [{ phoneNormalized: { contains: normQ } }] : []),
      ],
    });
  }

  if (status) andConditions.push({ status });
  if (sourceId) andConditions.push({ sourceId: Number(sourceId) });
  if (picId && user.role !== "TELEMARKETING") {
    andConditions.push({ picId: Number(picId) });
  }

  const where: Prisma.LeadWhereInput = { AND: andConditions };
  const allowedSort = ["createdAt", "entryDate", "name", "nextFollowUpAt", "orderCount"];
  const orderField = allowedSort.includes(sortBy) ? sortBy : "createdAt";

  const [total, leads] = await Promise.all([
    prisma.lead.count({ where }),
    prisma.lead.findMany({
      where,
      include: {
        source: { select: { id: true, name: true } },
        prospectType: { select: { id: true, name: true } },
        event: { select: { id: true, name: true } },
        pic: { select: { id: true, name: true } },
      },
      orderBy: { [orderField]: sortDir },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return NextResponse.json({ total, page, pageSize, leads });
}

const createLeadSchema = z.object({
  name: z.string().min(1, "Nama wajib diisi"),
  phone: z.string().optional().nullable(),
  location: z.string().optional().nullable(),
  need: z.string().optional().nullable(),
  sourceId: z.number().int().optional().nullable(),
  prospectTypeId: z.number().int().optional().nullable(),
  eventId: z.number().int().optional().nullable(),
  picId: z.number().int().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = createLeadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Input tidak valid" },
      { status: 400 }
    );
  }

  const phoneNormalized = normalizePhone(parsed.data.phone);
  if (phoneNormalized) {
    const existing = await prisma.lead.findUnique({
      where: { phoneNormalized },
    });
    if (existing) {
      return NextResponse.json(
        {
          error: `Nomor telepon sudah terdaftar pada lead ${existing.leadCode} (${existing.name}).`,
          existingLeadId: existing.id,
        },
        { status: 409 }
      );
    }
  }

  const count = await prisma.lead.count();
  const leadCode = `LEAD-${String(count + 1).padStart(6, "0")}`;

  const lead = await prisma.lead.create({
    data: {
      leadCode,
      name: parsed.data.name.trim(),
      phoneRaw: parsed.data.phone?.trim() || null,
      phoneNormalized,
      needsCompletion: !phoneNormalized,
      location: parsed.data.location?.trim() || null,
      need: parsed.data.need?.trim() || null,
      sourceId: parsed.data.sourceId ?? null,
      prospectTypeId: parsed.data.prospectTypeId ?? null,
      eventId: parsed.data.eventId ?? null,
      picId:
        user.role === "TELEMARKETING"
          ? user.id
          : parsed.data.picId ?? null,
      nextFollowUpAt: phoneNormalized ? new Date() : null,
      notes: parsed.data.notes?.trim() || null,
    },
  });

  return NextResponse.json({ lead }, { status: 201 });
}
