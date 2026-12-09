import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import { DEFAULT_SETTINGS } from "../src/lib/settings";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Kencana CRM database...");

  // 1. Teams
  const teamNames = [
    { name: "Manajemen", description: "Super Admin & Manajer" },
    { name: "Telemarketing", description: "Tim Telemarketing & Supervisor" },
    { name: "Digital Marketing", description: "Tim Digital Marketing" },
    { name: "Event", description: "Tim Event & Aktivasi" },
  ];

  const teams: Record<string, number> = {};
  for (const t of teamNames) {
    const team = await prisma.team.upsert({
      where: { name: t.name },
      update: { description: t.description },
      create: t,
    });
    teams[t.name] = team.id;
  }

  // 2. Users (Demo accounts + Telemarketing PICs: Wawa, Acha, Adel, Vina)
  const defaultPasswordHash = await bcrypt.hash("Kencana2026!", 10);

  const users: Array<{
    name: string;
    email: string;
    role: Role;
    team: string;
  }> = [
    {
      name: "Super Admin",
      email: "admin@kencana.co.id",
      role: "SUPER_ADMIN",
      team: "Manajemen",
    },
    {
      name: "Manajer CRM",
      email: "manajer@kencana.co.id",
      role: "MANAJER",
      team: "Manajemen",
    },
    {
      name: "Supervisor Tele",
      email: "spv.tele@kencana.co.id",
      role: "SUPERVISOR_TELE",
      team: "Telemarketing",
    },
    {
      name: "Wawa",
      email: "wawa@kencana.co.id",
      role: "TELEMARKETING",
      team: "Telemarketing",
    },
    {
      name: "Acha",
      email: "acha@kencana.co.id",
      role: "TELEMARKETING",
      team: "Telemarketing",
    },
    {
      name: "Adel",
      email: "adel@kencana.co.id",
      role: "TELEMARKETING",
      team: "Telemarketing",
    },
    {
      name: "Vina",
      email: "vina@kencana.co.id",
      role: "TELEMARKETING",
      team: "Telemarketing",
    },
    {
      name: "Tim Digital Marketing",
      email: "dm@kencana.co.id",
      role: "TIM_DIGITAL_MARKETING",
      team: "Digital Marketing",
    },
    {
      name: "Tim Event",
      email: "event@kencana.co.id",
      role: "TIM_EVENT",
      team: "Event",
    },
  ];

  for (const u of users) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: {
        name: u.name,
        role: u.role,
        teamId: teams[u.team],
      },
      create: {
        name: u.name,
        email: u.email,
        passwordHash: defaultPasswordHash,
        role: u.role,
        teamId: teams[u.team],
        isActive: true,
      },
    });
  }

  // 3. Sources
  const sourceDefs = [
    { name: "Digital Marketing", category: "DIGITAL" },
    { name: "Website", category: "DIGITAL" },
    { name: "Organic", category: "DIGITAL" },
    { name: "Sosmed", category: "DIGITAL" }, // TODO: ProspectType mapping left empty per DECISIONS.md
    { name: "Event", category: "EVENT" },
    { name: "Database Kencana", category: "DATABASE" },
  ];

  const sources: Record<string, number> = {};
  for (const s of sourceDefs) {
    const src = await prisma.source.upsert({
      where: { name: s.name },
      update: { category: s.category },
      create: s,
    });
    sources[s.name] = src.id;
  }

  // 4. ProspectTypes -> Source
  const prospectTypeDefs = [
    { name: "Instagram Ads", source: "Digital Marketing" },
    { name: "Chatbot", source: "Digital Marketing" },
    { name: "Tiktok Live", source: "Digital Marketing" },
    { name: "Tiktok DM", source: "Digital Marketing" },
    { name: "Facebook", source: "Digital Marketing" },
    { name: "Kalkulator Website", source: "Website" },
    { name: "Organic Social Media", source: "Organic" },
    { name: "Event Offline", source: "Event" },
    { name: "Launcher", source: "Database Kencana" },
    { name: "Customer Walk In", source: "Database Kencana" },
    { name: "Customer Umum", source: "Database Kencana" },
  ];

  for (const pt of prospectTypeDefs) {
    await prisma.prospectType.upsert({
      where: { name: pt.name },
      update: { sourceId: sources[pt.source] },
      create: { name: pt.name, sourceId: sources[pt.source] },
    });
  }

  // 5. Call Statuses
  const statusNames = [
    "Follow Up",
    "Order",
    "No Order",
    "Visit",
    "Waiting",
    "Invalid",
    "Tanya Harga",
  ];
  for (let i = 0; i < statusNames.length; i++) {
    const name = statusNames[i];
    await prisma.callStatus.upsert({
      where: { name },
      update: { sortOrder: i + 1 },
      create: {
        name,
        isFinal: name === "Invalid",
        sortOrder: i + 1,
      },
    });
  }

  // 6. Initial Events from DATABASE CALL & ORDER
  const eventNames = [
    "PERSEBAYA VS PERSIB",
    "DATA KONTEN IG PSBY VS PERSIB",
    "NOBAR PSBY VS PSIM",
    "PSBY VS DEWA UNITED BANTEN",
    "DATABASE KONTEN IG PERSEBAYA",
    "NOBAR PSBY VS BALI UNITED",
    "PSBY VS LAMPUNG",
    "PERSEBAYA VS PSM",
    "MPX INDO",
    "Connext Surabaya",
    "PERSEBAYA VS MADURA UNITED",
    "INT.SPIRE ITS",
    "INT.SPIRE 2026",
  ];
  for (const name of eventNames) {
    await prisma.event.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }

  // 7. Settings
  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    await prisma.setting.upsert({
      where: { key },
      update: {},
      create: { key, value },
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
