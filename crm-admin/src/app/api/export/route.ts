import { NextRequest, NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { buildLeadScopeWhere, buildOrderScopeWhere } from "@/lib/rbac";
import { logAudit } from "@/lib/audit";

export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const startDate = searchParams.get("startDate");
  const endDate = searchParams.get("endDate");

  const leadScope = buildLeadScopeWhere(user);
  const orderScope = buildOrderScopeWhere(user);

  const dateFilter =
    startDate || endDate
      ? {
          orderDate: {
            ...(startDate ? { gte: new Date(startDate) } : {}),
            ...(endDate ? { lte: new Date(endDate + "T23:59:59") } : {}),
          },
        }
      : {};

  const [leads, orders] = await Promise.all([
    prisma.lead.findMany({
      where: leadScope,
      include: {
        source: true,
        prospectType: true,
        event: true,
        pic: { select: { name: true } },
      },
      take: 5000,
    }),
    prisma.order.findMany({
      where: { AND: [orderScope, dateFilter] },
      include: {
        lead: { select: { leadCode: true, name: true, phoneNormalized: true } },
        pic: { select: { name: true } },
        source: { select: { name: true } },
        event: { select: { name: true } },
      },
      orderBy: { orderDate: "desc" },
      take: 5000,
    }),
  ]);

  const wb = new ExcelJS.Workbook();

  // Sheet 1: DETAIL PERFORMANCE
  const s1 = wb.addWorksheet("DETAIL PERFORMANCE");
  s1.addRow(["Kode Lead", "Nama", "No HP", "Lokasi", "Source", "Tipe Prospek", "Event", "PIC", "Status", "Jumlah Order"]);
  for (const l of leads) {
    s1.addRow([
      l.leadCode,
      l.name,
      l.phoneNormalized ?? "-",
      l.location ?? "-",
      l.source?.name ?? "-",
      l.prospectType?.name ?? "-",
      l.event?.name ?? "-",
      l.pic?.name ?? "-",
      l.status,
      l.orderCount,
    ]);
  }

  // Sheet 2: DETAIL ORDER
  const s2 = wb.addWorksheet("DETAIL ORDER");
  s2.addRow(["Tanggal Order", "No. SP", "Kode Lead", "Nama", "No HP", "Omset (Rp)", "Kebutuhan", "PIC", "Source", "Event"]);
  for (const o of orders) {
    s2.addRow([
      o.orderDate.toISOString().slice(0, 10),
      o.spNumber,
      o.lead.leadCode,
      o.lead.name,
      o.lead.phoneNormalized ?? "-",
      Number(o.amount),
      o.need ?? "-",
      o.pic.name,
      o.source?.name ?? "-",
      o.event?.name ?? "-",
    ]);
  }

  // Sheet 3: LAPORAN CAPAIAN
  const s3 = wb.addWorksheet("LAPORAN CAPAIAN");
  s3.addRow(["PIC", "Jumlah Order", "Total Omset (Rp)"]);
  const picAgg = new Map<string, { count: number; amount: number }>();
  for (const o of orders) {
    const cur = picAgg.get(o.pic.name) ?? { count: 0, amount: 0 };
    cur.count += 1;
    cur.amount += Number(o.amount);
    picAgg.set(o.pic.name, cur);
  }
  for (const [picName, val] of picAgg.entries()) {
    s3.addRow([picName, val.count, val.amount]);
  }

  await logAudit({
    userId: user.id,
    action: "EXPORT",
    entity: "ExcelReport",
    detail: { role: user.role, leadCount: leads.length, orderCount: orders.length },
  });

  const buf = await wb.xlsx.writeBuffer();
  return new NextResponse(buf, {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="laporan_crm_${new Date().toISOString().slice(0, 10)}.xlsx"`,
    },
  });
}
