import { prisma } from "./prisma";
import { Prisma } from "@prisma/client";

export async function logAudit(params: {
  userId?: number | null;
  action: string;
  entity?: string;
  entityId?: string | number;
  detail?: Prisma.InputJsonValue;
  ipAddress?: string;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        userId: params.userId ?? null,
        action: params.action,
        entity: params.entity ?? null,
        entityId: params.entityId !== undefined ? String(params.entityId) : null,
        detail: params.detail ?? undefined,
        ipAddress: params.ipAddress ?? null,
      },
    });
  } catch (err) {
    console.error("Failed to write audit log:", err);
  }
}
