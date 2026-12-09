import { Prisma, Role } from "@prisma/client";
import { SessionUser } from "./auth";

export const DIGITAL_SOURCE_NAMES = [
  "Digital Marketing",
  "Website",
  "Organic",
  "Sosmed",
];

export type DashboardScope = "telemarketing" | "digital" | "event" | "kpi";

/**
 * Checks whether a user role is allowed to access a given dashboard/report scope.
 */
export function canAccessDashboard(role: Role, scope: DashboardScope): boolean {
  switch (role) {
    case "SUPER_ADMIN":
    case "MANAJER":
      return true;
    case "SUPERVISOR_TELE":
    case "TELEMARKETING":
      return scope === "telemarketing" || scope === "kpi";
    case "TIM_DIGITAL_MARKETING":
      return scope === "digital";
    case "TIM_EVENT":
      return scope === "event";
    default:
      return false;
  }
}

export function canManageUsersOrSettings(role: Role): boolean {
  return role === "SUPER_ADMIN";
}

export function canChangeLeadPic(role: Role): boolean {
  return role === "SUPER_ADMIN" || role === "SUPERVISOR_TELE";
}

export function canViewInternalTeleNotes(role: Role): boolean {
  return (
    role === "SUPER_ADMIN" ||
    role === "MANAJER" ||
    role === "SUPERVISOR_TELE" ||
    role === "TELEMARKETING"
  );
}

/**
 * Returns a Prisma `LeadWhereInput` enforcing server-side data isolation per role.
 * - TELEMARKETING: only leads where `picId === user.id`.
 * - TIM_DIGITAL_MARKETING: only leads from digital sources.
 * - TIM_EVENT: only leads linked to an event (`eventId !== null` or source = Event).
 * - SUPERVISOR_TELE / MANAJER / SUPER_ADMIN: all leads.
 */
export function buildLeadScopeWhere(user: SessionUser): Prisma.LeadWhereInput {
  switch (user.role) {
    case "TELEMARKETING":
      return { picId: user.id };
    case "TIM_DIGITAL_MARKETING":
      return {
        source: {
          name: { in: DIGITAL_SOURCE_NAMES },
        },
      };
    case "TIM_EVENT":
      return {
        OR: [{ eventId: { not: null } }, { source: { name: "Event" } }],
      };
    case "SUPERVISOR_TELE":
    case "MANAJER":
    case "SUPER_ADMIN":
      return {};
    default:
      return { id: -1 };
  }
}

/**
 * Returns a Prisma `OrderWhereInput` enforcing server-side data isolation per role.
 */
export function buildOrderScopeWhere(user: SessionUser): Prisma.OrderWhereInput {
  switch (user.role) {
    case "TELEMARKETING":
      return { picId: user.id };
    case "TIM_DIGITAL_MARKETING":
      return {
        source: {
          name: { in: DIGITAL_SOURCE_NAMES },
        },
      };
    case "TIM_EVENT":
      return {
        OR: [{ eventId: { not: null } }, { source: { name: "Event" } }],
      };
    case "SUPERVISOR_TELE":
    case "MANAJER":
    case "SUPER_ADMIN":
      return {};
    default:
      return { id: -1 };
  }
}
