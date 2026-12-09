import { NextRequest, NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { normalizePhone } from "@/lib/phone";
import { logAudit } from "@/lib/audit";

export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const template = searchParams.get("template");

  if (template === "DM" || template === "EVENT") {
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet(template === "DM" ? "Template DM" : "Template Event");
    if (template === "DM") {
      ws.addRow(["Nama", "No Telepon", "Lokasi", "Kebutuhan", "Tipe Prospek", "Tanggal Masuk"]);
      ws.addRow(["Budi Santoso", "081234567890", "Surabaya", "Atap Spandek", "Instagram Ads", "2026-03-01"]);
    } else {
      ws.addRow(["Nama", "No Telepon", "Lokasi", "Kebutuhan", "Nama Event", "Tanggal Masuk"]);
      ws.addRow(["Siti Aminah", "081987654321", "Sidoarjo", "Baja Ringan", "INT.SPIRE 2026", "2026-03-01"]);
    }
    const buf = await wb.xlsx.writeBuffer();
    return new NextResponse(buf, {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="template_${template.toLowerCase()}.xlsx"`,
      },
    });
  }

  const batches = await prisma.importBatch.findMany({
    include: { user: { select: { id: true, name: true } } },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return NextResponse.json({ batches });
}

interface ParsedImportRow {
  rowNumber: number;
  name: string;
  phoneRaw: string;
  phoneNormalized: string | null;
  location: string;
  need: string;
  extra: string; // ProspectType for DM, Event name for EVENT
  entryDate: string;
  status: "VALID" | "DUPLICATE" | "INVALID";
  reason?: string;
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  const importType = (formData.get("importType") as string) === "EVENT" ? "EVENT" : "DM";
  const mode = (formData.get("mode") as string) === "commit" ? "commit" : "preview";

  if (!file) {
    return NextResponse.json({ error: "File Excel wajib diunggah." }, { status: 400 });
  }

  const arrayBuffer = await file.arrayBuffer();
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(arrayBuffer);
  const ws = wb.worksheets[0];
  if (!ws) {
    return NextResponse.json({ error: "Worksheet tidak ditemukan." }, { status: 400 });
  }

  const rows: ParsedImportRow[] = [];
  const seenPhonesInFile = new Set<string>();

  ws.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return; // skip header
    const name = String(row.getCell(1).value ?? "").trim();
    const phoneRaw = String(row.getCell(2).value ?? "").trim();
    const location = String(row.getCell(3).value ?? "").trim();
    const need = String(row.getCell(4).value ?? "").trim();
    const extra = String(row.getCell(5).value ?? "").trim();
    const entryDate = String(row.getCell(6).value ?? "").trim();

    if (!name && !phoneRaw) return;

    const phoneNormalized = normalizePhone(phoneRaw);
    if (!phoneNormalized) {
      rows.push({
        rowNumber,
        name,
        phoneRaw,
        phoneNormalized: null,
        location,
        need,
        extra,
        entryDate,
        status: "INVALID",
        reason: "Nomor telepon kosong atau tidak valid",
      });
      return;
    }

    if (!name) {
      rows.push({
        rowNumber,
        name,
        phoneRaw,
        phoneNormalized,
        location,
        need,
        extra,
        entryDate,
        status: "INVALID",
        reason: "Nama wajib diisi",
      });
      return;
    }

    if (seenPhonesInFile.has(phoneNormalized)) {
      rows.push({
        rowNumber,
        name,
        phoneRaw,
        phoneNormalized,
        location,
        need,
        extra,
        entryDate,
        status: "DUPLICATE",
        reason: "Duplikat nomor telepon di dalam file",
      });
      return;
    }
    seenPhonesInFile.add(phoneNormalized);

    rows.push({
      rowNumber,
      name,
      phoneRaw,
      phoneNormalized,
      location,
      need,
      extra,
      entryDate,
      status: "VALID",
    });
  });

  // Check existing phones in DB
  const candidatePhones = rows
    .filter((r) => r.phoneNormalized)
    .map((r) => r.phoneNormalized as string);

  const existingLeads = await prisma.lead.findMany({
    where: { phoneNormalized: { in: candidatePhones } },
    select: { id: true, phoneNormalized: true, leadCode: true },
  });
  const existingMap = new Map(
    existingLeads.map((l) => [l.phoneNormalized, l])
  );

  for (const r of rows) {
    if (r.status === "VALID" && r.phoneNormalized && existingMap.has(r.phoneNormalized)) {
      r.status = "DUPLICATE";
      r.reason = `Sudah terdaftar (${existingMap.get(r.phoneNormalized)?.leadCode})`;
    }
  }

  const validRows = rows.filter((r) => r.status === "VALID");
  const duplicateRows = rows.filter((r) => r.status === "DUPLICATE");
  const invalidRows = rows.filter((r) => r.status === "INVALID");

  if (mode === "preview") {
    return NextResponse.json({
      importType,
      total: rows.length,
      validCount: validRows.length,
      duplicateCount: duplicateRows.length,
      invalidCount: invalidRows.length,
      rows,
    });
  }

  // Commit valid rows
  let baseCount = await prisma.lead.count();
  let okCount = 0;

  for (const r of validRows) {
    baseCount += 1;
    const leadCode = `LEAD-${String(baseCount).padStart(6, "0")}`;
    let sourceId: number | null = null;
    let prospectTypeId: number | null = null;
    let eventId: number | null = null;

    if (importType === "DM" && r.extra) {
      const pt = await prisma.prospectType.findFirst({
        where: { name: { equals: r.extra, mode: "insensitive" } },
      });
      if (pt) {
        prospectTypeId = pt.id;
        sourceId = pt.sourceId;
      }
    } else if (importType === "EVENT" && r.extra) {
      const ev = await prisma.event.upsert({
        where: { name: r.extra },
        update: {},
        create: { name: r.extra },
      });
      eventId = ev.id;
      const evSource = await prisma.source.findUnique({ where: { name: "Event" } });
      sourceId = evSource?.id ?? null;
    }

    await prisma.lead.create({
      data: {
        leadCode,
        name: r.name,
        phoneRaw: r.phoneRaw,
        phoneNormalized: r.phoneNormalized,
        location: r.location || null,
        need: r.need || null,
        sourceId,
        prospectTypeId,
        eventId,
        entryDate: r.entryDate ? new Date(r.entryDate) : new Date(),
        status: "Follow Up",
      },
    });
    okCount += 1;
  }

  const batch = await prisma.importBatch.create({
    data: {
      fileName: file.name,
      importType,
      userId: user.id,
      okCount,
      failCount: duplicateRows.length + invalidRows.length,
    },
  });

  await logAudit({
    userId: user.id,
    action: "IMPORT",
    entity: "ImportBatch",
    entityId: batch.id,
    detail: { fileName: file.name, importType, okCount, failCount: batch.failCount },
  });

  return NextResponse.json({
    batch,
    okCount,
    duplicateCount: duplicateRows.length,
    invalidCount: invalidRows.length,
  });
}
