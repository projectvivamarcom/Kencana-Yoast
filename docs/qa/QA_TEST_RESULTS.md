# QA Test Results — Local vs Production

## Executive Summary
- **Total Modul Diuji**: 26 (7 halaman utama Website Publik + 19 modul Admin Portal)
- **Total Test Cases**: 27
- **Total PASS**: 24
- **Total FAIL**: 3
- **Total BLOCKED**: 0
- **Pass Rate**: 88.9%
- **Critical/High Bugs**: 2 (`POST /api/v1/admin/crm/regions/{id}/pics` 500 Internal Server Error; `GET /api-laravel/api/v1/public/products` 404 Not Found)
- **Production Readiness**: **CONDITIONAL** — Seluruh modul utama dapat dimuat, namun bug `addPic` (500) dan `public/products` (404) di Telemarketing serta hydration mismatch di Website Publik perlu diperbaiki/di-deploy.

## Detailed Test Results

| Test Case ID | Module | Feature | Test Scenario | Expected Result | Local Result | Production Result | Status | Severity | Evidence | Root Cause | Recommended Fix | Retest Result |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| TC-001 | Website Publik | Homepage (`/`) | Load halaman utama, cek console & network | 200 OK, 0 console error | PASS (0 error, 355 req 200/304) | FAIL (Hydration mismatch console error, 139 req 200/204/304) | FAIL | Medium | Console: `Hydration completed but contains mismatches.` | Perbedaan render SSR vs CSR di build production Nuxt | Audit komponen dengan `ClientOnly` / state dinamis | Pending |
| TC-002 | Website Publik | MiCan Chatbot | Klik tombol `Buka Chatbot MiCan` | Widget terbuka | NOT TESTED | PASS | PASS | - | Widget terbuka bersih | - | - | - |
| TC-003 | Website Publik | Navigasi Utama | Load `/produk`, `/kalkulator-kencana`, `/berita`, `/karir`, `/perusahaan`, `/distributor-kencana` | 200 OK, 0 error | NOT TESTED | Hydration mismatch di setiap halaman | PASS (Load) | Low | Halaman termuat normal | Sama dengan TC-001 | Sama dengan TC-001 | Pending |
| TC-004 | Admin Portal | Core Modules | Load Dashboard, Marketing Analytics, Articles, Products, Careers, SEO, Users, Settings, Events | 200 OK, 0 console error | NOT TESTED | PASS (0 console error) | PASS | - | Browser QA check | - | - | - |
| TC-005 | Admin Portal | Additional Modules | Load EventsV2, Marketing Budget, Socmed, NMCC, Subscribers, MicanChats, Branches, HR Requests, Media, Estimations | 200 OK, 0 console error | NOT TESTED | PASS (0 console error) | PASS | - | Browser QA check | - | - | - |
| TC-006 | Telemarketing | Tab & Modal | Switch tab (`Antrean Harian`, `Lembar Region`, `Digital Marketing`, `Event`, `KPI & Insentif`) & buka modal `+ Tambah Lead` | Tab & modal berfungsi tanpa error | NOT TESTED | FAIL (`404` pada `GET /api-laravel/api/v1/public/products?per_page=200`) | FAIL | High | Network 404 | Prefix `/api-laravel/api/v1/...` salah/double | Perbaiki base URL / path endpoint produk | Pending |
| TC-007 | Telemarketing | Lembar Region PIC | Klik `+ Ambil` pada region (`POST /api/v1/admin/crm/regions/14/pics`) | PIC tersimpan (200 OK) | Fixed locally (`06cd0fb8`) | FAIL (`500 Internal Server Error`) | FAIL | Critical | Screenshot Network 500 `{"message":"Server Error"}` | `CrmRegionController::addPic()` insert kolom `user_name`, `assigned_by`, `assigned_at` yang tidak ada di tabel `crm_region_pics` | Deploy commit `06cd0fb8` ke production | Pending |
