import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { canAccessDashboard } from "@/lib/rbac";
import { getNumericSetting, getSettingsMap } from "@/lib/settings";
import { calculateKpi } from "@/lib/business-rules";

export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!canAccessDashboard(user.role, "kpi")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const now = new Date();
  const year = Number(searchParams.get("year") ?? now.getFullYear());
  const month = Number(searchParams.get("month") ?? now.getMonth() + 1);

  const start = new Date(year, month - 1, 1, 0, 0, 0);
  const end = new Date(year, month, 0, 23, 59, 59, 999);

  const settings = await getSettingsMap();
  const defaultSalesTarget = await getNumericSetting("monthly_sales_target", settings);
  const defaultCallTarget = await getNumericSetting("monthly_call_target", settings);
  const weightSales = await getNumericSetting("kpi_weight_sales", settings);
  const weightCall = await getNumericSetting("kpi_weight_call", settings);
  const incentiveMinAr = await getNumericSetting("incentive_min_ar", settings);
  const incentiveZeroBelow = await getNumericSetting("incentive_zero_below", settings);
  const incentiveIndex = await getNumericSetting("incentive_index", settings);

  const teleUsers = await prisma.user.findMany({
    where: {
      role: "TELEMARKETING",
      isActive: true,
      ...(user.role === "TELEMARKETING" ? { id: user.id } : {}),
    },
    select: { id: true, name: true, email: true },
    orderBy: { name: "asc" },
  });

  const rows = await Promise.all(
    teleUsers.map(async (pic) => {
      const [orders, calls, target] = await Promise.all([
        prisma.order.aggregate({
          where: { picId: pic.id, orderDate: { gte: start, lte: end } },
          _sum: { amount: true },
          _count: { id: true },
        }),
        prisma.dailyCallActivity.aggregate({
          where: { picId: pic.id, date: { gte: start, lte: end }, isHoliday: false },
          _sum: { callCount: true },
        }),
        prisma.monthlyTarget.findUnique({
          where: { picId_year_month: { picId: pic.id, year, month } },
        }),
      ]);

      const salesRealization = Number(orders._sum.amount ?? 0);
      const callRealization = Number(calls._sum.callCount ?? 0);
      const salesTarget = target ? Number(target.salesTarget) : defaultSalesTarget;
      const callTarget = target ? target.callTarget : defaultCallTarget;

      const kpi = calculateKpi({
        salesRealization,
        salesTarget,
        callRealization,
        callTarget,
        weightSales,
        weightCall,
        incentiveMinAr,
        incentiveZeroBelow,
        incentiveIndex,
      });

      return {
        picId: pic.id,
        picName: pic.name,
        salesRealization,
        salesTarget,
        orderCount: orders._count.id,
        callRealization,
        callTarget,
        ...kpi,
      };
    })
  );

  return NextResponse.json({
    year,
    month,
    rows,
    config: {
      weightSales,
      weightCall,
      incentiveMinAr,
      incentiveZeroBelow,
      incentiveIndex,
    },
  });
}
