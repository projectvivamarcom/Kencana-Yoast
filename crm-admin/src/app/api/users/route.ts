import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, hashPassword } from "@/lib/auth";
import { canManageUsersOrSettings } from "@/lib/rbac";
import { logAudit } from "@/lib/audit";
import { Role } from "@prisma/client";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!canManageUsersOrSettings(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      teamId: true,
      team: { select: { id: true, name: true } },
      isActive: true,
      createdAt: true,
    },
    orderBy: { id: "asc" },
  });

  return NextResponse.json({ users });
}

const createUserSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.nativeEnum(Role),
  teamId: z.number().int().nullable().optional(),
});

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!canManageUsersOrSettings(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = createUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Input tidak valid" }, { status: 400 });
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const created = await prisma.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase().trim(),
      passwordHash,
      role: parsed.data.role,
      teamId: parsed.data.teamId ?? null,
    },
    select: { id: true, name: true, email: true, role: true, isActive: true },
  });

  await logAudit({
    userId: user.id,
    action: "USER_UPDATE",
    entity: "User",
    entityId: created.id,
    detail: { action: "CREATE", email: created.email, role: created.role },
  });

  return NextResponse.json({ user: created }, { status: 201 });
}
