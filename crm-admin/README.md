# Kencana CRM Admin (Telemarketing, Digital Marketing & Event)

Aplikasi Website Admin CRM berbasis Next.js (App Router), TypeScript, Tailwind CSS, Prisma ORM, dan PostgreSQL.

## Menjalankan Secara Lokal

1. **Jalankan PostgreSQL via Docker Compose** (port `5433` agar tidak bentrok dengan layanan lain di root):
   ```bash
   cd crm-admin
   docker compose up -d
   ```
2. **Salin dan sesuaikan `.env`** (sudah tersedia `.env.example`):
   ```bash
   cp .env.example .env
   ```
3. **Push schema & jalankan seed**:
   ```bash
   npx prisma db push
   npx tsx prisma/seed.ts
   ```
4. **Jalankan migrasi data Excel 2026** (menghasilkan `../docs/migration-report.xlsx`):
   ```bash
   npx tsx scripts/migrate-from-xlsx.ts
   ```
5. **Jalankan server pengembangan** (port `3001`):
   ```bash
   npm run dev -- -p 3001
   ```

## Akun Demo (Password: `Kencana2026!`)
- **SUPER_ADMIN**: `admin@kencana.co.id`
- **MANAJER**: `manajer@kencana.co.id`
- **SUPERVISOR_TELE**: `spv.tele@kencana.co.id`
- **TELEMARKETING**: `wawa@kencana.co.id`, `acha@kencana.co.id`, `adel@kencana.co.id`, `vina@kencana.co.id`
- **TIM_DIGITAL_MARKETING**: `dm@kencana.co.id`
- **TIM_EVENT**: `event@kencana.co.id`

## Menjalankan Test
```bash
npx vitest run
```
