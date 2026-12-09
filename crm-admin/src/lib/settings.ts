import { prisma } from "./prisma";

export const DEFAULT_SETTINGS: Record<string, string> = {
  follow_up_interval_months: "3",
  max_orders_before_stop: "3",
  daily_call_target: "100",
  monthly_call_target: "2500",
  monthly_sales_target: "150000000",
  kpi_weight_sales: "50",
  kpi_weight_call: "50",
  incentive_min_ar: "85",
  incentive_zero_below: "70",
  incentive_index: "0.10",
  follow_up_after_order: "true",
  max_reasonable_omset: "5000000000",
};

export async function getSettingsMap(): Promise<Record<string, string>> {
  const rows = await prisma.setting.findMany();
  const map: Record<string, string> = { ...DEFAULT_SETTINGS };
  for (const r of rows) {
    map[r.key] = r.value;
  }
  return map;
}

export async function getNumericSetting(
  key: string,
  settings?: Record<string, string>
): Promise<number> {
  const map = settings ?? (await getSettingsMap());
  const val = Number(map[key] ?? DEFAULT_SETTINGS[key] ?? 0);
  return Number.isFinite(val) ? val : 0;
}

export async function getBooleanSetting(
  key: string,
  settings?: Record<string, string>
): Promise<boolean> {
  const map = settings ?? (await getSettingsMap());
  return (map[key] ?? DEFAULT_SETTINGS[key] ?? "false").toLowerCase() === "true";
}
