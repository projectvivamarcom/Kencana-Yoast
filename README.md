# Kencana Indonesia — Full Website & Enterprise System
=======
# Kencana Indonesia — Master Technical  Guidebook

Dokumentasi teknis ekosistem sistem digital **PT Kencana Maju Bersama**, mencakup website publik, admin CMS, REST API backend, dan SEO engine.

---

## Update Log

- **23 Des 2026**: Membersihkan 308 baris komentar dekoratif (`<!-- ==== -->` / `// ====`) di 30 file pada `frontend/admin`, `frontend/website`, `backend/laravel`, dan `services/seo-engine`, serta memverifikasi `npm run build` di `frontend/admin` sukses tanpa error.
- **23 Des 2026**: Menambahkan `frontend/admin/.env.example` dan menghapus file temporary Vite (`vite.config.js.timestamp-*.mjs`).

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Technology Stack](#2-technology-stack)
3. [System Architecture](#3-system-architecture)
4. [Project Structure](#4-project-structure)
5. [Getting Started](#5-getting-started)
6. [Environment Variables](#6-environment-variables)
7. [Modules & Features](#7-modules--features)
8. [Database & API](#8-database--api)
9. [Authentication & Integrations](#9-authentication--integrations)
10. [Deployment & Troubleshooting](#10-deployment--troubleshooting)

---

## 1. Project Overview

Repositori **Kencana-Yoast** menggabungkan seluruh layanan digital PT Kencana Maju Bersama dalam satu monorepo:

- `frontend/website`: Website korporat, katalog produk baja ringan SNI, kalkulator material, portal karir, dan chatbot MiCan berbasis Nuxt 3.
- `frontend/admin`: Dashboard internal multi-role (CMS, SEO Analyzer, CRM, Events, Budget, Socmed, NMCC) berbasis Vue 3 + PrimeVue.
- `backend/laravel`: Main REST API berbasis Laravel 11 + Sanctum + RBAC.
- `services/seo-engine`: Microservice analisis SEO & readability berbasis FastAPI (Python).
- `crm-admin`: Aplikasi terpisah berbasis Next.js 16 + Prisma (tidak terhubung ke `docker-compose.yml` utama maupun CI/CD).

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
<summary>Klik untuk melihat daftar Environment Variables</summary>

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

## 7. Modules & Features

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

## 8. Database & API

- Database: Dikelola melalui 107 file migrasi di `backend/laravel/database/migrations/` dan `database/schema.sql`, dengan seeder utama di `DatabaseSeeder.php`.
- Base URL Local API: `http://127.0.0.1:8080/api/v1` (Laravel) & `http://127.0.0.1:8000` (SEO Engine).
- Swagger UI: `http://127.0.0.1:8000/docs` (SEO Engine), serta `l5-swagger` / `dedoc/scramble` di Laravel (dilindungi `SwaggerAccess.php`).

---

## 9. Authentication & Integrations

- Autentikasi: Laravel Sanctum (`Authorization: Bearer <token>`) dengan token disimpan di `localStorage` (`useAuthStore`).
- RBAC: Middleware `CheckPermission` (`permission:<name>`) di backend dan `router.beforeEach` di frontend (`super_admin` otomatis melewati semua pengecekan permission).
- Integrasi Eksternal: Meta Lead Ads & Graph API, Instagram Graph API, Google Analytics 4 & GSC, Google Sheets Lead Import, Figma Newsletter Import, serta LLM (Gemini/Groq/Ollama) + Qdrant untuk MiCan.

---

## 10. Deployment & Troubleshooting

- CI/CD: `.github/workflows/deploy.yml` mem-build `frontend/website` dan `frontend/admin` di Node 20, lalu deploy ke Niagahoster via SSH.
- Scheduler Laravel: Jalankan `php artisan schedule:run` setiap menit di server untuk memproses `subscribers:process-campaigns`, `socmed:track-insights`, `socmed:send-reminders`, dan `events:send-reminders`.
- Troubleshooting Umum:
  - `HTTP 401/403`: Login ulang atau cek permission user di `RolePermissionSeeder` / menu Users.
  - `CORS Error` di local: Gunakan proxy `/api-laravel` (Admin) atau `/api/v1` (Website).
  - Gambar `/storage/` 404: Jalankan `php artisan storage:link`.
  - SEO Engine refused: Pastikan `uvicorn main:app --port 8000` berjalan.
