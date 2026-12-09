import { describe, it, expect } from "vitest";
import { normalizePhone } from "@/lib/phone";
import {
  addMonthsClamped,
  validateOmset,
  calculateKpi,
} from "@/lib/business-rules";
import { canAccessDashboard, buildLeadScopeWhere } from "@/lib/rbac";

describe("Phone Normalization", () => {
  it("normalizes 0812, +62812, 0062812, and 812 to the same 0812... number", () => {
    expect(normalizePhone("0812-3456-7890")).toBe("081234567890");
    expect(normalizePhone("+6281234567890")).toBe("081234567890");
    expect(normalizePhone("0062 812 3456 7890")).toBe("081234567890");
    expect(normalizePhone("81234567890")).toBe("081234567890");
  });

  it("returns null for empty or too-short numbers", () => {
    expect(normalizePhone("")).toBeNull();
    expect(normalizePhone(null)).toBeNull();
    expect(normalizePhone("12345")).toBeNull();
  });
});

describe("3-Month Follow-Up Rule", () => {
  it("adds 3 months and clamps to last day of target month", () => {
    const jan31 = new Date(2026, 0, 31); // Jan 31, 2026
    const res = addMonthsClamped(jan31, 3);
    expect(res.getFullYear()).toBe(2026);
    expect(res.getMonth()).toBe(3); // April
    expect(res.getDate()).toBe(30); // Clamped to Apr 30
  });
});

describe("Omset Validation", () => {
  it("rejects SP-like numbers >= 1 trillion", () => {
    const res = validateOmset(1_234_567_890_123);
    expect(res.valid).toBe(false);
    expect(res.error).toContain("Nomor SP");
  });

  it("rejects <= 0 and accepts valid omset", () => {
    expect(validateOmset(0).valid).toBe(false);
    expect(validateOmset(-5000).valid).toBe(false);
    expect(validateOmset(25_000_000).valid).toBe(true);
  });
});

describe("KPI Calculation (50:50, Rp150jt, 2500 calls)", () => {
  it("matches manual calculation", () => {
    const res = calculateKpi({
      salesRealization: 150_000_000,
      salesTarget: 150_000_000,
      callRealization: 2000,
      callTarget: 2500,
      weightSales: 50,
      weightCall: 50,
      incentiveMinAr: 85,
      incentiveZeroBelow: 70,
      incentiveIndex: 0.1,
    });
    expect(res.arSales).toBe(100);
    expect(res.arCall).toBe(80);
    expect(res.poin).toBe(90);
    expect(res.isIncentiveEligible).toBe(true);
    expect(res.incentiveAmount).toBe(150_000);
  });

  it("returns 0 incentive when AR Sales < 70%", () => {
    const res = calculateKpi({
      salesRealization: 90_000_000, // 60%
      salesTarget: 150_000_000,
      callRealization: 2500, // 100%
      callTarget: 2500,
      weightSales: 50,
      weightCall: 50,
      incentiveMinAr: 85,
      incentiveZeroBelow: 70,
      incentiveIndex: 0.1,
    });
    expect(res.arSales).toBe(60);
    expect(res.poin).toBe(80);
    expect(res.isIncentiveEligible).toBe(false);
    expect(res.incentiveAmount).toBe(0);
  });
});

describe("RBAC Isolation", () => {
  it("restricts TIM_DIGITAL_MARKETING and TIM_EVENT from each other and telemarketing", () => {
    expect(canAccessDashboard("TIM_DIGITAL_MARKETING", "digital")).toBe(true);
    expect(canAccessDashboard("TIM_DIGITAL_MARKETING", "telemarketing")).toBe(false);
    expect(canAccessDashboard("TIM_DIGITAL_MARKETING", "event")).toBe(false);

    expect(canAccessDashboard("TIM_EVENT", "event")).toBe(true);
    expect(canAccessDashboard("TIM_EVENT", "digital")).toBe(false);
    expect(canAccessDashboard("TIM_EVENT", "telemarketing")).toBe(false);
  });

  it("scopes TELEMARKETING leads to picId === user.id", () => {
    const where = buildLeadScopeWhere({
      id: 42,
      email: "wawa@kencana.co.id",
      name: "Wawa",
      role: "TELEMARKETING",
      teamId: 2,
    });
    expect(where).toEqual({ picId: 42 });
  });
});
