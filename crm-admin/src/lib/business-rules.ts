/**
 * Adds `months` calendar months to `date`.
 * If the target month has fewer days (e.g. Jan 31 + 3 months -> Apr 30),
 * it clamps to the last day of the target month.
 */
export function addMonthsClamped(date: Date, months: number): Date {
  const d = new Date(date);
  const originalDay = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + months);
  const lastDayOfTargetMonth = new Date(
    d.getFullYear(),
    d.getMonth() + 1,
    0
  ).getDate();
  d.setDate(Math.min(originalDay, lastDayOfTargetMonth));
  return d;
}

/**
 * Validates order omset:
 * - Must be > 0
 * - Rejects values >= 1,000,000,000,000 (likely SP number entered by mistake)
 * - Rejects values > maxReasonableOmset (default 5,000,000,000)
 */
export function validateOmset(
  amount: number,
  maxReasonableOmset = 5_000_000_000
): { valid: boolean; error?: string } {
  if (!Number.isFinite(amount) || amount <= 0) {
    return { valid: false, error: "Omset harus berupa angka lebih dari 0." };
  }
  if (amount >= 1_000_000_000_000) {
    return {
      valid: false,
      error:
        "Nilai omset terlalu besar (>= Rp 1 triliun) dan menyerupai Nomor SP. Periksa kembali input omset.",
    };
  }
  if (amount > maxReasonableOmset) {
    return {
      valid: false,
      error: `Nilai omset melebihi batas wajar (maksimal Rp ${maxReasonableOmset.toLocaleString("id-ID")}).`,
    };
  }
  return { valid: true };
}

export interface KpiInput {
  salesRealization: number;
  salesTarget: number;
  callRealization: number;
  callTarget: number;
  weightSales: number; // e.g. 50
  weightCall: number; // e.g. 50
  incentiveMinAr: number; // e.g. 85
  incentiveZeroBelow: number; // e.g. 70
  incentiveIndex: number; // e.g. 0.10
}

export interface KpiResult {
  arSales: number; // percentage, e.g. 100
  arCall: number; // percentage, e.g. 100
  poin: number; // capped at 100
  isIncentiveEligible: boolean;
  incentiveAmount: number;
}

export function calculateKpi(input: KpiInput): KpiResult {
  const arSales =
    input.salesTarget > 0
      ? (input.salesRealization / input.salesTarget) * 100
      : 0;
  const arCall =
    input.callTarget > 0
      ? (input.callRealization / input.callTarget) * 100
      : 0;

  const rawPoin =
    (arSales * input.weightSales) / 100 + (arCall * input.weightCall) / 100;
  const poin = Math.min(100, Math.round(rawPoin * 100) / 100);

  let isIncentiveEligible = false;
  let incentiveAmount = 0;

  if (arSales >= input.incentiveZeroBelow && poin >= input.incentiveMinAr) {
    isIncentiveEligible = true;
    incentiveAmount = Math.round(
      (input.salesRealization * input.incentiveIndex) / 100
    );
  }

  return {
    arSales: Math.round(arSales * 100) / 100,
    arCall: Math.round(arCall * 100) / 100,
    poin,
    isIncentiveEligible,
    incentiveAmount,
  };
}
