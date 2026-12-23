# Kencana Indonesia — Master Technical Handover Guidebook

Versi Dokumen: 2.1.0  
Terakhir Diperbarui: 23 Desember 2026  
Status: Active Development & Production Maintenance  

---

## Update Log

- **23 Des 2026**: Menghapus file temporary Vite (`vite.config.js.timestamp-*.mjs`) di `frontend/admin` dan memverifikasi `npm run build` (`vue-tsc -b && vite build`) berjalan sukses tanpa error.
- **23 Des 2026**: Menambahkan `frontend/admin/.env.example` untuk standarisasi environment variable Admin CMS; merapikan struktur dan format `README.md` agar lebih mudah dibaca.
- **23 Des 2026**: Penyusunan awal Master Technical Handover Guidebook berdasarkan audit menyeluruh seluruh codebase.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Technology Stack](#2-technology-stack)
3. [System Architecture](#3-system-architecture)
4. [Project Structure](#4-project-structure)
5. [Getting Started](#5-getting-started)
6. [Environment Variables](#6-environment-variables)
7. [Feature & Module Documentation](#7-feature--module-documentation)
8. [Database Documentation](#8-database-documentation)
9. [API Documentation](#9-api-documentation)
10. [Authentication, Roles & Permissions](#10-authentication-roles--permissions)
11. [Third-Party Integrations](#11-third-party-integrations)
12. [Developer Guide](#12-developer-guide)
13. [Git Workflow](#13-git-workflow)
14. [Deployment & Production Guide](#14-deployment--production-guide)
15. [Troubleshooting Guide](#15-troubleshooting-guide)
16. [QA & Regression Testing](#16-qa--regression-testing)
17. [Security & Maintenance](#17-security--maintenance)
18. [Current Status & Backlog](#18-current-status--backlog)
19. [Access Handover Checklist](#19-access-handover-checklist)
20. [Onboarding Roadmap (7 Hari)](#20-onboarding-roadmap-7-hari)
21. [Final Handover Checklist](#21-final-handover-checklist)

---

## 1. Project Overview

Repositori **Kencana-Yoast** adalah ekosistem sistem digital milik **PT Kencana Maju Bersama** yang menggabungkan website publik, admin CMS internal, REST API backend, dan SEO engine dalam satu monorepo:

- `frontend/website`: Website korporat & katalog produk baja ringan SNI berbasis Nuxt 3.
- `frontend/admin`: Dashboard internal multi-role (CMS, SEO Analyzer, CRM, Events, Budget, Socmed, NMCC) berbasis Vue 3 + PrimeVue.
- `backend/laravel`: Main REST API berbasis Laravel 11 + Sanctum + RBAC.
- `services/seo-engine`: Microservice analisis SEO & readability berbasis FastAPI (Python).
- `crm-admin`: Aplikasi terpisah berbasis Next.js 16 + Prisma (tidak terhubung ke `docker-compose.yml` utama maupun CI/CD; `NEEDS CONFIRMATION`).

---

## 2. Technology Stack

| Layer | Teknologi | Versi | Keterangan |
| :--- | :--- | :--- | :--- |
| Public Website | Nuxt 3 | `^3.15.4` | TailwindCSS, Vue `^3.5.13`, Three.js, Leaflet, PageFlip, PDF.js |
| Admin Dashboard | Vue 3 + Vite | `^3.5.3` / `^5.4.3` | PrimeVue `^4.0.5`, Pinia, Vue Router, Axios, Chart.js, Leaflet, ExcelJS |
| Main Backend | Laravel (PHP) | `^11.0` (PHP `^8.2`) | Sanctum `^4.0`, L5-Swagger `^11.4`, Scramble |
| SEO Engine | FastAPI (Python) | 3.11+ | `fastapi`, `uvicorn`, `beautifulsoup4` (v2.4.1) |
| Database | PostgreSQL / SQLite | PostgreSQL 16 (Docker) | `database/schema.sql` + 107 Laravel migrations |
| AI & Vector DB | Gemini / Groq / Ollama + Qdrant | - | Digunakan oleh MiCan Chatbot |
| CI/CD & Infra | Docker, GitHub Actions, Niagahoster | Node 20 (CI) | `docker-compose.yml`, `.github/workflows/deploy.yml` |

---

## 3. System Architecture

```mermaid
flowchart LR
    User["Public Visitor"] -->|"HTTP :3000"| Web["Nuxt 3 Website"]
    AdminUser["Internal Staff"] -->|"HTTP :5173/admin"| Admin["Vue 3 Admin CMS"]

    Web -->|"REST /api/v1/*"| API["Laravel 11 API :8080"]
    Web -->|"POST /api/chat"| AI["LLM + Qdrant Vector DB"]

    Admin -->|"REST /api/v1/*"| API
    Admin -->|"POST /analyze"| SEO["FastAPI SEO Engine :8000"]

    API -->|"SQL / ORM"| DB[("PostgreSQL / SQLite")]
    API -->|"Webhooks & OAuth"| Ext["Meta, GA4, GSheets, Figma, IG"]
```

```mermaid
sequenceDiagram
    participant C as Client (Admin / Website)
    participant L as Laravel API (/api/v1)
    participant M as CheckPermission Middleware
    participant DB as Database

    C->>L: POST /api/v1/auth/login (email, password)
    L->>DB: Verify User & Password
    DB-->>L: User + Roles + Permissions
    L-->>C: 200 OK { token, user, permissions }

    C->>L: GET /api/v1/articles (Bearer token)
    L->>M: auth:sanctum + permission:articles.view
    M->>DB: Check user->hasPermission()
    alt Authorized
        M-->>L: Allow
        L-->>C: 200 OK
    else Unauthorized
        M-->>C: 401 / 403 JSON
    end
```

---

## 4. Project Structure

```text
Kencana-Yoast/
├── .github/workflows/deploy.yml   # CI/CD ke Niagahoster
├── backend/laravel/               # Main REST API (62 controllers, 114 models, 107 migrations)
├── frontend/website/              # Public Website Nuxt 3 (93 pages, 80+ composables)
├── frontend/admin/                # Admin CMS Vue 3 (26 module directories)
├── services/seo-engine/           # FastAPI SEO Analyzer (15 analyzer modules)
├── crm-admin/                     # Standalone Next.js 16 + Prisma app
├── database/                      # schema.sql & README.md
├── docker/                        # Dockerfile.{admin,laravel,seo-engine,website}
├── docker-compose.yml             # Local orchestration (website, admin, seo-engine, postgres)
├── docs/                          # Dokumentasi arsitektur, QA reports, integrasi GAS/Meta
└── run_all.bat / run_all.ps1      # Script menjalankan service lokal sekaligus
```

Urutan belajar yang disarankan untuk developer baru:
1. `backend/laravel/routes/api.php` & `database/migrations/`
2. `frontend/admin/src/router/index.ts` & `src/stores/authStore.ts`
3. `frontend/website/nuxt.config.ts` & `pages/index.vue`
4. `services/seo-engine/main.py`

---

## 5. Getting Started

Prerequisites: Node.js `20.x`, PHP `8.2+`, Composer `2.x`, Python `3.11+`, PostgreSQL `16` (atau SQLite), Git.

Cara cepat di Windows (dari root):
```powershell
.\run_all.ps1
```
*(Pastikan Backend Laravel juga dijalankan di port `8080` secara terpisah).*

Setup manual per service:

1. Backend Laravel (`backend/laravel`):
   ```bash
   cd backend/laravel
   composer install
   cp .env.example .env
   php artisan key:generate
   php artisan migrate --seed
   php artisan storage:link
   php artisan serve --port=8080
   ```
2. SEO Engine (`services/seo-engine`):
   ```bash
   cd services/seo-engine
   python -m venv ../../venv
   ..\..\venv\Scripts\activate
   pip install -r requirements.txt
   uvicorn main:app --reload --port 8000
   ```
3. Admin Dashboard (`frontend/admin`):
   ```bash
   cd frontend/admin
   cp .env.example .env
   npm install
   npm run dev
   ```
4. Public Website (`frontend/website`):
   ```bash
   cd frontend/website
   cp .env.example .env
   npm install
   npm run dev
   ```
5. Docker Compose (opsional):
   ```bash
   docker-compose up --build
   ```

---

## 6. Environment Variables

Jangan pernah menaruh credential asli ke dalam Git. Gunakan placeholder.

<details>
<summary>Klik untuk melihat tabel Environment Variables</summary>

Backend Laravel (`backend/laravel/.env`):
- `APP_KEY`, `APP_ENV`, `APP_DEBUG`, `APP_URL`: Konfigurasi dasar aplikasi (`APP_DEBUG=false` di production).
- `DB_CONNECTION`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`: Koneksi database (`sqlite` atau `pgsql`).
- `QUEUE_CONNECTION`: `database` atau `redis`.
- `MAIL_MAILER`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`: SMTP email (`log` di local).
- `GA_PROPERTY_ID`, `GOOGLE_APPLICATION_CREDENTIALS`: Google Analytics 4.
- `META_WEBHOOK_ENABLED`, `META_APP_ID`, `META_APP_SECRET`, `META_PAGE_ID`, `META_PAGE_ACCESS_TOKEN`, `META_WEBHOOK_VERIFY_TOKEN`: Meta Lead Ads.
- `LEADS_SHEET_IMPORT_ENABLED`, `LEADS_SHEET_IMPORT_API_KEY`: Google Sheets Lead Import.

Public Website (`frontend/website/.env`):
- `NUXT_PUBLIC_API_BASE`: Base URL Laravel API (`http://localhost:8080/api/v1`).
- `AI_PROVIDER`: `gemini`, `groq`, atau `ollama`.
- `GEMINI_API_KEY`, `GEMINI_MODEL`, `GROQ_API_KEY`, `GROQ_MODEL`, `OLLAMA_BASE_URL`, `OLLAMA_MODEL`: Kredensial LLM MiCan.
- `QDRANT_URL`, `QDRANT_API_KEY`, `QDRANT_COLLECTION`: Vector DB MiCan.

Admin Dashboard (`frontend/admin/.env`):
- `VITE_LARAVEL_API_BASE_URL`: `/api-laravel/api/v1` (local proxy).
- `VITE_SEO_API_BASE_URL`: `/api-seo` (local proxy).
- `VITE_API_BASE_URL`: `http://127.0.0.1:8000`.
- `VITE_GAS_URL`: URL Google Apps Script.

SEO Engine (`services/seo-engine`):
- `HOST` (default `0.0.0.0`), `PORT` (default `8000`).

</details>

---

## 7. Feature & Module Documentation

| Modul | Fungsi Utama | Lokasi Frontend | Lokasi Backend |
| :--- | :--- | :--- | :--- |
| Public Website | Profil perusahaan, katalog produk (48+ halaman), kalkulator material, MiCan chatbot, karir, survei event | `frontend/website/pages/` | `routes/api.php` (public routes) |
| Article & SEO | Manajemen artikel & analisis SEO 15 metrik ala Yoast | `frontend/admin/src/pages/Posts/`, `SEO/` | `Article`, `services/seo-engine` |
| Products & Branches | CRUD produk, kategori, dan jaringan cabang (Leaflet) | `frontend/admin/src/pages/Products/`, `Branches/` | `AdminProductController`, `AdminBranchController` |
| Careers & HR | Lowongan kerja, pelamar, CV parser, HR design requests | `frontend/admin/src/pages/Careers/`, `HR/` | `AdminCareerController`, `HrRequestController` |
| CRM & Telemarketing | Leads penawaran, Meta Lead Ads, Google Sheets, region PIC | `frontend/admin/src/pages/Telemarketing/`, `Estimations/` | `CrmController`, `CrmRegionController`, `PenawaranLeadController` |
| Events (V1 & V2) | Pengajuan event, budget ledger, QR absensi & survei, evaluasi | `frontend/admin/src/pages/Events/`, `EventsV2/` | `EventController`, `EventBudgetLedgerController`, `Evaluation/` |
| Budget & Purchase | Budget tahunan, pajak, invoice, pembayaran, purchase request | `frontend/admin/src/pages/Budget/`, `Purchase/` | `BudgetMarketingController`, `PurchaseRequestController` |
| Socmed & Production | Content planning, kalender, insight IG, KOL, antrian produksi | `frontend/admin/src/pages/Socmed/`, `Production/` | `SocmedOverviewController`, `ContentPostController`, `ProductionQueueController` |
| NMCC | Area mapping, OOH, TV, Radio, Portal, PNT, PR, kontrak & sales | `frontend/admin/src/pages/NMCC/` | `app/Http/Controllers/Api/Nmcc/` |
| Subscribers & MiCan | Newsletter (Figma import), broadcast email, log chat MiCan | `frontend/admin/src/pages/Subscribers/`, `MicanChats/` | `SubscriberController`, `SubscriberCampaignController`, `MicanChatController` |
| Users & Settings | Manajemen user, PIC, role & permission, SEO settings | `frontend/admin/src/pages/Users/`, `Settings/` | `AdminUserController`, `AuthController` |

---

## 8. Database Documentation

- Dikelola melalui 107 file migrasi di `backend/laravel/database/migrations/` dan `database/schema.sql`.
- Seeder utama di `backend/laravel/database/seeders/DatabaseSeeder.php`.

```mermaid
erDiagram
    USERS ||--o{ USER_ROLES : has
    ROLES ||--o{ USER_ROLES : assigned_to
    ROLES ||--o{ ROLE_PERMISSIONS : grants
    PERMISSIONS ||--o{ ROLE_PERMISSIONS : belongs_to
    PRODUCT_CATEGORIES ||--o{ PRODUCTS : contains
    ARTICLES ||--o{ ARTICLE_REVIEW_COMMENTS : has
    CAREERS ||--o{ CAREER_APPLICATIONS : receives
    EVENTS ||--o{ EVENT_PARTICIPANTS : registers
    EVENTS ||--o{ EVENT_REPORTS : produces
    SUBSCRIBER_CAMPAIGNS ||--o{ SUBSCRIBER_CAMPAIGN_LOGS : logs
```

Backup & Restore PostgreSQL (Docker):
```bash
docker exec -t <postgres_container> pg_dump -U kencana_user kencana_db > backup.sql
cat backup.sql | docker exec -i <postgres_container> psql -U kencana_user -d kencana_db
```

---

## 9. API Documentation

- Base URL Local: `http://127.0.0.1:8080/api/v1` (Laravel) & `http://127.0.0.1:8000` (SEO Engine).
- Base URL Production: `NEEDS CONFIRMATION`.
- Swagger UI: `http://127.0.0.1:8000/docs` (SEO Engine), serta `l5-swagger` / `dedoc/scramble` di Laravel (dilindungi `SwaggerAccess.php`).
- Autentikasi: Bearer Token via Laravel Sanctum (`Authorization: Bearer <token>`).

---

## 10. Authentication, Roles & Permissions

- Admin CMS menyimpan token di `localStorage` (`kencana_auth_token`, `kencana_auth_user`) melalui `useAuthStore` (`frontend/admin/src/stores/authStore.ts`).
- Backend menggunakan middleware `CheckPermission` (`permission:<name>`). Role `super_admin` otomatis melewati semua pengecekan permission.
- Frontend `router.beforeEach` (`frontend/admin/src/router/index.ts`) memeriksa `meta.permission` dan menerapkan role-specific locks (HR, Purchase, Production, NMCC-only, Budget-only, Socmed-only, Event-only).

---

## 11. Third-Party Integrations

- Meta Lead Ads & Graph API: `MetaLeadWebhookController.php`, `MetaAdsService.php`
- Instagram Graph API: `InstagramGraphService.php`, `SocmedInsightTrackerService.php`
- Google Analytics 4 & GSC: `GoogleAnalyticsService.php`, `GoogleSearchConsoleService.php`
- Google Sheets Lead Import: `GoogleSheetsLeadImportController.php`, `docs/integrations/google-apps-script-meta-leads.js`
- Figma Newsletter Import: `FigmaNewsletterImportService.php`
- LLM (Gemini/Groq/Ollama) & Qdrant: `frontend/website/server/api/chat.post.ts`

---

## 12. Developer Guide

- Laravel: Ikuti PSR-12, pisahkan business logic ke `app/Services/`, validasi input di controller/FormRequest.
- Frontend: Gunakan Vue 3 `<script setup lang="ts">`, Pinia untuk state global, dan composables `use*` untuk logic reusable.
- Menambah modul baru: Buat migration & model -> Controller & route di `routes/api.php` -> Service API di `frontend/admin/src/services/` -> Halaman Vue & route di `frontend/admin/src/router/index.ts`.

---

## 13. Git Workflow

- `main`: Branch production (terhubung ke CI/CD `deploy.yml`).
- `dev`: Branch integrasi pengembangan.
- Dilarang `git push --force` atau commit langsung fitur yang belum teruji ke `main`. Gunakan feature branch dari `dev` lalu buat Pull Request.

---

## 14. Deployment & Production Guide

- CI/CD: `.github/workflows/deploy.yml` mem-build `frontend/website` dan `frontend/admin` di Node 20, lalu deploy ke Niagahoster via SSH.
- Workaround cPanel: `nuxt.config.ts` mengatur `nitro.rollupConfig.output` agar folder output tidak diawali `_`.
- Scheduler Laravel: Pastikan cron server menjalankan `php artisan schedule:run` setiap menit untuk `subscribers:process-campaigns`, `socmed:track-insights`, `socmed:send-reminders`, dan `events:send-reminders`.
- Jika jalan di local tapi error di production: Cek `.env`, pastikan `php artisan storage:link` sudah dijalankan, dan bersihkan cache (`php artisan config:clear && php artisan cache:clear`).

---

## 15. Troubleshooting Guide

| Problem | Possible Cause | Solution |
| :--- | :--- | :--- |
| HTTP 401 | Token Sanctum expired/hilang | Login ulang di `/login` |
| HTTP 403 | User tidak punya permission | Assign permission via menu Users atau `RolePermissionSeeder` |
| CORS Error di Local | Proxy Vite/Nuxt tidak dipakai | Gunakan `/api-laravel` (Admin) atau `/api/v1` (Website) |
| Gambar `/storage/` 404 | Symlink storage belum dibuat | Jalankan `php artisan storage:link` |
| SEO Engine Refused | Service FastAPI belum jalan | Jalankan `uvicorn main:app --port 8000` |
| Email Campaign Macet | Scheduler/Queue tidak berjalan | Jalankan `php artisan schedule:work` & `queue:work` |

---

## 16. QA & Regression Testing

Referensi QA existing: `docs/qa/QA_MASTER_CHECKLIST.md` dan `docs/qa/QA_REGRESSION_REPORT.md`.

Checklist sebelum & sesudah deployment:
- [ ] Login & Logout Admin CMS (`super_admin` dan role terbatas).
- [ ] CRUD Artikel + SEO Analyzer berjalan tanpa error.
- [ ] Website publik, katalog produk, kalkulator, dan MiCan merespons normal.
- [ ] Form Penawaran / Leads masuk ke CRM.
- [ ] Tidak ada error `500` di `storage/logs/laravel.log`.

---

## 17. Security & Maintenance

- Jangan commit `.env`, `service-account.json`, atau SSH key ke Git.
- Lakukan backup database sebelum menjalankan migrasi di production.
- Pantau `backend/laravel/storage/logs/laravel.log` dan jalankan `composer audit` / `npm audit` secara berkala.

---

## 18. Current Status & Backlog

- Completed: Website Nuxt 3, Admin CMS Vue 3, Backend Laravel 11 + Sanctum/RBAC, SEO Engine FastAPI, serta seluruh modul bisnis utama.
- Technical Debt:
  - `postStore.ts` masih memiliki data sampel hardcoded sebagai state awal.
  - `frontend/admin/` memiliki duplikasi file `vite.config.ts` & `vite.config.js`.
  - `crm-admin/` (Next.js) terpisah dari `docker-compose.yml` dan CI/CD utama (`NEEDS CONFIRMATION`).
  - `backend/laravel` belum terintegrasi langsung ke `docker-compose.yml` root.

---

## 19. Access Handover Checklist

- [ ] Repository GitHub & GitHub Actions Secrets (`NEEDS CONFIRMATION`)
- [ ] Hosting / cPanel / SSH Niagahoster (`NEEDS CONFIRMATION`)
- [ ] Database Production & Domain/DNS (`NEEDS CONFIRMATION`)
- [ ] Akun Super Admin Dashboard (`NEEDS CONFIRMATION`)
- [ ] Google Analytics 4, GSC, GTM, Meta Business Suite, API Keys AI & Qdrant

---

## 20. Onboarding Roadmap (7 Hari)

- Day 1: Setup lokal semua service & pahami struktur monorepo.
- Day 2: Pelajari `database/migrations/`, seeder, dan arsitektur sistem.
- Day 3: Eksplorasi `frontend/website` (pages, composables, MiCan).
- Day 4: Pelajari `backend/laravel` (`routes/api.php`, middleware, services).
- Day 5: Uji coba semua modul di `frontend/admin` dengan berbagai role.
- Day 6: Pelajari `docs/qa/`, cara baca log, dan debugging proxy.
- Day 7: Pahami `.github/workflows/deploy.yml` dan alur PR ke `dev`.

---

## 21. Final Handover Checklist

- [ ] Seluruh akses pada Section 19 telah diserahkan dan diverifikasi.
- [ ] Developer baru berhasil menjalankan seluruh sistem di laptop masing-masing.
- [ ] Developer baru memahami alur Git (`dev` -> `main`) dan prosedur rollback.
