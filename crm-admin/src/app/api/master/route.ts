import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [sources, prospectTypes, events, areas, callStatuses, teleUsers] =
    await Promise.all([
      prisma.source.findMany({ where: { isActive: true }, orderBy: { id: "asc" } }),
      prisma.prospectType.findMany({
        where: { isActive: true },
        include: { source: { select: { id: true, name: true } } },
        orderBy: { id: "asc" },
      }),
      prisma.event.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
      prisma.area.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
      prisma.callStatus.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.user.findMany({
        where: { role: "TELEMARKETING", isActive: true },
        select: { id: true, name: true, email: true },
        orderBy: { name: "asc" },
      }),
    ]);

  return NextResponse.json({
    sources,
    prospectTypes,
    events,
    areas,
    callStatuses,
    teleUsers,
  });
}
