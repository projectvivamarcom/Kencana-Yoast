import path from "path";
import ExcelJS from "exceljs";
import { PrismaClient } from "@prisma/client";
import { normalizePhone } from "../src/lib/phone";
import { validateOmset } from "../src/lib/business-rules";

const prisma = new PrismaClient();

function cellText(val: ExcelJS.CellValue): string {
  if (val === null || val === undefined) return "";
  if (typeof val === "object" && "text" in val) return String(val.text ?? "").trim();
  if (typeof val === "object" && "result" in val) return String(val.result ?? "").trim();
  return String(val).trim();
}

function cellNumber(val: ExcelJS.CellValue): number | null {
  if (val === null || val === undefined || val === "") return null;
  if (typeof val === "number") return val;
  if (typeof val === "object" && "result" in val && typeof val.result === "number") {
    return val.result;
  }
  const cleaned = String(val).replace(/[^\d.-]/g, "");
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

function cellDate(val: ExcelJS.CellValue): Date | null {
  if (val instanceof Date) return val;
  if (typeof val === "string" && val.trim()) {
    const d = new Date(val);
    return isNaN(d.getTime()) ? null : d;
  }
  return null;
}

async function main() {
  const xlsxPath = path.resolve(
    __dirname,
    "../../docs/LAPORAN_DETAIL_PERFORMANCE_TELEMARKETING_2026.xlsx"
  );
  const reportPath = path.resolve(__dirname, "../../docs/migration-report.xlsx");

  console.log("Reading workbook:", xlsxPath);
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(xlsxPath);

  // 1. Seed Areas from PEMBAGIAN AREA
  const areaSheet = wb.getWorksheet("PEMBAGIAN AREA");
  if (areaSheet) {
    areaSheet.eachRow((row, rowNumber) => {
      if (rowNumber <= 2) return;
      const areaName = cellText(row.getCell(2).value);
      const region = cellText(row.getCell(3).value);
      if (areaName) {
        prisma.area
          .upsert({
            where: { name: areaName },
            update: { region: region || null },
            create: { name: areaName, region: region || null },
          })
          .catch(() => {});
      }
    });
  }

  const users = await prisma.user.findMany();
  const userByName = new Map(users.map((u) => [u.name.toLowerCase(), u]));

  const sources = await prisma.source.findMany();
  const sourceByName = new Map(sources.map((s) => [s.name.toLowerCase(), s]));

  const prospectTypes = await prisma.prospectType.findMany();
  const ptByName = new Map(prospectTypes.map((p) => [p.name.toLowerCase(), p]));

  // Issue collectors
  const missingPhoneRows: unknown[][] = [["Sheet", "Row", "Nama", "Sales", "Status"]];
  const missingStatusRows: unknown[][] = [["Sheet", "Row", "Nama", "NoHP", "Omset", "NoSP"]];
  const missingPicRows: unknown[][] = [["Sheet", "Row", "Nama", "NoHP", "Status"]];
  const badOmsetRows: unknown[][] = [["Sheet", "Row", "Nama", "NoHP", "Omset", "NoSP", "Alasan"]];
  const dupSpRows: unknown[][] = [["Sheet", "Row", "NoSP", "Nama", "Omset"]];
  const phoneToNames = new Map<string, Set<string>>();

  const seenSp = new Set<string>();
  let leadCounter = await prisma.lead.count();

  const callOrderSheet = wb.getWorksheet("DATABASE CALL & ORDER");
  if (callOrderSheet) {
    for (let r = 2; r <= callOrderSheet.rowCount; r++) {
      const row = callOrderSheet.getRow(r);
      const entryDate = cellDate(row.getCell(1).value);
      if (entryDate && entryDate.getFullYear() === 2024) continue; // Ignore 2024

      const name = cellText(row.getCell(2).value);
      const phoneRaw = cellText(row.getCell(3).value);
      const location = cellText(row.getCell(4).value);
      const need = cellText(row.getCell(5).value);
      const statusRaw = cellText(row.getCell(6).value);
      const picName = cellText(row.getCell(7).value);
      const spNumber = cellText(row.getCell(8).value);
      const omset = cellNumber(row.getCell(9).value);
      const ptName = cellText(row.getCell(10).value);
      const eventName = cellText(row.getCell(11).value);

      if (!name && !phoneRaw) continue;

      const phoneNorm = normalizePhone(phoneRaw);
      if (!phoneNorm) {
        missingPhoneRows.push(["DATABASE CALL & ORDER", r, name, picName, statusRaw]);
        continue;
      }

      if (!phoneToNames.has(phoneNorm)) phoneToNames.set(phoneNorm, new Set());
      if (name) phoneToNames.get(phoneNorm)!.add(name);

      if (!picName) {
        missingPicRows.push(["DATABASE CALL & ORDER", r, name, phoneNorm, statusRaw]);
      }

      // Status rule: empty status = "Follow Up" ONLY if no Omset & no SP
      let finalStatus = statusRaw;
      if (!finalStatus) {
        if (!omset && !spNumber) {
          finalStatus = "Follow Up";
        } else {
          missingStatusRows.push(["DATABASE CALL & ORDER", r, name, phoneNorm, omset ?? "", spNumber]);
          finalStatus = "Order";
        }
      }

      const pic = picName ? userByName.get(picName.toLowerCase()) : undefined;
      const pt = ptName ? ptByName.get(ptName.toLowerCase()) : undefined;
      let eventId: number | null = null;
      if (eventName) {
        const ev = await prisma.event.upsert({
          where: { name: eventName },
          update: {},
          create: { name: eventName },
        });
        eventId = ev.id;
      }

      let lead = await prisma.lead.findUnique({ where: { phoneNormalized: phoneNorm } });
      if (!lead) {
        leadCounter += 1;
        lead = await prisma.lead.create({
          data: {
            leadCode: `LEAD-${String(leadCounter).padStart(6, "0")}`,
            phoneRaw,
            phoneNormalized: phoneNorm,
            name: name || "Tanpa Nama",
            location: location || null,
            need: need || null,
            sourceId: pt?.sourceId ?? (eventId ? sourceByName.get("event")?.id ?? null : null),
            prospectTypeId: pt?.id ?? null,
            eventId,
            picId: pic?.id ?? null,
            status: finalStatus,
            entryDate: entryDate ?? new Date(),
          },
        });
      }

      // Order handling
      if (omset !== null && spNumber) {
        const omsetCheck = validateOmset(omset);
        if (!omsetCheck.valid) {
          badOmsetRows.push([
            "DATABASE CALL & ORDER",
            r,
            name,
            phoneNorm,
            omset,
            spNumber,
            omsetCheck.error ?? "Invalid",
          ]);
        } else if (seenSp.has(spNumber)) {
          dupSpRows.push(["DATABASE CALL & ORDER", r, spNumber, name, omset]);
        } else {
          seenSp.add(spNumber);
          await prisma.order.upsert({
            where: { spNumber },
            update: {},
            create: {
              leadId: lead.id,
              orderDate: entryDate ?? new Date(),
              spNumber,
              amount: omset,
              need: need || null,
              picId: pic?.id ?? users[0].id,
              sourceId: lead.sourceId,
              eventId: lead.eventId,
            },
          });
        }
      }
    }
  }

  // Generate migration-report.xlsx
  const reportWb = new ExcelJS.Workbook();
  const addSheet = (title: string, data: unknown[][]) => {
    const s = reportWb.addWorksheet(title);
    for (const row of data) s.addRow(row);
  };

  addSheet("Tanpa Nomor", missingPhoneRows);
  addSheet("Tanpa Status", missingStatusRows);
  addSheet("Tanpa Sales_PIC", missingPicRows);
  addSheet("Omset Tidak Wajar", badOmsetRows);
  addSheet("No SP Duplikat", dupSpRows);

  const multiNameRows: unknown[][] = [["No HP Ternormalisasi", "Daftar Nama"]];
  for (const [phone, names] of phoneToNames.entries()) {
    if (names.size > 1) {
      multiNameRows.push([phone, Array.from(names).join(", ")]);
    }
  }
  addSheet("Nomor Banyak Nama", multiNameRows);

  const totalLeads = await prisma.lead.count();
  const totalOrders = await prisma.order.count();
  addSheet("Rekonsiliasi", [
    ["Metrik", "Hasil Migrasi DB"],
    ["Total Lead Unik", totalLeads],
    ["Total Order Valid", totalOrders],
  ]);

  await reportWb.xlsx.writeFile(reportPath);
  console.log("Migration complete. Report saved to:", reportPath);
}

main()
  .catch((err) => {
    console.error("Migration error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
